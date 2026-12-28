import { toHiragana } from "wanakana";
import type { Item } from "../types";

const normalise = (s: string) =>
  toHiragana(s.normalize("NFKC").toLowerCase().replace(/[^\p{L}\p{M}\p{N}\s']/gu, "")).replace(/[\s']/g, "");

/** True if the typed romaji or Japanese is this phrase. `[name]` in a phrase stands for any name. */
export function matchTyped(typed: string, item: Item) {
  const said = normalise(typed);
  // Romaji is compared too: は, へ and を sound different from how they are spelled.
  return [...item.accept, item.romaji].some(a =>
    new RegExp(`^${a.split("[name]").map(normalise).join(".+")}$`).test(said));
}
