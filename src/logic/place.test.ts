import { beforeEach, expect, test, vi } from "vitest";
import { items } from "../content";
import { buildCheck } from "./check";
import { clearPlace, loadPlace, savePlace, type Place } from "./place";

const store = new Map<string, string>();
beforeEach(() => {
  store.clear();
  vi.stubGlobal("localStorage", {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => store.set(k, v),
    removeItem: (k: string) => store.delete(k),
  });
});
const start: Place = { step: 3, reached: 4, questions: [], round: [], at: 0, outcomes: {}, signature: "", drink: "", draft: "" };

test("a place among the cards comes back, for that lesson only", () => {
  savePlace("s1-l01", start);
  expect(loadPlace("s1-l01", items, 6)).toEqual(start);
  expect(loadPlace("s1-l02", items, 6)).toBeUndefined();
  clearPlace("s1-l01");
  expect(loadPlace("s1-l01", items, 6)).toBeUndefined();
});

test("a half-finished retry comes back with the same questions, order and answers", () => {
  const questions = buildCheck(items.filter(i => i.lesson === 1), items, () => true);
  const place: Place = { ...start, step: 6, reached: 5, questions, round: [questions[5], questions[2]], at: 1, outcomes: { 2: "wrong", 5: "correct" } };
  savePlace("s1-l01", place);
  expect(loadPlace("s1-l01", items, 6)).toEqual(place);
});

test("a place that no longer fits the lesson is ignored", () => {
  const questions = buildCheck(items.filter(i => i.lesson === 1), items, () => true);
  savePlace("s1-l01", { ...start, step: 6, questions, round: questions });
  expect(loadPlace("s1-l01", items.slice(1), 6)).toBeUndefined();
  expect(loadPlace("s1-l01", items, 5)).toBeUndefined();
  store.set("nihongo-coach:place:s1-l01", "{broken");
  expect(loadPlace("s1-l01", items, 6)).toBeUndefined();
});
