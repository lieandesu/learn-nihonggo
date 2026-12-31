import { expect, test } from "vitest";
import { toHiragana } from "wanakana";
import { items, lessons } from ".";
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
  for (const i of items.filter(i => i.stage === 4)) expect.soft(sound(i.romaji), i.id).toBe(sound(i.accept[0]));
  for (const [n, { more }] of Object.entries(notes)) for (const [jp, romaji] of more) if (!/[一-龯]/.test(jp)) // kanji can't be converted
    expect.soft(sound(romaji), `lesson ${n}: ${jp}`).toBe(sound(jp));
});
