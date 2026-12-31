import { ArrowLeft, ArrowRight, List, Volume2 } from "lucide-react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { toRomaji } from "wanakana";
import { hasSound, play, stopSound, useLocalVoice } from "./audio";
import { items, lessons, stage1Status } from "./content";
import { notes, topics, type Row } from "./content/notes";
import type { Progress } from "./db";
import { withName } from "./LessonFlow";
import { lessonStatus, nextLesson } from "./logic/check";
import { Ja } from "./parts";
import { StudyTimer } from "./StudyTimer";
import type { Lesson } from "./types";
import "./Notes.css";

interface Props { progress: Progress; onStart: (lesson: Lesson) => void; onExit: () => void }

const order = topics.flatMap(t => t.lessons.map(n => lessons[n - 1]));
const hear = (text: string) => { play(text).catch(console.error); };

/** Marks the Japanese inside an English sentence, so it gets the right font and is read out properly. */
const marked = (text: string) => text.split(/([ぁ-ゖァ-ヺー一-龯]+)/).map((part, i) => i % 2 ? <Ja key={i}>{part}</Ja> : part);
const Text = ({ children }: { children: string }) => <p>{marked(children)}</p>;

const Rows = ({ rows }: { rows: (Row | [...Row, note: string])[] }) => (
  <ul className="note-rows">
    {rows.map(([jp, romaji, en, note]) => (
      <li key={jp + en}>
        <div>
          <Ja className="note-jp">{jp}</Ja>
          <span className="note-romaji" lang="ja-Latn">{romaji}</span>
          <span>{en}</span>
          {note && <small className="soft">{marked(note)}</small>}
        </div>
        {hasSound(jp) && <button className="sound" aria-label={`Listen to ${romaji}`} onClick={() => hear(jp)}><Volume2 aria-hidden /></button>}
      </li>
    ))}
  </ul>
);

function LessonNotes({ lesson, name }: { lesson: Lesson; name: string }) {
  const fill = withName(name);
  const cards = items.filter(i => i.lesson === lesson.number);
  const { text, chart, more } = notes[lesson.number];
  const symbols: [string, string][] = chart ? chart.split(" ").map(jp => [jp, toRomaji(jp)])
    : cards.filter(i => i.jp.length === 1).map(i => [i.jp, i.romaji]);
  const speaking = cards[0].type === "phrase";
  const { title, rule, examples } = lesson.pattern;
  return <>
    {text.map(t => <Text key={t}>{t}</Text>)}
    {speaking ? <section className="note mint note-pattern">
      <div>
        <h2>Pattern{title !== lesson.title && <>: <Ja>{title}</Ja></>}</h2>
        <Text>{rule}</Text>
        <Rows rows={examples.map(e => [fill(e.jp), fill(e.romaji), fill(e.en)])} />
      </div>
    </section> : <section className="note mint"><Text>{cards[0].note}</Text></section>}
    {symbols.length > 0 && <section>
      <h2>{chart ? "The blends" : "The symbols"}</h2>
      <div className={chart ? "vowels threes" : "vowels"}>
        {symbols.map(([jp, romaji]) => hasSound(jp)
          ? <button key={jp} className="sound" aria-label={`Hear ${romaji}`} onClick={() => hear(jp)}><Ja className="klee">{jp}</Ja>{romaji}</button>
          : <div key={jp} className="symbol"><Ja className="klee">{jp}</Ja>{romaji}</div>)}
      </div>
    </section>}
    <section>
      <h2>{speaking ? "Phrases in this lesson" : "Words in this lesson"}</h2>
      <Rows rows={cards.filter(i => i.jp.length > 1 || speaking).map(i => [fill(i.jp), fill(i.romaji), fill(i.en), !speaking ? "" : lesson.stage === 4 && i.kanji ? `${i.kanji} · ${i.note}` : i.note])} />
    </section>
    <section>
      <h2>More examples</h2>
      <Rows rows={more} />
    </section>
  </>;
}

export function Notes({ progress: { name, lessonStates }, onStart, onExit }: Props) {
  const [lesson, setLesson] = useState(() => nextLesson(lessons, lessonStates) ?? lessons[0]);
  const [list, setList] = useState(true); // on a phone, either the topics or one lesson fits
  useLocalVoice(); // an installed voice may turn up late
  const title = useRef<HTMLHeadingElement>(null);
  useLayoutEffect(() => { scrollTo(0, 0); title.current?.focus({ preventScroll: true }); }, [lesson, list]);
  useEffect(() => stopSound, [lesson]);

  const open = (l: Lesson) => { setLesson(l); setList(false); };
  const at = order.indexOf(lesson);
  const [before, after] = [order[at - 1], order[at + 1]];
  return (
    <div className={list ? "notes choosing" : "notes"}>
      <div className="notes-top">
        <button className="quiet" onClick={onExit}><ArrowLeft aria-hidden /> Home</button>
        <StudyTimer active />
      </div>
      <nav aria-label="Topics">
        <h1>Notes <span className="tag">{stage1Status}</span></h1>
        <p className="soft">Read ahead or look something up. There are no quizzes here.</p>
        {topics.map(topic => (
          <details key={topic.title} open={topic.lessons.includes(lesson.number)}>
            <summary>{topic.title}</summary>
            <ul>{topic.lessons.map(n => <li key={n}>
              <button className="quiet" aria-current={n === lesson.number ? "page" : undefined} onClick={() => open(lessons[n - 1])}>
                <span>{n}</span>{lessons[n - 1].title}
              </button>
            </li>)}</ul>
          </details>
        ))}
      </nav>
      <article className="card" key={lesson.id}>
        <button className="all-topics" onClick={() => setList(true)}><List aria-hidden /> All topics</button>
        <header>
          <small className="soft">{topics.find(t => t.lessons.includes(lesson.number))!.title} · Lesson {lesson.number}</small>
          <h1 ref={title} tabIndex={-1}>{lesson.title}</h1>
        </header>
        <LessonNotes lesson={lesson} name={name} />
        {lessonStatus(lesson, lessons, lessonStates) !== "locked" &&
          <button className="primary" onClick={() => onStart(lesson)}>Practise this lesson</button>}
        <nav className="flip" aria-label="More notes">
          {before ? <button onClick={() => open(before)}><ArrowLeft aria-hidden /> {before.title}</button> : <span />}
          {after && <button onClick={() => open(after)}>{after.title} <ArrowRight aria-hidden /></button>}
        </nav>
      </article>
    </div>
  );
}
