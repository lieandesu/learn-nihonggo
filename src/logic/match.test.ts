import { expect, test } from "vitest";
import { items } from "../content";
import { matchTyped } from "./match";

const item = (romajiStart: string) => items.find(i => i.romaji.startsWith(romajiStart))!;

test.each(["ohayou gozaimasu", "Ohayou Gozaimasu!", "ohayougozaimasu", "おはようございます", "オハヨウゴザイマス", "お早うございます", "  ohayou　gozaimasu "])(
  "accepts %s", typed => expect(matchTyped(typed, item("ohayou"))).toBe(true));

test.each(["konnichiwa", "konnichiha", "こんにちは", "こんにちわ"])(
  "accepts %s, whether は is typed as it sounds or as it is spelled", typed => expect(matchTyped(typed, item("konnichiwa"))).toBe(true));

test.each(["", "   ", "?", "ohayou", "konbanwa"])(
  "rejects %j", typed => expect(matchTyped(typed, item("ohayou"))).toBe(false));

test("the name phrase accepts any name but needs one", () => {
  const me = item("watashi wa");
  expect(matchTyped("watashi wa Maria desu", me)).toBe(true);
  expect(matchTyped("わたしは マリア です", me)).toBe(true);
  expect(matchTyped("私はマリアです。", me)).toBe(true);
  expect(matchTyped("watashi wa desu", me)).toBe(false);
});
