import { ArrowUpRight, BookOpen, GraduationCap, LibraryBig, MonitorPlay, ChevronRight, X } from "lucide-react";
import { useRef } from "react";

const groups = [
  {
    title: "Watch", Icon: MonitorPlay, tint: "sky",
    sites: [
      {
        name: "Erin’s Challenge",
        href: "https://www.erin.jpf.go.jp/en/lesson/01/basic/",
        tip: "Watch Erin meet her classmates. Pause and introduce yourself in her place.",
      },
      {
        name: "Natural Japanese",
        href: "https://nijapanese.com/",
        tip: "Pick a Complete Beginner video. Replay one sentence and say it along with the speaker.",
      },
    ],
  },
  {
    title: "Read", Icon: BookOpen, tint: "mint",
    sites: [
      {
        name: "Tadoku Free Books",
        href: "https://tadoku.org/japanese/en/free-books-en/",
        tip: "Choose Level Start for picture books. Use the illustrations to guess unfamiliar words.",
      },
      {
        name: "MATCHA Easy Japanese",
        href: "https://matcha-jp.com/easy/",
        tip: "Try a short travel or food article. Use the small kana above kanji to read a headline aloud.",
      },
    ],
  },
  {
    title: "Study", Icon: GraduationCap, tint: "lilac",
    sites: [
      {
        name: "Tofugu Kana Quiz",
        href: "https://kana-quiz.tofugu.com/",
        tip: "Select the hiragana or katakana rows you’ve learned and test which sounds you remember.",
      },
      {
        name: "Irodori Starter",
        href: "https://www.irodori.jpf.go.jp/en/starter/pdf.html",
        tip: "Pair a beginner worksheet with its audio to practise everyday conversations.",
      },
      {
        name: "Irodori – All levels",
        href: "https://www.irodori.jpf.go.jp/en/",
        tip: "Choose a book from Starter to Pre-Intermediate. Listen to a conversation and practise one role aloud.",
      },
    ],
  },
];

export function Resources() {
  const panel = useRef<HTMLDialogElement>(null);
  return <>
    <button className="resources-trigger" aria-haspopup="dialog" onClick={() => panel.current?.showModal()}>
      <LibraryBig aria-hidden /> Resources <ChevronRight aria-hidden />
    </button>
    <dialog className="resources-panel" ref={panel} aria-labelledby="resources-title">
      <header>
        <h2 id="resources-title">Japanese learning resources</h2>
        <button className="icon-button" aria-label="Close resources" onClick={() => panel.current?.close()}>
          <X aria-hidden />
        </button>
      </header>
      <p className="soft">These sites need internet access and open in a new tab.</p>
      {groups.map(({ title, Icon, tint, sites }) => (
        <section key={title}>
          <h3><span className={tint}><Icon aria-hidden /></span>{title}</h3>
          <div className="resource-links">
            {sites.map(({ name, href, tip }) => (
              <a key={href} href={href} target="_blank" rel="noopener noreferrer">
                <b>{name}<ArrowUpRight aria-hidden /></b>
                <small>{tip}</small>
              </a>
            ))}
          </div>
        </section>
      ))}
    </dialog>
  </>;
}
