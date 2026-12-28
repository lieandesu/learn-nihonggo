import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { MAX_SECONDS, problemOf, startRecording } from "./recorder";

class Track extends EventTarget { live = true; stop() { this.live = false; } unplug() { this.live = false; this.dispatchEvent(new Event("ended")); } }
class FakeRecorder extends EventTarget {
  static last: FakeRecorder;
  static isTypeSupported = (t: string) => t === "audio/mp4";
  state = "inactive"; mimeType: string;
  constructor(_s: unknown, o?: { mimeType?: string }) { super(); this.mimeType = o?.mimeType ?? ""; FakeRecorder.last = this; }
  start() { this.state = "recording"; }
  stop() {
    if (this.state === "inactive") throw new DOMException("not recording", "InvalidStateError");
    this.state = "inactive";
    queueMicrotask(() => {
      this.dispatchEvent(Object.assign(new Event("dataavailable"), { data: new Blob(["sound"]) }));
      this.dispatchEvent(new Event("stop"));
    });
  }
}

let track: Track;
let getUserMedia: ReturnType<typeof vi.fn>;
beforeEach(() => {
  track = new Track();
  getUserMedia = vi.fn(async () => ({ getTracks: () => [track] }));
  vi.stubGlobal("navigator", { mediaDevices: { getUserMedia } });
  vi.stubGlobal("MediaRecorder", FakeRecorder);
});
afterEach(() => { vi.unstubAllGlobals(); vi.useRealTimers(); });

test("stopping gives a playable take in a supported format and releases the microphone", async () => {
  const rec = await startRecording(new AbortController().signal);
  expect(track.live).toBe(true);
  rec.stop();
  const take = await rec.done;
  expect(take?.blob.size).toBe(5);
  expect(take?.blob.type).toBe("audio/mp4");
  expect(take?.interrupted).toBe(false);
  expect(track.live).toBe(false);
});

test("cancelling gives no take and releases the microphone", async () => {
  const ac = new AbortController();
  const rec = await startRecording(ac.signal);
  ac.abort();
  expect(await rec.done).toBeNull();
  expect(track.live).toBe(false);
});

test("leaving while the permission question is open releases the microphone if it is then granted", async () => {
  let grant!: (s: unknown) => void;
  getUserMedia.mockReturnValue(new Promise(r => { grant = r; }));
  const ac = new AbortController();
  const starting = startRecording(ac.signal);
  ac.abort();
  grant({ getTracks: () => [track] });
  await expect(starting).rejects.toThrow();
  expect(track.live).toBe(false);
});

test("a microphone that is unplugged ends the take and says so", async () => {
  const rec = await startRecording(new AbortController().signal);
  track.unplug();
  expect(await rec.done).toMatchObject({ interrupted: true });
});

test("a forgotten recording stops by itself", async () => {
  vi.useFakeTimers();
  const rec = await startRecording(new AbortController().signal);
  await vi.advanceTimersByTimeAsync(MAX_SECONDS * 1000);
  expect(await rec.done).toMatchObject({ interrupted: false });
  expect(track.live).toBe(false);
});

test("a recorder that cannot start releases the microphone", async () => {
  vi.stubGlobal("MediaRecorder", class extends FakeRecorder { start() { throw new DOMException("x", "NotSupportedError"); } });
  await expect(startRecording(new AbortController().signal)).rejects.toThrow();
  expect(track.live).toBe(false);
});

test("each failure has its own reason", async () => {
  const named = (n: string) => problemOf(new DOMException("", n));
  expect([named("NotAllowedError"), named("NotFoundError"), named("NotReadableError")]).toEqual(["denied", "missing", "busy"]);
  vi.stubGlobal("navigator", {});
  await startRecording(new AbortController().signal).catch(e => expect(problemOf(e)).toBe("unsupported"));
  expect.assertions(2);
});
