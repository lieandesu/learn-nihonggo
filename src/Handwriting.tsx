import { useState, type PointerEvent } from "react";
import paths from "./content/strokes.json";
import { Good, Hint, Sound } from "./parts";
import type { Item, Outcome } from "./types";

const guides: Record<string, string[]> = paths;

function squarePoint(event: PointerEvent<SVGSVGElement>) {
  const rect = event.currentTarget.getBoundingClientRect();
  return [event.clientX - rect.left, event.clientY - rect.top].map(x => Math.round(x * 109 / rect.width)).join(",");
}

export function WritingPad({ word, guided, onNext }: { word: string; guided: boolean; onNext: (matched: boolean) => void }) {
  const [lines, setLines] = useState<string[][]>(() => Array.from(word, () => []));
  const [compare, setCompare] = useState(false);
  const ready = lines.every(strokes => strokes.some(d => d.includes(" L")));
  const change = (i: number, strokes: string[]) => setLines(lines.map((old, n) => n === i ? strokes : old));

  return <>
    <div className="pads">
      {Array.from(word, (char, i) => {
        const strokes = lines[i];
        const guide = guides[char] ?? [];
        return <div key={i}>
          <svg className="pad" viewBox="0 0 109 109" aria-label={`Writing square ${i + 1}`}
            onPointerDown={e => {
              if (compare || !e.isPrimary || e.button !== 0) return;
              e.currentTarget.setPointerCapture(e.pointerId);
              change(i, [...strokes, "M" + squarePoint(e)]);
            }}
            onPointerMove={e => {
              if (!e.currentTarget.hasPointerCapture(e.pointerId) || !strokes.length) return;
              change(i, [...strokes.slice(0, -1), strokes.at(-1) + " L" + squarePoint(e)]);
            }}>
            <path d="M0 54.5H109 M54.5 0V109" stroke="var(--line)" strokeDasharray="3 3" />
            {guided && guide.map((d, j) =>
              <path key={j} d={d} stroke={j === strokes.length ? "var(--focus)" : "var(--lilac)"} />)}
            {guided && !guide.length && <text x="54" y="87" textAnchor="middle" fontSize="90" fill="var(--lilac)">{char}</text>}
            {strokes.map((d, j) => <path key={j} d={d} stroke="var(--ink)" />)}
          </svg>
          {compare ? <div className="klee" lang="ja">{char}</div> :
            <button type="button" disabled={!strokes.length} onClick={() => change(i, strokes.slice(0, -1))}>Undo</button>}
          {guided && guide.length > 0 && <small>{strokes.length} / {guide.length} strokes</small>}
        </div>;
      })}
    </div>
    {compare ? <>
      <p>Compare the shapes, sizes and stroke order with the model. You judge your own writing.</p>
      <button className="primary" onClick={() => onNext(true)}>Matched</button>
      {guided ? <button onClick={() => { setLines(lines.map(() => [])); setCompare(false); }}>Trace again</button>
        : <button onClick={() => onNext(false)}>Needs practice</button>}
    </> : <>
      <button className="primary" disabled={!ready} onClick={() => setCompare(true)}>Compare writing</button>
      <button onClick={() => setLines(lines.map(() => []))}>Clear</button>
    </>}
  </>;
}

export function DrawCheck({ item, onAnswered, onNext }: {
  item: Item; onAnswered: (outcome: Outcome, help: number) => void; onNext: () => void;
}) {
  const [result, setResult] = useState<Outcome>();
  const [peek, setPeek] = useState(false);
  return <section className="card">
    <h1>Write in {item.lesson < 44 ? "hiragana" : "katakana"} from memory</h1>
    <Sound text={item.jp} />
    {item.jp.length > 1 && <p>{item.en}</p>}
    {!result && <>
      {peek ? <Hint>{item.romaji} · {item.note}</Hint> :
        <button onClick={() => setPeek(true)}>Peek at reading</button>}
      <WritingPad word={item.jp} guided={false} onNext={matched => {
        const outcome = matched ? peek ? "hinted" : "correct" : "wrong";
        setResult(outcome);
        onAnswered(outcome, peek ? 1 : 0);
      }} />
    </>}
    {result && <>
      <div className="klee" lang="ja">{item.jp}</div>
      <Good>{result === "correct" ? "You marked this as a match." : "Keep this one for practice."}</Good>
      <button className="primary" onClick={onNext}>Next</button>
    </>}
  </section>;
}
