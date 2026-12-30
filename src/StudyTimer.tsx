import { Timer } from "lucide-react";
import { useCallback, useSyncExternalStore } from "react";
import { createStudyClock, formatTime } from "./logic/studyClock";

export const studyClock = createStudyClock();

export function StudyTimer({ active = false }: { active?: boolean }) {
  const subscribe = useCallback((notify: () => void) => studyClock.subscribe(notify, active), [active]);
  const seconds = useSyncExternalStore(subscribe, studyClock.seconds);
  return <span className={active ? "study-timer mint" : "study-timer"} role="timer"
    aria-label="Study time today" title="Study time today on this browser. Pauses when you switch tabs.">
    <Timer aria-hidden />{!active && "Studied today "}{formatTime(seconds)}
  </span>;
}
