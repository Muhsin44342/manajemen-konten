#!/usr/bin/env node
/* Render film.html jadi frame JPG lewat Chromium headless (CDP).
   Jalan di Termux & Linux. Tanpa npm install (Node >= 21, WebSocket bawaan).

   Uji 1 frame : node render.mjs --frame 50 bukti.jpg
   Render penuh: node render.mjs            (frame/00000.jpg ... , bisa dilanjut)
   Atur lewat env: FPS=30 W=960 H=540 MULAI=0 SELESAI=111 CHROME_BIN=chromium */
import { spawn, execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const dir = path.dirname(fileURLToPath(import.meta.url));
const html = "file://" + path.join(dir, "film.html");
const FPS = +(process.env.FPS || 30), W = +(process.env.W || 960), H = +(process.env.H || 540);
const args = process.argv.slice(2);
const frameMode = args[0] === "--frame";
const frameT = frameMode ? parseFloat(args[1]) : 0;
const frameOut = frameMode ? path.resolve(args[2] || "bukti.jpg") : null;

function findChrome() {
  if (process.env.CHROME_BIN) return process.env.CHROME_BIN;
  for (const c of ["chromium", "chromium-browser", "google-chrome", "google-chrome-stable", "chrome"]) {
    try { return execSync(`command -v ${c}`, { shell: "/bin/sh" }).toString().trim(); } catch {}
  }
  const cache = path.join(process.env.HOME || "", ".cache/ms-playwright");
  if (fs.existsSync(cache)) {
    for (const d of fs.readdirSync(cache).sort().reverse()) {
      for (const rel of ["chrome-headless-shell-linux64/chrome-headless-shell",
                         "chrome-linux/chrome", "chrome-linux64/chrome"]) {
        const p = path.join(cache, d, rel);
        if (fs.existsSync(p)) return p;
      }
    }
  }
  console.error("Chromium tidak ketemu. Di Termux: pkg install x11-repo && pkg install chromium");
  process.exit(1);
}

const port = 9300 + Math.floor(Math.random() * 500);
const chrome = spawn(findChrome(), [
  "--headless=new", "--no-sandbox", "--disable-dev-shm-usage", "--disable-gpu",
  "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--mute-audio",
  "--autoplay-policy=no-user-gesture-required", "--hide-scrollbars",
  `--remote-debugging-port=${port}`, `--window-size=${W},${H}`, "about:blank",
], { stdio: "ignore" });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

let wsUrl;
for (let i = 0; i < 80 && !wsUrl; i++) {
  try {
    const j = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
    if (j[0]) wsUrl = j[0].webSocketDebuggerUrl;
  } catch {}
  if (!wsUrl) await sleep(500);
}
if (!wsUrl) { console.error("Chromium tidak menjawab"); chrome.kill(); process.exit(1); }

const ws = new WebSocket(wsUrl);
await new Promise((r) => (ws.onopen = r));
let id = 0; const pending = new Map();
ws.onmessage = (e) => { const m = JSON.parse(e.data);
  if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); } };
const send = (method, params = {}) => new Promise((res) => {
  const i = ++id; pending.set(i, res);
  ws.send(JSON.stringify({ id: i, method, params }));
});
async function ev(expr) {
  const r = await send("Runtime.evaluate",
    { expression: expr, returnByValue: true, awaitPromise: true });
  if (r.result?.exceptionDetails)
    console.error("JS:", JSON.stringify(r.result.exceptionDetails).slice(0, 400));
  return r.result?.result?.value;
}

await send("Page.enable"); await send("Runtime.enable");
await send("Emulation.setDeviceMetricsOverride",
  { width: W, height: H, deviceScaleFactor: 1, mobile: false });
await send("Page.navigate", { url: html });
for (let i = 0; i < 60; i++) {           // tunggu film siap
  if (await ev("!!window.__film")) break;
  await sleep(500);
}
const total = await ev("__film.total");
const starts = await ev("__film.starts");
await ev(`document.body.classList.add('started','film');__film.setPlaying(false);
          document.getElementById('narr').pause();true`);
console.log(`film ${total.toFixed(1)} dtk, ${W}x${H} @${FPS}fps`);

async function shotAt(t, outFile) {
  await ev(`(()=>{window.__dt=1/${FPS};__film.setElapsed(${t});
    __film.seekTo(${t},true);window.__rafCb();
    const st=${JSON.stringify(starts)};let ch=0;
    for(let i=0;i<st.length;i++)if(${t}>=st[i])ch=i;
    document.getElementById('chapterCard').classList.toggle('show',(${t}-st[ch])<3.4);
    return true;})()`);
  await sleep(120);
  const shot = await send("Page.captureScreenshot",
    { format: "jpeg", quality: 90, fromSurface: true });
  fs.writeFileSync(outFile, Buffer.from(shot.result.data, "base64"));
}

if (frameMode) {
  await shotAt(frameT, frameOut);
  console.log("frame t=" + frameT + " -> " + frameOut);
} else {
  const outDir = path.join(dir, "frame");
  fs.mkdirSync(outDir, { recursive: true });
  const t0 = +(process.env.MULAI || 0), t1 = Math.min(+(process.env.SELESAI || total), total);
  const f0 = Math.round(t0 * FPS), f1 = Math.round(t1 * FPS);
  let done = 0; const mulai = Date.now();
  for (let f = f0; f < f1; f++) {
    const out = path.join(outDir, String(f).padStart(5, "0") + ".jpg");
    if (fs.existsSync(out) && fs.statSync(out).size > 4000) { done++; continue; } // lanjutkan
    await shotAt(f / FPS, out);
    done++;
    if (done % 30 === 0) {
      const dt = (Date.now() - mulai) / 1000;
      console.log(`frame ${f}/${f1} (${(100 * done / (f1 - f0)).toFixed(0)}%) sisa ~${Math.round(dt / done * (f1 - f0 - done) / 60)} mnt`);
    }
  }
  console.log("semua frame selesai:", f1 - f0);
}
ws.close(); chrome.kill();
