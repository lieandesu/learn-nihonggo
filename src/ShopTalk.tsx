import { X } from "lucide-react";
import { useEffect, useLayoutEffect, useState } from "react";
import { play, stopSound } from "./audio";
import { items, shop } from "./content";
import { recordAttempt } from "./db";
import { pickPrices, priceOptions } from "./logic/shop";
import { Choices, Good, Hint, Notebook, PaperCrane, PhraseView, Sound, TeaCup } from "./parts";
import { SpeakTurn, type TurnAttempt } from "./SpeakTurn";
import { StudyTimer } from "./StudyTimer";
import type { Attempt, Item, PriceItem } from "./types";

const again = items.find(i => i.id === "s1-l04-p05")!; // once more, please
const distractors = ["s1-l05-p01", "s1-l02-p02"].map(id => items.find(i => i.id === id)!);
const GOODS = [{ name: "tea cup", Drawing: TeaCup, speaker: "shopkeeper-1" }, { name: "notebook", Drawing: Notebook, speaker: "shopkeeper-2" }];

type Step = "listen" | "ask" | "price" | "result";
interface Turn { step: Step; good: number; newSpeaker?: boolean }
interface Heard { picked: string; right: boolean }

const ALL: Turn[] = [{ step: "listen", good: 0 }, ...[0, 1].flatMap(good => [{ step: "ask" as const, good }, { step: "price" as const, good }]), { step: "result", good: 0 }];

interface Props { attempts: Attempt[]; save: (write: PromiseLike<unknown>) => void; onExit: () => void }

/** One shopping conversation: ask what two things cost, and understand the answers. */
export function ShopTalk({ attempts, save, onExit }: Props) {
  const [prices, setPrices] = useState(() => pickPrices(shop.prices, attempts));
  const [turns, setTurns] = useState(ALL);
  const [at, setAt] = useState(0);
  const [asked, setAsked] = useState<TurnAttempt["result"]>();
  const [heard, setHeard] = useState<Record<string, Heard>>({}); // first answer per price
  const [known, setKnown] = useState<string[]>([]); // prices to show on the shelf
  const { step, good, newSpeaker } = turns[at];

  useLayoutEffect(() => { scrollTo(0, 0); }, [at]);
  useEffect(() => stopSound, []);

  const attempt = (item: Item) => (a: TurnAttempt) => save(recordAttempt({ ...a, itemId: item.id, promptVersion: shop.version }));
  const next = () => { stopSound(); setAt(at + 1); };
  const run = (list: Turn[]) => { setTurns([...list, { step: "result", good: 0 }]); setAt(0); };
  const fresh = () => {
    const missed = prices.filter(p => !heard[p.id]?.right);
    setPrices([...missed, ...pickPrices(shop.prices.filter(p => !prices.includes(p)), attempts)].slice(0, 2));
    setKnown([]);
    setHeard({});
    setAsked(undefined);
    run(ALL.slice(1, -1));
  };

  return (
    <div className="screen">
      {step !== "result" ? (
        <div className="top">
          <span className="soft">Step {at + 1} of {turns.length - 1}</span>
          <span className="bar"><span className="lilac" style={{ width: `${((at + 1) / (turns.length - 1)) * 100}%` }} /></span>
          <StudyTimer active />
          <button className="quiet" onClick={onExit}><X aria-hidden /> Stop for now</button>
        </div>
      ) : <StudyTimer />}
      <section className="card settle" key={`${turns.length}-${at}`}>
        {step !== "result" && (
          <ul className="shelf">
            {GOODS.map(({ name, Drawing }, i) => (
              <li key={name} className={step !== "listen" && i === good ? "now" : ""} aria-current={step !== "listen" && i === good}>
                <Drawing />{name}<b>{known.includes(prices[i].id) ? prices[i].en : "¥ ?"}</b>
              </li>
            ))}
          </ul>
        )}
        {step === "listen" && <Listen onNext={next} />}
        {step === "ask" && <SpeakTurn item={shop.ask} others={distractors} prompt={`Ask how much the ${GOODS[good].name} costs.`}
          onAttempt={a => { if (a.skill === "speak") setAsked(a.result); attempt(shop.ask)(a); }} onNext={next} />}
        {step === "price" && <PriceTurn price={prices[good]} speaker={GOODS[newSpeaker ? 1 - good : good].speaker}
          onFirst={(picked, help) => {
            const right = picked === prices[good].en;
            setHeard(h => ({ ...h, [prices[good].id]: { picked, right } }));
            attempt(prices[good])({ skill: "listen", mode: "choice", help, result: right ? (help ? "hinted" : "correct") : "wrong", source: "checked" });
          }}
          onAttempt={attempt(again)} onSolved={() => setKnown(k => [...k, prices[good].id])} onNext={next} />}
        {step === "result" && <Result asked={asked} prices={prices} heard={heard} onExit={onExit} onMore={fresh}
          onAsk={() => run([{ step: "ask", good: 0 }])}
          onHear={p => {
            const i = prices.indexOf(p);
            setKnown(k => k.filter(id => id !== p.id));
            setHeard(({ [p.id]: _, ...rest }) => rest);
            run([{ step: "price", good: i, newSpeaker: true }]);
          }} />}
      </section>
    </div>
  );
}

function Listen({ onNext }: { onNext: () => void }) {
  const [words, setWords] = useState(false);
  useEffect(() => { play(shop.ask.jp).catch(() => {}); }, []); // the buttons report any failure
  return (
    <>
      <h1>{shop.title}</h1>
      <p>You are in a small shop, and nothing has a price on it. This is how you ask. Listen, then copy it aloud a few times.</p>
      <Sound text={shop.ask.jp} />
      {words
        ? <><PhraseView phrase={shop.ask} /><p>{shop.ask.note}</p></>
        : <button onClick={() => setWords(true)}>Show the words</button>}
      <button className="primary" autoFocus onClick={onNext}>I'm ready to ask</button>
    </>
  );
}

interface PriceTurnProps {
  price: PriceItem;
  speaker: string;
  onFirst: (picked: string, help: number) => void;
  onAttempt: (a: TurnAttempt) => void; // for asking to hear it again
  onSolved: () => void;
  onNext: () => void;
}

function PriceTurn({ price, speaker, onFirst, onAttempt, onSolved, onNext }: PriceTurnProps) {
  const [options] = useState(() => priceOptions(price, shop.prices));
  const [picked, setPicked] = useState<string[]>([]);
  const [asking, setAsking] = useState(false);
  const [help, setHelp] = useState(0);
  const found = picked.includes(price.en);
  const solved = found || picked.length === 2;

  useEffect(() => { play(price.jp, { speaker }).catch(() => {}); }, []); // the shopkeeper answers; the buttons report any failure

  if (asking) return (
    <SpeakTurn item={again} others={distractors} prompt="Ask to hear it once more." onAttempt={onAttempt}
      onNext={() => { setAsking(false); setHelp(1); play(price.jp, { speaker, slow: true }).catch(() => {}); }} />
  );
  return (
    <>
      <h1 className="ask">{help ? "The shopkeeper says it again, slowly. Which price is it?" : "The shopkeeper answers. Which price did you hear?"}</h1>
      {!solved && <Sound text={price.jp} speaker={speaker} onPlay={() => setHelp(h => Math.max(h, 1))} />}
      <Choices options={options} picked={picked} answer={price.en} solved={solved} onPick={o => {
        if (!picked.length) onFirst(o, help);
        if (o === price.en || picked.length === 1) onSolved();
        setPicked([...picked, o]);
      }} />
      <div role="status">
        {!solved && picked.length > 0 && <Hint>Not {picked[0]}. {price.note}</Hint>}
        {found && <Good>Yes, {price.en}.</Good>}
        {solved && !found && <Hint>It was {price.en}. {price.note}</Hint>}
      </div>
      {solved ? <>
        <PhraseView phrase={price} />
        <Sound text={price.jp} speaker={speaker} />
        <button className="primary" autoFocus onClick={onNext}>Next</button>
      </> : <button onClick={() => { stopSound(); setAsking(true); }}>Ask them to say it again</button>}
    </>
  );
}

const ASKED: Partial<Record<TurnAttempt["result"], string>> = {
  correct: "you rated it Matched",
  hinted: "you rated it close, or used some help",
  wrong: "you rated it Not yet",
  skipped: "not said aloud yet",
  unavailable: "not said aloud yet, because the microphone was not available",
  unassessed: "the last take had no sound",
};

interface ResultProps {
  asked?: TurnAttempt["result"];
  prices: PriceItem[];
  heard: Record<string, Heard>;
  onAsk: () => void;
  onHear: (p: PriceItem) => void;
  onMore: () => void;
  onExit: () => void;
}

function Result({ asked, prices, heard, onAsk, onHear, onMore, onExit }: ResultProps) {
  const sayAgain = asked !== "correct" && asked !== "hinted";
  const misheard = prices.filter(p => heard[p.id] && !heard[p.id].right);
  const done = !sayAgain && !misheard.length;
  return (
    <>
      {done ? <PaperCrane /> : <Notebook />}
      <h1>{done ? "You asked, and you understood" : "Good shopping trip"}</h1>
      <h2>Asking the price</h2>
      <p>{shop.ask.romaji}: {asked && ASKED[asked]}. <span className="soft">Only you have judged this.</span></p>
      {sayAgain && <button className={misheard.length ? "" : "primary"} onClick={onAsk}>Say it aloud now</button>}
      <h2>Understanding the answer</h2>
      <ul>
        {prices.filter(p => heard[p.id]).map(p => (
          <li key={p.id}>{p.en}: {heard[p.id].right ? "understood" : `you chose ${heard[p.id].picked}`}</li>
        ))}
      </ul>
      <p className="soft">The app checked these.</p>
      {misheard.map((p, i) => <button key={p.id} className={i ? "" : "primary"} onClick={() => onHear(p)}>Hear {p.en} from someone else</button>)}
      <button className={done ? "primary" : ""} onClick={onMore}>Practise more, with new prices</button>
      <button onClick={onExit}>Stop for today</button>
    </>
  );
}
