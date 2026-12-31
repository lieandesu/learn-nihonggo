import { expect, test } from "vitest";
import { items, shop } from "../content";
import type { Attempt, ItemProgress, Skill } from "../types";
import { SKILL } from "./check";
import { buildReview, dueItems, REVIEW_SIZE } from "./review";

const today = "2026-03-10";
const learnt = (itemId: string, due: string, skill: Skill = "read"): ItemProgress => ({ itemId, skill, box: 1, due, seen: 1, correct: 1 });
const lesson = (n: number) => items.filter(i => i.lesson === n);

test("only what is due comes back, longest overdue first", () => {
  const progress = [learnt("s1-l01-p01", today), learnt("s1-l01-p02", "2026-03-11"), learnt("s1-l01-p03", "2026-03-02")];
  expect(dueItems(progress, [], items, today).map(p => p.itemId)).toEqual(["s1-l01-p03", "s1-l01-p01"]);
});

test("prices stay in the shop", () => {
  expect(dueItems([learnt(shop.prices[0].id, today, "listen")], [], items, today)).toEqual([]);
});

test("a phrase that could not be said aloud waits until tomorrow", () => {
  const due = [learnt("s1-l06-p01", today, "speak"), learnt("s1-l06-p01", today, "listen")];
  const skipped = { itemId: "s1-l06-p01", skill: "speak", date: today, source: "none" } as Attempt;
  expect(dueItems(due, [skipped], items, today).map(p => p.skill)).toEqual(["listen"]);
  expect(dueItems(due, [skipped], items, "2026-03-11")).toHaveLength(2);
});

test("a round has at most twenty questions", () => {
  const due = items.slice(0, 50).map(i => learnt(i.id, today));
  const qs = buildReview(due, items);
  expect(qs).toHaveLength(REVIEW_SIZE);
  expect(new Set(qs.map(q => q.id)).size).toBe(REVIEW_SIZE);
});

test("every phrase can be asked for each skill it is taught in, and the answer moves that same skill", () => {
  const taught: Record<number, Skill[]> = { 1: ["speak", "listen", "read", "write"], 2: ["listen", "read"], 3: ["write"], 4: ["speak", "listen", "read", "write"] };
  for (const item of items) for (const skill of taught[item.stage]) {
    const [q] = buildReview([learnt(item.id, today, skill)], items);
    expect(SKILL[q.kind], `${item.id} ${skill}`).toBe(skill);
    if (q.kind === "speak") expect(q.options).not.toContain(item.jp);
    else if (q.kind === "build") expect(q.options.length).toBeGreaterThan(2);
    else if (q.options.length) {
      expect(new Set(q.options).size, item.id).toBeGreaterThanOrEqual(3);
      expect(q.options).toContain(q.kind === "hearKana" ? item.jp : item.en);
    }
  }
});

test("a round mixes lessons together", () => {
  const due = [...lesson(1), ...lesson(2)].map(i => learnt(i.id, today));
  const orders = new Set(Array.from({ length: 10 }, () => buildReview(due, items).map(q => q.item.id).join()));
  expect(orders.size).toBeGreaterThan(1);
});
