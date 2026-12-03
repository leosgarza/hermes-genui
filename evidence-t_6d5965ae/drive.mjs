// Asserting real-Chrome matrix. usage: node drive.mjs <bundle.html> <outdir>   — exits 1 on any failed assertion.
// Rings sm/md x {BUILD, VERIFY, IMPLEMENT, MAINTAIN, "LONG STAGE NAME HERE", INTERNATIONALIZATION, 44-char} x container widths {240, 360, 760}.
import { spawn } from "node:child_process";
import fs from "node:fs";
const [,, page, outdir] = process.argv;
const WIDTHS = [240, 360, 760];
const REQUIRED = ["BUILD", "VERIFY", "IMPLEMENT", "MAINTAIN", "LONG STAGE NAME HERE"];
const UNFITTABLE_AT = { 240: ["SUPERCALIFRAGILISTICEXPIALIDOCIOUS-AND-MORE"], 360: ["SUPERCALIFRAGILISTICEXPIALIDOCIOUS-AND-MORE"] }; // wider than the card with no space to wrap at: whole word still asserted, bounds not
const chrome = spawn("/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  ["--headless=new", "--remote-debugging-port=9346", "--user-data-dir=" + process.env.TMPDIR + "/chk/profdrive", "--window-size=820,2600", "--force-device-scale-factor=2", "--no-first-run", "about:blank"], { stdio: "ignore" });
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
let list; for (let i = 0; i < 50; i++) { try { list = await (await fetch("http://127.0.0.1:9346/json")).json(); if (list.length) break } catch {} await sleep(200) }
const ws = new WebSocket(list.find(t => t.type === "page").webSocketDebuggerUrl);
await new Promise(r => ws.onopen = r);
let id = 0; const pend = {}; ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && pend[m.id]) pend[m.id](m.result) };
const cdp = (method, params = {}) => new Promise(r => { const i = ++id; pend[i] = r; ws.send(JSON.stringify({ id: i, method, params })) });
const ev = async (x) => (await cdp("Runtime.evaluate", { expression: x, returnByValue: true, awaitPromise: true })).result.value;
await cdp("Page.enable");
fs.mkdirSync(outdir, { recursive: true });
const failures = []; let checks = 0;
const assert = (ok, msg) => { checks++; if (!ok) failures.push(msg) };
for (const dark of [0, 1]) for (const w of WIDTHS) {
  await cdp("Page.navigate", { url: "file://" + page + "?w=" + w + "&dark=" + dark }); await sleep(1500);
  const rows = JSON.parse(await ev(`JSON.stringify((() => [...document.querySelectorAll('.hb-card')].map(c => {
    const card = c.getBoundingClientRect(), svg = c.querySelector('.hb-card-ring'), cap = c.querySelector('.hb-card-ring-caption');
    const title = c.querySelector('.hb-card-title').textContent, size = title.split(' ').pop(), word = title.slice(0, -3);
    const r = document.createRange(); r.selectNodeContents(cap); const b = r.getBoundingClientRect();
    const lines = new Set([...r.getClientRects()].map(x => Math.round(x.top))).size;
    // no word is split: every whitespace-delimited word sits on exactly one line box
    let wordsWhole = true; const tn = cap.firstChild, txt = tn.textContent; const re = /\\S+/g; let m;
    while ((m = re.exec(txt))) { const rr = document.createRange(); rr.setStart(tn, m.index); rr.setEnd(tn, m.index + m[0].length); if (new Set([...rr.getClientRects()].map(x => Math.round(x.top))).size !== 1) wordsWhole = false; }
    const met = c.querySelector('.hb-card-metrics'), mr = met && met.getBoundingClientRect(), sr = svg.getBoundingClientRect();
    return { word, size, card: Math.round(card.width), shown: cap.textContent, capTitle: cap.getAttribute('title'), svgTitle: svg.querySelector('title').textContent, aria: svg.getAttribute('aria-label'),
      textInRing: !!svg.querySelector('text'), fontPx: parseFloat(getComputedStyle(cap).fontSize), wsp: getComputedStyle(cap).whiteSpace, lines, wordsWhole,
      inCard: b.left >= card.left - 0.5 && b.right <= card.right + 0.5, underRing: b.top >= sr.bottom - 0.5,
      noOverlap: !mr || b.right <= mr.left + 0.5 || b.top >= mr.bottom || b.bottom <= mr.top };
  }))())`));
  assert(rows.length === 14, `w${w}: expected 14 cards, got ${rows.length}`);
  for (const x of rows) {
    const t = `${dark ? "dark" : "light"} w${w} ${x.size} "${x.word}"`;
    assert(x.shown === x.word, `${t}: caption "${x.shown}" != full word`);
    assert(x.capTitle === x.word && x.svgTitle.includes(x.word) && x.aria.includes(x.word), `${t}: title/aria missing full word`);
    assert(!x.textInRing, `${t}: text drawn inside the ring`);
    assert(x.fontPx >= 11, `${t}: font ${x.fontPx}px < 11`);
    assert(x.wordsWhole || (UNFITTABLE_AT[w] || []).includes(x.word), `${t}: a word breaks across lines`);
    assert(x.underRing, `${t}: caption not under the ring`);
    if (!x.word.includes(" ") && !(UNFITTABLE_AT[w] || []).includes(x.word)) assert(x.lines === 1, `${t}: ${x.lines} lines (single word must be one)`);
    if (REQUIRED.includes(x.word) || !(UNFITTABLE_AT[w] || []).includes(x.word)) {
      assert(x.inCard, `${t}: outside card bounds`);
      assert(x.noOverlap, `${t}: overlaps metrics`);
    }
  }
  const r = await cdp("Page.captureScreenshot", { format: "png", captureBeyondViewport: true }); fs.writeFileSync(`${outdir}/${dark ? "dark" : "light"}-w${w}.png`, Buffer.from(r.data, "base64"));
  fs.writeFileSync(`${outdir}/${dark ? "dark" : "light"}-w${w}.json`, JSON.stringify(rows, null, 1));
}
chrome.kill();
console.log(failures.length ? "FAIL\n" + failures.join("\n") : `PASS ${checks} assertions`);
process.exit(failures.length ? 1 : 0);
