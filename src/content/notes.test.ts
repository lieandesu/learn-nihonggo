import { expect, test } from "vitest";
import { toHiragana } from "wanakana";
import { lessons } from ".";
import { notes, topics } from "./notes";

test("every lesson has notes and sits under exactly one topic", () => {
  const numbers = lessons.map(l => l.number);
  expect(topics.flatMap(t => t.lessons).sort((a, b) => a - b)).toEqual(numbers);
  for (const n of numbers) expect(notes[n]?.text.length, `lesson ${n}`).toBeGreaterThan(1);
});

test("the romaji of every extra example says what the Japanese says", () => {
  // は, へ and を are pronounced wa, e and o when they are particles.
  const sound = (s: string) => toHiragana(s.replace(/[^\p{L}\p{M}'ー ]/gu, "")).replace(/[' ]/g, "")
    .replaceAll("は", "わ").replaceAll("へ", "え").replaceAll("を", "お")
    .replace(/([おこそとのほもよろごぞどぼぽょ])お/gu, "$1う"); // a long o in katakana comes out as either
  for (const [n, { more }] of Object.entries(notes)) for (const [jp, romaji] of more)
    expect.soft(sound(romaji), `lesson ${n}: ${jp}`).toBe(sound(jp));
});
