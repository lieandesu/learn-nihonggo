import { BookOpen, Check, Ear, Lock, Mic, PenLine } from "lucide-react";
import { useEffect, useState } from "react";
import { isSynthetic, useLocalVoice } from "./audio";
import { lessons, reviewedIds, shop, stage1Status } from "./content";
import type { Progress } from "./db";
import { lessonStatus, nextLesson } from "./logic/check";
import { isMastered } from "./logic/schedule";
import { reviewReason } from "./logic/shop";
import { Hint, TeaCup } from "./parts";
import type { SyncResult, SyncState } from "./sync";
import { SyncPanel } from "./SyncPanel";
import type { Lesson } from "./types";
import { WhiteboardButton } from "./Whiteboard";

const SKILLS = [
  { skill: "speak", label: "Speak", Icon: Mic, tint: "sky" },
  { skill: "listen", label: "Listen", Icon: Ear, tint: "sky" },
  { skill: "read", label: "Read", Icon: BookOpen, tint: "lilac" },
  { skill: "write", label: "Write", Icon: PenLine, tint: "lilac" },
] as const;

const units = [
  { title: "Speak", first: 1, last: 15 },
  { title: "Read hiragana", first: 16, last: 29 },
  { title: "Read katakana", first: 30, last: 39 },
  { title: "Write and type", first: 40, last: 50 },
];

function greeting(hour = new Date().getHours()) {
  return hour >= 4 && hour < 12 ? "Good morning" : hour >= 12 && hour < 18 ? "Good afternoon" : "Good evening";
}

interface Props { progress: Progress; onStart: (lesson: Lesson) => void; onShop: () => void; updated: boolean; syncState: SyncState; onSynced: (r: SyncResult) => void }

export function Home({ progress, onStart, onShop, updated, syncState, onSynced }: Props) {
  const { name, lessonStates, itemProgress, attempts } = progress;
  const next = nextLesson(lessons, lessonStates);
  const best = (l: Lesson) => lessonStates.find(s => s.lessonId === l.id)?.bestScore ?? 0;
  const today = next ?? [...lessons].sort((a, b) => best(a) - best(b))[0];

  return (
    <div className="screen settle">
      <TeaCup />
      {updated && <div role="status"><Hint><p>A new version of the app is ready.</p><button onClick={() => location.reload()}>Update now</button></Hint></div>}
      {syncState === "denied" && <Hint>Your devices have stopped syncing, because GitHub no longer accepts the access key. Your progress is safe here. Connect again at the bottom of this page.</Hint>}
      {syncState === "outdated" && <Hint>Another device has a newer version of this app. Close this one and open it again to update.</Hint>}
      <header>
        <h1>{greeting()}{name && `, ${name}`}!</h1>
        {next
          ? <p>Today: Lesson {today.number}, {today.title}</p>
          : <p>You have finished every lesson there is so far. Today: another round of Lesson {today.number}, {today.title}.</p>}
        <p className="soft">Foundations · {lessons.filter(l => lessonStatus(l, lessons, lessonStates) === "done").length} of {lessons.length} lessons done</p>
      </header>
      <div className="study-actions">
        <button className="primary" autoFocus onClick={() => onStart(today)}>Start today's session</button>
        <WhiteboardButton />
      </div>

      <section className="card">
        <h2>Voice lesson: {shop.title} <span className="tag">{shop.status}</span></h2>
        <p>{reviewReason(attempts, shop) ?? "Ask what two things cost, then catch the answers."}</p>
        <button onClick={onShop}><Mic aria-hidden /> Go to the shop</button>
      </section>

      <section aria-label="Your skills">
        <ul className="skills">
          {SKILLS.map(({ skill, label, Icon, tint }) => {
            const seen = itemProgress.filter(p => p.skill === skill);
            const solid = seen.filter(p => isMastered(p, reviewedIds)).length;
            return (
              <li key={skill}>
                <span className="skill"><Icon aria-hidden /> {label}</span>
                <span className="bar"><span className={tint} style={{ width: `${seen.length ? (solid / seen.length) * 100 : 0}%` }} /></span>
                <small className="soft">{!seen.length ? "not started" : skill === "speak" ? `${seen.length} said, self-rated` : `${solid} of ${seen.length} solid`}</small>
              </li>
            );
          })}
        </ul>
        <small className="soft">“Solid” means you still knew it after 11 days or more.</small>
      </section>

      <nav aria-label="Your path">
        <h2>Foundations <span className="tag">{stage1Status}</span></h2>
        {units.map(({ title, first, last }) => (
          <details key={first} className="unit" open={today.number >= first && today.number <= last}>
            <summary>{title} <small className="soft">· Lessons {first}–{last}</small></summary>
            <ol className="path">
              {lessons.slice(first - 1, last).map(l => {
                const status = lessonStatus(l, lessons, lessonStates);
                const label = `Lesson ${l.number}, ${l.title}: ${status === "done" ? "done, practise again" : status === "open" ? "up next" : "opens after the lesson before it"}`;
                return (
                  <li key={l.id}>
                    <button className={`stop ${status}`} disabled={status === "locked"} aria-label={label} title={label} onClick={() => onStart(l)}>
                      <span>{l.number}</span> {l.title}
                      {status === "done" ? <Check aria-hidden /> : status === "locked" ? <Lock aria-hidden /> : null}
                    </button>
                  </li>
                );
              })}
            </ol>
          </details>
        ))}
      </nav>

      <SyncPanel state={syncState} onSynced={onSynced} />
      <ThisDevice synced={syncState !== "off"} />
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
