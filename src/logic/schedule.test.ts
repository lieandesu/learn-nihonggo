import { expect, test } from "vitest";
import type { ItemProgress } from "../types";
import { addDays, isMastered, localDate, schedule } from "./schedule";

const at = (box: ItemProgress["box"], due = "2026-03-10"): ItemProgress =>
  ({ itemId: "x", skill: "read", box, due, seen: 4, correct: 3 });
const today = "2026-03-10";

test("localDate uses the local calendar day, even just after midnight and just before it", () => {
  expect(localDate(new Date(2026, 0, 5, 0, 1))).toBe("2026-01-05");
  expect(localDate(new Date(2026, 0, 5, 23, 59))).toBe("2026-01-05");
});

test("addDays crosses months and leap days", () => {
  expect(addDays("2026-12-30", 3)).toBe("2027-01-02");
  expect(addDays("2028-02-28", 1)).toBe("2028-02-29");
});

test("a new item enters box 1, due tomorrow", () => {
  expect(schedule(undefined, "x", "read", "correct", today))
    .toEqual({ itemId: "x", skill: "read", box: 1, due: "2026-03-11", seen: 1, correct: 1 });
});

test.each([[1, 2, "2026-03-13"], [2, 3, "2026-03-17"], [3, 4, "2026-03-24"], [4, 5, "2026-04-09"], [5, 5, "2026-04-09"]] as const)(
  "a due item answered correctly in box %i moves to box %i", (from, to, due) => {
    expect(schedule(at(from), "x", "read", "correct", today)).toMatchObject({ box: to, due, seen: 5, correct: 4 });
  });

test("correct after a hint stays in its box and does not count as correct", () => {
  expect(schedule(at(3), "x", "read", "hinted", today)).toMatchObject({ box: 3, due: "2026-03-17", seen: 5, correct: 3 });
});

test("wrong goes back to box 1", () => {
  expect(schedule(at(5, "2026-04-01"), "x", "read", "wrong", today)).toMatchObject({ box: 1, due: "2026-03-11" });
});

test("extra practice before the due date does not move an item up or postpone it", () => {
  expect(schedule(at(2, "2026-03-12"), "x", "read", "correct", today)).toMatchObject({ box: 2, due: "2026-03-12", seen: 5 });
});

const reviewed = new Set(["x"]);
test("mastered means box 4 or above", () => {
  expect([3, 4, 5].map(b => isMastered(at(b as 3 | 4 | 5), reviewed))).toEqual([false, true, true]);
});

test("self-rated speaking and unreviewed content are never called mastered", () => {
  expect(isMastered({ ...at(5), skill: "speak" }, reviewed)).toBe(false);
  expect(isMastered(at(5), new Set())).toBe(false);
});
