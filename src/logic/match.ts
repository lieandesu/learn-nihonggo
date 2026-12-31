import { toHiragana, toKatakana } from "wanakana";
import type { Item } from "../types";

const normalise = (s: string) =>
  toHiragana(s.normalize("NFKC").toLowerCase().replace(/[^\p{L}\p{M}\p{N}\s']/gu, "")).replace(/[\s']/g, "").replaceAll("を", "お"); // they sound the same, and "wo" and "o" are both common

/** True if the typed romaji or Japanese is this phrase. `[name]` in a phrase stands for any name. */
export function matchTyped(typed: string, item: Item) {
  const said = normalise(typed);
  // Romaji is compared too: は, へ and を sound different from how they are spelled.
  return [...item.accept, item.romaji].some(a =>
    new RegExp(`^${a.split("[name]").map(normalise).join(".+")}$`).test(said));
}

export function matchReading(typed: string, item: Item) {
  const answer = typed.normalize("NFKC").toLowerCase().trim();
  if (!/^[a-z][a-z '-]*$/.test(answer)) return false;
  if (answer.replaceAll(" ", "") === item.romaji.replaceAll(" ", "")) return true;
  if (item.jp === "を" || item.jp === "ヲ") return answer === "o" || answer === "wo";
  return normalise(answer) === normalise(item.romaji) || toKatakana(answer) === item.jp;
}

export function convertKana(text: string, katakana: boolean) {
  const input = text.trim().toLowerCase().replaceAll("’", "'");
  return katakana ? toKatakana(input) : toHiragana(input);
}
