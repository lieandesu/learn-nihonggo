import { Mic, Play, RotateCcw, Square, Trash2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { play, playUrl, stopSound } from "./audio";
import { RATINGS, speakOutcome, type Rating } from "./logic/shop";
import { shuffle } from "./logic/check";
import { Choices, Good, Hint, PhraseView, Sound } from "./parts";
import { isSilent, MAX_SECONDS, problemOf, startRecording, type Problem, type Recording } from "./recorder";
import type { Item, NewAttempt } from "./types";

export type TurnAttempt = Omit<NewAttempt, "itemId" | "promptVersion">;

interface Props {
  item: Item;
  prompt: string;
  others: Item[]; // phrases that would not fit here, for quiet practice
  onAttempt: (a: TurnAttempt) => void;
  onNext: () => void;
}

const PROBLEMS: Record<Problem, string> = {
  denied: "The browser is not allowed to use the microphone. To change that, allow the microphone for this page in your browser's settings.",
  missing: "No microphone was found. Plug one in, or check your sound settings.",
  busy: "The microphone could not be started. Another app may be using it.",
  unsupported: "This browser cannot record here. Try Chrome, Edge or Safari.",
};

type State =
  | { at: "ready" } | { at: "asking" } | { at: "recording"; rec: Recording } | { at: "listening back" }
  | { at: "take"; url: string; silent: boolean; interrupted: boolean }
  | { at: "problem"; problem: Problem }
  | { at: "rated"; rating: Rating }
  | { at: "quiet" };

export function SpeakTurn({ item, prompt, others, onAttempt, onNext }: Props) {
  const [state, setState] = useState<State>({ at: "ready" });
  const [help, setHelp] = useState(0);
  const session = useRef<AbortController>(undefined);
  const url = useRef<string>(undefined);

  const discard = () => {
    session.current?.abort();
    stopSound();
    if (url.current) URL.revokeObjectURL(url.current);
    url.current = undefined;
  };
  useEffect(() => discard, []); // leaving the screen releases the microphone and forgets the take

  const record = async () => {
    discard();
    const ac = (session.current = new AbortController());
    setState({ at: "asking" });
    try {
      const rec = await startRecording(ac.signal);
      setState({ at: "recording", rec });
      const take = await rec.done;
      if (!take) return;
      setState({ at: "listening back" });
      // A take that cannot be decoded has nothing to rate, just like a silent one.
      const silent = !take.blob.size || (await isSilent(take.blob).catch(() => true));
      if (ac.signal.aborted) return;
      if (silent) onAttempt({ skill: "speak", mode: "recording", help, result: "unassessed", source: "none" });
      url.current = URL.createObjectURL(take.blob);
      setState({ at: "take", url: url.current, silent, interrupted: take.interrupted });
    } catch (e) {
      if (ac.signal.aborted) return;
      console.error(e);
      onAttempt({ skill: "speak", mode: "none", help, result: "unavailable", source: "none" });
      setState({ at: "problem", problem: problemOf(e) });
    }
  };
  const cancel = () => { discard(); setState({ at: "ready" }); };
  const rate = (rating: Rating) => {
    onAttempt({ skill: "speak", mode: "recording", help, result: speakOutcome(rating, help), source: "self-rated" });
    if (rating === "Not yet") setHelp(3);
    setState({ at: "rated", rating });
  };
  const goQuiet = () => {
    discard();
    // After a problem the reason is already saved; here the learner chose not to speak.
    if (state.at === "ready") onAttempt({ skill: "speak", mode: "none", help, result: "skipped", source: "none" });
    setState({ at: "quiet" });
  };

  const recordButton = (label: string) =>
    <button key={label} className="primary" autoFocus onClick={record}><Mic aria-hidden /> {label}</button>;
  const quietButton = <button onClick={goQuiet}>Practise quietly instead</button>;

  if (state.at === "quiet") return <Quiet item={item} others={others} onAttempt={onAttempt} onNext={onNext} />;

  return (
    <>
      <p className="prompt">{prompt}</p>
      {help >= 3 && <PhraseView phrase={item} />}

      {state.at === "ready" && <>
        {recordButton("Record")}
        <div className="row">
          <button onClick={() => { setHelp(Math.max(help, 1)); play(item.jp).catch(() => setHelp(3)); }}>Hear it again</button>
          {help < 3 && <button onClick={() => setHelp(3)}>Show the words</button>}
          {quietButton}
        </div>
      </>}

      {state.at === "asking" && <>
        <p role="status">Your browser may ask to use the microphone. Choose Allow.</p>
        <button autoFocus onClick={cancel}>Cancel</button>
      </>}

      {state.at === "recording" && <>
        <p role="status" className="recording"><Mic aria-hidden /> Recording <Elapsed /></p>
        <button className="primary" autoFocus onClick={state.rec.stop}><Square aria-hidden /> Stop recording</button>
        <button onClick={cancel}><Trash2 aria-hidden /> Discard</button>
      </>}

      {state.at === "listening back" && <p role="status">Checking the recording…</p>}

      {state.at === "take" && <>
        {state.interrupted && <Hint>The microphone was cut off, so this take may be incomplete.</Hint>}
        {state.silent && <div role="status"><Hint>This take has no sound in it, so there is nothing to rate. Check that the right microphone is on, then try again.</Hint></div>}
        <div className="row">
          <button className="sound" autoFocus={!state.silent} onClick={() => { playUrl(state.url).catch(console.error); }}><Play aria-hidden /> Play mine</button>
          <button className="sound" onClick={() => { play(item.jp).catch(console.error); }}><Play aria-hidden /> Play reference</button>
        </div>
        {state.silent ? recordButton("Try again") : (
          <fieldset>
            <legend>Compare the two. How close was yours?</legend>
            <div className="row">{RATINGS.map(r => <button key={r} onClick={() => rate(r)}>{r}</button>)}</div>
          </fieldset>
        )}
        <div className="row">
          {!state.silent && <button className="quiet" onClick={record}><RotateCcw aria-hidden /> Try again</button>}
          <button className="quiet" onClick={cancel}><Trash2 aria-hidden /> Discard</button>
          {state.silent && quietButton}
        </div>
        <small className="soft">Your recording stays in this tab and is gone when you move on.</small>
      </>}

      {state.at === "problem" && <>
        <div role="alert"><Hint>{PROBLEMS[state.problem]} You can keep going without it, and say this one aloud another day.</Hint></div>
        <button className="primary" autoFocus onClick={goQuiet}>Practise quietly instead</button>
        <button onClick={record}><RotateCcw aria-hidden /> Try the microphone again</button>
      </>}

      {state.at === "rated" && (state.rating === "Not yet" ? <>
        <Hint>Good ear. Listen once more, then copy it beat by beat.</Hint>
        <Sound text={item.jp} />
        {recordButton("Try again")}
        <button onClick={onNext}>Go on for now</button>
      </> : <>
        <Good>{state.rating === "Matched" ? "Good." : "Close is enough to be going on with."} That is your own rating. The app did not judge your pronunciation.</Good>
        <PhraseView phrase={item} />
        <button className="primary" autoFocus onClick={onNext}>Next</button>
      </>)}
    </>
  );
}

function Elapsed() {
  const [s, setS] = useState(0);
  useEffect(() => {
    const start = Date.now();
    const timer = setInterval(() => setS(Math.floor((Date.now() - start) / 1000)), 200);
    return () => clearInterval(timer);
  }, []);
  return <span aria-hidden>{s} s of {MAX_SECONDS}</span>;
}

/** Without a microphone the learner picks the phrase that fits. This is reading practice and never earns speaking credit. */
function Quiet({ item, others, onAttempt, onNext }: Pick<Props, "item" | "others" | "onAttempt" | "onNext">) {
  const [options] = useState(() => shuffle([item, ...others]).map(i => i.jp));
  const [picked, setPicked] = useState<string[]>([]);
  const solved = picked.includes(item.jp);
  const pick = (jp: string) => {
    if (!picked.length) onAttempt({ skill: "read", mode: "choice", help: 0, result: jp === item.jp ? "correct" : "wrong", source: "checked" });
    setPicked([...picked, jp]);
  };
  return (
    <>
      <p className="prompt">Which one would you say here?</p>
      <Choices options={options} picked={picked} answer={item.jp} solved={solved} onPick={pick} lang="ja" />
      <div role="status">
        {!solved && picked.length > 0 && <Hint>Not quite. {item.hint}.</Hint>}
        {solved && <Good>Yes, that's it. Saying it aloud is still waiting for you, whenever you can.</Good>}
      </div>
      {solved && <>
        <PhraseView phrase={item} />
        <Sound text={item.jp} />
        <button className="primary" autoFocus onClick={onNext}>Next</button>
      </>}
    </>
  );
}
