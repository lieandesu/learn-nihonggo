import "fake-indexeddb/auto";
import { beforeEach, expect, test } from "vitest";
import Dexie from "dexie";
import { db, loadProgress, mergeIn, recordAttempt, saveName, saveRound } from "./db";
import type { NewAttempt } from "./types";

beforeEach(async () => { await db.delete(); await db.open(); });

const typed = (itemId: string, result: NewAttempt["result"], more: Partial<NewAttempt> = {}): NewAttempt =>
  ({ itemId, result, promptVersion: 1, skill: "write", mode: "typed", help: 0, source: "checked", ...more });
const start = new Date(2026, 2, 10, 23, 50);
const round = { sessionId: "a", lessonId: "s1-l01", startedAt: start, now: new Date(2026, 2, 11, 0, 5) };

test("progress survives closing and reopening the app", async () => {
  await recordAttempt(typed("s1-l01-p01", "correct"), start);
  await saveRound({ ...round, score: 1 });
  await saveName("Maria");
  db.close();
  await db.open();
  expect(await loadProgress()).toMatchObject({
    name: "Maria",
    lessonStates: [{ lessonId: "s1-l01", status: "done", bestScore: 1 }],
    itemProgress: [{ itemId: "s1-l01-p01", skill: "write", box: 1, due: "2026-03-11", seen: 1, correct: 1 }],
    attempts: [{ itemId: "s1-l01-p01", date: "2026-03-10", mode: "typed", source: "checked", help: 0, result: "correct", at: start.toISOString() }],
  });
});

test("answers to the same phrase are kept apart per skill and add up", async () => {
  await recordAttempt(typed("p", "correct"), start);
  await Promise.all([
    recordAttempt(typed("p", "wrong"), start),
    recordAttempt(typed("p", "correct"), start),
    recordAttempt(typed("p", "correct", { skill: "read", mode: "choice" }), start),
  ]);
  const { itemProgress } = await loadProgress();
  expect(itemProgress.find(p => p.skill === "write")).toMatchObject({ seen: 3, correct: 2 });
  expect(itemProgress.find(p => p.skill === "read")).toMatchObject({ seen: 1 });
});

test("two rounds of one sitting are one session, dated by the local day it started", async () => {
  await saveRound({ ...round, score: 0.5 });
  await saveRound({ ...round, score: 0.875 });
  expect(await db.sessions.toArray()).toEqual([
    { id: "a", date: "2026-03-10", lessonId: "s1-l01", score: 0.875, minutes: 15, skippedSpeaking: false },
  ]);
});

test("a lesson below 80% stays open, and a later poor run never undoes a finished one", async () => {
  await saveRound({ ...round, score: 0.75 });
  expect((await loadProgress()).lessonStates).toEqual([{ lessonId: "s1-l01", status: "open", bestScore: 0.75 }]);
  await saveRound({ ...round, score: 1 });
  await saveRound({ ...round, sessionId: "b", score: 0.25 });
  expect((await loadProgress()).lessonStates).toEqual([{ lessonId: "s1-l01", status: "done", bestScore: 1 }]);
});

test("progress saved by the first version is still there after the upgrade", async () => {
  await db.delete();
  const old = new Dexie("nihongo-coach");
  old.version(1).stores({ items: "[itemId+skill]", sessions: "id", lessons: "lessonId", settings: "key" });
  const item = { itemId: "s1-l01-p01", skill: "write", box: 3, due: "2026-03-20", seen: 9, correct: 7 };
  await old.table("items").put(item);
  await old.table("lessons").put({ lessonId: "s1-l01", status: "done", bestScore: 1 });
  await old.table("settings").put({ key: "name", value: "Maria" });
  old.close();
  await db.open();
  expect(await loadProgress()).toEqual({
    name: "Maria", itemProgress: [item], lessonStates: [{ lessonId: "s1-l01", status: "done", bestScore: 1 }], attempts: [],
  });
  // and it survives being combined with another device
  await mergeIn({ format: 1, attempts: [], baseline: [], sessions: [], lessons: [] });
  expect((await loadProgress()).itemProgress).toEqual([item]);
});

test.each(["skipped", "unavailable", "unassessed"] as const)("a speaking task that was %s is remembered but earns nothing", async result => {
  await recordAttempt(typed("p", result, { skill: "speak", mode: "none", source: "none" }), start);
  const { attempts, itemProgress } = await loadProgress();
  expect(attempts).toHaveLength(1);
  expect(itemProgress).toEqual([]);
});
