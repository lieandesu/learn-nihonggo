import { useState } from "react";
import { Hint, Ja, PhraseView, Sound } from "./parts";
import type { Item, Lesson } from "./types";
import { WhiteboardButton } from "./Whiteboard";

const CHECKPOINTS: Record<number, string> = {
  54: "Writing checkpoint · Write 15 kana from sound and type 5 sentences you hear. Aim for 16 of 20 without help.",
  72: "Sentence checkpoint · Build 12 sentences and listen to 4 more. Aim for 13 of 16 without help.",
  79: "Conversation checkpoint · Read 25 sentences written with your first 50 kanji. Aim for 20 without help.",
  110: "Elementary checkpoint · 16 questions that mix speaking, sentences, listening and reading. Aim for 13 without help.",
};

interface Props { lesson: Lesson; cards: Item[]; draft: string; onDraft: (text: string) => void; onNext: () => void }

/** The learner makes their own sentences, then compares them with the lesson. Nothing here is marked. */
export function Task({ lesson: { number, goal, scene }, cards, draft, onDraft, onNext }: Props) {
  const [compared, setCompared] = useState(false);
  const words = scene?.map(([jp]) => <Ja key={jp}>{jp}</Ja>);
  return (
    <section className="card settle">
      <h1>Your turn</h1>
      <p>{goal}</p>
      {scene && <>
        {number === 110
          ? scene.map(([jp]) => <Sound key={jp} text={jp} />)
          : <div className="scene">{words}</div>}
        <details>
          <summary>{number === 110 ? "Show the words" : "Show the reading and meaning"}</summary>
          <div className="scene">{scene.map(([jp, romaji, en]) =>
            <div key={jp}><Ja>{jp}</Ja><br /><small>{romaji}<br />{en}</small></div>)}</div>
        </details>
      </>}
      <label>Write it here in romaji or Japanese, or say it aloud
        <textarea value={draft} maxLength={1000} onChange={e => onDraft(e.target.value)} />
      </label>
      <WhiteboardButton />
      {compared ? <>
        <Hint>The app can’t mark your own writing. Check your small words and endings against these.</Hint>
        {cards.map(card => <PhraseView key={card.id} phrase={card} />)}
        {CHECKPOINTS[number] && <p>{CHECKPOINTS[number]}</p>}
        <button className="primary" onClick={onNext}>Start the check</button>
      </> : <button className="primary" onClick={() => setCompared(true)}>Compare with the lesson</button>}
    </section>
  );
}
