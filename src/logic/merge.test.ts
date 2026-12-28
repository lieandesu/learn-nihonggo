import { expect, test } from "vitest";
import type { Attempt, Snapshot } from "../types";
import { mergeSnapshots, rebuildItems } from "./merge";
import { schedule } from "./schedule";

const empty: Snapshot = { format: 1, attempts: [], baseline: [], sessions: [], lessons: [] };
const attempt = (id: string, day: number, more: Partial<Attempt> = {}): Attempt => ({
  id, at: `2026-03-${String(day).padStart(2, "0")}T10:00:00.000Z`, date: `2026-03-${String(day).padStart(2, "0")}`, timeZone: "Asia/Manila",
  itemId: "x", promptVersion: 1, skill: "read", mode: "choice", help: 0, result: "correct", source: "checked", ...more,
});

test("answers from both devices are kept, once each, whichever device merges", () => {
  const laptop = { ...empty, attempts: [attempt("a", 1), attempt("b", 2)] };
  const phone = { ...empty, attempts: [attempt("b", 2), attempt("c", 3)] };
  const merged = mergeSnapshots(laptop, phone);
  expect(merged.attempts.map(a => a.id)).toEqual(["a", "b", "c"]);
  expect(mergeSnapshots(phone, laptop)).toEqual(merged);
  expect(mergeSnapshots(merged, phone)).toEqual(merged);
});

test("the best lesson result wins, and a finished lesson stays finished", () => {
  const done = { lessonId: "l", status: "done" as const, bestScore: 1 };
  const open = { lessonId: "l", status: "open" as const, bestScore: 0.5 };
  expect(mergeSnapshots({ ...empty, lessons: [done] }, { ...empty, lessons: [open] }).lessons).toEqual([done]);
  expect(mergeSnapshots({ ...empty, lessons: [open] }, { ...empty, lessons: [done] }).lessons).toEqual([done]);
});

test("an old copy of a session does not replace the newer one", () => {
  const s = (minutes: number, score: number) => ({ id: "s", date: "2026-03-01", lessonId: "l", score, minutes, skippedSpeaking: false });
  expect(mergeSnapshots({ ...empty, sessions: [s(9, 1)] }, { ...empty, sessions: [s(4, 0.5)] }).sessions).toEqual([s(9, 1)]);
});

test("the name typed last wins, and a device without one does not erase it", () => {
  const named = (value: string, at: string) => ({ ...empty, name: { value, at } });
  expect(mergeSnapshots(named("Ana", "2026-03-02"), named("Maria", "2026-03-01")).name?.value).toBe("Ana");
  expect(mergeSnapshots(empty, named("Maria", "2026-03-01")).name?.value).toBe("Maria");
});

test("the review schedule after a merge is what one device would have reached alone", () => {
  const all = [attempt("a", 1), attempt("b", 2), attempt("c", 5, { result: "wrong" }), attempt("d", 6), attempt("e", 6, { result: "skipped" })];
  let alone;
  for (const a of all.slice(0, 4)) alone = schedule(alone, "x", "read", a.result as "correct", a.date);
  expect(rebuildItems({ ...empty, attempts: [all[3], all[1], all[4], all[0], all[2]] })).toEqual([alone]);
});

test("progress from before answers were kept is the starting point", () => {
  const old = { itemId: "x", skill: "read" as const, box: 3 as const, due: "2026-03-09", seen: 9, correct: 8, asOf: "2026-03-04T00:00:00.000Z" };
  const [item] = rebuildItems({ ...empty, baseline: [old], attempts: [attempt("already counted", 3), attempt("new", 10)] });
  expect(item).toEqual({ itemId: "x", skill: "read", box: 4, due: "2026-03-24", seen: 10, correct: 9 });
});
