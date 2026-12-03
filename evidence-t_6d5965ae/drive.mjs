import { spawn } from "node:child_process";
import fs from "node:fs";
const [,, page, tag, outdir] = process.argv;
const chrome = spawn("/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  ["--headless=new","--remote-debugging-port=9345","--user-data-dir="+process.env.TMPDIR+"/chk/prof"+tag,"--window-size=820,1400","--force-device-scale-factor=2","--no-first-run","about:blank"],{stdio:"ignore"});
const sleep=(ms)=>new Promise(r=>setTimeout(r,ms));
let list; for(let i=0;i<50;i++){try{list=await (await fetch("http://127.0.0.1:9345/json")).json();if(list.length)break}catch{}await sleep(200)}
const ws=new WebSocket(list.find(t=>t.type==="page").webSocketDebuggerUrl);
await new Promise(r=>ws.onopen=r);
let id=0;const pend={};ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id&&pend[m.id])pend[m.id](m.result)};
const cdp=(method,params={})=>new Promise(r=>{const i=++id;pend[i]=r;ws.send(JSON.stringify({id:i,method,params}))});
const ev=async(x)=>(await cdp("Runtime.evaluate",{expression:x,returnByValue:true,awaitPromise:true})).result.value;
await cdp("Page.enable");await cdp("Page.navigate",{url:"file://"+page+"?w="+(process.env.W||760)});await sleep(1500);
const m = await ev(`JSON.stringify((() => {
  const FULL = {"IMPLEMENT":1,"VERIFY":1,"MAINTAIN":1,"BUILD":1,"INTERNATIONALIZATION":1,"SUPERCALIFRAGILISTICEXPIALIDOCIOUS-AND-MORE":1};
  return [...document.querySelectorAll('.hb-card')].map(c => {
    const card = c.getBoundingClientRect(), svg = c.querySelector('.hb-card-ring'), t = svg.querySelector('text'), cap = c.querySelector('.hb-card-ring-caption');
    const el = cap || t; const r = document.createRange(); r.selectNodeContents(el);
    const rects = [...r.getClientRects()]; const b = r.getBoundingClientRect();
    const lines = new Set(rects.map(x => Math.round(x.top))).size;
    const shown = el.textContent, full = svg.querySelector('title').textContent;
    return { title: c.querySelector('.hb-card-title').textContent, where: cap ? 'under' : 'inside', shown, fullTitle: cap ? cap.getAttribute('title') : shown,
      oneLine: lines === 1, inCard: b.left >= card.left && b.right <= card.right, noOverlapMetrics: !c.querySelector('.hb-card-metrics') || b.right <= c.querySelector('.hb-card-metrics').getBoundingClientRect().left + 0.5 || b.top >= c.querySelector('.hb-card-metrics').getBoundingClientRect().bottom,
      cardW: Math.round(card.width), capW: Math.round(b.width) };
  });
})())`);
fs.mkdirSync(outdir,{recursive:true});
const r=await cdp("Page.captureScreenshot",{format:"png"});fs.writeFileSync(`${outdir}/${tag}.png`,Buffer.from(r.data,"base64"));
fs.writeFileSync(`${outdir}/${tag}.json`,JSON.stringify(JSON.parse(m),null,1));console.log(m);
chrome.kill();process.exit(0);
