import { expect, test } from "vitest";
import { items, lessons } from "../content";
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
  expect(all([])).toEqual(["open", "locked", "locked", "locked", "locked"]);
  expect(all([done("s1-l01")])).toEqual(["done", "open", "locked", "locked", "locked"]);
  expect(nextLesson(lessons, [])?.number).toBe(1);
  expect(nextLesson(lessons, [done("s1-l01"), { lessonId: "s1-l02", status: "open", bestScore: 0.5 }])?.number).toBe(2);
  expect(nextLesson(lessons, lessons.map(l => done(l.id)))).toBeUndefined();
});

test("content is well formed", () => {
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

test("only the phrases that have sound get listening questions", () => {
  const silent = inLesson(3)[1];
  for (let i = 0; i < 20; i++) {
    const listening = buildCheck(inLesson(3), items, x => x !== silent).filter(q => q.kind === "listen" || q.kind === "dictation");
    expect(listening.map(q => q.item)).not.toContain(silent);
  }
});
