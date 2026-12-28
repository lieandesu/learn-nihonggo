# Nihongo coach: project spec

A personal web app, run only on the learner's own computer, that takes one complete beginner from zero Japanese to simple real conversations. It decides what to study today, teaches it, tests it, and unlocks the next step only when the learner is ready.

Order of skills: speaking first, then reading, then writing. Grammar is taught one small pattern at a time inside the lessons.

## 1. Goals

- Open the app, press one button, and know exactly what to do today.
- 20 minutes a day: review, one new lesson, speak, short check.
- Progress is measured by what the learner can do, not by lessons clicked.
- Plain English explanations, with no linguistics terms unless they are explained in one line.

For one user, on `localhost`. It will not be published, so do not add hosting, deployment, accounts, analytics, or multi-user features.

Also not in version 1: social features, leaderboards, AI chat, advanced kanji.

The app has failed if the learner can finish lessons without ever speaking aloud, or if a day off makes them feel punished.

## 2. Roadmap

Pace assumes about 20 minutes a day, 5 to 6 days a week. The learner can go slower; nothing expires.

| Stage | Weeks | Focus | The learner can... |
|---|---|---|---|
| 1. Speak | 1-3 | 15 survival lessons, sound + romaji + kana | greet, introduce themselves, order, ask prices, say they don't understand |
| 2. Read | 4-7 | hiragana, then katakana | read any kana word aloud without romaji |
| 3. Write | 8-10 | writing kana by hand and typing it | write their name, simple words, short sentences |
| 4. Build sentences | 11-15 | particles, verbs, adjectives, past, negative | make their own sentences instead of reciting |
| 5. Use it | 16-20 | short conversations, first 50 kanji | hold a 2-minute basic conversation |

Speaking practice continues in every stage. Finishing gives a solid base on the way to JLPT N5. It is not full N5 coverage, and the app must not claim it is.

### Stage gates

A stage unlocks when the previous stage's checkpoint is passed at 80% or higher. A failed checkpoint shows the weak items, adds them to review, and can be retried the next day. There is a manual "unlock anyway" in Settings.

| Checkpoint | Test |
|---|---|
| 1 | Say 12 phrases from English prompts, no romaji shown; understand 8 spoken phrases |
| 2 | Read 30 random kana and 10 words, no romaji |
| 3 | Write 15 kana from sound; type 5 short sentences |
| 4 | Build 12 sentences from English prompts; fix 5 wrong ones |
| 5 | Complete 3 scripted role-plays; read 25 of the 50 kanji in words |

## 3. The daily session

The home screen has one main button: "Start today's session".

1. **Review** (5 min): items that are due, at most 20.
2. **Learn** (5 min): one lesson with 4 to 6 phrases or characters and one pattern.
3. **Speak** (5 min): listen, repeat, then say it from the English prompt alone.
4. **Check** (5 min): 8 questions, at least half requiring recall instead of multiple choice.
5. **Summary**: score, what was weak, what comes next.

A lesson counts as complete at 80%. Below that, the learner sees a hint and retries only the missed items.

If more than 40 items are due, skip the new lesson that day and say why.

### Teaching style

- Idea first, then the rule, then examples.
- On a wrong answer: first a hint, then a stronger hint, and only then the answer.
- Ask the learner to guess the pattern from two examples before explaining it.
- Tell them plainly when they are avoiding something, for example: "You skipped speaking in 3 of your last 5 sessions."

## 4. Progress tracking

Each item (phrase, kana, word, pattern, kanji) has a separate score per skill: `speak`, `listen`, `read`, `write`.

### Spaced review

| Box | Next review |
|---|---|
| 1 | 1 day |
| 2 | 3 days |
| 3 | 7 days |
| 4 | 14 days |
| 5 | 30 days |

Correct moves up one box. Correct after a hint stays. Wrong goes back to box 1. An item is **mastered** for a skill at box 4 or above.

### Progress screen

- The roadmap as a path, with the current position marked.
- Four skill bars: mastered items divided by items introduced so far.
- Days studied this week and total. Missing a day resets nothing.
- The 10 weakest items, with a "Practise these" button.
- One readiness sentence, for example: "Ready for the stage 1 checkpoint" or "Practise 4 more phrases first".

Store dates in the user's local time zone. Never derive "today" from a UTC string.

## 5. Speaking

Use the browser's Web Speech API.

- **Listening:** `speechSynthesis` with a `ja-JP` voice, with normal and slow buttons. Voices load asynchronously, so wait for `voiceschanged`. If there is no Japanese voice, show how to install one on the device.
- **Speaking:** `SpeechRecognition` / `webkitSpeechRecognition`, `lang = "ja-JP"`, started from a click.
- **Fallback:** if recognition is missing or refused, record with `MediaRecorder`, play it beside the model audio, and let the learner rate themselves: "Matched", "Close", "Not yet". Never block a lesson because of the microphone.

### Checking what was said

The recogniser usually returns kanji, so comparing it with romaji will always fail. Every phrase therefore stores an `accept` list with kanji and kana spellings.

1. Normalise both sides: NFKC, remove spaces and punctuation, katakana to hiragana.
2. Any match in `accept` is correct.
3. Otherwise compute edit-distance similarity against each. 0.8 or higher is "close", and gives one more try.
4. Always show what was heard.

Label this as "understood" or "not understood". It does not grade accent, and the app must say so.

Tell the user in Settings that some browsers send speech to an online service for recognition.

## 6. Reading and writing

- Kana is taught in groups of 5, each with a memory hint and a sound.
- Stage 1 shows kana and romaji together. From stage 2, romaji is hidden for kana already mastered. From stage 3 it is hidden everywhere, with "tap to peek"; an answer after peeking counts as hinted.
- Handwriting: a drawing canvas over a faint guide, then without it. Stroke order comes from KanjiVG (CC BY-SA 3.0; note the source in the README).
- The learner compares and rates their own writing in version 1. No automatic handwriting recognition.
- Typed answers accept romaji input converted to kana with the `wanakana` library.

## 7. Lesson content

Content lives in JSON, separate from the code. **Do not generate lesson content inside components.** Any Japanese added beyond this file must be marked `"reviewed": false` until checked against a dictionary such as Jisho or a textbook.

### Stage 1: speak

Pronunciation introduction, before lesson 1: Japanese has five steady vowels, a i u e o, close to Filipino vowels. Each kana gets about the same length. Long vowels and double consonants are held for an extra beat, and this can change the word: *obasan* (aunt), *obaasan* (grandmother).

| # | Lesson | Phrases | Pattern |
|---|---|---|---|
| 1 | Greetings | おはようございます *ohayou gozaimasu* good morning · こんにちは *konnichiwa* hello · こんばんは *konbanwa* good evening · じゃあ、また *jaa, mata* see you | polite endings |
| 2 | Polite basics | ありがとうございます *arigatou gozaimasu* thank you · すみません *sumimasen* excuse me, sorry · おねがいします *onegaishimasu* please · だいじょうぶです *daijoubu desu* it's fine | すみません has several uses |
| 3 | Who I am | はじめまして *hajimemashite* nice to meet you · わたしは [name] です *watashi wa [name] desu* I am [name] · フィリピンからきました *firipin kara kimashita* I come from the Philippines · よろしくおねがいします *yoroshiku onegaishimasu* pleased to meet you | A は B です = A is B |
| 4 | Yes, no, help | はい *hai* yes · いいえ *iie* no · わかりました *wakarimashita* understood · わかりません *wakarimasen* I don't understand · もういちどおねがいします *mou ichido onegaishimasu* once more, please | ます / ません |
| 5 | Asking | おなまえは？ *onamae wa?* your name? · これはなんですか *kore wa nan desu ka* what is this? · にほんごで、なんですか *nihongo de, nan desu ka* what is it in Japanese? | か makes a question |
| 6 | Numbers 1-10 | いち *ichi* · に *ni* · さん *san* · よん *yon* · ご *go* · ろく *roku* · なな *nana* · はち *hachi* · きゅう *kyuu* · じゅう *juu* | 11 = ten + one |
| 7 | Bigger numbers | ひゃく *hyaku* 100 · さんびゃく *sanbyaku* 300 · せん *sen* 1,000 · いちまん *ichiman* 10,000 | counting in 10,000s |
| 8 | Shopping | いくらですか *ikura desu ka* how much? · これをください *kore o kudasai* this one, please · ちょっとたかいです *chotto takai desu* it's a bit expensive · カードでいいですか *kaado de ii desu ka* is card OK? | X をください |
| 9 | Eating out | メニューをください *menyuu o kudasai* menu, please · みずをください *mizu o kudasai* water, please · おいしいです *oishii desu* it's delicious · おかいけいおねがいします *okaikei onegaishimasu* the bill, please | reuse をください |
| 10 | Meals at home | いただきます *itadakimasu* before eating · ごちそうさまでした *gochisousama deshita* after eating · いってきます *ittekimasu* I'm off · ただいま *tadaima* I'm home | set phrases |
| 11 | Where is it? | トイレはどこですか *toire wa doko desu ka* where is the toilet? · えきはどこですか *eki wa doko desu ka* where is the station? · ここです *koko desu* it's here · あそこです *asoko desu* it's over there | X はどこですか |
| 12 | Time | いまなんじですか *ima nanji desu ka* what time is it? · しちじです *shichiji desu* 7 o'clock · くじはんです *kuji han desu* 9:30 · きょう *kyou* today · あした *ashita* tomorrow | number + じ; watch 4 よじ, 7 しちじ, 9 くじ |
| 13 | Likes | アニメがすきです *anime ga suki desu* I like anime · なにがすきですか *nani ga suki desu ka* what do you like? · あまりすきじゃないです *amari suki ja nai desu* I don't like it much | X がすきです |
| 14 | Daily life | がくせいです *gakusei desu* I'm a student · にほんごをべんきょうしています *nihongo o benkyou shite imasu* I'm studying Japanese · すこしはなせます *sukoshi hanasemasu* I can speak a little | learn as whole phrases |
| 15 | Put it together | 60-second self-introduction using lessons 3, 13 and 14 | review |

### Stage 2: read

- Hiragana: vowels, k, s, t, n, h, m, y, r, w + ん (10 lessons); then ゛ and ゜, small っ, small ゃゅょ, long vowels (4 lessons).
- Katakana: the same order in 8 faster lessons, then ー and loanwords (2 lessons).
- Look-alike drills: さ/き/ち, ぬ/め, ね/れ/わ, は/ほ, る/ろ, シ/ツ, ソ/ン.
- Explain early that は is read *wa* and へ is read *e* when they are particles, and を is read *o*.
- Practise with words already spoken in stage 1.

### Stage 3: write

Kana by hand (8 lessons), typing Japanese (2), own name in katakana (1), short sentences about oneself (4).

### Stage 4: build sentences

One pattern per lesson, each with two examples to guess from, one rule, and five sentences to make.

1. は topic, です / じゃないです
2. これ・それ・あれ, この・その・あの
3. の for possession
4. を object + ます verbs
5. ません, ました, ませんでした
6. に for time and destination, へ for direction
7. で for place of action and for means
8. も, と, や
9. あります / います
10. い-adjectives: たかい, たかくない, たかかった
11. な-adjectives: しずかな, しずかじゃない
12. が with すき, ほしい, わかる
13. たい, wanting to do something
14. ませんか / ましょう, inviting
15. て-form: making it
16. て-form: てください and ています
17. から, giving a reason
18. Mixed review

### Stage 5: use it

Scenes: convenience store, restaurant, station, meeting someone, making plans, talking about hobbies, asking for help.

First 50 kanji, always inside words: 一二三四五六七八九十百千万円 日月火水木金土年時分今 人男女子父母友 大小高安新 上下中外 行来食飲見聞話 学生

### Item format

```json
{
  "id": "s1-l08-p01",
  "stage": 1,
  "lesson": 8,
  "type": "phrase",
  "jp": "いくらですか",
  "kanji": null,
  "romaji": "ikura desu ka",
  "en": "How much is it?",
  "accept": ["いくらですか", "幾らですか"],
  "hint": "It starts with i-ku-ra",
  "note": "か at the end makes it a question.",
  "reviewed": true
}
```

## 8. Technical choices

- Vite, React and TypeScript. No backend, no deployment, no PWA or service worker.
- Starts with `npm run dev`. Set a fixed port in the Vite config (`port: 5173, strictPort: true`): browser storage belongs to one exact address, so a changed port would make progress look lost.
- Bundle fonts and lesson data locally, so everything except speech recognition works offline.
- Progress in IndexedDB through `dexie`, plus JSON export and import in Settings, because this browser holds the only copy. Show a reminder when the last backup is more than 7 days old.
- Vitest for logic. No browser test suite needed.
- Keep these as plain functions with no React in them: `schedule` (review boxes), `buildSession`, `matchSpeech`, `stageReadiness`.

```ts
type Skill = "speak" | "listen" | "read" | "write";
interface ItemProgress { itemId: string; skill: Skill; box: 1|2|3|4|5; due: string /* local YYYY-MM-DD */; seen: number; correct: number }
interface SessionLog { id: string; date: string; lessonId: string | null; score: number; minutes: number; skippedSpeaking: boolean }
interface LessonState { lessonId: string; status: "locked" | "open" | "done"; bestScore: number }
```

## 9. Look and feel

The app should feel like a patient friend with a tidy notebook: warm, soft, light and encouraging. **Light theme only.** No dark mode, no dark panels, headers or overlays. Ignore the system dark setting (`color-scheme: light`).

### Colours

Define these once as CSS variables and use nothing outside the list.

| Name | Hex | Use |
|---|---|---|
| `--bg` | #FFFAF4 | page background, warm white |
| `--card` | #FFFFFF | cards |
| `--line` | #F0E4D8 | soft borders and dividers |
| `--ink` | #4A4353 | main text, soft plum-grey instead of black |
| `--ink-soft` | #6F6679 | secondary text |
| `--peach` | #FFC2A6 | main button, current lesson |
| `--mint` | #CDEBD9 | correct, completed |
| `--butter` | #FFE9AE | "almost", hints |
| `--sky` | #CFE6F7 | listening and speaking |
| `--lilac` | #E4DAF5 | reading and writing |
| `--focus` | #8A62B8 | keyboard focus outline only |

- Text on every colour is `--ink`, never white.
- Use `--ink-soft` only on `--bg` and `--card`; it is too faint on the coloured areas.
- Draw the focus outline 3px wide with a 3px gap, so it sits on the light background.
- One strong colour area per screen, usually the main button. The rest stays calm.
- Never use red for mistakes. Use butter, with an icon and words.
- Pair each colour with an icon or label, so meaning never depends on colour alone.

### Type

- Interface and Japanese text: **Zen Maru Gothic**, a rounded, friendly font covering both English and Japanese.
- Writing lessons and large kana cards: **Klee One**, which is close to neat handwriting, so the learner copies natural shapes.
- Install both locally through `@fontsource`. Fallback: `"Hiragino Maru Gothic ProN", "Yu Gothic", sans-serif`.
- Body 18px, line height 1.6. Japanese in lessons at least 36px. Nothing below 15px.
- Set `lang="ja"` on Japanese text so characters render in their Japanese form.

### Shape and motion

- Rounded corners: cards 20px, buttons 16px. Buttons at least 52px tall.
- Generous empty space. One task per screen, in one centred column up to 640px wide.
- Very light, warm shadows, or none.
- Small, gentle motion under 250ms, such as a card settling into place. No shaking on wrong answers. Turn motion off under `prefers-reduced-motion`.
- Simple line icons with rounded ends from one set. A few small drawings (tea cup, notebook, paper crane) for the home screen and lesson endings.

### Home screen

```
  Good evening!
  Today: Lesson 3, Who I am
  About 20 minutes

  [      Start today's session      ]   <- peach

  Speak  Listen  Read  Write            <- four soft bars
  o--o--(3)--o--o  your path
```

### How it talks

Short, warm and honest. It encourages effort without inflating results.

| Moment | Say | Don't say |
|---|---|---|
| Correct | "Yes, that's it." | "AMAZING!!! PERFECT!" |
| Wrong | "Not quite. It starts with *i-ku...*" | "Wrong!" |
| Speech not recognised | "I heard *ikuda*. Want to try once more?" | "Failed" |
| Back after a break | "Welcome back. Let's warm up with 5 easy ones." | "You lost your streak" |
| Below 80% | "Four phrases stuck, two need another round." | "You failed this lesson" |

No coins, leaderboards, countdown timers, streak loss or guilt messages.

### Practical

- Designed for a laptop browser, and still tidy in a narrow window.
- Everything works by keyboard, with a visible focus outline.

### Design is done when

- Every screen stays light when the computer is set to dark mode.
- Only the listed colours and two fonts appear.
- A new user can tell what to press within 3 seconds.
- A wrong answer always shows a next step.

## 10. Build order

Finish, test and use each milestone before starting the next.

1. **Usable on day one:** stage 1 lessons 1-5, audio, multiple-choice and typed checks, saved progress.
2. **Review and backup:** export and import, boxes, due items, daily session flow, summary.
3. **Speaking:** recognition, matching, fallback recording.
4. **Progress:** roadmap, skill bars, weak items, checkpoint 1. Add lessons 6-15.
5. **Read:** kana lessons and look-alike drills.
6. **Write:** canvas, stroke order, typing.
7. **Stages 4 and 5.**

### Milestone 1 is done when

- A new user starts lesson 1 in at most two taps.
- Every phrase can be heard at normal and slow speed.
- Closing and reopening the app keeps all progress.
- Scoring below 80% repeats only the missed items.
- The section 9 design is in place, including light-only colours.
- Tests cover scoring and saving.
