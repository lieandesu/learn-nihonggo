import { expect, test } from "vitest";
import { shop } from "../content";
import type { Attempt } from "../types";
import { pickPrices, priceOptions, reviewReason, speakOutcome } from "./shop";

const yen = (n: number) => shop.prices.find(p => p.yen === n)!;
let clock = 0;
const attempt = (a: Partial<Attempt>): Attempt => ({
  id: String(++clock), at: new Date(2026, 2, 1, 0, clock).toISOString(), date: "2026-03-01", timeZone: "Asia/Manila",
  itemId: "x", promptVersion: 1, skill: "listen", mode: "choice", help: 0, result: "correct", source: "checked", ...a,
});
const heard = (n: number, result: Attempt["result"]) => attempt({ itemId: yen(n).id, result });
const said = (result: Attempt["result"]) => attempt({ itemId: shop.ask.id, skill: "speak", mode: "recording", source: "self-rated", result });

test("the two prices differ, and a price missed last time comes back", () => {
  for (let i = 0; i < 50; i++) {
    const [a, b] = pickPrices(shop.prices, [heard(800, "wrong"), heard(300, "wrong"), heard(300, "correct")]);
    expect(a.yen).toBe(800);
    expect(b.yen).not.toBe(800);
    expect(b.yen).not.toBe(300); // heard correctly since, so unheard prices go first
  }
});

test("four different prices are offered, including the one that was said", () => {
  for (const p of shop.prices) {
    const o = priceOptions(p, shop.prices);
    expect(new Set(o).size).toBe(4);
    expect(o).toContain(p.en);
  }
});

test("a self-rating only counts as unaided when nothing was shown first", () => {
  expect(speakOutcome("Matched", 0)).toBe("correct");
  expect(speakOutcome("Matched", 1)).toBe("hinted");
  expect(speakOutcome("Close", 0)).toBe("hinted");
  expect(speakOutcome("Not yet", 0)).toBe("wrong");
});

test("a misheard price and an unspoken question ask for different practice", () => {
  expect(reviewReason([], shop)).toBeUndefined();
  expect(reviewReason([said("correct"), heard(300, "correct")], shop)).toBeUndefined();
  expect(reviewReason([said("correct"), heard(800, "wrong")], shop)).toContain("¥800");
  expect(reviewReason([said("skipped"), heard(300, "correct")], shop)).toContain("aloud");
  expect(reviewReason([said("unavailable"), said("correct")], shop)).toBeUndefined();
});
