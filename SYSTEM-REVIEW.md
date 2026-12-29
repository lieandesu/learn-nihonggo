# Learn Nihonggo · System and progress review

**29 December 2026** · Local working tree on `main` · Base commit `970cf5f`

Learn Nihonggo is a personal Japanese tutor for phones and computers. It starts with everyday speaking and listening, then teaches learners to read, handwrite and type hiragana and katakana. Learners can study offline after the app downloads its content, keep progress in their browser and optionally sync across devices.

**The local preview contains all 50 Foundations lessons.** That covers **16.7% of the 300 planned lessons**, with 250 still to build. This percentage measures curriculum coverage. Learner proficiency and engineering work have separate milestones.

## What is available

| Version | Playable content | Evidence |
|---|---|---|
| Local working tree | Lessons 001–050 and *Ask the price* | The additional 45 lessons and their assets are still local, with several files untracked. [Content registry](src/content/index.ts) |
| Latest successful GitHub Pages deployment | Lessons 001–005 and *Ask the price* | The Publish workflow deployed commit `970cf5f`. [Published app](https://lieandesu.github.io/learn-nihonggo/) · [Deployment record](https://github.com/lieandesu/learn-nihonggo/actions/runs/52315904550) |

The standalone shopping exercise complements lesson 008 and is counted separately. All packs carry **Preview** status pending qualified review of the Japanese and synthetic speech.

### Curriculum

| Stage | Lesson range | Built locally | Main skills |
|---|---|---:|---|
| Foundations | 001–050 | 50 / 50 | Everyday phrases, listening, kana, handwriting and typing |
| Elementary | 051–110 | 0 / 60 | Personal messages, sentence building, introductory kanji and daily situations |
| Intermediate | 111–190 | 0 / 80 | Narration, clarification, connected reading and writing |
| Upper intermediate | 191–250 | 0 / 60 | Natural speech, formality, debate and revision |
| Advanced | 251–300 | 0 / 50 | Nuance, long texts, interviews and synthesis across sources |

The 300-lesson checklist groups the original beginner course into a broader plan. The original five beginner units extend through lesson 079, so completing Foundations still leaves sentence building and the first kanji unit ahead. [Study checklist](LESSON-CHECKLIST.md) · [Original specification](SPEC.md) · [Extended goals](SPEC-CONTINUATION.md)

### Inside Foundations

| Lessons | What the learner does | Practice items |
|---|---|---:|
| 001–015 | Greet people, introduce themselves, shop, order food, ask directions and discuss time or interests | 68 |
| 016–029 | Read hiragana, distinguish similar shapes and hear changes in vowel or consonant length | 120 |
| 030–039 | Read katakana, loanwords and café menus | 109 |
| 040–047 | Trace kana in stroke order, write from memory and compare with a model | 114 |
| 048–050 | Convert romaji, switch scripts, type names and complete a café activity | 15 |
| **Total** | **305 distinct Japanese text strings, with repeated practice across skills** | **426** |

The app bundles **321 synthetic clips** and **168 character stroke guides**. In the shop, the learner asks about two items, hears prices from two shopkeepers, requests repeats and revisits missed prices. [Lesson data](src/content/foundations.ts) · [Shopping activity](src/ShopTalk.tsx) · [Audio inventory](src/content/audio.json)

## How progress works

- **Lesson progression.** Learners study examples, identify a pattern and take a check. An unaided score of 80% unlocks the next lesson. Learners can retry missed questions, and the app keeps their best score.
- **Assessment.** The app checks typed answers, readings and choices against authored answers. Learners rate their recordings and handwriting. The recorder detects silence. Pronunciation, pitch, fluency and stroke accuracy require human judgment.
- **Checkpoints.** Lesson 015 gives 12 speaking prompts and eight listening questions. Lesson 039 samples 30 kana and ten words. Lesson 050 combines self-introduction, a spoken reply, a menu and a written order, then grades five katakana names.
- **Review.** The scheduler stores due dates per item and skill at intervals of 1, 3, 7, 14 and 30 days. The home screen currently suggests the next open lesson or, after completion, the lesson with the lowest best score. The shop also prioritizes missed prices.

[Lesson flow](src/LessonFlow.tsx) · [Question generation](src/logic/check.ts) · [Review scheduler](src/logic/schedule.ts) · [Home screen](src/Home.tsx)

## Technology stack

| Layer | Technology | Role |
|---|---|---|
| Interface | React and React DOM 19.3.1, TypeScript 7.1.2 | Screen state, exercises and typed progress records |
| Design | CSS, Lucide React 1.96.0, Zen Maru Gothic and Klee One | Responsive layouts, icons and locally bundled Japanese fonts |
| Japanese input | WanaKana 5.3.1, TypeScript and JSON lesson data | Script conversion, answer normalization and lesson generation |
| Handwriting | SVG, Pointer Events and KanjiVG stroke paths | Guided tracing, freehand practice, undo and comparison |
| Audio | HTML Audio, MediaRecorder, Web Audio and local speech synthesis | Playback, slow listening, recording and silence detection |
| Audio production | Python, Kokoro ONNX and Open JTalk | Generate MP3 files and their voice, licence and duration metadata before release |
| Storage | Dexie 4.4.7 over IndexedDB | Attempts, skill history, sessions, lesson scores and settings |
| Offline delivery | Web app manifest, service worker and Cache Storage | Installable web app with a versioned offline cache |
| Optional sync | GitHub REST API and private `nihongo-progress` repository | One JSON snapshot per device, merged by the app |
| Build and testing | Node.js 24, npm, Vite 8.4.6, Vitest 5.1.2 and fake-indexeddb 6.2.9 | Development, production bundling and automated tests |
| Delivery | GitHub Actions and GitHub Pages | Test, build and publish on pushes to `main` |

Versions come from the project lockfile. [Dependencies](package-lock.json) · [Audio generator](tools/make-audio.py) · [Build configuration](vite.config.ts) · [Publishing workflow](.github/workflows/pages.yml)

### Architecture and data

The browser runs the lesson engine, grading, scheduling and storage. GitHub Pages serves static files. Optional sync sends saved learning records directly to GitHub. The app needs no dedicated application server for normal study.

A device saves attempts locally first. When connected, it merges snapshots on startup, after saves, when connectivity returns and when page visibility changes. The merge deduplicates attempts by ID, keeps higher lesson scores and rebuilds review history. The device stores its access key in browser local storage, separately from the synced records. Audio takes stay in memory and are discarded when the learner moves on. [Database](src/db.ts) · [Sync](src/sync.ts) · [Merge logic](src/logic/merge.ts) · [Recording](src/recorder.ts)

## Code review findings

| Priority | Finding and impact | Recommended action |
|---|---|---|
| High | **Lesson 015 can pass entirely in quiet mode.** The app correctly logs a quiet choice as reading, but the checkpoint uses its result in the same total as a recording. A learner can unlock lesson 016 without speaking. [Quiet mode](src/SpeakTurn.tsx) · [Oral scoring](src/LessonFlow.tsx) | Keep quiet practice available and track the outstanding speaking requirement separately. Add a regression test for an all-quiet attempt. |
| High | **The final score measures name typing.** The café activity and introduction precede the scored round. Four correct names out of five can produce “Foundations complete” without evidence of independent performance across all four skills. [Final activity](src/ScriptPractice.tsx) · [Checks](src/logic/check.ts) | Show separate outcomes for speaking, listening, reading, handwriting and typing. Include a fresh scenario in the final assessment. |
| Medium | **Scheduled reviews have no daily session.** Due dates accumulate while the main action continues to favor new lessons. Closing a lesson also discards its current question position. [Home](src/Home.tsx) · [Lesson state](src/LessonFlow.tsx) | Add a due-review queue and save unfinished rounds so learners can resume. |
| Medium | **Skill bars can understate practice.** The “solid” calculation excludes speaking and requires reviewed content. The new cards are marked unreviewed, so a learner can finish lessons with little change in the bars. [Mastery rules](src/logic/schedule.ts) · [Content flags](src/content/index.ts) | Display practice counts and self-ratings separately from reviewed, delayed recall. Explain the preview status beside the bars. |
| Medium | **Recovery relies on browser storage or configured sync.** Clearing an unconnected browser can lose progress. The app has no file export or restore workflow. [Storage](src/db.ts) | Add a versioned backup and test restoring it into an empty browser and merging with existing progress. |

## Verification and release readiness

| Check | Result |
|---|---|
| TypeScript and production build | Passed during this review |
| Automated tests | 81 passed across 9 test files |
| Offline build inventory | All 453 cache entries resolved locally, including all 321 audio clips |
| Curriculum inventory | Verified 300 sequential checklist entries and 50 local lesson definitions |
| Browser evidence from the previous release check | Chrome with a phone-sized viewport and preloaded lesson access opened lessons 006–050 offline. The run exercised reading, drawing, typing, the café activity and retries. [Release report](RELEASE.md) |

**Still unverified** are physical iPhone audio and recording, microphone behavior on real hardware, a full two-device sync using real credentials, and independent language and audio review. The earlier browser checks used temporary scripts. The repository currently runs unit and integration tests through Vitest.

**Next release milestone.** Resolve the checkpoint scoring gaps, verify device behavior and include the local lesson files, guides and audio in the release commit. The next curriculum unit begins at lesson 051 with short messages about home, work and interests.
