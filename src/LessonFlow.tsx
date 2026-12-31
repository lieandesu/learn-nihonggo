import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { useEffect, useLayoutEffect, useState } from "react";
import { Ask } from "./Ask";
import { DrawCheck } from "./Handwriting";
import { WhiteboardButton } from "./Whiteboard";
import { StudyTimer, studyClock } from "./StudyTimer";
import { CafeOrder, NamePractice, ReadCards, ScriptCheck, WriteCard } from "./ScriptPractice";
import { Task } from "./Task";
import { SpeakTurn, type TurnAttempt } from "./SpeakTurn";
import { hasSound, play, stopSound, useLocalVoice } from "./audio";
import { items, stage1Version } from "./content";
import { recordAttempt, saveRound } from "./db";
import { buildCheck, missed, passed, score, shuffle, SKILL, type Question } from "./logic/check";
import { clearPlace, loadPlace, savePlace } from "./logic/place";
import { Choices, Good, Hint, Ja, Notebook, PaperCrane, PhraseView, Sound } from "./parts";
import type { Item, Lesson, Outcome, Phrase } from "./types";

interface Props {
  lesson: Lesson;
  name: string;
  done: boolean; // passed before, so every card is open from the start
  nextTitle?: string;
  onName: (name: string) => void;
  onExit: () => void;
  onContinue?: () => void;
  save: (write: PromiseLike<unknown>) => void;
}
type Fill = (text: string) => string;
const sample: Fill = text => text.replace("[name]", "Maria"); // what the bundled recording says
const fillPhrase = (p: Phrase, fill: Fill): Phrase => ({ jp: fill(p.jp), romaji: fill(p.romaji), en: fill(p.en) });

export const withName = (name: string): Fill => text => text.replace("[name]", name.trim() || "Maria");

export function LessonFlow({ lesson, name, done, nextTitle, onName, onExit, onContinue, save }: Props) {
  const lessonItems = items.filter(i => i.lesson === lesson.number);
  const fill = withName(name);
  useLocalVoice(); // an installed voice may turn up late

  const learn: (Item | "sounds" | "read" | "name" | "pattern" | "intro" | "cafe" | "order" | "reply" | "task")[] = [];
  if (lesson.number === 1) learn.push("sounds");
  if (lesson.stage === 2) learn.push("read");
  else learn.push(...lessonItems);
  if (lesson.number === 15) learn.push("intro");
  if (lesson.number === 50) learn.push("name", "intro", "reply", "cafe", "order");
  learn.push("pattern");
  if (lesson.goal) learn.push("task");
  const [saved] = useState(() => loadPlace(lesson.id, items, learn.length));
  const [resumed, setResumed] = useState(!!saved && saved.step > 0);
  const [signature, setSignature] = useState(saved?.signature ?? "");
  const [drink, setDrink] = useState(saved?.drink ?? "");
  const [draft, setDraft] = useState(saved?.draft ?? "");
  const [step, setStep] = useState(saved?.step ?? 0);
  const [reached, setReached] = useState(done ? learn.length - 1 : saved?.reached ?? 0); // the furthest step opened, so going back never means redoing steps
  const [session] = useState(() => ({ sessionId: crypto.randomUUID(), startedAt: new Date() }));
  const [startTime] = useState(studyClock.elapsed);
  const [questions, setQuestions] = useState(saved?.questions ?? []); // the whole check
  const [round, setRound] = useState(saved?.round ?? []); // the questions being asked now
  const [at, setAt] = useState(saved?.at ?? 0);
  const [settled, setSettled] = useState(false); // the question on screen has been answered
  const [outcomes, setOutcomes] = useState<Record<number, Outcome>>(saved?.outcomes ?? {});

  // Focusing the main button scrolls a long screen to its end, so start each step from the top.
  useLayoutEffect(() => { scrollTo(0, 0); }, [step, at]);

  useEffect(() => stopSound, []);

  // An answered question is not asked again after closing the lesson. A passed check leaves nothing to come back to.
  useEffect(() => {
    const place = { step, reached, questions, round, at: settled ? at + 1 : at, outcomes, signature, drink, draft };
    if (step === learn.length && place.at === round.length && passed(score(questions.map(q => outcomes[q.id])))) clearPlace(lesson.id);
    else savePlace(lesson.id, place);
  }, [step, reached, questions, round, at, settled, outcomes, signature, drink, draft]);

  const startCheck = () => {
    const qs = buildCheck(lessonItems, items, i => hasSound(fill(i.jp)));
    setQuestions(qs);
    setRound(qs);
    setAt(0);
    setOutcomes({});
    setResumed(false);
    setStep(learn.length);
  };
  const goTo = (to: number) => {
    stopSound();
    setResumed(false);
    setStep(to);
    setReached(Math.max(reached, to));
  };
  const next = () => {
    if (step < learn.length - 1) return goTo(step + 1);
    stopSound();
    startCheck();
  };

  const answered = (q: Question, outcome: Outcome) => {
    const all = { ...outcomes, [q.id]: outcome };
    setOutcomes(all);
    setSettled(true);
    setResumed(false);
    if (at === round.length - 1)
      save(saveRound({ ...session, activeMs: studyClock.elapsed() - startTime,
        lessonId: lesson.id, score: score(questions.map(x => all[x.id])) }));
  };

  const learning = step < learn.length;
  const asking = !learning && at < round.length;
  const [part, n, of] = learning ? ["Learn", step + 1, learn.length] : ["Check", at + 1, round.length];
  const current = learn[step];
  const question = round[at];
  const practice = current === "intro" ? items.find(i => i.id === "s1-l13-p02") :
    current === "cafe" ? items.find(i => i.id === "s1-l08-p01") : undefined;

  return (
    <div className="screen">
      {(learning || asking) ? (
        <div className="top">
          <span className="soft">{part} {n} of {of}</span>
          <span className="bar"><span className="lilac" style={{ width: `${(n / of) * 100}%` }} /></span>
          <StudyTimer active />
          <button className="quiet" onClick={onExit}><X aria-hidden /> Stop for now</button>
        </div>
      ) : <StudyTimer />}
      {resumed && <Hint>
        <p>You’re back where you stopped.</p>
        <button onClick={() => goTo(0)}>Start over</button>
      </Hint>}
      {learning && reached > 0 && (
        <nav className="flip" aria-label="Lesson steps">
          <button disabled={step === 0} onClick={() => goTo(step - 1)}><ChevronLeft aria-hidden /> Back</button>
          {step < reached && <button onClick={() => goTo(step + 1)}>Next <ChevronRight aria-hidden /></button>}
        </nav>
      )}
      {current === "sounds" && <Sounds onNext={next} />}
      {current === "read" && <section className="card">
        <h1>{lesson.title}</h1><ReadCards cards={lessonItems} onNext={next} />
      </section>}
      {current === "name" && <NamePractice onNext={word => { setSignature(word); next(); }} />}
      {current === "order" && <CafeOrder name={signature || "マリア"} drink={drink || "コーヒー"} onNext={next} />}
      {current === "reply" && <Ask question={{
        id: 0, kind: "listen", item: items.find(i => i.id === "s1-l15-p03")!,
        options: ["I like anime", "I like music", "I’m a student", "I can speak a little"],
      }} fill={fill} sample="おんがくがすきです" onNext={next}
        onAnswered={(result, help) => save(recordAttempt({
          itemId: "s1-l15-p03", promptVersion: stage1Version, skill: "listen", help, result, source: "checked", mode: "choice",
        }))} />}
      {practice && <section className="card">
        {current === "intro" ? <>
          <h1>One minute about you</h1>
          <p>Speak for a minute. Greet someone, introduce yourself, and describe your home, studies and interests. Then record just your follow-up question.</p>
        </> : <>
          <h1>At the café</h1>
          <p>Read the menu aloud. Choose a drink.</p>
          <div className="row">{["コーヒー", "ジュース", "ミルク"].map(word =>
            <button key={word} lang="ja" aria-pressed={drink === word} onClick={() => setDrink(word)}>{word}</button>)}</div>
        </>}
        {(current === "intro" || drink) && <SpeakTurn item={practice} others={items.slice(0, 2)} onNext={next}
          prompt={current === "intro" ? "Ask what they like." : "Ask how much your drink costs."}
          onAttempt={a => save(recordAttempt({ ...a, itemId: practice.id, promptVersion: stage1Version }))} />}
      </section>}
      {current === "pattern" && <Pattern lesson={lesson} fill={fill} onNext={next} />}
      {current === "task" && <Task lesson={lesson} cards={lessonItems} draft={draft} onDraft={setDraft} onNext={next} />}
      {typeof current === "object" && (lesson.stage === 3
        ? <WriteCard key={current.id} item={current} onNext={next} />
        : <Card key={current.id} item={current} fill={fill} name={name} onName={onName} onNext={next} />)}
      {asking && <QuestionView key={question.id} question={question} fill={fill} save={save}
        onAnswered={o => answered(question, o)} onNext={() => { stopSound(); setSettled(false); setAt(at + 1); }} />}
      {!learning && !asking && (
        <Result finished={lesson.number === 50 ? "Foundations complete" : nextTitle ? "Lesson done" : "Elementary complete"} questions={questions} outcomes={outcomes} fill={fill} nextTitle={nextTitle} onExit={onExit} onContinue={onContinue} onMore={startCheck}
          onRetry={() => { setRound(shuffle(missed(questions, outcomes))); setResumed(false); setAt(0); }} />
      )}
    </div>
  );
}

interface QuestionProps { question: Question; fill: Fill; save: Props["save"]; onAnswered: (outcome: Outcome) => void; onNext: () => void }

/** Asks any kind of question and keeps the answer, for lesson checks and daily review alike. */
export function QuestionView({ question, fill, save, onAnswered, onNext }: QuestionProps) {
  const { item, kind, options } = question;
  const props = {
    question, item, onNext,
    onAnswered: (result: Outcome, help: number) => {
      if (kind !== "speak") save(recordAttempt({ // speaking turns save their own
        itemId: item.id, promptVersion: stage1Version, skill: SKILL[kind], help, result,
        source: kind === "draw" ? "self-rated" : "checked",
        mode: kind === "draw" ? "handwriting" : options.length ? "choice" : "typed",
      }));
      onAnswered(result);
    },
  };
  return kind === "speak" ? <OralCheck {...props} save={save} />
    : kind === "draw" ? <DrawCheck {...props} />
    : item.type !== "phrase" ? <ScriptCheck {...props} />
    : <Ask {...props} fill={fill} sample={sample(item.jp)} />;
}

export const Weak = ({ item, fill, hint }: { item: Item; fill: Fill; hint?: boolean }) => (
  <div className="weak">
    <PhraseView phrase={fillPhrase(item, fill)} />
    <Sound text={fill(item.jp)} sample={sample(item.jp)} />
    {hint && <Hint>{item.hint}.</Hint>}
  </div>
);

function OralCheck({ question, save, onAnswered, onNext }: {
  question: Question; save: Props["save"]; onAnswered: (outcome: Outcome, help: number) => void; onNext: () => void;
}) {
  const [answer, setAnswer] = useState<TurnAttempt>();
  const { item, options } = question;
  return <section className="card">
    <h1>Say this in Japanese</h1>
    <SpeakTurn item={item} prompt={item.en} others={options.map(jp => items.find(i => i.jp === jp)!)}
      onAttempt={attempt => {
        setAnswer(attempt);
        save(recordAttempt({ ...attempt, itemId: item.id, promptVersion: stage1Version }));
      }}
      onNext={() => {
        if (!answer) return;
        const result = answer.result;
        onAnswered(result === "correct" || result === "hinted" ? result : "wrong", answer.help);
        onNext();
      }} />
  </section>;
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
      <WhiteboardButton reference={phrase.jp} />
      {item.stage === 4 && item.kanji && <p>With kanji: <Ja>{item.kanji}</Ja></p>}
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

function Pattern({ lesson: { pattern, stage, number }, fill, onNext }: { lesson: Lesson; fill: Fill; onNext: () => void }) {
  const [picked, setPicked] = useState<string[]>([]);
  const answer = pattern.options[pattern.answer];
  const found = picked.includes(answer);
  const solved = found || picked.length === 2;
  return (
    <section className="card settle">
      <h1>Spot the pattern</h1>
      {pattern.examples.map((e, i) => <PhraseView key={i} phrase={fillPhrase(stage === 1 || stage === 4 ? e : { ...e, romaji: "" }, fill)} />)}
      <p><b>{pattern.question}</b> Take a guess.</p>
      <Choices options={pattern.options} picked={picked} answer={answer} solved={solved} onPick={o => setPicked([...picked, o])} />
      <div role="status">
        {!solved && picked.length > 0 && <Hint>Not quite. {pattern.hint}</Hint>}
        {solved && <Good><p>{found ? "Yes, that's it." : `It's “${answer}”.`}</p><p><b>{pattern.title}.</b> {pattern.rule}</p></Good>}
      </div>
      {solved && number === 15 && <p>Speaking checkpoint · 12 prompts and 8 listening questions. Rate your recordings or practise quietly for reading credit. Aim for 16 of 20 without help.</p>}
      {solved && number === 39 && <p>Reading checkpoint · Read 30 kana and 10 words from both scripts. Aim for 32 of 40 without help.</p>}
      {solved && number === 50 && <p>Final check · Listen to five names and type them in katakana. Aim for four without help.</p>}
      {solved && <button className="primary" autoFocus onClick={onNext}>{stage === 4 ? "Next: your turn" : "Start the check"}</button>}
    </section>
  );
}

interface ResultProps {
  finished: string;
  questions: Question[]; outcomes: Record<number, Outcome>; fill: Fill; nextTitle?: string;
  onRetry: () => void; onMore: () => void; onContinue?: () => void; onExit: () => void;
}

function Result({ finished, questions, outcomes, fill, nextTitle, onRetry, onMore, onContinue, onExit }: ResultProps) {
  const total = score(questions.map(q => outcomes[q.id]));
  const done = passed(total);
  const weak = [...new Set(missed(questions, outcomes).map(q => q.item))];
  const stuck = new Set(questions.map(q => q.item)).size - weak.length;
  const right = questions.length - missed(questions, outcomes).length;
  return (
    <section className="card settle">
      {done ? <PaperCrane /> : <Notebook />}
      <h1>{done ? finished : "Nearly there"}</h1>
      <p>You got {right} of {questions.length} without help.</p>
      {questions.some(q => q.kind === "speak") && <p>Recordings use your own ratings. Quiet answers count as reading practice.</p>}
      {questions.some(q => q.kind === "draw") && <p>Handwriting results use your own ratings.</p>}
      {!done && <p>{stuck} items correct. Review the {weak.length} below before another round.</p>}
      {done && weak.length > 0 && <p>Still a little shaky:</p>}
      {weak.map(item => <Weak key={item.id} item={item} fill={fill} hint={!done} />)}
      {done
        ? <>{onContinue && <button className="primary" autoFocus onClick={onContinue}>Continue: {nextTitle}</button>}
            <button className={onContinue ? "" : "primary"} autoFocus={!onContinue} onClick={onMore}>Practise more</button>
            <button onClick={onExit}>Stop for today</button></>
        : <><button className="primary" autoFocus onClick={onRetry}>Practise {weak.length === 1 ? "it" : "these"} now</button>
            <button onClick={onExit}>Stop for today</button></>}
    </section>
  );
}
