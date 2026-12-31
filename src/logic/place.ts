import type { Item, Outcome } from "../types";
import type { Question } from "./check";

/** Where the learner is in a lesson, so closing it loses nothing. Kept on this device only. */
export interface Place {
  step: number;
  reached: number;
  questions: Question[];
  round: Question[];
  at: number;
  outcomes: Record<number, Outcome>;
  signature: string;
  drink: string;
  draft: string; // what they wrote in the "your turn" step
}

const key = (lessonId: string) => `nihongo-coach:place:${lessonId}`;

export function savePlace(lessonId: string, { questions, round, ...rest }: Place) {
  const saved = { ...rest, questions: questions.map(q => ({ ...q, item: q.item.id })), round: round.map(q => q.id) };
  try { localStorage.setItem(key(lessonId), JSON.stringify(saved)); }
  catch { /* Without storage the lesson still works, but starts again next time. */ }
}

export function clearPlace(lessonId: string) {
  try { localStorage.removeItem(key(lessonId)); }
  catch { /* Nothing was stored either. */ }
}

/** The saved place, or undefined if there is none or an update has changed the lesson since. */
export function loadPlace(lessonId: string, items: Item[], steps: number): Place | undefined {
  try {
    const saved = JSON.parse(localStorage.getItem(key(lessonId)) ?? "null");
    if (!saved || !(saved.step >= 0 && saved.step <= steps && saved.reached >= 0 && saved.reached < steps)) return;
    const questions: Question[] = saved.questions.map((q: { item: string }) => ({ ...q, item: items.find(i => i.id === q.item) }));
    const round: Question[] = saved.round.map((id: number) => questions.find(q => q.id === id));
    if ([...questions.map(q => q.item), ...round].includes(undefined as never)) return;
    if (saved.step === steps && !(round.length && saved.at >= 0 && saved.at <= round.length)) return;
    return { ...saved, questions, round };
  } catch { /* Unreadable, so start the lesson from the beginning. */ }
}
