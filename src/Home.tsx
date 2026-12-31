import {
  ArrowRight, BookOpen, Check, ChevronDown, ChevronRight, CircleHelp, CloudCheck,
  CloudOff, Ear, Laptop, LockKeyhole, Menu, Mic, Moon, NotebookText, PenLine, Play, RefreshCw, Repeat2, Settings, Sun, X,
} from "lucide-react";
import { Fragment, useEffect, useLayoutEffect, useRef, useState } from "react";
import { isSynthetic, useLocalVoice } from "./audio";
import { items, lessons, reviewedIds, shop, stage1Status } from "./content";
import type { Progress } from "./db";
import { lessonStatus, nextLesson } from "./logic/check";
import { dueItems, REVIEW_SIZE } from "./logic/review";
import { addDays, isMastered, localDate } from "./logic/schedule";
import { reviewReason } from "./logic/shop";
import { Hint } from "./parts";
import { Resources } from "./Resources";
import { StudyTimer } from "./StudyTimer";
import type { SyncResult, SyncState } from "./sync";
import { SyncPanel } from "./SyncPanel";
import type { Lesson } from "./types";
import { WhiteboardButton } from "./Whiteboard";
import "./Home.css";

const skills = [
  { skill: "speak", label: "Speaking", Icon: Mic, tint: "peach" },
  { skill: "listen", label: "Listening", Icon: Ear, tint: "sky" },
  { skill: "read", label: "Reading", Icon: BookOpen, tint: "mint" },
  { skill: "write", label: "Writing", Icon: PenLine, tint: "lilac" },
] as const;

const units = [
  { title: "Speak", first: 1, last: 15, icon: <Mic aria-hidden /> },
  { title: "Hiragana", first: 16, last: 29, icon: <span lang="ja">あ</span> },
  { title: "Katakana", first: 30, last: 39, icon: <span lang="ja">ア</span> },
  { title: "Write & type", first: 40, last: 50, icon: <PenLine aria-hidden /> },
  { title: "About me", first: 51, last: 54, icon: <span lang="ja">私</span> },
  { title: "Sentences", first: 55, last: 72, icon: <span lang="ja">文</span> },
  { title: "First kanji", first: 73, last: 79, icon: <span lang="ja">字</span> },
  { title: "Getting around", first: 80, last: 90, icon: <span lang="ja">町</span> },
  { title: "Casual & rules", first: 91, last: 100, icon: <span lang="ja">話</span> },
  { title: "Plans", first: 101, last: 110, icon: <span lang="ja">友</span> },
];
const stages = [{ title: "Foundations", first: 1, last: 50 }, { title: "Elementary", first: 51, last: 110 }];
const unitFor = (lesson: Lesson) => units.find(unit => lesson.number <= unit.last)!;

const speakingGoals = [
  "Learn how to say hello and goodbye at different times of day.",
  "Thank someone, get their attention and ask politely.",
  "Introduce yourself and say where you’re from.",
  "Show you understand or ask someone to repeat a phrase.",
  "Ask someone’s name and learn what things are called.",
  "Count from one to ten and recognize numbers by ear.",
  "Say prices in hundreds, thousands and ten-thousands.",
  "Ask the price, choose an item and pay by card.",
  "Order at a restaurant and ask for the bill.",
  "Use everyday expressions at mealtime and at the door.",
  "Ask for directions and listen for nearby landmarks.",
  "Ask the time and tell the hour and half hour.",
  "Share your interests and ask about someone else’s.",
  "Talk about what you study and how much Japanese you speak.",
  "Introduce yourself, then try the speaking and listening checkpoint.",
];

function goal(lesson: Lesson) {
  if (lesson.goal) return lesson.goal;
  if (lesson.stage === 1) return speakingGoals[lesson.number - 1];
  if (lesson.number === 39) return "Read a café menu, then check your recall of 30 kana and 10 words.";
  if (lesson.stage === 2) return "Listen to the sounds and practise reading words aloud.";
  if (lesson.number <= 47) return "Trace each stroke, then write the characters from memory.";
  if (lesson.number === 50) return "Write your name, introduce yourself and place a café order.";
  return "Listen to each word and type it in the correct Japanese script.";
}

function greeting(hour: number) {
  return hour >= 4 && hour < 12 ? "Good morning" : hour >= 12 && hour < 18 ? "Good afternoon" : "Good evening";
}

interface Props { progress: Progress; onStart: (lesson: Lesson) => void; onReview: () => void; onNotes: () => void; onShop: () => void; updated: boolean; syncState: SyncState; onSynced: (r: SyncResult) => void }

function LessonMenu({ today, states, onStart, onNotes }: {
  today: Lesson; states: Progress["lessonStates"]; onStart: Props["onStart"]; onNotes: () => void;
}) {
  const drawer = useRef<HTMLDialogElement>(null);
  const [mobile, setMobile] = useState(() => matchMedia("(max-width: 860px)").matches);
  const currentUnit = unitFor(today);
  const [expanded, setExpanded] = useState<number | null>(currentUnit.first);
  const active = useRef<HTMLButtonElement>(null);
  const done = new Set(states.filter(s => s.status === "done").map(s => s.lessonId));
  const stage = stages.find(s => today.number <= s.last)!;
  const course = lessons.slice(stage.first - 1, stage.last);
  const count = course.filter(l => done.has(l.id)).length;

  useEffect(() => {
    const media = matchMedia("(max-width: 860px)");
    const resize = () => setMobile(media.matches);
    media.addEventListener("change", resize);
    return () => media.removeEventListener("change", resize);
  }, []);
  useEffect(() => setExpanded(currentUnit.first), [currentUnit]);
  useLayoutEffect(() => {
    if (!mobile) active.current?.scrollIntoView({ block: "nearest" });
  }, [expanded, today, mobile]);

  const menu = <nav aria-label="Lessons" className="course-menu">
    <div className="brand">
      <img src={import.meta.env.BASE_URL + "favicon.svg"} alt="" width="40" height="40" />
      Nihongo Coach
      {mobile && <button className="icon-button" aria-label="Close lessons" onClick={() => drawer.current?.close()}><X aria-hidden /></button>}
    </div>
    <section className="course-progress">
      <h2>{stage.title} <span className="tag">{stage1Status}</span></h2>
      <div className="progress-caption"><span>{count} of {course.length} lessons done</span><b>{Math.round(count / course.length * 100)}%</b></div>
      <span className="bar"><span style={{ width: `${count / course.length * 100}%` }} /></span>
    </section>
    <div className="unit-list">
      {units.map(({ first, last, title, icon }) => {
        const group = lessons.slice(first - 1, last);
        const open = expanded === first;
        return <Fragment key={first}>
        {stages.some(s => s.first === first) && <h2 className="stage">{stages.find(s => s.first === first)!.title}</h2>}
        <section className="unit">
          <h3>
            <button aria-expanded={open} aria-controls={`unit-${first}`} onClick={() => setExpanded(open ? null : first)}>
              {icon}{title}
              <small>{group.filter(l => done.has(l.id)).length}/{group.length}</small>
              <ChevronDown aria-hidden />
            </button>
          </h3>
          <ol className="path" id={`unit-${first}`} hidden={!open} tabIndex={0} aria-label={`${title} lessons`}>
            {group.map(lesson => {
              const status = lessonStatus(lesson, lessons, states);
              const current = lesson === today;
              const label = status === "done" ? "completed, practise again" : status === "open" ? "up next" : "locked";
              return <li key={lesson.id}>
                <button ref={current ? active : undefined} aria-current={current ? "step" : undefined}
                  disabled={status === "locked"} aria-label={`Lesson ${lesson.number}, ${lesson.title}, ${label}`}
                  onClick={() => { drawer.current?.close(); onStart(lesson); }}>
                  <span>{lesson.number}</span>{lesson.title}
                  {status === "done" ? <Check aria-hidden /> : status === "locked" ? <LockKeyhole aria-hidden /> : <Play fill="currentColor" aria-hidden />}
                </button>
              </li>;
            })}
          </ol>
        </section>
        </Fragment>;
      })}
    </div>
    <button className="resources-trigger" onClick={() => { drawer.current?.close(); onNotes(); }}>
      <NotebookText aria-hidden /> Notes <ChevronRight aria-hidden />
    </button>
    <Resources />
  </nav>;

  if (!mobile) return <aside>{menu}</aside>;
  return <>
    <button className="lessons-trigger" aria-haspopup="dialog" onClick={() => {
      drawer.current?.showModal();
      active.current?.scrollIntoView({ block: "nearest" });
    }}><Menu aria-hidden /> Lessons</button>
    <dialog ref={drawer} className="lesson-drawer" aria-label="Lessons"
      onClick={e => { if (e.target === drawer.current) drawer.current?.close(); }}>{menu}</dialog>
  </>;
}

function SkillOverview({ progress }: { progress: Progress }) {
  const [help, setHelp] = useState(false);
  return <section aria-labelledby="skills-title" className="skill-overview">
    <h2 id="skills-title">Your skills
      <button className="icon-button" aria-label="How progress works" aria-expanded={help} onClick={() => setHelp(!help)}>
        <CircleHelp aria-hidden />
      </button>
    </h2>
    {help && <p className="soft">Speaking shows how often you rated a recording “Matched” without help. The other bars show how many practised items you still knew after at least 11 days. Only reviewed content counts as solid.</p>}
    <ul className="skills">
      {skills.map(({ skill, label, Icon, tint }) => {
        const seen = progress.itemProgress.filter(p => p.skill === skill);
        const speaking = skill === "speak";
        const total = speaking ? seen.reduce((n, p) => n + p.seen, 0) : seen.length;
        const count = speaking ? seen.reduce((n, p) => n + p.correct, 0) : seen.filter(p => isMastered(p, reviewedIds)).length;
        return <li key={skill}>
          <div><span className={tint}><Icon aria-hidden /></span>{label}</div>
          <span className="bar"><span className={tint} style={{ width: `${total ? count / total * 100 : 0}%` }} /></span>
          <small className="soft">{total ? `${count} of ${total} ${speaking ? "rated Matched" : "solid"}` : "Not started"}</small>
        </li>;
      })}
    </ul>
  </section>;
}

const syncStatus = {
  off: { label: "Saved locally", Icon: Laptop },
  syncing: { label: "Syncing…", Icon: RefreshCw },
  synced: { label: "Synced", Icon: CloudCheck },
  offline: { label: "Offline", Icon: CloudOff },
  denied: { label: "Reconnect", Icon: CloudOff },
  outdated: { label: "Update needed", Icon: RefreshCw },
  failed: { label: "Sync failed", Icon: CloudOff },
};

function ReviewCard({ progress: { itemProgress, attempts }, onReview }: { progress: Progress; onReview: () => void }) {
  const day = localDate();
  const due = dueItems(itemProgress, attempts, items, day).length;
  const later = itemProgress.filter(p => p.due > day && items.some(i => i.id === p.itemId)).map(p => p.due).sort()[0];
  if (!due && !later) return null;
  const when = later === addDays(day, 1) ? "tomorrow"
    : later && `on ${new Date(`${later}T00:00`).toLocaleDateString("en", { weekday: "long", day: "numeric", month: "long" })}`;
  return <section className="review-card">
    <span className="tool-icon mint"><Repeat2 aria-hidden /></span>
    <div>
      <h2>{due ? "Review today" : "Nothing to review today"}</h2>
      <small>{!due ? `Your next review is ${when}.`
        : due > 2 * REVIEW_SIZE ? `${due} questions are waiting, so try a few rounds of these before a new lesson.`
        : `${due} ${due === 1 ? "question" : "questions"} from lessons you’ve studied, before you forget them.`}</small>
    </div>
    {due > 0 && <button onClick={onReview}>Start review <ArrowRight aria-hidden /></button>}
  </section>;
}

export function Home({ progress, onStart, onReview, onNotes, onShop, updated, syncState, onSynced }: Props) {
  const { name, lessonStates, attempts } = progress;
  const next = nextLesson(lessons, lessonStates);
  const best = (l: Lesson) => lessonStates.find(s => s.lessonId === l.id)?.bestScore ?? 0;
  const today = next ?? [...lessons].sort((a, b) => best(a) - best(b))[0];
  const settings = useRef<HTMLDialogElement>(null);
  const { label, Icon: SyncIcon } = syncStatus[syncState];
  const hour = new Date().getHours();
  const TimeIcon = hour >= 4 && hour < 18 ? Sun : Moon;
  useLayoutEffect(() => { window.scrollTo(0, 0); }, []);

  return (
    <div className="dashboard">
      <LessonMenu today={today} states={lessonStates} onStart={onStart} onNotes={onNotes} />
      <div className="dashboard-body">
        <header className="dashboard-header">
          <div className="greeting">
            <h1>{greeting(hour)}{name && `, ${name}`}! <TimeIcon aria-hidden /></h1>
            <StudyTimer />
          </div>
          <button className="settings-trigger" aria-haspopup="dialog" onClick={() => settings.current?.showModal()}>
            <SyncIcon aria-hidden />{label}<Settings aria-hidden /><span>Settings</span>
          </button>
        </header>
        {updated && <div role="status"><Hint><p>A new version of the app is ready.</p><button onClick={() => location.reload()}>Update now</button></Hint></div>}
        {syncState === "denied" && <Hint>Open Settings to reconnect your devices. Your progress is saved here.</Hint>}
        {syncState === "outdated" && <Hint>Another device has a newer version of this app. Reload to update.</Hint>}

        <ReviewCard progress={progress} onReview={onReview} />
        <section className="today">
          <div className="lesson-meta">
            <BookOpen aria-hidden /> {next ? "Lesson" : "Review lesson"} {today.number} <span>·</span> {unitFor(today).title}
          </div>
          <h2>{today.title}</h2>
          <p>{goal(today)}</p>
          <button className="primary" onClick={() => onStart(today)}>
            {next ? "Start today's session" : "Practise again"} <ArrowRight aria-hidden />
          </button>
        </section>

        <section className="practice">
          <h2>Practice tools</h2>
          <div className="tool-grid">
            <button onClick={onNotes}>
              <span className="tool-icon butter"><NotebookText aria-hidden /></span>
              <span><b>Notes</b><small>Every topic explained, with no quiz</small></span>
              <ChevronRight aria-hidden />
            </button>
            <button onClick={onShop}>
              <span className="tool-icon sky"><Mic aria-hidden /></span>
              <span><b>Voice practice</b><small>{reviewReason(attempts, shop) ?? `${shop.title} · ${shop.status}`}</small></span>
              <ChevronRight aria-hidden />
            </button>
            <WhiteboardButton>
              <span className="tool-icon lilac"><PenLine aria-hidden /></span>
              <span><b>Whiteboard</b><small>Practise writing freely</small></span>
              <ChevronRight aria-hidden />
            </WhiteboardButton>
          </div>
        </section>
        <SkillOverview progress={progress} />
      </div>
      <dialog className="settings-panel" ref={settings} aria-labelledby="settings-title">
        <header><h2 id="settings-title">Settings</h2>
          <button className="icon-button" aria-label="Close settings" onClick={() => settings.current?.close()}><X aria-hidden /></button>
        </header>
        <SyncPanel state={syncState} onSynced={onSynced} />
        <ThisDevice synced={syncState !== "off"} />
      </dialog>
    </div>
  );
}

const MIC = { granted: "allowed.", denied: "blocked. Allow it for this page in your browser's settings. Lessons still work without it.", prompt: "your browser will ask the first time you record." };

function ThisDevice({ synced }: { synced: boolean }) {
  const voice = useLocalVoice();
  const [mic, setMic] = useState<PermissionState>();
  const [downloaded, setDownloaded] = useState(false);
  useEffect(() => {
    navigator.permissions?.query({ name: "microphone" }).then(p => setMic(p.state), () => {});
    navigator.serviceWorker?.ready.then(() => setDownloaded(true));
  }, []);
  return (
    <details>
      <summary>What works on this device</summary>
      <ul className="facts">
        <li><b>Without internet:</b> {location.hostname === "localhost" ? "everything, while the app is running on this computer."
          : downloaded ? "everything. The lessons are saved on this device." : "not yet. Keep this page open until the lessons are downloaded."}</li>
        <li><b>On a phone:</b> choose Share, then Add to Home Screen. Otherwise the phone may clear your progress after a while.</li>
        {isSynthetic && <li><b>Japanese sound:</b> included. It is a computer voice, and no Japanese speaker has checked it yet, which is why the lessons say Preview.</li>}
        <li><b>Your own name spoken:</b> {voice ? "yes, with this device's Japanese voice." : "needs a Japanese voice installed on this device. None found."}</li>
        <li><b>Microphone:</b> {mic ? MIC[mic] : "your browser will ask when you record."} Recordings never leave this device.</li>
        <li><b>Judging your pronunciation:</b> not possible yet. You compare and rate your own recordings.</li>
        <li><b>Your progress:</b> {synced ? "saved here and in your private GitHub repository." : "saved only in this browser. Connect your devices to keep a second copy."}</li>
      </ul>
    </details>
  );
}
