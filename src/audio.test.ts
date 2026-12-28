import { existsSync, statSync } from "node:fs";
import { beforeAll, expect, test, vi } from "vitest";
import { items, shop } from "./content";
import manifest from "./content/audio.json";

let hasSound: typeof import("./audio").hasSound;
beforeAll(async () => {
  vi.stubGlobal("window", {}); // a computer with no speech voices at all
  ({ hasSound } = await import("./audio"));
});

test("every phrase and every price from both shopkeepers has a bundled clip", () => {
  for (const i of [...items, shop.ask]) expect(hasSound(i.jp.replace("[name]", "Maria")), i.jp).toBe(true);
  for (const p of shop.prices) for (const who of ["shopkeeper-1", "shopkeeper-2"]) expect(hasSound(p.jp, who), `${who} ${p.jp}`).toBe(true);
});

test("a clip by one speaker is not offered as another's", () => {
  expect(hasSound(shop.prices[0].jp)).toBe(false);
  expect(hasSound("わたしはAnaです")).toBe(false);
});

test("every clip in the list is on disk and not empty", () => {
  for (const c of manifest.clips) {
    const file = `public/audio/${c.file}`;
    expect(existsSync(file) && statSync(file).size > 1000, file).toBe(true);
  }
});
