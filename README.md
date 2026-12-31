<img src="assets/icon.svg" width="64" height="64" alt="">

# Learn Nihonggo

A personal Japanese coach for a laptop and a phone. It works offline. The plan is in [SPEC.md](SPEC.md) and [SPEC-CONTINUATION.md](SPEC-CONTINUATION.md). What is finished, tested and still unknown is in [RELEASE.md](RELEASE.md).

## Use it on a phone

1. Open https://lieandesu.github.io/learn-nihonggo/ in the phone's browser.
2. On an iPhone, choose Share, then Add to Home Screen, and use it from there. The Home Screen app keeps its own data, so do step 3 inside it.
3. Open Settings using the gear at the top right. Choose "Use it on all your devices" and follow the steps. Do the same on the laptop.

Tap Lessons at the top left to browse the course. On wider screens the lesson list stays open in the sidebar.

The lessons download on the first visit and then work without internet. When an update has downloaded, the home page offers “Update now”; reloading the page also works.

## How syncing works

Each device writes its own file to `nihongo-progress`, a private repository in your GitHub account, and reads the files of the others. The app then combines them, so nothing is overwritten. The access key stays on the device and can open only that repository. If you lose a device, delete its key on GitHub under Settings, Developer settings, Personal access tokens.

Recordings are never uploaded.

This replaces two rules in the specs: SPEC.md said the app would not be published, and SPEC-CONTINUATION.md planned a local pairing service.

## Run it on the laptop

Set up once with `npm install`. Then start it with:

```
npm start
```

Open http://localhost:5173. Always use this exact address and the same browser, because progress is stored there. The laptop can also use the phone's address instead.

## Who judges what

| Exercise | Judged by |
|---|---|
| Typed answers, choosing a meaning, choosing the price you heard | The app, against the lesson content |
| Recordings of your voice | You. The app only checks that the recording is not silent |
| Your own sentences in the “Your turn” step | You compare them with the lesson. They stay on this device |
| Handwriting | You compare your work with the model after writing from memory |
| Pronunciation, pitch, fluency | Nobody. The app makes no claim about them |

Skipping the microphone, a blocked microphone or a silent recording never counts as speaking. Self-rated speaking never counts as mastered. Each answer is saved with who judged it (`source` in `src/types.ts`).

## For development

Every answer sets when that phrase comes back: after 1, 3, 7, 14, then 30 days, or the next day if it was wrong. **Review today** on the home page asks up to 20 of the ones that are due.

**Notes** explains every lesson by topic, with Japanese, romaji and English and no quiz. The text is in `src/content/notes.ts` and has not been reviewed by a Japanese speaker.

The [study checklist](LESSON-CHECKLIST.md) covers the full plan. Foundations includes lessons 1–50 and Elementary 51–110. New lessons are previews pending language and audio review.

The offline handwriting guides in `src/content/strokes.json` contain ordered paths extracted from [KanjiVG](https://github.com/KanjiVG/kanjivg) by Ulrich Apel and contributors. The converted data retains the [CC BY-SA 3.0 licence](https://creativecommons.org/licenses/by-sa/3.0/).

`npm run dev` starts it with live reload on the same address, so stop `npm start` first. `npm test` runs the tests and `npm run typecheck` checks the types.

Pushing to `main` tests the app and publishes it.

Lessons live in `src/content`. Elementary lessons, with their notes, are in `src/content/elementary.ts`. Mark any Japanese you add `"reviewed": false` until it has been checked. Kanji spellings that are not in the spec were checked against Wiktionary.

The Japanese clips in `public/audio` are synthetic. Each one's text, speaker, licence and length are in `src/content/audio.json`, and `tools/make-audio.py` makes them. To use a human recording, replace the file and update its entry.

Created in [T3 Code](https://t3.codes).
