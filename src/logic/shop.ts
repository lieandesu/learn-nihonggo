import type { Attempt, Outcome, PriceItem, Shop, Skill } from "../types";
import { shuffle } from "./check";

export const RATINGS = ["Matched", "Close", "Not yet"] as const;
export type Rating = (typeof RATINGS)[number];

/** The learner's own rating. It decides when to practise again, never whether the pronunciation was right. */
export const speakOutcome = (rating: Rating, help: number): Outcome =>
  rating === "Not yet" ? "wrong" : rating === "Close" || help ? "hinted" : "correct";

const latest = (attempts: Attempt[], itemId: string, skill: Skill) =>
  attempts.filter(a => a.itemId === itemId && a.skill === skill).reduce<Attempt | undefined>((x, y) => (x && x.at > y.at ? x : y), undefined);

/** Two different prices: ones misheard last time first, then ones never heard. */
export function pickPrices(prices: PriceItem[], attempts: Attempt[]) {
  const rank = (p: PriceItem) => {
    const last = latest(attempts, p.id, "listen");
    return !last ? 1 : last.result === "wrong" ? 0 : 2;
  };
  return shuffle(prices).sort((a, b) => rank(a) - rank(b)).slice(0, 2);
}

export const priceOptions = (price: PriceItem, prices: PriceItem[]) =>
  shuffle([price, ...shuffle(prices.filter(p => p !== price)).slice(0, 3)]).map(p => p.en);

/** Why the conversation is worth another go, in one sentence, or undefined if nothing is waiting. */
export function reviewReason(attempts: Attempt[], { ask, prices }: Shop) {
  const misheard = prices.find(p => latest(attempts, p.id, "listen")?.result === "wrong");
  if (misheard) return `You misheard ${misheard.en} last time. Hear it again.`;
  const said = latest(attempts, ask.id, "speak");
  if (said && said.result !== "correct" && said.result !== "hinted") return "You still have the question to say aloud.";
}
