import "@fontsource/zen-maru-gothic/400.css";
import "@fontsource/zen-maru-gothic/500.css";
import "@fontsource/zen-maru-gothic/700.css";
import "@fontsource/klee-one/400.css";
import "./styles.css";
import { createRoot } from "react-dom/client";
import { App } from "./App";
import { loadClips } from "./audio";

// No StrictMode: this app always runs in dev mode, where it would play every sound twice.
createRoot(document.getElementById("root")!).render(<App />);
loadClips().catch(console.error);

// Keeps a copy for offline use. Not on localhost, where it would hide changes made to the app.
if (import.meta.env.PROD && location.hostname !== "localhost") navigator.serviceWorker?.register("./sw.js").catch(console.error);
