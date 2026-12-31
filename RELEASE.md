# Elementary preview

Lessons 051–110 from the [study checklist](LESSON-CHECKLIST.md) are playable. Each has five or six sentences with sound, a pattern, a "Your turn" step for the learner's own writing, a check and notes. Lessons 054, 072, 079 and 110 are checkpoints. Lessons 073–079 teach the first 50 kanji inside words.

The sentences, notes and synthetic clips were written and made without a Japanese speaker and await review. The romaji was compared with Open JTalk's reading of the kanji. The app does not mark the learner's own sentences.

# Foundations preview

The local build now includes lessons 001–050 from the [study checklist](LESSON-CHECKLIST.md). Lessons 006–015 cover everyday exchanges, 016–039 teach kana reading, and 040–050 cover handwriting, typing and names. The new Japanese content and 277 additional synthetic Open JTalk clips await language and audio review.

Type checking, the production build and 81 automated tests passed. An isolated Chrome profile with a phone-sized viewport and preloaded lesson access opened every new lesson offline. The browser run included the reading checkpoint, tracing and memory writing, script conversion, the café activity, and retrying the final check. A learner rates their own recordings and handwriting. Quiet practice records reading answers.

## Earlier Windows voice pilot

Milestone 1 of [SPEC-CONTINUATION.md](SPEC-CONTINUATION.md), section 16. Checked on 28 December 2026.

## What is in it

| Pack | Status | Contents |
|---|---|---|
| Speak, lessons 1 to 5 | Preview | 20 phrases with sound, checks and saved progress |
| Ask the price | Preview | One shopping conversation, six prices, two shopkeepers |
| Everything else in the roadmap | Planned | Nothing playable yet |

Both packs stay Preview until a qualified Japanese speaker has reviewed the words, the notes and the sound.

## Sound

Every clip is synthetic. Licences, voices and lengths are listed in `src/content/audio.json`.

- Kokoro-82M (Apache-2.0) for the teacher and both shopkeepers. The shopkeeper voices were trained on Koniwa recordings by TNC Television Nishinippon announcers (CC BY 3.0).
- Open JTalk with HTS Voice "Mei" (CC BY 3.0, Nagoya Institute of Technology) for きて and きって.

An offline transcriber (Whisper small) read back the clips. All 12 price clips, きて, きって and the full phrases came back as the right words. It cannot judge pitch accent or naturalness, and it was unreliable on single sounds (the vowels and きゃ). **Nobody has listened to these clips yet.**

## Tested

In Chrome on this Windows computer, on the built app that `npm start` serves:

- The full conversation: ask, record, compare, rate, mishear a price, ask for a repeat, practise the missed price with the other speaker.
- Microphone denied, missing, busy, unsupported, silent, unplugged, discarded, and left while recording or while the permission question is open. The microphone was off afterwards every time. None of these earned speaking credit.
- No Japanese system voice installed, and every address except localhost blocked. The app made no outside requests.
- Progress saved by the previous version is kept after the upgrade.
- Keyboard use for recording, a 340 px window, 200% zoom, reduced motion, and the system in dark mode.
- The published build with its server switched off: it opens, plays sound, records, and later sends the answers to the other device. Tested in Chrome with an emulated iPhone 15 screen and a stand-in for GitHub.
- Syncing: both directions, offline answers, a wrong key, an expired key, and data from a newer app version.
- 78 automated tests.

## Not verified

- **A real iPhone.** Safari's engine (WebKit, Windows build) opened the app offline and synced, but that build cannot play sound from memory, which is how the app plays its clips. Sound and recording on an iPhone need a real check.
- A real microphone, headphones or speakers. Recording was tested with Chrome's simulated microphone.
- The level below which a take counts as silent (`isSilent` in `src/recorder.ts`), on a real microphone.
- Edge and Firefox, and a screen reader. Labels and live announcements are in place but have not been heard.
- The browser checks were run with throwaway scripts. They are not in the repository yet.

## Limits

- No backup file to export or restore. A connected device has a second copy in `nihongo-progress`; one that is not connected loses its progress if the browser's data is cleared.
- Recordings cannot be saved. They are gone when you move on.
- The app does not transcribe or judge speech.
- "Write" on the home screen still means typing.
