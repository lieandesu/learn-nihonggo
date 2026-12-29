import { useEffect, useState } from "react";
import { play } from "./audio";
import { WritingPad } from "./Handwriting";
import { WhiteboardButton } from "./Whiteboard";
import { convertKana, matchReading } from "./logic/match";
import type { Question } from "./logic/check";
import { Choices, Good, Hint, Ja, Sound } from "./parts";
import type { Item, Outcome } from "./types";

function KanaInput({ value, change }: { value: string; change: (text: string) => void }) {
  return <>
    <label>Type Japanese, or convert romaji below
      <input lang="ja" value={value} onChange={e => change(e.target.value)} autoCapitalize="off" autoComplete="off" spellCheck={false} />
    </label>
    <div className="row">
      <button type="button" onClick={() => change(convertKana(value, false))}>To hiragana</button>
      <button type="button" onClick={() => change(convertKana(value, true))}>To katakana</button>
    </div>
  </>;
}

export function ReadCards({ cards, onNext }: { cards: Item[]; onNext: () => void }) {
  const [selected, setSelected] = useState(cards[0]);
  const [peek, setPeek] = useState(false);
  const symbols = cards.filter(i => i.jp.length === 1);
  const words = cards.filter(i => i.jp.length > 1);
  return <>
    <p>{selected.note}</p>
    {[symbols, words].filter(group => group.length).map(group =>
      <div key={group[0].id} className={group === symbols ? "kana-grid" : "row"}>
        {group.map(item => <button lang="ja" key={item.id} aria-pressed={selected === item}
          onClick={() => { setSelected(item); setPeek(false); play(item.jp).catch(() => {}); }}>{item.jp}</button>)}
      </div>)}
    <div aria-live="polite">
      <Ja className="klee">{selected.jp}</Ja>
      {selected.jp.length > 1 && <p>{selected.en}</p>}
      {peek && <strong>{selected.romaji}</strong>}
    </div>
    <Sound text={selected.jp} />
    <div className="study-actions">
      <button onClick={() => setPeek(!peek)}>{peek ? "Hide reading" : "Show reading"}</button>
      <WhiteboardButton reference={selected.jp} />
    </div>
    <p>Read each tile aloud, then tap to listen. Repeat the words without looking at the reading.</p>
    <button className="primary" onClick={onNext}>Spot the pattern</button>
  </>;
}

export function WriteCard({ item, onNext }: { item: Item; onNext: () => void }) {
  const [text, setText] = useState("");
  const [peek, setPeek] = useState(false);
  const drawing = item.lesson <= 47;
  return <section className="card">
    <Ja className="klee">{item.jp}</Ja>
    {item.jp.length > 1 && <p>{item.en}</p>}
    <Sound text={item.jp} />
    <div className="study-actions">
      <button onClick={() => setPeek(!peek)}>{peek ? item.romaji : "Peek at reading"}</button>
      <WhiteboardButton reference={item.jp} />
    </div>
    <p>{item.note}</p>
    {drawing ? <>
      <small>Trace the purple stroke, then lift your finger or pen for the next one.</small>
      <WritingPad word={item.jp} guided onNext={onNext} />
    </> : <>
      <KanaInput value={text} change={setText} />
      {text && text !== item.jp && <Hint>Match the example above, including the script and small kana.</Hint>}
      <button className="primary" disabled={text !== item.jp} onClick={onNext}>Next</button>
    </>}
  </section>;
}

export function NamePractice({ onNext }: { onNext: (name: string) => void }) {
  const [text, setText] = useState("");
  const [word, setWord] = useState("");
  return <section className="card">
    <h1>Introduce yourself</h1>
    <p>Choose the Japanese spelling of your name or nickname. For example, type maria and convert it to マリア. Use a hyphen to stretch a vowel. Check the sound with someone who knows your name.</p>
    {!word ? <>
      <KanaInput value={text} change={setText} />
      <button className="primary" disabled={!/^[ァ-ヴ][ァ-ヴー]{0,19}$/.test(text)} onClick={() => setWord(text)}>Trace my name</button>
    </> : <>
      <p lang="ja">はじめまして。わたしは{word}です。よろしくおねがいします。</p>
      <p>Say your introduction aloud, then write your name.</p>
      <WritingPad word={word} guided onNext={() => onNext(word)} />
      <button onClick={() => setWord("")}>Edit spelling</button>
    </>}
  </section>;
}

export function CafeOrder({ name, drink, onNext }: { name: string; drink: string; onNext: () => void }) {
  const [text, setText] = useState("");
  const [peek, setPeek] = useState(false);
  const [written, setWritten] = useState(false);
  return <section className="card">
    <h1>Write your order ticket</h1>
    {written ? <>
      <p>Write your name from memory. Check each square against the spelling you chose.</p>
      <WritingPad word={name} guided={false} onNext={matched => {
        if (matched) onNext();
        else setWritten(false);
      }} />
    </> : <>
      <p>Type the drink you chose in katakana, then write your name by hand.</p>
      <KanaInput value={text} change={setText} />
      {peek && <Hint>{drink} · {name}</Hint>}
      <button onClick={() => setPeek(true)}>Show my order</button>
      <button className="primary" disabled={text !== drink} onClick={() => setWritten(true)}>Write my name</button>
    </>}
  </section>;
}

export function ScriptCheck({ question: { item, kind, options }, onAnswered, onNext }: {
  question: Question; onAnswered: (outcome: Outcome, help: number) => void; onNext: () => void;
}) {
  const [picked, setPicked] = useState<string[]>([]);
  const [text, setText] = useState("");
  const [misses, setMisses] = useState(0);
  const [outcome, setOutcome] = useState<Outcome>();
  const reading = kind === "decode";
  const listening = kind === "hearKana";
  const script = /^[ァ-ヿ]/.test(item.jp) ? "katakana" : "hiragana";
  useEffect(() => { if (!reading) play(item.jp).catch(() => {}); }, [item, reading]);

  const tryAnswer = (right: boolean) => {
    if (!right && misses < 2) {
      setMisses(misses + 1);
      return;
    }
    const result = right ? misses ? "hinted" : "correct" : "wrong";
    setOutcome(result);
    onAnswered(result, right ? misses : 3);
  };
  return <section className="card">
    <h1>{reading ? "Read this aloud" : listening ? "Which did you hear?" : `Type what you hear in ${script}`}</h1>
    {reading && <Ja className="klee">{item.jp}</Ja>}
    {(!reading || outcome || misses > 0) && <Sound text={item.jp} />}
    {!outcome && (listening ?
      <Choices options={options} picked={picked} answer={item.jp} solved={false} lang="ja"
        onPick={jp => { setPicked([...picked, jp]); tryAnswer(jp === item.jp); }} /> :
      <form onSubmit={e => { e.preventDefault(); tryAnswer(reading ? matchReading(text, item) : text.normalize("NFKC").trim() === item.jp); }}>
        {reading ? <label>Type the reading in romaji
          <input autoFocus autoComplete="off" autoCapitalize="off" spellCheck={false} value={text} onChange={e => setText(e.target.value)} />
        </label> : <KanaInput value={text} change={setText} />}
        <button className="primary" disabled={!text.trim()}>Check</button>
      </form>)}
    {!outcome && <>
      {misses > 0 && <Hint>Try again. {misses === 1 ? item.note : reading ? `Starts with ${item.romaji[0]}…` : `First character · ${item.jp[0]}`}</Hint>}
      <button onClick={() => tryAnswer(false)}>{misses === 2 ? "Show answer" : "Give me a hint"}</button>
    </>}
    {outcome && <>
      {outcome === "correct" ? <Good>That’s right.</Good> : <Hint>{outcome === "wrong" ? "Try saying the answer." : "Got it with help."}</Hint>}
      <p><Ja className="klee">{item.jp}</Ja> · {item.romaji} {item.jp.length > 1 && `· ${item.en}`}</p>
      <button className="primary" autoFocus onClick={onNext}>Next</button>
    </>}
  </section>;
}
