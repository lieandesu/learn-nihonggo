import { Eraser, Grid2x2, PenLine, Redo2, Trash2, Undo2, X } from "lucide-react";
import { createContext, useContext, useRef, useState, type PointerEvent, type ReactNode } from "react";
import { StudyTimer } from "./StudyTimer";

const OpenBoard = createContext<(reference: string) => void>(() => {});

export function WhiteboardButton({ reference = "", children }: { reference?: string; children?: ReactNode }) {
  const open = useContext(OpenBoard);
  return <button type="button" aria-label="Whiteboard" aria-haspopup="dialog" onClick={() => open(reference)}>
    {children ?? <><PenLine aria-hidden /> Whiteboard</>}
  </button>;
}

type Tool = "pen" | "eraser";
type Stroke = { tool: Tool; path: Path2D };
type Action = Stroke | "clear";
type BoardEvent = PointerEvent<HTMLCanvasElement>;

// A fixed drawing space keeps the ink aligned with the grid when the phone rotates.
const size = 1440;

function point(e: BoardEvent) {
  const rect = e.currentTarget.getBoundingClientRect();
  return { x: (e.clientX - rect.left) * size / rect.width, y: (e.clientY - rect.top) * size / rect.height };
}

function paint(ctx: CanvasRenderingContext2D, stroke: Stroke) {
  ctx.globalCompositeOperation = stroke.tool === "eraser" ? "destination-out" : "source-over";
  ctx.lineWidth = stroke.tool === "eraser" ? 76 : 12;
  ctx.strokeStyle = "#4A4353";
  ctx.lineCap = ctx.lineJoin = "round";
  ctx.stroke(stroke.path);
}

export function Whiteboard({ children }: { children: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const active = useRef<{ id: number; stroke: Stroke; last: { x: number; y: number } } | null>(null);
  const [reference, setReference] = useState("");
  const [showing, setShowing] = useState(false);
  const [tool, setTool] = useState<Tool>("pen");
  const [grid, setGrid] = useState(true);
  const [history, setHistory] = useState<Action[]>([]);
  const [position, setPosition] = useState(0);

  function open(text: string) {
    setReference(text);
    setTool("pen");
    dialog.current?.showModal();
    setShowing(true);
  }

  function commit(action: Action) {
    setHistory([...history.slice(0, position), action]);
    setPosition(position + 1);
  }

  function replay(end: number) {
    const ctx = canvas.current!.getContext("2d")!;
    ctx.clearRect(0, 0, size, size);
    for (const action of history.slice(0, end)) {
      if (action === "clear") ctx.clearRect(0, 0, size, size);
      else paint(ctx, action);
    }
    setPosition(end);
  }

  function start(e: BoardEvent) {
    if (active.current || !e.isPrimary || e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const last = point(e);
    const path = new Path2D();
    path.moveTo(last.x, last.y);
    // A tiny line with round caps also leaves a dot for a single tap.
    path.lineTo(last.x + 0.1, last.y);
    const stroke = { tool, path };
    active.current = { id: e.pointerId, stroke, last };
    paint(e.currentTarget.getContext("2d")!, stroke);
  }

  function draw(e: BoardEvent) {
    const current = active.current;
    if (current?.id !== e.pointerId) return;
    const next = point(e);
    // Paint only the newest segment while the pen moves. Keep the full path for undo.
    const segment = new Path2D();
    segment.moveTo(current.last.x, current.last.y);
    segment.lineTo(next.x, next.y);
    paint(e.currentTarget.getContext("2d")!, { tool: current.stroke.tool, path: segment });
    current.stroke.path.lineTo(next.x, next.y);
    current.last = next;
  }

  function finish() {
    if (!active.current) return;
    commit(active.current.stroke);
    active.current = null;
  }

  return <OpenBoard.Provider value={open}>
    {children}
    <dialog className="whiteboard" ref={dialog} aria-labelledby="board-title" onClose={() => { finish(); setShowing(false); }}>
      <header>
        <h2 id="board-title">Whiteboard</h2>
        {showing && <StudyTimer active />}
        <button className="quiet" onClick={() => dialog.current?.close()}><X aria-hidden /> Done</button>
      </header>
      {reference && <div className="klee" lang="ja">{reference}</div>}
      <div className="board-tools" role="group" aria-label="Drawing tools">
        <button aria-label="Pen" title="Pen" aria-pressed={tool === "pen"} onClick={() => setTool("pen")}><PenLine aria-hidden /></button>
        <button aria-label="Eraser" title="Eraser" aria-pressed={tool === "eraser"} onClick={() => setTool("eraser")}><Eraser aria-hidden /></button>
        <button aria-label="Practice grid" title="Practice grid" aria-pressed={grid} onClick={() => setGrid(!grid)}><Grid2x2 aria-hidden /></button>
        <button aria-label="Undo" title="Undo" disabled={!position} onClick={() => replay(position - 1)}><Undo2 aria-hidden /></button>
        <button aria-label="Redo" title="Redo" disabled={position === history.length} onClick={() => replay(position + 1)}><Redo2 aria-hidden /></button>
        <button aria-label="Clear board" title="Clear board" disabled={!position || history[position - 1] === "clear"}
          onClick={() => { canvas.current!.getContext("2d")!.clearRect(0, 0, size, size); commit("clear"); }}><Trash2 aria-hidden /></button>
      </div>
      <canvas ref={canvas} width={size} height={size} className={grid ? "with-grid" : ""} aria-label="Free writing area"
        onPointerDown={start} onPointerMove={draw} onLostPointerCapture={e => {
          if (active.current?.id === e.pointerId) finish();
        }} />
      <small className="soft">Write with a finger, stylus or mouse. Your work stays here until you reload or close the tab.</small>
    </dialog>
  </OpenBoard.Provider>;
}
