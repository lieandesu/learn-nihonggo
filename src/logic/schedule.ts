import type { ItemProgress, Outcome, Skill } from "../types";

const DAYS = { 1: 1, 2: 3, 3: 7, 4: 14, 5: 30 };

// The Swedish date format is YYYY-MM-DD, in local time.
export const localDate = (d = new Date()) => d.toLocaleDateString("sv-SE");

export function addDays(date: string, days: number) {
  const [y, m, d] = date.split("-").map(Number);
  return localDate(new Date(y, m - 1, d + days));
}

export function schedule(
  prev: ItemProgress | undefined, itemId: string, skill: Skill, outcome: Outcome, today: string,
): ItemProgress {
  const seen = (prev?.seen ?? 0) + 1;
  const correct = (prev?.correct ?? 0) + (outcome === "correct" ? 1 : 0);
  if (!prev || outcome === "wrong") return { itemId, skill, box: 1, due: addDays(today, DAYS[1]), seen, correct };
  // Repeating a lesson five times in one evening must not make its items look mastered.
  if (prev.due > today) return { ...prev, seen, correct };
  const box = outcome === "correct" ? (Math.min(prev.box + 1, 5) as ItemProgress["box"]) : prev.box;
  return { ...prev, box, due: addDays(today, DAYS[box]), seen, correct };
}

// Speaking is only self-rated so far, and unreviewed Japanese may be wrong, so neither can count as mastered.
export const isMastered = (p: ItemProgress, reviewed: Set<string>) =>
  p.box >= 4 && p.skill !== "speak" && reviewed.has(p.itemId);
