import { useCallback, useEffect, useRef, useState } from "react";
import { lessons } from "./content";
import { loadProgress, saveName, type Progress } from "./db";
import { Home } from "./Home";
import { LessonFlow } from "./LessonFlow";
import { Hint } from "./parts";
import { Notes } from "./Notes";
import { Review } from "./Review";
import { ShopTalk } from "./ShopTalk";
import { startState, syncNow } from "./sync";
import type { Lesson } from "./types";

export function App() {
  const [progress, setProgress] = useState<Progress>();
  const [lesson, setLesson] = useState<Lesson>();
  const [shopping, setShopping] = useState(false);
  const [reviewing, setReviewing] = useState(false);
  const [reading, setReading] = useState(false);
  const [syncState, setSyncState] = useState(startState);
  const [problem, setProblem] = useState("");
  const [updated, setUpdated] = useState(false);

  const load = useCallback(() => {
    loadProgress().then(setProgress, e => {
      console.error(e);
      setProblem("Your progress could not be opened. Private windows can block it, so try a normal window, then reload.");
    });
  }, []);

  const sync = useCallback(async () => {
    const { state, changed } = await syncNow();
    setSyncState(state);
    if (changed) load();
  }, [load]);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const syncSoon = useCallback(() => {
    clearTimeout(timer.current);
    timer.current = setTimeout(sync, 3000);
  }, [sync]);
  useEffect(() => {
    sync();
    // Send the last answers when the phone is put away, and fetch other devices' when it comes back.
    document.addEventListener("visibilitychange", sync);
    window.addEventListener("online", sync);
    return () => {
      document.removeEventListener("visibilitychange", sync);
      window.removeEventListener("online", sync);
    };
  }, [sync]);

  const save = useCallback((write: PromiseLike<unknown>) => {
    write.then(syncSoon, e => {
      console.error(e);
      setProblem("Your last answer could not be saved. Check that this browser allows storage and the disk is not full, then reload.");
    });
  }, [syncSoon]);

  useEffect(() => {
    load();
    // This browser holds the only copy, so ask it not to clear the data when space runs low.
    navigator.storage?.persist?.().catch(() => {});
  }, [load]);

  useEffect(() => {
    // A newer version has finished downloading. Home offers the reload, so it never interrupts a lesson.
    const ready = () => setUpdated(true);
    navigator.serviceWorker?.addEventListener("controllerchange", ready);
    return () => navigator.serviceWorker?.removeEventListener("controllerchange", ready);
  }, []);

  const goHome = () => { setLesson(undefined); setShopping(false); setReviewing(false); setReading(false); load(); };
  const following = lesson && lessons[lessons.indexOf(lesson) + 1];

  return (
    <main>
      {problem && <div role="alert"><Hint>{problem}</Hint></div>}
      {progress && (lesson
        ? <LessonFlow key={lesson.id} lesson={lesson} name={progress.name} save={save}
            done={progress.lessonStates.some(s => s.lessonId === lesson.id && s.status === "done")}
            onName={name => { setProgress({ ...progress, name }); save(saveName(name)); }}
            nextTitle={following?.title} onContinue={following && (() => setLesson(following))} onExit={goHome} />
        : shopping ? <ShopTalk attempts={progress.attempts} save={save} onExit={goHome} />
        : reading ? <Notes progress={progress} onStart={l => { setReading(false); setLesson(l); }} onExit={goHome} />
        : reviewing ? <Review progress={progress} save={save} onExit={goHome} />
        : <Home progress={progress} onStart={setLesson} onReview={() => setReviewing(true)} onNotes={() => setReading(true)} onShop={() => setShopping(true)} updated={updated}
            syncState={syncState} onSynced={r => { setSyncState(r.state); load(); }} />)}
    </main>
  );
}
