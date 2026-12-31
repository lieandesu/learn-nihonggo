import { expect, test } from "vitest";
import { items, lessons, shop } from "../content";
import strokes from "../content/strokes.json";
import { convertKana, matchReading, matchTyped } from "./match";
import type { Item } from "../types";
import { buildCheck, lessonStatus, missed, nextLesson, passed, score } from "./check";

const inLesson = (n: number) => items.filter(i => i.lesson === n);

test.each([1, 2, 3, 4, 5])("lesson %i check has 8 different questions, half of them recall, covering every phrase", n => {
  const qs = buildCheck(inLesson(n), items, () => true);
  expect(qs).toHaveLength(8);
  expect(qs.filter(q => q.kind === "type" || q.kind === "dictation").length).toBeGreaterThanOrEqual(4);
  expect(new Set(qs.map(q => q.kind + q.item.id)).size).toBe(8);
  expect(new Set(qs.map(q => q.item.id)).size).toBe(inLesson(n).length);
  expect(new Set(qs.map(q => q.id)).size).toBe(8);
});

test("a six-phrase lesson is fully covered", () => {
  const six = items.slice(0, 6);
  expect(new Set(buildCheck(six, items, () => true).map(q => q.item.id)).size).toBe(6);
});

test("choice questions offer four different answers including the right one", () => {
  for (const q of buildCheck(inLesson(5), items, () => true)) {
    if (q.kind === "type" || q.kind === "dictation") continue;
    expect(new Set(q.options).size).toBe(4);
    expect(q.options).toContain(q.item.en);
  }
});

test("without sound there are no listening questions", () => {
  const qs = buildCheck(inLesson(5), items, () => false);
  expect(qs).toHaveLength(8);
  expect(new Set(qs.map(q => q.kind))).toEqual(new Set(["type", "read"]));
});

test("only unaided answers count, and 80% passes", () => {
  expect(score(["correct", "correct", "correct", "correct", "wrong"])).toBe(0.8);
  expect(passed(0.8)).toBe(true);
  expect(passed(6 / 8)).toBe(false);
  expect(score(["correct", "hinted"])).toBe(0.5);
});

test("another round repeats only the missed questions", () => {
  const qs = buildCheck(inLesson(1), items, () => true);
  const outcomes = Object.fromEntries(qs.map(q => [q.id, "correct" as const]));
  expect(missed(qs, outcomes)).toEqual([]);
  expect(missed(qs, { ...outcomes, 2: "hinted", 5: "wrong" }).map(q => q.id).sort()).toEqual([2, 5]);
});

test("lessons unlock one at a time", () => {
  const done = (id: string) => ({ lessonId: id, status: "done" as const, bestScore: 1 });
  const all = (states: Parameters<typeof lessonStatus>[2]) => lessons.map(l => lessonStatus(l, lessons, states));
  expect(lessons).toHaveLength(110);
  for (let n = 0; n < lessons.length; n++) {
    const states = lessons.slice(0, n).map(l => done(l.id));
    expect(all(states)).toEqual([...Array(n).fill("done"), "open", ...Array(109 - n).fill("locked")]);
    expect(nextLesson(lessons, states)?.number).toBe(n + 1);
  }
  expect(nextLesson(lessons, [])?.number).toBe(1);
  expect(nextLesson(lessons, [done("s1-l01"), { lessonId: "s1-l02", status: "open", bestScore: 0.5 }])?.number).toBe(2);
  expect(nextLesson(lessons, lessons.map(l => done(l.id)))).toBeUndefined();
});

test("content is well formed", () => {
  expect(items.find(i => i.id === shop.ask.id)?.jp).toBe(shop.ask.jp);
  expect(new Set(items.map((i: Item) => i.id)).size).toBe(items.length);
  for (const i of items) {
    expect(i.accept).toContain(i.jp);
    expect(i.note.toLowerCase()).not.toContain(i.en.toLowerCase().replace("[name]", "\0"));
  }
  for (const l of lessons) {
    expect(l.pattern.options[l.pattern.answer]).toBeDefined();
    expect(inLesson(l.number).length).toBeGreaterThanOrEqual(3);
  }
});

test("each check covers the lesson and uses distinct prompts and valid choices", () => {
  for (const lesson of lessons) {
    const cards = inLesson(lesson.number);
    const questions = buildCheck(cards, items, () => true);
    expect(new Set(questions.map(q => q.id)).size).toBe(questions.length);
    for (const card of cards) expect(questions.some(q => q.item === card), card.id).toBe(true);
    for (const q of questions) {
      if (q.kind === "build") {
        expect([...q.options].sort()).toEqual(q.item.jp.split(" ").sort());
        expect(q.options.join(" ")).not.toBe(q.item.jp);
      } else if (q.kind === "speak") {
        expect(q.options).toHaveLength(3);
        expect(q.options).not.toContain(q.item.jp);
      } else if (q.options.length) {
        expect(new Set(q.options).size).toBe(4);
        expect(q.options).toContain(q.kind === "hearKana" ? q.item.jp : q.item.en);
      }
    }
  }
});

test("checkpoints draw from earlier lessons", () => {
  const speak = buildCheck(inLesson(15), items, () => true);
  expect(speak.filter(q => q.kind === "speak")).toHaveLength(12);
  expect(speak.filter(q => q.kind === "listen")).toHaveLength(8);
  expect(new Set(speak.map(q => q.item.jp)).size).toBe(20);
  const read = buildCheck(inLesson(39), items, () => true);
  expect(read.filter(q => q.item.jp.length === 1)).toHaveLength(30);
  expect(read.filter(q => q.item.jp.length > 1)).toHaveLength(10);
});

test("script checks accept the taught readings and cover every handwritten character", () => {
  for (const card of items) {
    if (card.stage === 2) {
      expect(matchReading(card.romaji, card), card.jp).toBe(true);
      expect(matchReading(card.jp, card), card.jp).toBe(false);
    } else if (card.stage === 3) {
      if (card.lesson >= 48) expect(convertKana(card.romaji, /^[ァ-ヿ]/.test(card.jp))).toBe(card.jp);
      for (const char of card.jp) expect(Object.hasOwn(strokes, char), char).toBe(true);
    }
  }
  expect(matchReading("kite", inLesson(27)[1])).toBe(false);
  expect(matchReading("obasan", inLesson(29)[1])).toBe(false);
});

test("only the phrases that have sound get listening questions", () => {
  const silent = inLesson(3)[1];
  for (let i = 0; i < 20; i++) {
    const listening = buildCheck(inLesson(3), items, x => x !== silent).filter(q => q.kind === "listen" || q.kind === "dictation");
    expect(listening.map(q => q.item)).not.toContain(silent);
  }
});

test("speaking checks mix all four kinds of question, and which phrase gets which kind varies", () => {
  for (const n of [1, 3, 6]) {
    const rounds = Array.from({ length: 30 }, () => buildCheck(inLesson(n), items, () => true));
    for (const qs of rounds) expect(new Set(qs.map(q => q.kind))).toEqual(new Set(["type", "dictation", "listen", "read"]));
    expect(new Set(rounds.map(qs => qs.find(q => q.kind === "dictation")!.item.id)).size).toBeGreaterThan(1);
  }
});

test("listening is not always at the end of a reading check", () => {
  const lastKinds = Array.from({ length: 60 }, () => buildCheck(inLesson(17), items, () => true).at(-1)!.kind);
  expect(new Set(lastKinds)).toEqual(new Set(["decode", "hearKana"]));
});

test("the Elementary checkpoints ask what the study plan promises", () => {
  const kinds = (n: number) => buildCheck(inLesson(n), items, () => true).map(q => q.kind);
  const count = (n: number, kind: string) => kinds(n).filter(k => k === kind).length;
  expect([count(54, "draw"), count(54, "dictation")]).toEqual([15, 5]);
  expect([count(72, "build") + count(72, "type"), count(72, "listen")]).toEqual([12, 4]);
  expect(count(79, "read")).toBe(25);
  expect(kinds(110)).toHaveLength(16);
  expect(new Set(["speak", "listen", "read"].map(k => count(110, k)))).toEqual(new Set([4]));
});

test("a sentence is accepted in kana, kanji, romaji and with wo for を", () => {
  for (const i of items.filter(i => i.stage === 4)) for (const typed of [i.jp, i.romaji, ...i.accept]) expect(matchTyped(typed, i), typed).toBe(true);
  const [bread] = inLesson(58);
  expect(matchTyped("pan wo tabemasu", bread)).toBe(true);
  expect(matchTyped("たべます パンを", bread)).toBe(false);
});
