export type Skill = "speak" | "listen" | "read" | "write";
export type Outcome = "correct" | "hinted" | "wrong";

export interface Phrase { jp: string; romaji: string; en: string }

export interface Item extends Phrase {
  id: string;
  stage: number;
  lesson: number;
  type: string;
  kanji: string | null;
  accept: string[];
  hint: string;
  note: string;
  reviewed: boolean;
}

export interface Lesson {
  id: string;
  stage: number;
  number: number;
  title: string;
  /** What the learner can do afterwards, in their own words. Shown on the home page and as the "your turn" step. */
  goal?: string;
  /** Something to read or hear in that step, such as a timetable: Japanese, romaji, English. */
  scene?: [jp: string, romaji: string, en: string][];
  pattern: {
    title: string;
    examples: Phrase[];
    question: string;
    options: string[];
    answer: number;
    hint: string;
    rule: string;
    reviewed: boolean;
  };
}

export interface ItemProgress {
  itemId: string;
  skill: Skill;
  box: 1 | 2 | 3 | 4 | 5;
  due: string; // local YYYY-MM-DD
  seen: number;
  correct: number;
}

export interface SessionLog {
  id: string;
  date: string; // local YYYY-MM-DD
  lessonId: string | null;
  score: number;
  minutes: number;
  skippedSpeaking: boolean;
}

export interface LessonState {
  lessonId: string;
  status: "locked" | "open" | "done";
  bestScore: number;
}

/** One answer, kept forever. ItemProgress is the running summary used for scheduling. */
export interface Attempt {
  id: string;
  at: string; // ISO time
  date: string; // local YYYY-MM-DD where the learner was
  timeZone: string;
  itemId: string;
  promptVersion: number;
  skill: Skill;
  mode: "recording" | "typed" | "choice" | "handwriting" | "none";
  help: number; // 0 none, 1 or 2 hints, 3 the words or the answer were shown
  result: Outcome | "skipped" | "unavailable" | "unassessed";
  source: "checked" | "self-rated" | "none"; // who judged it: the app, the learner, or nobody
}
export type NewAttempt = Omit<Attempt, "id" | "at" | "date" | "timeZone">;

export interface PriceItem extends Item { yen: number }

export interface Shop {
  id: string;
  version: number;
  status: string;
  title: string;
  ask: Item;
  prices: PriceItem[];
}

/** Everything worth keeping from one device. Two of these can be merged in any order, any number of times. */
export interface Snapshot {
  format: 1;
  attempts: Attempt[];
  baseline: Baseline[];
  sessions: SessionLog[];
  lessons: LessonState[];
  name?: { value: string; at: string };
}
/** Where an item stood before every answer was kept. Attempts after `asOf` build on it. */
export type Baseline = ItemProgress & { asOf: string };
