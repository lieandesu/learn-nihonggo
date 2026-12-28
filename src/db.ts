import Dexie, { type Table } from "dexie";
import { passed } from "./logic/check";
import { mergeSnapshots, rebuildItems } from "./logic/merge";
import { localDate, schedule } from "./logic/schedule";
import type { Attempt, Baseline, ItemProgress, LessonState, NewAttempt, SessionLog, Skill, Snapshot } from "./types";

class CoachDb extends Dexie {
  items!: Table<ItemProgress, [string, Skill]>;
  sessions!: Table<SessionLog, string>;
  lessons!: Table<LessonState, string>;
  settings!: Table<{ key: string; value: string; at?: string }, string>;
  attempts!: Table<Attempt, string>;
  baseline!: Table<Baseline, [string, Skill]>;
  constructor() {
    super("nihongo-coach");
    this.version(1).stores({ items: "[itemId+skill]", sessions: "id", lessons: "lessonId", settings: "key" });
    this.version(2).stores({ attempts: "id" });
    // Merging devices works the schedule out again from the answers, but version 1 did not keep its answers.
    this.version(3).stores({ baseline: "[itemId+skill]" }).upgrade(async tx => {
      const asOf = new Date().toISOString();
      const items: ItemProgress[] = await tx.table("items").toArray();
      await tx.table("baseline").bulkPut(items.map(i => ({ ...i, asOf })));
    });
  }
}

export const db = new CoachDb();

export async function loadProgress() {
  const [name, lessonStates, itemProgress, attempts] =
    await Promise.all([db.settings.get("name"), db.lessons.toArray(), db.items.toArray(), db.attempts.toArray()]);
  return { name: name?.value ?? "", lessonStates, itemProgress, attempts };
}
export type Progress = Awaited<ReturnType<typeof loadProgress>>;

export const saveName = (value: string) => db.settings.put({ key: "name", value, at: new Date().toISOString() });

/** Keeps the answer, and updates the review schedule if there was anything to judge. */
export const recordAttempt = (a: NewAttempt, now = new Date()) =>
  db.transaction("rw", db.items, db.attempts, async () => {
    const { itemId, skill, result } = a;
    const date = localDate(now);
    const { timeZone } = Intl.DateTimeFormat().resolvedOptions();
    await db.attempts.add({ ...a, id: crypto.randomUUID(), at: now.toISOString(), date, timeZone });
    if (result === "correct" || result === "hinted" || result === "wrong")
      await db.items.put(schedule(await db.items.get([itemId, skill]), itemId, skill, result, date));
  });

interface Round { sessionId: string; lessonId: string; score: number; startedAt: Date; now?: Date }

/** Saves the lesson's standing after each round. Rounds of one sitting share a sessionId. */
export const saveRound = ({ sessionId, lessonId, score, startedAt, now = new Date() }: Round) =>
  db.transaction("rw", db.sessions, db.lessons, async () => {
    await db.sessions.put({
      id: sessionId,
      date: localDate(startedAt),
      lessonId,
      score,
      minutes: Math.max(1, Math.round((now.getTime() - startedAt.getTime()) / 60_000)),
      skippedSpeaking: false, // these lessons have no recorded speaking step; Ask the price logs its own in attempts
    });
    const bestScore = Math.max(score, (await db.lessons.get(lessonId))?.bestScore ?? 0);
    await db.lessons.put({ lessonId, status: passed(bestScore) ? "done" : "open", bestScore });
  });

const everything = () => [db.items, db.attempts, db.baseline, db.sessions, db.lessons, db.settings];

export const takeSnapshot = () =>
  db.transaction("r", everything(), async (): Promise<Snapshot> => {
    const [attempts, baseline, sessions, lessons, name] = await Promise.all(
      [db.attempts.toArray(), db.baseline.toArray(), db.sessions.toArray(), db.lessons.toArray(), db.settings.get("name")]);
    return { format: 1, attempts, baseline, sessions, lessons, ...(name && { name: { value: name.value, at: name.at ?? "" } }) };
  });

/** Adds another device's progress to this one's. All of it lands, or none of it. */
export const mergeIn = (other: Snapshot) =>
  db.transaction("rw", everything(), async () => {
    const all = mergeSnapshots(await takeSnapshot(), other);
    await Promise.all([
      db.attempts.bulkPut(all.attempts), db.baseline.bulkPut(all.baseline), db.sessions.bulkPut(all.sessions), db.lessons.bulkPut(all.lessons),
      all.name && db.settings.put({ key: "name", ...all.name }),
    ]);
    await db.items.bulkPut(rebuildItems(all));
  });
