import type { Item, Lesson, LessonState, Outcome, Skill } from "../types";

export type Kind = "type" | "dictation" | "listen" | "read";
export interface Question { id: number; kind: Kind; item: Item; options: string[] }

export const SKILL: Record<Kind, Skill> = { type: "write", dictation: "listen", listen: "listen", read: "read" };

export function shuffle<T>(list: readonly T[]): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Eight questions: four need recall (type or dictation), four are multiple choice. */
export function buildCheck(lessonItems: Item[], allItems: Item[], hasSound: (item: Item) => boolean): Question[] {
  const typed = Math.min(4, lessonItems.length);
  const kinds: Kind[] = Array.from({ length: 8 }, (_, i) =>
    i < typed ? "type" : i < 4 ? "dictation" : i < 6 ? "listen" : "read");
  const order = shuffle(lessonItems);
  return shuffle(kinds.map((kind, id) => {
    const item = order[id % order.length];
    if (!hasSound(item)) kind = kind === "listen" ? "read" : kind === "dictation" ? "type" : kind;
    const others = [...shuffle(lessonItems), ...shuffle(allItems)].map(i => i.en).filter(en => en !== item.en);
    return { id, kind, item, options: shuffle([item.en, ...[...new Set(others)].slice(0, 3)]) };
  }));
}

export const score = (outcomes: Outcome[]) => outcomes.filter(o => o === "correct").length / outcomes.length;
export const passed = (s: number) => s >= 0.8;
export const missed = (questions: Question[], outcomes: Record<number, Outcome>) =>
  questions.filter(q => outcomes[q.id] !== "correct");

export function lessonStatus(lesson: Lesson, all: Lesson[], states: LessonState[]): LessonState["status"] {
  const done = (l: Lesson) => states.some(s => s.lessonId === l.id && s.status === "done");
  if (done(lesson)) return "done";
  const i = all.indexOf(lesson);
  return i === 0 || done(all[i - 1]) ? "open" : "locked";
}

export const nextLesson = (all: Lesson[], states: LessonState[]) =>
  all.find(l => lessonStatus(l, all, states) === "open");
