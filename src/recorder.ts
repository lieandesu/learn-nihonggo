export const MAX_SECONDS = 15;

export type Problem = "denied" | "missing" | "busy" | "unsupported";
export interface Take { blob: Blob; interrupted: boolean }
export interface Recording {
  stop(): void;
  /** The take, or null if it was cancelled. Settles however the recording ends. */
  done: Promise<Take | null>;
}

const FORMATS = ["audio/webm;codecs=opus", "audio/mp4", "audio/ogg;codecs=opus"];

/** Asks for the microphone and records until stop(), the time limit, an unplugged device, or an abort. */
export async function startRecording(signal: AbortSignal): Promise<Recording> {
  if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined")
    throw new DOMException("This browser cannot record", "NotSupportedError");
  const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  const release = () => stream.getTracks().forEach(t => t.stop());
  try {
    signal.throwIfAborted(); // the learner may have left while the permission question was open
    const mimeType = FORMATS.find(f => MediaRecorder.isTypeSupported(f));
    const recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
    const chunks: Blob[] = [];
    let interrupted = false;
    const stop = () => { if (recorder.state !== "inactive") recorder.stop(); };
    const cut = () => { interrupted = true; stop(); };

    const done = new Promise<Take | null>(resolve => {
      recorder.addEventListener("dataavailable", e => { if (e.data.size) chunks.push(e.data); });
      recorder.addEventListener("error", cut);
      recorder.addEventListener("stop", () => {
        clearTimeout(limit);
        release();
        resolve(signal.aborted ? null : { blob: new Blob(chunks, { type: recorder.mimeType }), interrupted });
      });
    });
    stream.getTracks().forEach(t => t.addEventListener("ended", cut));
    signal.addEventListener("abort", () => { release(); stop(); });
    recorder.start();
    const limit = setTimeout(stop, MAX_SECONDS * 1000);
    return { stop, done };
  } catch (e) {
    release();
    throw e;
  }
}

export function problemOf(e: unknown): Problem {
  const name = e instanceof Error || e instanceof DOMException ? e.name : "";
  return name === "NotAllowedError" ? "denied" : name === "NotFoundError" ? "missing" : name === "NotSupportedError" ? "unsupported" : "busy";
}

/** True if nothing louder than room noise was captured. */
export async function isSilent(blob: Blob) {
  const sound = await new OfflineAudioContext(1, 1, 48_000).decodeAudioData(await blob.arrayBuffer());
  let peak = 0;
  for (const s of sound.getChannelData(0)) peak = Math.max(peak, Math.abs(s));
  return peak < 0.02; // calibrate: quiet laptop microphones sit near 0.005 with nobody speaking
}
