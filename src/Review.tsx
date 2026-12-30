import { X } from "lucide-react";
import { useEffect, useLayoutEffect, useState } from "react";
import { stopSound, useLocalVoice } from "./audio";
import { items } from "./content";
import type { Progress } from "./db";
import { Weak, withName, QuestionView } from "./LessonFlow";
import { missed } from "./logic/check";
import { buildReview, dueItems } from "./logic/review";
import { localDate } from "./logic/schedule";
import { PaperCrane } from "./parts";
import { StudyTimer } from "./StudyTimer";
import type { Outcome } from "./types";

interface Props { progress: Progress; save: (write: PromiseLike<unknown>) => void; onExit: () => void }

export function Review({ progress: { name, itemProgress, attempts }, save, onExit }: Props) {
  const [due] = useState(() => dueItems(itemProgress, attempts, items, localDate()));
  const [questions] = useState(() => buildReview(due, items));
  const [at, setAt] = useState(0);
  const [outcomes, setOutcomes] = useState<Record<number, Outcome>>({});
  const fill = withName(name);
  useLocalVoice(); // an installed voice may turn up late
  useLayoutEffect(() => { scrollTo(0, 0); }, [at]);
  useEffect(() => stopSound, []);

  const question = questions[at];
  const weak = [...new Set(missed(questions, outcomes).map(q => q.item))];
  const waiting = due.length - questions.length;
  return (
    <div className="screen">
      {question ? <>
        <div className="top">
          <span className="soft">Review {at + 1} of {questions.length}</span>
          <span className="bar"><span className="lilac" style={{ width: `${((at + 1) / questions.length) * 100}%` }} /></span>
          <StudyTimer active />
          <button className="quiet" onClick={onExit}><X aria-hidden /> Stop for now</button>
        </div>
        <QuestionView key={question.id} question={question} fill={fill} save={save}
          onAnswered={o => setOutcomes({ ...outcomes, [question.id]: o })}
          onNext={() => { stopSound(); setAt(at + 1); }} />
      </> : <>
        <StudyTimer />
        <section className="card settle">
          <PaperCrane />
          <h1>Review done</h1>
          <p>You remembered {questions.length - missed(questions, outcomes).length} of {questions.length} without help. Those will wait longer before they come back, and the rest return sooner.</p>
          {weak.length > 0 && <p>Look at these once more:</p>}
          {weak.map(item => <Weak key={item.id} item={item} fill={fill} />)}
          {waiting > 0 && <p>{waiting} more can be reviewed today, whenever you like.</p>}
          <button className="primary" autoFocus onClick={onExit}>Back to home</button>
        </section>
      </>}
    </div>
  );
}
