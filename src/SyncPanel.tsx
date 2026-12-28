import { useState } from "react";
import { Hint } from "./parts";
import { connect, disconnect, REPO, syncNow, type SyncResult, type SyncState } from "./sync";

const NEW_KEY = `https://github.com/settings/personal-access-tokens/new?${new URLSearchParams({
  name: "Nihongo coach", description: `Lets one device sync with ${REPO}`, contents: "write", expires_in: "366" })}`;

const STATUS: Partial<Record<SyncState, string>> = {
  syncing: "Saved on this device. Checking your other devices…",
  synced: "Up to date with your other devices.",
  offline: "Saved on this device. It will sync when you are back online.",
  failed: "Saved on this device. The last sync did not work, and it will try again.",
  outdated: "Saved on this device. Update the app to sync again.",
};

export function SyncPanel({ state, onSynced }: { state: SyncState; onSynced: (r: SyncResult) => void }) {
  const [key, setKey] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const run = async (job: () => Promise<SyncResult>) => {
    setBusy(true);
    const result = await job();
    setBusy(false);
    return result;
  };

  if (STATUS[state]) return (
    <details>
      <summary>Your devices: connected</summary>
      <p role="status">{busy ? "Syncing…" : STATUS[state]}</p>
      <div className="row">
        <button disabled={busy} onClick={async () => onSynced(await run(syncNow))}>Sync now</button>
        <button disabled={busy} onClick={() => { disconnect(); onSynced({ state: "off", changed: false }); }}>Disconnect this device</button>
      </div>
    </details>
  );

  return (
    <details>
      <summary>Use it on all your devices</summary>
      <p>Do this once on each device. Your progress is kept in your own private GitHub repository, {REPO}.</p>
      <ol className="steps">
        <li><a href={NEW_KEY} target="_blank" rel="noreferrer">Create an access key on GitHub</a>. The form is mostly filled in.</li>
        <li>Under Repository access, choose Only select repositories, then {REPO}.</li>
        <li>Press Generate token, copy it, and paste it here.</li>
      </ol>
      <form onSubmit={async e => {
        e.preventDefault();
        if (!key.trim()) return;
        const result = await run(() => connect(key.trim()));
        if (STATUS[result.state] && result.state !== "offline") { setKey(""); setError(""); onSynced(result); }
        else setError(result.state === "offline" ? "GitHub could not be reached. Check your internet and try again."
          : `That key cannot open ${REPO}. Check that you chose that repository, and that Contents is set to Read and write.`);
      }}>
        <label>Access key
          <input type="password" value={key} autoComplete="off" onChange={e => setKey(e.target.value)} />
        </label>
        <div role="status">{error && <Hint>{error}</Hint>}</div>
        <button disabled={busy}>{busy ? "Connecting…" : "Connect this device"}</button>
      </form>
    </details>
  );
}
