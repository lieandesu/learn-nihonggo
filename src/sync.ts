import { mergeIn, takeSnapshot } from "./db";
import type { Snapshot } from "./types";

/**
 * Each device keeps one file in a private GitHub repository and reads everyone else's.
 * No device writes to another's file, so two devices can never overwrite each other.
 * shortcut: a file holds all answers, about 2 MB per year of daily use. Compress it if syncing gets slow.
 */
export const REPO = "nihongo-progress";
const API = "https://api.github.com";
const KEY = "nihongo-sync"; // kept apart from progress, so the key is never part of what is synced

export type SyncState = "off" | "syncing" | "synced" | "offline" | "denied" | "outdated" | "failed";
export interface SyncResult { state: SyncState; changed: boolean }
interface Auth { token: string; login: string; device: string }

class HttpError extends Error { constructor(readonly status: number) { super(`GitHub answered ${status}`); } }
class Offline extends Error {}
class Outdated extends Error {}

const readAuth = (): Auth | null => JSON.parse(localStorage.getItem(KEY) ?? "null");

async function github(token: string, path: string, init: RequestInit = {}) {
  const res = await fetch(API + path, { ...init, cache: "no-store", signal: AbortSignal.timeout(30_000), headers: { Accept: "application/vnd.github+json", ...init.headers, Authorization: `Bearer ${token}` } })
    .catch(() => { throw new Offline(); });
  if (!res.ok) throw new HttpError(res.status);
  return res;
}

/** The id Git gives a file with this content, to tell whether GitHub already has it. */
async function gitId(bytes: Uint8Array) {
  const blob = new Blob([`blob ${bytes.length}\0`, bytes as BlobPart]);
  const hash = await crypto.subtle.digest("SHA-1", await blob.arrayBuffer());
  return Array.from(new Uint8Array(hash), b => b.toString(16).padStart(2, "0")).join("");
}

let merged = new Map<string, string>(); // path to id of every file already combined into this device

async function exchange({ token, login, device }: Auth) {
  const root = `/repos/${login}/${REPO}/contents/`;
  const mine = `devices/${device}.json`;
  const files: { path: string; sha: string }[] = await github(token, `${root}devices`).then(r => r.json(), e => {
    if (e instanceof HttpError && e.status === 404) return []; // no device has saved anything yet
    throw e;
  });
  let changed = false;
  for (const { path, sha } of files) {
    if (merged.get(path) === sha) continue;
    const other: Snapshot = await github(token, root + path, { headers: { Accept: "application/vnd.github.raw+json" } }).then(r => r.json());
    if (other.format !== 1) throw new Outdated();
    await mergeIn(other);
    merged.set(path, sha);
    changed = true;
  }
  const bytes = new TextEncoder().encode(JSON.stringify(await takeSnapshot()));
  const id = await gitId(bytes);
  const sha = files.find(f => f.path === mine)?.sha;
  if (id !== sha) {
    const content = btoa(Array.from(bytes, b => String.fromCharCode(b)).join(""));
    await github(token, root + mine, { method: "PUT", body: JSON.stringify({ message: "Progress", content, sha }) });
    merged.set(mine, id);
  }
  return changed;
}

async function attempt(auth: Auth | null): Promise<SyncResult> {
  if (!auth) return { state: "off", changed: false };
  try {
    return { state: "synced", changed: await exchange(auth) };
  } catch (e) {
    if (e instanceof Offline) return { state: "offline", changed: false };
    console.error(e);
    const denied = e instanceof HttpError && [401, 403, 404].includes(e.status);
    return { state: e instanceof Outdated ? "outdated" : denied ? "denied" : "failed", changed: false };
  }
}

let last: Promise<unknown> = Promise.resolve();
/** One at a time, so an answer saved during a sync is picked up by the next one. */
export function syncNow(): Promise<SyncResult> {
  const run = last.then(() => attempt(readAuth()));
  last = run;
  return run;
}

/** Checks the key, remembers it on this device, and syncs for the first time. */
export async function connect(token: string): Promise<SyncResult> {
  try {
    const { login } = await github(token, "/user").then(r => r.json());
    await github(token, `/repos/${login}/${REPO}`);
    localStorage.setItem(KEY, JSON.stringify({ token, login, device: crypto.randomUUID() } satisfies Auth));
  } catch (e) {
    return { state: e instanceof Offline ? "offline" : "denied", changed: false };
  }
  resetSync();
  return syncNow();
}

export const startState = (): SyncState => (readAuth() ? "syncing" : "off");
export const disconnect = () => localStorage.removeItem(KEY);
export const resetSync = () => { merged = new Map(); };
