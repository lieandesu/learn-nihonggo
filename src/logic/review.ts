import type { Attempt, Item, ItemProgress, Skill } from "../types";
import { kanaOptions, meaningOptions, recall, shuffle, type Kind, type Question } from "./check";

export const REVIEW_SIZE = 20;

/** What spaced review brings back today, longest overdue first. */
export const dueItems = (progress: ItemProgress[], attempts: Attempt[], all: Item[], today: string) => {
  const known = new Set(all.map(i => i.id)); // prices are reviewed in the shop instead
  // Someone who could not speak today is asked again tomorrow, not all day long.
  const tried = new Set(attempts.filter(a => a.date === today && a.skill === "speak" && a.source === "none").map(a => a.itemId));
  return progress.filter(p => p.due <= today && known.has(p.itemId) && !(p.skill === "speak" && tried.has(p.itemId)))
    .sort((a, b) => a.due.localeCompare(b.due) || a.box - b.box);
};

function kindFor({ stage, lesson, type }: Item, skill: Skill): Kind {
  if (skill === "speak") return "speak";
  if (type === "phrase") return skill === "write" ? "type" : skill === "read" ? "read" : shuffle<Kind>(["listen", "dictation"])[0];
  if (stage === 2) return skill === "listen" ? "hearKana" : "decode";
  return lesson <= 47 ? "draw" : "spell";
}

/** One question for each skill that is due, mixed across lessons. */
export const buildReview = (due: ItemProgress[], all: Item[]): Question[] =>
  shuffle(due.slice(0, REVIEW_SIZE)).map(({ itemId, skill }, id) => {
    const item = all.find(i => i.id === itemId)!;
    const kind = kindFor(item, skill);
    if (kind === "type") return recall(id, item);
    const nearby = all.filter(i => i.lesson === item.lesson);
    const options = kind === "listen" || kind === "read" ? meaningOptions(item, nearby, all)
      : kind === "hearKana" ? kanaOptions(item, nearby, all)
      : kind === "speak" ? shuffle([...new Set(all.filter(i => i.type === "phrase" && i.lesson <= item.lesson &&
          i.jp !== item.jp && !i.jp.includes("[name]")).map(i => i.jp))]).slice(0, 3)
      : [];
    return { id, kind, item, options };
  });
