import type { Item, Lesson, LessonState, Outcome, Skill } from "../types";

export type Kind = "type" | "build" | "dictation" | "listen" | "read" | "decode" | "hearKana" | "spell" | "draw" | "speak";
export interface Question { id: number; kind: Kind; item: Item; options: string[] }

export const SKILL: Record<Kind, Skill> = {
  type: "write", build: "write", dictation: "listen", listen: "listen", read: "read",
  decode: "read", hearKana: "listen", spell: "write", draw: "write", speak: "speak",
};

export function shuffle<T>(list: readonly T[]): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Recalling a phrase: putting a longer sentence in order, or typing a short one. The tiles never start out in the right order. */
export function recall(id: number, item: Item): Question {
  const tiles = item.jp.split(" ");
  if (tiles.length < 3) return { id, item, kind: "type", options: [] };
  let options: string[];
  do options = shuffle(tiles); while (options.join() === tiles.join());
  return { id, item, kind: "build", options };
}

/** The right meaning and three others, from the same lesson first, then from earlier ones. */
export function meaningOptions(item: Item, nearby: Item[], all: Item[]) {
  const earlier = all.filter(i => i.type === "phrase" && i.lesson < item.lesson);
  const others = [...shuffle(nearby), ...shuffle(earlier)].map(i => i.en).filter(en => en !== item.en);
  return shuffle([item.en, ...[...new Set(others)].slice(0, 3)]);
}

/** Four kana that sound different, the right one among them. */
export function kanaOptions(item: Item, nearby: Item[], all: Item[]) {
  const choices = new Map([[item.romaji, item.jp]]);
  for (const other of [...shuffle(nearby), ...shuffle(all.filter(i => i.stage === 2 && i.lesson <= item.lesson))]) {
    if (!choices.has(other.romaji)) choices.set(other.romaji, other.jp);
    if (choices.size === 4) break;
  }
  return shuffle([...choices.values()]);
}

function scriptCheck(cards: Item[], all: Item[], hasSound: (item: Item) => boolean): Question[] {
  const order = shuffle(cards);
  const others = all.filter(i => i.stage === 2 && i.lesson <= cards[0].lesson);
  if (cards[0].lesson === 39) {
    const symbols = shuffle(others.filter(i => i.jp.length === 1)).slice(0, 30);
    const words = shuffle(others.filter(i => i.jp.length > 1 && i.lesson < 39)).slice(0, 10 - cards.length);
    return shuffle([...symbols, ...words, ...cards]).map((item, id) => ({ id, item, kind: "decode", options: [] }));
  }
  const extra = cards[0].stage === 2 ? Math.min(4, cards.length) : 0;
  return shuffle(Array.from({ length: order.length + extra }, (_, id): Question => {
    const item = order[id % order.length];
    if (item.stage === 3) {
      const draw = item.lesson <= 47;
      return { id, item, kind: draw ? "draw" : "spell", options: [] };
    }
    if (id < order.length || !hasSound(item))
      return { id, item, kind: "decode", options: [] };
    return { id, item, kind: "hearKana", options: kanaOptions(item, cards, all) };
  }));
}

function speakingCheck(cards: Item[], all: Item[]): Question[] {
  // The last lesson repeats three earlier phrases. Keep one prompt per Japanese phrase.
  const pool = shuffle(all.filter(i => i.stage === 1 && i.lesson < 15 &&
    !i.jp.includes("[name]") && !cards.some(card => card.jp === i.jp)));
  const prompts = [...shuffle([...cards, ...pool.slice(0, 12 - cards.length)]), ...pool.slice(-8)];
  return prompts.map((item, id) => {
    const alternatives = shuffle(pool.filter(i => i !== item)).slice(0, 3);
    if (id < 12) return { id, item, kind: "speak", options: alternatives.map(i => i.jp) };
    return { id, item, kind: "listen", options: shuffle([item, ...alternatives]).map(i => i.en) };
  });
}

/** The four checkpoints of the Elementary stage look back over the lessons before them. */
function elementaryCheckpoint(cards: Item[], all: Item[], hasSound: (item: Item) => boolean): Question[] {
  const { lesson } = cards[0];
  const since = (first: number) => shuffle(all.filter(i => i.stage === 4 && i.lesson >= first && i.lesson < lesson));
  const choose = (id: number, item: Item, kind: "listen" | "read"): Question =>
    ({ id, item, kind: hasSound(item) ? kind : "read", options: meaningOptions(item, cards, all) });
  if (lesson === 54) {
    const kana = shuffle(all.filter(i => i.stage === 3 && i.jp.length === 1)).slice(0, 15);
    return shuffle([...kana, ...cards].map((item, id): Question => item.stage === 3 ? { id, item, kind: "draw", options: [] }
      : hasSound(item) ? { id, item, kind: "dictation", options: [] } : recall(id, item)));
  }
  if (lesson === 72) {
    const earlier = since(55).filter(i => i.jp.split(" ").length > 2);
    return shuffle([...cards, ...earlier.slice(0, 10)].map((item, id) => id < 12 ? recall(id, item) : choose(id, item, "listen")));
  }
  if (lesson === 79) return shuffle([...cards, ...since(73).slice(0, 19)].map((item, id) => choose(id, item, "read")));
  const pool = shuffle([...cards, ...since(80).slice(0, 11)]);
  return shuffle(pool.map((item, id): Question => {
    if (id % 4 === 0) return { id, item, kind: "speak", options: shuffle(pool.filter(i => i !== item)).slice(0, 3).map(i => i.jp) };
    return id % 4 === 1 ? recall(id, item) : choose(id, item, id % 4 === 2 ? "listen" : "read");
  }));
}

export function buildCheck(lessonItems: Item[], allItems: Item[], hasSound: (item: Item) => boolean): Question[] {
  if (lessonItems[0].lesson === 15) return speakingCheck(lessonItems, allItems);
  if ([54, 72, 79, 110].includes(lessonItems[0].lesson)) return elementaryCheckpoint(lessonItems, allItems, hasSound);
  if (lessonItems[0].type !== "phrase") return scriptCheck(lessonItems, allItems, hasSound);
  const order = shuffle(lessonItems);
  // Four to type, the rest to choose. Half of each are heard, and a phrase that comes round again changes kind.
  const kinds: Kind[] = Array.from({ length: Math.max(8, order.length) }, (_, i) => {
    const heard = (i % order.length + Math.floor(i / order.length)) % 2;
    return i < 4 ? heard ? "dictation" : "type" : heard ? "listen" : "read";
  });
  return shuffle(kinds.map((kind, id) => {
    const item = order[id % order.length];
    if (!hasSound(item)) kind = kind === "listen" ? "read" : kind === "dictation" ? "type" : kind;
    if (kind === "type") return recall(id, item);
    if (kind === "dictation") return { id, kind, item, options: [] };
    return { id, kind, item, options: meaningOptions(item, lessonItems, allItems) };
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
