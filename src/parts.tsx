import { Check, Lightbulb, Turtle, Volume2 } from "lucide-react";
import { useState, type ReactNode } from "react";
import { shuffle } from "./logic/check";
import { hasSound, play, useLocalVoice } from "./audio";
import type { Phrase } from "./types";

export const Ja = ({ children, className }: { children: ReactNode; className?: string }) =>
  <span lang="ja" className={className}>{children}</span>;

interface SoundProps {
  text: string;
  speaker?: string;
  /** A bundled clip to use when nothing can say `text`, which happens with the learner's own name. */
  sample?: string;
  onPlay?: () => void;
}

export function Sound({ text, speaker, sample, onPlay }: SoundProps) {
  useLocalVoice(); // re-render when an installed voice turns up
  const [failed, setFailed] = useState(false);
  const useSample = !hasSound(text, speaker) && sample !== undefined && sample !== text;
  const source = useSample ? sample : text;
  if (!hasSound(source, speaker)) return <VoiceHelp />;
  const start = (slow: boolean) => {
    onPlay?.();
    play(source, { slow, speaker }).then(() => setFailed(false), () => setFailed(true));
  };
  return (
    <>
      <div className="row">
        <button type="button" className="sound" onClick={() => start(false)}><Volume2 aria-hidden /> Listen</button>
        <button type="button" className="sound" onClick={() => start(true)}><Turtle aria-hidden /> Slowly</button>
      </div>
      {useSample && <small>This recording says Maria. Put your own name there when you say it.</small>}
      {failed && <Hint>This sound could not be played. Reload the page, and check that the app is still running.</Hint>}
    </>
  );
}

const VoiceHelp = () => (
  <details className="note butter">
    <summary>No recording for this one yet, and no Japanese voice on this computer. How to add a voice</summary>
    <p><b>Windows:</b> Settings, Time &amp; language, Language &amp; region, Add a language, Japanese. Keep “Text-to-speech” ticked.</p>
    <p><b>Mac:</b> System Settings, Accessibility, then the spoken content or read &amp; speak section. Under System voice, choose Manage Voices and add Japanese.</p>
    <p>Then close every browser window and open the app again. Until then, use the words on screen.</p>
  </details>
);

export const PhraseView = ({ phrase }: { phrase: Phrase }) => (
  <div className="phrase">
    <Ja className="jp">{phrase.jp}</Ja>
    <span className="romaji" lang="ja-Latn">{phrase.romaji}</span>
    <span className="en">{phrase.en}</span>
  </div>
);

export const Good = ({ children }: { children: ReactNode }) =>
  <div className="note mint"><Check aria-hidden /><div>{children}</div></div>;

export const Hint = ({ children }: { children: ReactNode }) =>
  <div className="note butter"><Lightbulb aria-hidden /><div>{children}</div></div>;

interface ChoicesProps { options: string[]; picked: string[]; answer: string; solved: boolean; onPick: (option: string) => void; lang?: string }

export function Choices({ options, picked, answer, solved, onPick, lang }: ChoicesProps) {
  const [mixed] = useState(() => shuffle(options)); // a new arrangement each time the question is shown
  return <div className="choices">
    {mixed.map(o => {
      const right = solved && o === answer;
      const out = !right && (solved || picked.includes(o));
      // aria-disabled instead of disabled, so keyboard focus is not lost after a wrong pick
      return (
        <button key={o} type="button" className={right ? "choice mint" : "choice"} aria-disabled={out || solved}
          onClick={() => { if (!out && !solved) onPick(o); }}>
          {right && <Check aria-hidden />}<span lang={lang}>{o}</span>{picked.includes(o) && !right && <small> (not this one)</small>}
        </button>
      );
    })}
  </div>;
}

const art = { viewBox: "0 0 120 90", className: "art", "aria-hidden": true, stroke: "var(--ink)", strokeWidth: 2.5,
  strokeLinecap: "round", strokeLinejoin: "round", fill: "none" } as const;

export const TeaCup = () => (
  <svg {...art}>
    <path d="M48 24c-5-6 5-9 0-16M66 24c-5-6 5-9 0-16" />
    <path d="M32 34h52l-4 30c-1 7-6 11-13 11H49c-7 0-12-4-13-11z" fill="var(--sky)" />
    <path d="M34 47c8 5 14-4 24 0s16 4 24 0" />
    <path d="M22 82h72" />
  </svg>
);

export const PaperCrane = () => (
  <svg {...art}>
    <path d="M44 56 8 30l28 40z" fill="var(--lilac)" />
    <path d="M76 56l30-34-14 46z" fill="var(--lilac)" />
    <path d="M106 22l8 10-11-1" fill="var(--butter)" />
    <path d="M44 56 62 6l14 50z" fill="var(--sky)" />
    <path d="M36 70l24-22 32 20-30 14z" fill="var(--card)" />
    <path d="M60 48l2 34" />
  </svg>
);

export const Notebook = () => (
  <svg {...art}>
    <rect x="32" y="10" width="56" height="70" rx="7" fill="var(--lilac)" />
    <rect x="48" y="24" width="30" height="16" rx="4" fill="var(--card)" />
    <path d="M27 24h10M27 38h10M27 52h10M27 66h10" />
  </svg>
);
