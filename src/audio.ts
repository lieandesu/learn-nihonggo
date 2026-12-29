import { useEffect, useState } from "react";
import manifest from "./content/audio.json";

export const isSynthetic = Object.values(manifest.voices).some(v => v.synthetic);
const clipFor = (text: string, speaker = "teacher") =>
  manifest.clips.find(c => c.text === text && (c.speaker === speaker || (speaker === "teacher" && c.speaker === "kana")));

// Only voices installed on this computer: a remote one would send the text to an online service.
const localVoice = () =>
  window.speechSynthesis?.getVoices().find(v => v.localService && /^ja\b/i.test(v.lang.replace("_", "-")));

export const hasSound = (text: string, speaker?: string) => !!(clipFor(text, speaker) || localVoice());

// Clips are played from memory. Safari's sound player does not reliably read a page's offline copy, and phones
// refuse sound that starts long after the tap, so nothing should have to load first.
const inMemory = new Map<string, string>();
const urlOf = (file: string) => `${import.meta.env.BASE_URL}audio/${file}`;
export const loadClips = () => Promise.all(manifest.clips.map(async ({ file }) => {
  const res = await fetch(urlOf(file));
  if (!res.ok) throw new Error(`No clip at ${file}`);
  inMemory.set(file, URL.createObjectURL(await res.blob()));
}));

let playing: HTMLAudioElement | undefined;
export function stopSound() {
  playing?.pause();
  playing = undefined;
  window.speechSynthesis?.cancel();
}

/** Plays a bundled clip, or an installed voice for text that has none. Rejects if neither works. */
export async function play(text: string, { slow = false, speaker }: { slow?: boolean; speaker?: string } = {}) {
  stopSound();
  const clip = clipFor(text, speaker);
  if (clip) {
    const loaded = inMemory.get(clip.file);
    return loaded ? playUrl(loaded, slow).catch(() => playUrl(urlOf(clip.file), slow)) : playUrl(urlOf(clip.file), slow);
  }
  const voice = localVoice();
  if (!voice) throw new Error(`No sound for ${text}`);
  const u = new SpeechSynthesisUtterance(text);
  u.voice = voice;
  u.lang = "ja-JP";
  u.rate = slow ? 0.6 : 1;
  speechSynthesis.speak(u);
}

export async function playUrl(url: string, slow = false) {
  stopSound();
  const audio = (playing = new Audio(url));
  audio.preservesPitch = true;
  audio.playbackRate = slow ? 0.7 : 1;
  try {
    await audio.play();
  } catch (e) {
    if ((e as Error).name !== "AbortError") throw e; // aborted only means another sound started first
  }
}

/** True once an installed Japanese voice is found. Voices load late, so this can change after a moment. */
export function useLocalVoice() {
  const [has, setHas] = useState(() => !!localVoice());
  useEffect(() => {
    const check = () => setHas(!!localVoice());
    check();
    window.speechSynthesis?.addEventListener("voiceschanged", check);
    return () => window.speechSynthesis?.removeEventListener("voiceschanged", check);
  }, []);
  return has;
}
