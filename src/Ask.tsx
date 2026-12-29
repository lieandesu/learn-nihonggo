import { useEffect, useState } from "react";
import type { Question } from "./logic/check";
import { matchTyped } from "./logic/match";
import { play } from "./audio";
import { Choices, Good, Hint, PhraseView, Sound } from "./parts";
import type { Outcome } from "./types";

interface Props { question: Question; fill: (text: string) => string; sample: string; onAnswered: (outcome: Outcome, help: number) => void; onNext: () => void }

const ASK = {
  type: "How do you say this in Japanese?",
  dictation: "Listen, then type what you hear.",
  listen: "Listen. What does it mean?",
  read: "What does this mean?",
};

export function Ask({ question: { kind, item, options }, fill, sample, onAnswered, onNext }: Props) {
  const [misses, setMisses] = useState(0);
  const [asked, setAsked] = useState(false); // the last miss was a request for a hint, not a wrong answer
  const [picked, setPicked] = useState<string[]>([]);
  const [text, setText] = useState("");
  const [outcome, setOutcome] = useState<Outcome>();

  const typing = kind === "type" || kind === "dictation";
  const heard = kind === "listen" || kind === "dictation";
  const jp = fill(item.jp);
  const romaji = fill(item.romaji);
  const phrase = { jp, romaji, en: fill(item.en) };

  useEffect(() => { if (heard) play(jp).catch(() => {}); }, []); // once, when the question appears; the buttons report any failure

  const finish = (o: Outcome) => { setOutcome(o); onAnswered(o, o === "wrong" ? 3 : misses); };
  const miss = (byRequest = false) => {
    setAsked(byRequest);
    if (misses === 2) finish("wrong");
    else setMisses(misses + 1);
  };
  const attempt = (right: boolean) => right ? finish(misses ? "hinted" : "correct") : miss();

  const hint = typing
    ? misses === 1 ? `${item.hint}.` : `Here is the first part: ${romaji.slice(0, Math.ceil(romaji.length * 0.6))}…`
    : misses === 1 ? item.note : "It's one of the two left.";

  return (
    <section className="card settle">
      <h1 className="ask">{typing ? ASK[kind] : heard ? ASK.listen : ASK.read}</h1>
      {kind === "type" && <p className="prompt">{phrase.en}</p>}
      {!outcome && (kind === "read" || (kind === "listen" && misses > 0)) && <PhraseView phrase={{ ...phrase, en: "" }} />}
      {!outcome && (heard || (kind === "read" && misses > 0)) && <Sound text={jp} sample={sample} />}

      {typing
        ? !outcome && (
          <form onSubmit={e => { e.preventDefault(); if (text.trim()) attempt(matchTyped(text, item)); }}>
            <label>Type it in romaji or kana
              <input value={text} autoFocus autoComplete="off" autoCapitalize="off" spellCheck={false} onChange={e => setText(e.target.value)} />
            </label>
            <button className="primary">Check</button>
            <button type="button" onClick={() => miss(true)}>{misses === 2 ? "Show me the answer" : "Give me a hint"}</button>
          </form>)
        : <Choices options={options.map(fill)} picked={picked} answer={phrase.en} solved={!!outcome}
            onPick={o => { setPicked([...picked, o]); attempt(o === phrase.en); }} />}

      <div role="status">
        {!outcome && misses > 0 && <Hint>{asked ? "No problem." : "Not quite."} {hint}</Hint>}
        {outcome === "correct" && <Good>Yes, that's it.</Good>}
        {outcome === "hinted" && <Good>Yes, that's it. It took a hint, so it doesn't count just yet.</Good>}
        {outcome === "wrong" && <Hint>Here is the answer. Say it aloud once before you go on.</Hint>}
      </div>
      {outcome && <>
        <PhraseView phrase={phrase} />
        <Sound text={jp} sample={sample} />
        <button className="primary" autoFocus onClick={onNext}>Next</button>
      </>}
    </section>
  );
}
