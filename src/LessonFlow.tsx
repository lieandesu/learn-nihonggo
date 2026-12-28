import { X } from "lucide-react";
import { useEffect, useLayoutEffect, useState } from "react";
import { Ask } from "./Ask";
import { hasSound, play, stopSound, useLocalVoice } from "./audio";
import { items, stage1Version } from "./content";
import { recordAttempt, saveRound } from "./db";
import { buildCheck, missed, passed, score, SKILL, type Question } from "./logic/check";
import { Choices, Good, Hint, Ja, Notebook, PaperCrane, PhraseView, Sound } from "./parts";
import type { Item, Lesson, Outcome, Phrase } from "./types";

interface Props {
  lesson: Lesson;
  name: string;
  nextTitle?: string;
  onName: (name: string) => void;
  onExit: () => void;
  onContinue?: () => void;
  save: (write: PromiseLike<unknown>) => void;
}
type Fill = (text: string) => string;
const sample: Fill = text => text.replace("[name]", "Maria"); // what the bundled recording says
const fillPhrase = (p: Phrase, fill: Fill): Phrase => ({ jp: fill(p.jp), romaji: fill(p.romaji), en: fill(p.en) });

export function LessonFlow({ lesson, name, nextTitle, onName, onExit, onContinue, save }: Props) {
  const lessonItems = items.filter(i => i.lesson === lesson.number);
  const fill: Fill = text => text.replace("[name]", name.trim() || "Maria");
  useLocalVoice(); // an installed voice may turn up late

  const learn = [...(lesson.number === 1 ? ["sounds" as const] : []), ...lessonItems, "pattern" as const];
  const [step, setStep] = useState(0);
  const [session] = useState(() => ({ sessionId: crypto.randomUUID(), startedAt: new Date() }));
  const [questions, setQuestions] = useState<Question[]>([]); // the whole check
  const [round, setRound] = useState<Question[]>([]); // the questions being asked now
  const [at, setAt] = useState(0);
  const [outcomes, setOutcomes] = useState<Record<number, Outcome>>({});

  // Focusing the main button scrolls a long screen to its end, so start each step from the top.
  useLayoutEffect(() => { scrollTo(0, 0); }, [step, at]);

  useEffect(() => stopSound, []);

  const startCheck = () => {
    const qs = buildCheck(lessonItems, items, i => hasSound(fill(i.jp)));
    setQuestions(qs);
    setRound(qs);
    setAt(0);
    setOutcomes({});
    setStep(learn.length);
  };
  const next = () => step === learn.length - 1 ? startCheck() : setStep(step + 1);

  const answered = (q: Question, outcome: Outcome, help: number) => {
    const all = { ...outcomes, [q.id]: outcome };
    setOutcomes(all);
    save(recordAttempt({
      itemId: q.item.id, promptVersion: stage1Version, skill: SKILL[q.kind], help, result: outcome, source: "checked",
      mode: q.kind === "type" || q.kind === "dictation" ? "typed" : "choice",
    }));
    if (at === round.length - 1)
      save(saveRound({ ...session, lessonId: lesson.id, score: score(questions.map(x => all[x.id])) }));
  };

  const learning = step < learn.length;
  const asking = !learning && at < round.length;
  const [part, n, of] = learning ? ["Learn", step + 1, learn.length] : ["Check", at + 1, round.length];
  const current = learn[step];

  return (
    <div className="screen">
      {(learning || asking) && (
        <div className="top">
          <span className="soft">{part} {n} of {of}</span>
          <span className="bar"><span className="lilac" style={{ width: `${(n / of) * 100}%` }} /></span>
          <button className="quiet" onClick={onExit}><X aria-hidden /> Stop for now</button>
        </div>
      )}
      {learning && (current === "sounds" ? <Sounds onNext={next} />
        : current === "pattern" ? <Pattern lesson={lesson} fill={fill} onNext={next} />
        : <Card key={current.id} item={current} fill={fill} name={name} onName={onName} onNext={next} />)}
      {asking && <Ask key={`${round.length}-${round[at].id}`} question={round[at]} fill={fill} sample={sample(round[at].item.jp)}
        onAnswered={(o, help) => answered(round[at], o, help)} onNext={() => setAt(at + 1)} />}
      {!learning && !asking && (
        <Result questions={questions} outcomes={outcomes} fill={fill} nextTitle={nextTitle} onExit={onExit} onContinue={onContinue} onMore={startCheck}
          onRetry={() => { setRound(missed(questions, outcomes)); setAt(0); }} />
      )}
    </div>
  );
}

function Sounds({ onNext }: { onNext: () => void }) {
  return (
    <section className="card settle">
      <h1>Sounds and beats</h1>
      <p>Japanese has five vowels: a, i, u, e, o. Your Filipino vowels are a good starting point. Listen, then copy.</p>
      <div className="vowels">
        {["あa", "いi", "うu", "えe", "おo"].map(([kana, sound]) => (
          <button key={kana} type="button" className="sound" onClick={() => { play(kana).catch(() => {}); }} aria-label={`Hear ${sound}`}>
            <Ja className="klee">{kana}</Ja>{sound}
          </button>
        ))}
      </div>
      <Sound text="あ、い、う、え、お" />
      <p>Japanese is spoken in even beats. Clap once per beat. A beat is not always one letter: きゃ has two letters but takes one beat.</p>
      <Beats beats={["きゃ"]} romaji="kya" />
      <p>A small っ is a silent beat. Hold still for it, because it changes the word.</p>
      <Beats beats={["き", "て"]} romaji="kite" en="come" speaker="beats" />
      <Beats beats={["き", "っ", "て"]} romaji="kitte" en="stamp" speaker="beats" />
      <p>A long vowel takes an extra beat, and that changes the word too.</p>
      <Beats beats={["お", "ば", "さ", "ん"]} romaji="obasan" en="aunt" />
      <Beats beats={["お", "ば", "あ", "さ", "ん"]} romaji="obaasan" en="grandmother" />
      <button className="primary" autoFocus onClick={onNext}>Next: first phrase</button>
    </section>
  );
}

const Beats = ({ beats, romaji, en, speaker }: { beats: string[]; romaji: string; en?: string; speaker?: string }) => (
  <div className="beats">
    <span className="row" lang="ja" role="img" aria-label={`${beats.join("")}, ${beats.length} ${beats.length === 1 ? "beat" : "beats"}`}>
      {beats.map((b, i) => <span key={i} className="beat">{b}</span>)}
    </span>
    <span>{romaji}{en && ` (${en})`}, {beats.length} {beats.length === 1 ? "beat" : "beats"}</span>
    <Sound text={beats.join("")} speaker={speaker} />
  </div>
);

interface CardProps { item: Item; fill: Fill; name: string; onName: (name: string) => void; onNext: () => void }

function Card({ item, fill, name, onName, onNext }: CardProps) {
  const phrase = fillPhrase(item, fill);
  const spoken = hasSound(phrase.jp) ? phrase.jp : sample(item.jp);
  useEffect(() => { play(spoken).catch(() => {}); }, []); // once, when the card appears; the buttons report any failure
  return (
    <section className="card settle">
      <PhraseView phrase={phrase} />
      <Sound text={phrase.jp} sample={sample(item.jp)} />
      <p>{item.note}</p>
      {item.jp.includes("[name]") && (
        <label>Your name, so this phrase is about you
          <input value={name} maxLength={30} autoComplete="off" placeholder="Maria" onChange={e => onName(e.target.value)} />
        </label>
      )}
      <p><b>Your turn:</b> say it out loud twice, once slowly and once at normal speed.</p>
      <button className="primary" autoFocus onClick={onNext}>I said it aloud</button>
    </section>
  );
}

function Pattern({ lesson: { pattern }, fill, onNext }: { lesson: Lesson; fill: Fill; onNext: () => void }) {
  const [picked, setPicked] = useState<string[]>([]);
  const answer = pattern.options[pattern.answer];
  const found = picked.includes(answer);
  const solved = found || picked.length === 2;
  return (
    <section className="card settle">
      <h1>Spot the pattern</h1>
      {pattern.examples.map((e, i) => <PhraseView key={i} phrase={fillPhrase(e, fill)} />)}
      <p><b>{pattern.question}</b> Take a guess.</p>
      <Choices options={pattern.options} picked={picked} answer={answer} solved={solved} onPick={o => setPicked([...picked, o])} />
      <div role="status">
        {!solved && picked.length > 0 && <Hint>Not quite. {pattern.hint}</Hint>}
        {solved && <Good><p>{found ? "Yes, that's it." : `It's “${answer}”.`}</p><p><b>{pattern.title}.</b> {pattern.rule}</p></Good>}
      </div>
      {solved && <button className="primary" autoFocus onClick={onNext}>Start the check</button>}
    </section>
  );
}

interface ResultProps {
  questions: Question[]; outcomes: Record<number, Outcome>; fill: Fill; nextTitle?: string;
  onRetry: () => void; onMore: () => void; onContinue?: () => void; onExit: () => void;
}

function Result({ questions, outcomes, fill, nextTitle, onRetry, onMore, onContinue, onExit }: ResultProps) {
  const total = score(questions.map(q => outcomes[q.id]));
  const done = passed(total);
  const weak = [...new Set(missed(questions, outcomes).map(q => q.item))];
  const stuck = new Set(questions.map(q => q.item)).size - weak.length;
  const right = questions.length - missed(questions, outcomes).length;
  return (
    <section className="card settle">
      {done ? <PaperCrane /> : <Notebook />}
      <h1>{done ? "Lesson done" : "Nearly there"}</h1>
      <p>You got {right} of {questions.length} without help.</p>
      {!done && <p>{stuck} {stuck === 1 ? "phrase" : "phrases"} stuck, {weak.length} {weak.length === 1 ? "needs" : "need"} another round. Look at {weak.length === 1 ? "it" : "these"} first.</p>}
      {done && weak.length > 0 && <p>Still a little shaky:</p>}
      {weak.map(item => (
        <div key={item.id} className="weak">
          <PhraseView phrase={fillPhrase(item, fill)} />
          <Sound text={fill(item.jp)} sample={sample(item.jp)} />
          {!done && <Hint>{item.hint}.</Hint>}
        </div>
      ))}
      {done
        ? <>{onContinue && <button className="primary" autoFocus onClick={onContinue}>Continue: {nextTitle}</button>}
            <button className={onContinue ? "" : "primary"} autoFocus={!onContinue} onClick={onMore}>Practise more</button>
            <button onClick={onExit}>Stop for today</button></>
        : <><button className="primary" autoFocus onClick={onRetry}>Practise {weak.length === 1 ? "it" : "these"} now</button>
            <button onClick={onExit}>Stop for today</button></>}
    </section>
  );
}
