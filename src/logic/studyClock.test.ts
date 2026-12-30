import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { createStudyClock, formatTime } from "./studyClock";

const page = Object.assign(new EventTarget(), { hidden: false });
function hide(hidden: boolean) {
  page.hidden = hidden;
  page.dispatchEvent(new Event("visibilitychange"));
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date", "performance", "setTimeout", "clearTimeout"] });
  vi.setSystemTime(new Date(2026, 5, 12, 10));
  page.hidden = false;
  vi.stubGlobal("document", page);
  const storage = new Map<string, string>();
  vi.stubGlobal("localStorage", {
    getItem: (key: string) => storage.get(key) ?? null,
    setItem: (key: string, value: string) => storage.set(key, value),
  });
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

test("a hidden tab pauses instantly and resumes without losing fractional seconds", () => {
  const clock = createStudyClock();
  const stop = clock.subscribe(vi.fn(), true);
  vi.advanceTimersByTime(1750);
  hide(true);
  vi.advanceTimersByTime(180_000);
  expect(clock.elapsed()).toBe(1750);
  expect(clock.seconds()).toBe(1);
  hide(false);
  vi.advanceTimersByTime(250);
  expect(clock.seconds()).toBe(2);
  stop();
  expect(vi.getTimerCount()).toBe(0);
});

test("a lesson opened in the background waits for the tab to become visible", () => {
  hide(true);
  const clock = createStudyClock();
  const stop = clock.subscribe(vi.fn(), true);
  vi.advanceTimersByTime(5000);
  expect(clock.elapsed()).toBe(0);
  hide(false);
  vi.advanceTimersByTime(1000);
  expect(clock.seconds()).toBe(1);
  stop();
});

test("a whiteboard over a lesson counts once, and home and results add no time", () => {
  const clock = createStudyClock();
  const home = clock.subscribe(vi.fn(), false);
  vi.advanceTimersByTime(2000);
  const lesson = clock.subscribe(vi.fn(), true);
  vi.advanceTimersByTime(1500);
  const board = clock.subscribe(vi.fn(), true);
  vi.advanceTimersByTime(5000);
  board();
  vi.advanceTimersByTime(500);
  lesson();
  vi.advanceTimersByTime(5000);
  expect(clock.elapsed()).toBe(7000);
  home();
  const restored = createStudyClock();
  const stop = restored.subscribe(vi.fn(), true);
  vi.advanceTimersByTime(1000);
  expect(restored.seconds()).toBe(8);
  expect(restored.elapsed()).toBe(1000);
  stop();
});

test("midnight resets the daily total but preserves lesson duration", () => {
  vi.setSystemTime(new Date(2026, 5, 12, 23, 59, 58, 500));
  const clock = createStudyClock();
  const stop = clock.subscribe(vi.fn(), true);
  vi.advanceTimersByTime(3500);
  expect(clock.seconds()).toBe(2);
  expect(clock.elapsed()).toBe(3500);
  stop();
});

test("the display includes hours", () => {
  expect(formatTime(0)).toBe("00:00:00");
  expect(formatTime(3665)).toBe("01:01:05");
});

test("a laptop asleep in the middle of a lesson is not studying", () => {
  const clock = createStudyClock();
  const stop = clock.subscribe(vi.fn(), true);
  vi.advanceTimersByTime(2000);
  const awake = performance.now();
  vi.spyOn(performance, "now").mockReturnValue(awake + 8 * 3_600_000);
  hide(false);
  expect(clock.elapsed()).toBeLessThanOrEqual(7000);
  expect(clock.seconds()).toBeLessThanOrEqual(7);
  vi.mocked(performance.now).mockRestore();
  stop();
});
