import "fake-indexeddb/auto";
import { createHash } from "node:crypto";
import { beforeEach, expect, test, vi } from "vitest";
import { db, loadProgress, recordAttempt, saveRound } from "./db";
import { connect, disconnect, resetSync, startState, syncNow } from "./sync";
import type { NewAttempt } from "./types";

/** Just enough of GitHub: one private repository with files, reachable with one token. */
let files: Map<string, string>;
let online = true;
let puts = 0;
const sha = (text: string) => createHash("sha1").update(`blob ${Buffer.byteLength(text)}\0${text}`).digest("hex");
const github = async (url: string, init: RequestInit = {}) => {
  if (!online) throw new TypeError("Failed to fetch");
  const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status });
  if (new Headers(init.headers).get("authorization") !== "Bearer good") return json({}, 401);
  const path = url.replace("https://api.github.com", "");
  if (path === "/user") return json({ login: "me" });
  if (path === "/repos/me/nihongo-progress") return json({});
  const file = path.replace("/repos/me/nihongo-progress/contents/", "");
  if (init.method === "PUT") {
    const body = JSON.parse(init.body as string);
    const old = files.get(file);
    if ((old && sha(old)) !== body.sha) return json({}, 409);
    const text = Buffer.from(body.content, "base64").toString("utf8");
    files.set(file, text);
    puts++;
    return json({ content: { sha: sha(text) } });
  }
  if (file === "devices") return files.size ? json([...files].map(([path, t]) => ({ path, sha: sha(t) }))) : json({}, 404);
  return new Response(files.get(file));
};

const store = new Map<string, string>();
/** A different device: nothing stored, nothing remembered. */
const newDevice = async () => { store.clear(); resetSync(); await db.delete(); await db.open(); };
const answer = (itemId: string, result: NewAttempt["result"] = "correct"): NewAttempt =>
  ({ itemId, result, promptVersion: 1, skill: "read", mode: "choice", help: 0, source: "checked" });

beforeEach(async () => {
  files = new Map(); online = true; puts = 0;
  vi.stubGlobal("fetch", vi.fn(github));
  vi.stubGlobal("localStorage", { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => store.set(k, v), removeItem: (k: string) => store.delete(k) });
  await newDevice();
});

test("the phone gets the laptop's progress, and the laptop gets the phone's", async () => {
  await recordAttempt(answer("おはよう"));
  await saveRound({ sessionId: "s", lessonId: "s1-l01", score: 1, startedAt: new Date(), activeMs: 60_000 });
  expect(await connect("good")).toMatchObject({ state: "synced" });
  const laptop = store.get("nihongo-sync")!;
  const before = await loadProgress();

  await newDevice();
  expect(await connect("good")).toEqual({ state: "synced", changed: true });
  expect(await loadProgress()).toEqual(before);
  await recordAttempt(answer("phone"));
  await syncNow();

  await newDevice(); // the laptop again, even after losing its local copy
  store.set("nihongo-sync", laptop);
  await syncNow();
  expect((await loadProgress()).itemProgress.map(i => i.itemId).sort()).toEqual(["phone", "おはよう"]);
  expect(files.size).toBe(2);
});

test("nothing is uploaded when nothing changed", async () => {
  await recordAttempt(answer("a"));
  await connect("good");
  await syncNow();
  expect(puts).toBe(1);
});

test("offline answers are kept and go up later", async () => {
  await connect("good");
  online = false;
  await recordAttempt(answer("a"));
  expect(await syncNow()).toEqual({ state: "offline", changed: false });
  online = true;
  expect((await syncNow()).state).toBe("synced");
  expect([...files.values()].join()).toContain('"itemId":"a"');
});

test("a wrong key is refused and not remembered", async () => {
  expect((await connect("bad")).state).toBe("denied");
  expect((await syncNow()).state).toBe("off");
});

test("data from a newer version of the app is refused and changes nothing", async () => {
  await recordAttempt(answer("a"));
  files.set("devices/other.json", JSON.stringify({ format: 2, attempts: "?" }));
  expect((await connect("good")).state).toBe("outdated");
  expect((await loadProgress()).attempts).toHaveLength(1);
});

test("disconnecting keeps the progress on this device", async () => {
  await recordAttempt(answer("a"));
  await connect("good");
  disconnect();
  expect((await syncNow()).state).toBe("off");
  expect((await loadProgress()).attempts).toHaveLength(1);
});

test("a connected device says so from the start, before GitHub has answered", async () => {
  expect(startState()).toBe("off");
  await connect("good");
  expect(startState()).toBe("syncing");
});
