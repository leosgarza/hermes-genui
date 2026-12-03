import { spawn } from "node:child_process";
import fs from "node:fs";
const [,, page, tag, outdir] = process.argv;
const chrome = spawn("/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  ["--headless=new","--remote-debugging-port=9344","--user-data-dir="+process.env.TMPDIR+"/chk/prof"+tag,"--window-size=800,1100","--force-device-scale-factor=2","--no-first-run","about:blank"],{stdio:"ignore"});
const sleep=(ms)=>new Promise(r=>setTimeout(r,ms));
let list; for(let i=0;i<50;i++){try{list=await (await fetch("http://127.0.0.1:9344/json")).json();if(list.length)break}catch{}await sleep(200)}
const ws=new WebSocket(list.find(t=>t.type==="page").webSocketDebuggerUrl);
await new Promise(r=>ws.onopen=r);
let id=0;const pend={};ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id&&pend[m.id])pend[m.id](m.result)};
const cdp=(method,params={})=>new Promise(r=>{const i=++id;pend[i]=r;ws.send(JSON.stringify({id:i,method,params}))});
const ev=async(x)=>(await cdp("Runtime.evaluate",{expression:x,returnByValue:true,awaitPromise:true})).result.value;
await cdp("Page.enable");await cdp("Page.navigate",{url:"file://"+page});await sleep(1500);
const m = await ev(`JSON.stringify((() => {
  const cs = [...document.querySelectorAll('.hb-card')];
  const fs = (el) => el ? parseFloat(getComputedStyle(el).fontSize) : null;
  return {
    idShown: !!document.querySelector('.hb-card-id') && getComputedStyle(document.querySelector('.hb-card-id')).display !== 'none',
    clearWords: document.body.innerText.match(/\\bclear\\b/gi)?.length ?? 0,
    needsLines: document.querySelectorAll('.hb-card-needs').length,
    cardHeights: cs.map(c => Math.round(c.getBoundingClientRect().height)),
    chipPx: fs(document.querySelector('.hb-card-chip')), tagPx: fs(document.querySelector('.hb-card-tag')),
    rings: [...document.querySelectorAll('.hb-card-ring')].map(s => {
      const t = s.querySelector('text'), r = s.getBoundingClientRect(), b = t.getBoundingClientRect();
      const diam = r.width * (2*(16-2.3)/40), cx = r.x + r.width/2, cy = r.y + r.height/2;
      const wpx = fs(t) * r.width/40, corner = Math.hypot(b.width/2, wpx*0.35); // half the word's width and half a capital's height
      const cap = s.parentElement.querySelector('.hb-card-ring-caption'); const cb = cap && cap.getBoundingClientRect(); const card = s.closest('.hb-card').getBoundingClientRect(); return { inRing: t.textContent, caption: cap ? cap.textContent : null, captionWordWidthPx: cap ? Math.round(cap.firstChild ? (()=>{const r=document.createRange();r.selectNodeContents(cap);return r.getBoundingClientRect().width})() : 0) : null, title: s.querySelector('title')?.textContent ?? null, word: t.textContent, ringPx: Math.round(r.width), wordPx: +wpx.toFixed(1), reachFromCentre: +corner.toFixed(1), innerRadius: +(diam/2).toFixed(1), inside: corner <= diam/2 };
    }),
  };
})())`);
fs.mkdirSync(outdir,{recursive:true});
const r=await cdp("Page.captureScreenshot",{format:"png"});fs.writeFileSync(`${outdir}/${tag}.png`,Buffer.from(r.data,"base64"));
fs.writeFileSync(`${outdir}/${tag}.json`,JSON.stringify(JSON.parse(m),null,1));console.log(m);
chrome.kill();process.exit(0);
