import { localDate } from "./schedule";

const key = "nihongo-coach:study-time";

export function formatTime(seconds: number) {
  const pad = (n: number) => String(n).padStart(2, "0");
  const minutes = Math.floor(seconds / 60);
  return [Math.floor(minutes / 60), minutes % 60, seconds % 60].map(pad).join(":");
}

// One clock for the tab, even when a whiteboard covers an active lesson.
export function createStudyClock() {
  const listeners = new Set<() => void>();
  let activities = 0;
  let started: number | undefined;
  let accumulated = 0;
  let lastSave = 0;
  let day = localDate();
  let today = 0;
  let seconds = 0;
  let timeout: ReturnType<typeof setTimeout>;

  // A visible tab ticks every second, so a longer gap means the device was asleep.
  const sinceTick = () => started === undefined ? 0 : Math.min(performance.now() - started, 5000);
  // Lesson records need only this tab's active time, even across midnight.
  const elapsed = () => accumulated + sinceTick();

  function update() {
    clearTimeout(timeout);
    const now = new Date();
    const tick = performance.now();
    const date = localDate(now);
    const running = activities > 0 && !document.hidden;
    const newDay = date !== day;
    day = date;
    if (newDay) today = 0;
    if (started !== undefined) {
      const delta = sinceTick();
      accumulated += delta;
      today += newDay ? Math.min(delta, now.getTime() - new Date(now).setHours(0, 0, 0, 0)) : delta;
      // Save on pause, plus occasional checkpoints for unexpected shutdowns.
      if (!running || tick - lastSave >= 15_000) {
        lastSave = tick;
        try { localStorage.setItem(key, JSON.stringify({ day, ms: today })); }
        catch { /* Keep timing in memory if storage is blocked. */ }
      }
    } else if (!document.hidden) {
      try {
        const saved = JSON.parse(localStorage.getItem(key) ?? "null");
        if (saved?.day === day && Number.isFinite(saved.ms)) today = Math.max(today, saved.ms);
      } catch { /* Ignore unavailable or invalid local data. */ }
    }
    started = running ? tick : undefined;
    seconds = Math.floor(today / 1000);
    if (listeners.size && !document.hidden) {
      const untilTomorrow = new Date(now).setHours(24, 0, 0, 0) - now.getTime();
      timeout = setTimeout(update, running ? Math.ceil(1000 - today % 1000) : untilTomorrow);
    }
    listeners.forEach(listener => listener());
  }

  function subscribe(listener: () => void, active: boolean) {
    if (!listeners.size) document.addEventListener("visibilitychange", update);
    listeners.add(listener);
    if (active) activities++;
    update();
    return () => {
      listeners.delete(listener);
      if (active) activities--;
      if (!listeners.size) document.removeEventListener("visibilitychange", update);
      update();
    };
  }

  return { subscribe, elapsed, seconds: () => seconds };
}
