import { createHash } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite";

const filesIn = (dir: string) =>
  readdirSync(dir, { recursive: true, withFileTypes: true }).filter(f => f.isFile()).map(f => `${f.parentPath}/${f.name}`.replaceAll("\\", "/"));

/** Of the hundreds of font pieces, only the ones holding a character this app can show. */
function neededFonts(css: string) {
  const used = new Set([...filesIn("src").map(f => readFileSync(f, "utf8")).join("")].map(c => c.codePointAt(0)!));
  return css.split("@font-face").slice(1).flatMap(face => {
    const file = /url\(["']?([^)"']+\.woff2)/.exec(face)?.[1].split("/").at(-1);
    const ranges = /unicode-range:([^;}]+)/i.exec(face)?.[1].split(",").map(r => r.trim().slice(2).split("-"));
    const needed = !ranges || ranges.some(([a, b]) => {
      const from = parseInt(a.replaceAll("?", "0"), 16), to = parseInt(b ?? a.replaceAll("?", "F"), 16);
      return [...used].some(c => c >= from && c <= to);
    });
    return file && needed ? [`assets/${file}`] : [];
  });
}

/** Writes sw.js with the list of files to keep for offline use. */
const offline: Plugin = {
  name: "offline",
  apply: "build",
  generateBundle(_, bundle) {
    const css = Object.values(bundle).map(f => (f.type === "asset" && f.fileName.endsWith(".css") ? String(f.source) : "")).join("");
    const code = Object.keys(bundle).filter(f => /\.(js|css)$/.test(f));
    const fixed = filesIn("public");
    const hash = (data: string | Buffer) => createHash("sha256").update(data).digest("hex").slice(0, 12);
    const files = [...code, ...neededFonts(css), ...fixed.map(f => `${f.replace("public/", "")}?v=${hash(readFileSync(f))}`)];
    const worker = readFileSync("src/sw.js", "utf8");
    const version = hash(files.join() + readFileSync("index.html", "utf8") + worker);
    files.unshift(`./?v=${version}`);
    this.emitFile({ type: "asset", fileName: "sw.js", source: worker.replace("__FILES__", JSON.stringify(files)).replace("__VERSION__", version) });
  },
};

export default defineConfig({
  base: "./", // works at the root on localhost and in a subfolder on GitHub Pages
  plugins: [react(), offline],
  // Fixed address: browser storage belongs to one origin, so another port would look like lost progress.
  server: { port: 5173, strictPort: true },
  // Vary: Origin prevents a precached script from matching its module request offline.
  preview: { port: 5173, strictPort: true, cors: false },
});
