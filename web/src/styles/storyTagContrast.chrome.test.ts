// @vitest-environment node
// Real-Chrome check that the tag on a highlighted row and the warning-coloured text of a table stay readable inside every theme
// of a story, on a light page and on a dark one. A story sets its own accent, ink and warn colours (an ink story is dark
// on a light page), so a text colour worked out once on the outer board and inherited finished is unreadable there.
// Skipped (not failed) only when Chrome is not installed.
import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";
import { describe, expect, it } from "vitest";

const CHROME = process.env.CHROME_BIN ?? [
  "/usr/bin/google-chrome",
  "/usr/bin/google-chrome-stable",
  "/usr/bin/chromium",
  "/usr/bin/chromium-browser",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
].find((path) => existsSync(path)) ?? "";
const src = join(dirname(fileURLToPath(import.meta.url)), "..");

const entry = `
import { createRoot } from "react-dom/client";
import { Blocks } from ${JSON.stringify(join(src, "core/Blocks"))};
import { readBlocks } from ${JSON.stringify(join(src, "core/readBlocks"))};
import styles from ${JSON.stringify(join(src, "styles/index"))};
document.head.append(Object.assign(document.createElement("style"), { textContent: styles }));
const table = { type: "table", caption: "1 month", columns: ["Stock", "Price", "1mo"], highlight: { row: 1 },
  rows: [["A", "$10", "+1.0%"], ["B", "$20", "-2.5%"], ["C", "$30", "-0.4%"]] };
const THEMES = ["plain", "ink", "paper", "signal"];
for (const theme of THEMES) {
  const holder = document.createElement("div");
  holder.id = "ctx-" + theme;
  document.body.append(holder);
  createRoot(holder).render(<Blocks blocks={readBlocks([{ type: "story", theme, title: theme,
    slides: [{ title: "Numbers", layout: "visual", children: [table] }, { title: "That is all", text: "Thanks." }] }])} />);
}
const canvas = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
const rgba = (color) => {
  canvas.clearRect(0, 0, 1, 1); canvas.fillStyle = "#000"; canvas.fillStyle = color; canvas.fillRect(0, 0, 1, 1);
  const d = canvas.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255];
};
const over = (f, b) => [0, 1, 2].map((i) => f[i] * f[3] + b[i] * (1 - f[3])).concat([1]);
const lin = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
const lum = (c) => 0.2126 * lin(c[0]) + 0.7152 * lin(c[1]) + 0.0722 * lin(c[2]);
const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
function contrast(el) {
  const chain = [];
  for (let e = el; e; e = e.parentElement) chain.push(rgba(getComputedStyle(e).backgroundColor));
  let bg = [255, 255, 255, 1];
  for (let i = chain.length - 1; i >= 0; i--) bg = over(chain[i], bg);
  const fg = over(rgba(getComputedStyle(el).color), bg);
  return Number(ratio(fg, bg).toFixed(2));
}
// Once all four are drawn, rest each story on its table slide and measure (a story may open on a title slide of its own).
const drawn = () => THEMES.every((t) => document.querySelector("#ctx-" + t + " .hb-table .hb-chip-soft"));
const timer = setInterval(() => {
  if (!drawn()) return;
  clearInterval(timer);
  THEMES.forEach((t) => {
    const at = [...document.querySelectorAll("#ctx-" + t + " .hb-story-slide")].findIndex((slide) => slide.querySelector(".hb-table"));
    document.querySelectorAll("#ctx-" + t + " .hb-story-seg")[at]?.click();
  });
  setTimeout(() => {
    const found = THEMES.map((theme) => {
      const root = document.getElementById("ctx-" + theme);
      const chip = root.querySelector(".hb-table .hb-chip-soft");
      const fall = root.querySelector(".hb-table td.hb-down");
      return { theme, chip: chip && contrast(chip), fall: fall && contrast(fall), flood: root.querySelector(".hb-story").dataset.flood };
    });
    const out = document.createElement("pre"); out.id = "out"; out.textContent = encodeURIComponent(JSON.stringify(found)); document.body.append(out);
  }, 800);
}, 200);
`;

type Found = { theme: string; chip: number | null; fall: number | null; flood: string };

function look(page: string, profile: string): Found[] {
  const chrome = spawnSync(CHROME, ["--headless=new", "--disable-gpu", "--no-first-run", "--window-size=1000,1400",
    `--user-data-dir=${profile}`, "--virtual-time-budget=8000", "--force-prefers-reduced-motion", "--dump-dom", `file://${page}`],
    { encoding: "utf8", timeout: 60_000, maxBuffer: 1 << 28 });
  const out = /<pre id="out">([^<]*)<\/pre>/.exec(chrome.stdout);
  if (!out) throw new Error(`the page never answered: ${chrome.stderr.slice(-400)}`);
  return JSON.parse(decodeURIComponent(out[1]));
}

describe.skipIf(!CHROME)("tag and warning text inside a story's themes, in real Chrome", () => {
  it("reads at 4.5:1 in every theme, on a light page and on a dark one", async () => {
    const tmp = mkdtempSync(join(tmpdir(), "storytag-"));
    try {
      const built = await build({ stdin: { contents: entry, resolveDir: src, loader: "tsx" }, bundle: true, write: false,
        jsx: "automatic", format: "iife", loader: { ".css": "text" }, target: "es2022", logLevel: "silent",
        define: { "process.env.NODE_ENV": '"production"' } });
      const script = built.outputFiles[0].text.replace(/<\/script/g, "<\\/script");
      const pages = {
        light: `<html style="--foreground:#1f2328;background:#f8f8f8;color:var(--foreground)">`,
        dark: `<html class="dark" style="--foreground:#e6edf3;background:#12161e;color:var(--foreground)">`,
      };
      for (const [mode, open] of Object.entries(pages)) {
        const page = join(tmp, `${mode}.html`);
        writeFileSync(page, `<!doctype html>${open}<meta charset="utf-8"><body style="margin:0;padding:12px;width:900px;font:14px/1.5 sans-serif"><script>${script}</script></body></html>`);
        const found = look(page, join(tmp, `profile-${mode}`));
        expect(found.map((one) => one.theme)).toEqual(["plain", "ink", "paper", "signal"]);
        for (const one of found) {
          expect(one.flood, `${mode} ${one.theme} is resting on the table slide`).toBe("false");
          expect(one.chip, `${mode} page, ${one.theme} story: the tag on a highlighted row`).toBeGreaterThanOrEqual(4.5);
          expect(one.fall, `${mode} page, ${one.theme} story: a falling table figure`).toBeGreaterThanOrEqual(4.5);
        }
      }
    } finally {
      rmSync(tmp, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
    }
  }, 120_000);
});
