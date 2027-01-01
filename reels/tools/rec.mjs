// Record an animated HTML page frame by frame via the Chrome DevTools Protocol.
// The page must define render(t) (t in seconds). Writes <outdir>/f00000.jpg ...
// usage: node rec.mjs <in.html> <outdir> <fps> <seconds> [width] [height]
import { spawn } from 'node:child_process';
import { writeFileSync, mkdtempSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
const [inp, outdir, fps, secs, w = 1080, h = 1920] = process.argv.slice(2);
mkdirSync(outdir, { recursive: true });
const port = 9300 + Math.floor(Math.random() * 500);
const chrome = spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--allow-file-access-from-files', `--remote-debugging-port=${port}`,
   `--user-data-dir=${mkdtempSync(join(tmpdir(), 'rec-'))}`, 'about:blank'], { stdio: 'ignore' });
const sleep = ms => new Promise(r => setTimeout(r, ms));
let target;
for (let i = 0; i < 50 && !target; i++) { await sleep(200); try { target = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(t => t.type === 'page'); } catch {} }
const ws = new WebSocket(target.webSocketDebuggerUrl);
await new Promise(r => ws.addEventListener('open', r));
let id = 0; const pending = new Map();
ws.addEventListener('message', e => { const m = JSON.parse(e.data); if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); } });
const send = (method, params = {}) => new Promise(r => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
await send('Emulation.setDeviceMetricsOverride', { width: +w, height: +h, deviceScaleFactor: 1, mobile: false });
await send('Page.enable');
await send('Page.navigate', { url: 'file://' + resolve(inp) });
await sleep(1500);
await send('Runtime.evaluate', { expression: 'document.fonts.ready.then(()=>1)', awaitPromise: true });
// the web fonts must really be there: otherwise the text falls back to Times and the video looks wrong
// a page can name its own fonts in window.NEED_FONTS; otherwise the festival ones
const LIST = `(window.NEED_FONTS||['800 100px Fraunces','700 100px Amiri','400 40px "Readex Pro"'])`;
const FONTS = `${LIST}.every(f=>document.fonts.check(f,'aب'))`;
let ok = false;
for (let i = 0; i < 40 && !ok; i++) {
  await send('Runtime.evaluate', { expression: `Promise.all(${LIST}.map(f=>document.fonts.load(f,'aب'))).then(()=>1)`, awaitPromise: true });
  ok = (await send('Runtime.evaluate', { expression: FONTS })).result.result.value;
  if (!ok) await sleep(500);
}
if (!ok) { console.error('web fonts did not load (offline?): not recording'); ws.close(); chrome.kill(); process.exit(1); }
await sleep(500);
const n = Math.round(+fps * +secs);
for (let f = 0; f < n; f++) {
  await send('Runtime.evaluate', { expression: `render(${f / +fps})` });
  const shot = await send('Page.captureScreenshot', { format: 'jpeg', quality: 94, clip: { x: 0, y: 0, width: +w, height: +h, scale: 1 } });
  writeFileSync(join(outdir, `f${String(f).padStart(5, '0')}.jpg`), Buffer.from(shot.result.data, 'base64'));
  if (f % 60 === 0) process.stdout.write(`${f}/${n} `);
}
console.log();
ws.close(); chrome.kill();
