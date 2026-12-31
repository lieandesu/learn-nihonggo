# /// script
# requires-python = ">=3.11,<3.13"
# dependencies = ["kokoro-onnx==0.7.0", "misaki==0.9.4", "pyopenjtalk-plus==0.4.1.post11", "jaconv", "mojimoji", "soundfile", "numpy"]
# ///
"""Makes the bundled Japanese clips that are missing, and their manifest, src/content/audio.json.
Delete a clip to have it made again.

  PYTHONUTF8=1 uv run tools/make-audio.py <folder with kokoro-v1.0.onnx and voices-v1.0.bin>

Model files: https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.0
The clips are synthetic. To use a human recording instead, replace the file and edit its manifest entry.
"""
import json, re, subprocess, sys
from pathlib import Path

import numpy as np
import pyopenjtalk
import soundfile
from kokoro_onnx import Kokoro
from misaki import ja

ROOT = Path(__file__).parent.parent
load = lambda name: json.loads((ROOT / "src/content" / name).read_text("utf-8"))
stage1, shop = load("stage1.json"), load("ask-the-price.json")

KOKORO = {"synthetic": True, "engine": "Kokoro-82M v1.0", "licence": "Apache-2.0", "url": "https://huggingface.co/hexgrad/Kokoro-82M"}
KONIWA = "Voice trained on readings by TNC Television Nishinippon announcers, from the Koniwa corpus (CC BY 3.0), https://github.com/koniwa/koniwa"
VOICES = {
    "teacher": {**KOKORO, "voice": "jf_alpha", "speed": 0.9},
    "shopkeeper-1": {**KOKORO, "voice": "jf_gongitsune", "speed": 1.0, "attribution": KONIWA},
    "shopkeeper-2": {**KOKORO, "voice": "jf_tebukuro", "speed": 0.9, "attribution": KONIWA},
    # The neural voice blurs the held beat in very short words. This one times every beat exactly.
    "beats": {"synthetic": True, "engine": "Open JTalk", "voice": "mei_normal", "speed": 0.85, "licence": "CC BY 3.0",
              "url": "https://open-jtalk.sourceforge.net", "attribution": "HTS Voice “Mei”, copyright 2009-2013 Nagoya Institute of Technology"},
}
SOUNDS = [("あ", "a"), ("い", "i"), ("う", "u"), ("え", "e"), ("お", "o"), ("あ、い、う、え、お", "a i u e o"),
          ("おばさん", "obasan"), ("おばあさん", "obaasan"), ("きゃ", "kya")]

# The model has no symbol for these sounds and would skip them without a word.
SPELL = str.maketrans({"g": "ɡ", "ᶃ": "ɡj", "G": "ɡw", "ᶄ": "kj", "K": "kw", "ƫ": "tj", "ᶁ": "dj", "ᶀ": "bj", "ᶈ": "pj", "ᶆ": "mj", "ᶉ": "ɾj"})

# (speaker, text as the app shows it, how it is read, romaji for the file name)
lines = [("teacher", jp, jp, romaji) for jp, romaji in SOUNDS]
lines += [("beats", "きて", "きて", "kite"), ("beats", "きって", "きって", "kitte")]
lines += [("teacher", i["jp"].replace("[name]", "Maria"), {"いいえ": "いいえ。"}.get(i["jp"], i["jp"]).replace("[name]", "マリア"), i["romaji"].replace("[name]", "maria")) for i in stage1["items"] + [shop["ask"]]]
lines += [(who, p["jp"], p["jp"], p["romaji"]) for who in ("shopkeeper-1", "shopkeeper-2") for p in shop["prices"]]

# Use the app's expanded rows, including individual kana, without maintaining a second word list.
extra = json.loads(subprocess.check_output([
    "node", "--input-type=module", "-e",
    "import {foundationItems} from './src/content/foundations.ts'; console.log(JSON.stringify(foundationItems))"
], cwd=ROOT))
VOICES["kana"] = dict(VOICES["beats"])
known = {text for speaker, text, *_ in lines if speaker == "teacher"}
for card in extra:
    text = card["jp"]
    if text in known:
        continue
    known.add(text)
    reading = {"わたしは": "ワタシワ", "えきへ": "エキエ", "ほんをよむ": "ホンオヨム"}.get(text, text)
    if len(text) == 1:
        reading = chr(ord(text) + 96) if "ぁ" <= text <= "ん" else text
        reading = {"ヲ": "オ", "ヂ": "ジ", "ヅ": "ズ"}.get(reading, reading)
    lines.append(("kana", text, reading, card["id"]))

# Elementary sentences: read from the kanji spelling, which tells the voice where each word begins.
elementary = json.loads(subprocess.check_output([
    "node", "--input-type=module", "-e",
    "import {elementaryItems, elementaryLessons} from './src/content/elementary.ts';"
    "const scene = elementaryLessons.at(-1).scene.map(([jp], i) => ({jp, id: 's4-l110-scene' + (i + 1), accept: [jp, jp]}));"
    "console.log(JSON.stringify([...elementaryItems, ...scene]))"
], cwd=ROOT))
# The voice would pick another reading for these kanji.
SAY = {"s4-l53-p03": "趣味はなんですか", "s4-l55-p04": "ケンさんはにほんじんですか", "s4-l56-p03": "それはなんですか",
       "s4-l66-p05": "からいものは好きじゃないです", "s4-l84-p01": "何時にあきますか", "s4-l85-p03": "みっつめで降りてください",
       "s4-l110-p03": "じゅっぷんぐらい遅れます"}
for card in elementary:
    if card["jp"] not in known:
        known.add(card["jp"])
        lines.append(("kana", card["jp"], SAY.get(card["id"], card["accept"][1]).replace(" ", "").replace("…", "。"), card["id"]))

tts, g2p, clips = Kokoro(f"{sys.argv[1]}/kokoro-v1.0.onnx", f"{sys.argv[1]}/voices-v1.0.bin"), ja.JAG2P("pyopenjtalk"), []
for speaker, text, reading, romaji in lines:
    stem = romaji if speaker == "kana" else re.sub(r'[^a-z]+', '-', romaji.lower()).strip('-')
    file = f"{speaker}/{stem}.mp3"
    out, voice = ROOT / "public/audio" / file, VOICES[speaker]
    if not out.exists():
        if speaker in ("beats", "kana"):
            audio, rate = pyopenjtalk.tts(reading, speed=voice["speed"])
        else:
            phonemes = g2p(reading)[0]
            phonemes = phonemes[: len(phonemes) // 2]  # the second half is a pitch track this model has no symbols for
            phonemes = phonemes.translate(SPELL)
            assert all(p in tts.tokenizer.vocab for p in phonemes), (text, phonemes)
            audio, rate = tts.create(phonemes, voice=voice["voice"], speed=0.8 if text == "いいえ" else voice["speed"], is_phonemes=True)  # at normal speed it comes out as いや
        audio = audio / np.abs(audio).max() * 0.8
        loud = np.flatnonzero(np.abs(audio) > 0.01)
        audio = audio[max(0, loud[0] - rate // 20): loud[-1] + rate // 8]
        out.parent.mkdir(parents=True, exist_ok=True)
        soundfile.write(out, audio, rate)
        print("made", file, flush=True)
    clips.append({"file": file, "speaker": speaker, "text": text, "reading": reading,
                  "seconds": round(soundfile.info(out).duration, 2), "reviewed": False})

manifest = {"version": 1, "voices": VOICES, "clips": clips}
(ROOT / "src/content/audio.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", "utf-8", newline="\n")
