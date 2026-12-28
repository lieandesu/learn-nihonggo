import type { ItemProgress, LessonState, SessionLog, Snapshot } from "../types";
import { schedule } from "./schedule";

/** The union of two lists. Where both have an entry, `better` says whether the second one replaces the first. */
function union<T>(a: T[], b: T[], key: (x: T) => string, better: (x: T, y: T) => boolean) {
  const all = new Map(a.map(x => [key(x), x]));
  for (const y of b) {
    const x = all.get(key(y));
    if (!x || better(x, y)) all.set(key(y), y);
  }
  return [...all.values()].sort((x, y) => (key(x) < key(y) ? -1 : 1));
}

const itemKey = (i: ItemProgress) => `${i.itemId}|${i.skill}`;

/** Every rule here gives the same answer whichever device merges first, so devices always end up equal. */
export function mergeSnapshots(a: Snapshot, b: Snapshot): Snapshot {
  const name = [a.name, b.name].filter(n => n !== undefined).sort((x, y) => (x.at + x.value < y.at + y.value ? 1 : -1))[0];
  return {
    format: 1,
    attempts: union(a.attempts, b.attempts, x => x.id, () => false), // an answer never changes
    baseline: union(a.baseline, b.baseline, itemKey, (x, y) => y.seen > x.seen || (y.seen === x.seen && y.asOf > x.asOf)),
    sessions: union<SessionLog>(a.sessions, b.sessions, x => x.id, (x, y) => y.minutes > x.minutes || (y.minutes === x.minutes && y.score > x.score)),
    lessons: union<LessonState>(a.lessons, b.lessons, x => x.lessonId, (x, y) => y.bestScore > x.bestScore),
    ...(name && { name }),
  };
}

/** The review schedule, worked out again from the answers in the order they were given. */
export function rebuildItems({ attempts, baseline }: Snapshot): ItemProgress[] {
  const items = new Map<string, ItemProgress>();
  const asOf = new Map<string, string>();
  for (const b of baseline) {
    const { asOf: at, ...item } = b;
    items.set(itemKey(b), item);
    asOf.set(itemKey(b), at);
  }
  for (const { itemId, skill, result, date, at } of [...attempts].sort((x, y) => (x.at + x.id < y.at + y.id ? -1 : 1))) {
    if (result !== "correct" && result !== "hinted" && result !== "wrong") continue;
    const key = `${itemId}|${skill}`;
    if (at <= (asOf.get(key) ?? "")) continue;
    items.set(key, schedule(items.get(key), itemId, skill, result, date));
  }
  return [...items.values()];
}
