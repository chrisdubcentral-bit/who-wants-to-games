// Builds the Factory Records edition's home-screen icons and link-preview picture with headless Chrome (no npm install needed).
// Usage: node tools/brand/make-factory-images.js
// Writes editions/factory/assets/img/icon-180.png, icon-192.png, icon-512.png and share-preview.png.
// The launch look (2026-12-22): the weathered enamel sign (factory-emblem.svg) over the industrial backdrop (backdrop.jpg).
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { execFileSync } = require('node:child_process');

const ROOT = path.resolve(__dirname, '../..');
const OUT = path.join(ROOT, 'editions/factory/assets/img');
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const FONT = pathToFileURL(path.join(__dirname, 'Anton-Regular.ttf')).href;
const SIGN = pathToFileURL(path.join(OUT, 'factory-emblem.svg')).href;
const BACKDROP = pathToFileURL(path.join(OUT, 'backdrop.jpg')).href;
const HAZARD = (n) => `repeating-linear-gradient(135deg, #f7d417 0 ${n}px, #0b0b0c ${n}px ${n * 2}px)`;

const page = (w, h, body) => `<!doctype html><meta charset="utf-8"><style>
  @font-face { font-family: Anton; src: url("${FONT}"); }
  html, body { margin: 0; width: ${w}px; height: ${h}px; overflow: hidden; background: #0b0b0c; }
</style><body>${body}</body>`;

// Home-screen icon: the enamel sign on black, kept inside the middle as Android crops maskable icons to a circle.
const icon = (s) => page(s, s, `<div style="width:${s}px;height:${s}px;display:grid;place-items:center;background:radial-gradient(circle at 50% 45%, #2a2a2a, #0b0b0c 70%)">
  <img src="${SIGN}" style="width:${s * 0.74}px;height:${s * 0.74}px;filter:drop-shadow(0 ${s * 0.02}px ${s * 0.03}px rgba(0,0,0,0.8))"></div>`);

// Link preview, 1200 x 630.
const share = page(1200, 630, `<div style="position:relative;width:1200px;height:630px;font-family:Anton,Impact,sans-serif;color:#fff">
  <div style="position:absolute;inset:0;background:linear-gradient(90deg, rgba(11,11,12,0.86) 0%, rgba(11,11,12,0.6) 55%, rgba(11,11,12,0.35) 100%), url('${BACKDROP}') 50% 50% / cover no-repeat"></div>
  <img src="${SIGN}" style="position:absolute;right:70px;top:135px;width:360px;filter:drop-shadow(0 14px 18px rgba(0,0,0,0.8))">
  <div style="position:absolute;left:64px;top:104px">
    <div style="font-size:26px;letter-spacing:6px;color:#f7d417">FACTORY RECORDS EDITION</div>
    <div style="margin-top:22px;font-size:62px;line-height:1.1;white-space:nowrap">WHO WANTS TO PLAY</div>
    <div style="font-size:124px;line-height:1.25;white-space:nowrap;color:#f7d417">THE HA\u00C7IENDA</div>
    <div style="margin-top:14px;font-size:28px;letter-spacing:2px;line-height:1.35">EIGHT STAGES. ONE WRONG ANSWER<br>AND YOU\u2019RE OUT THE DOOR.</div>
  </div></div>`);

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'factory-img-'));
const jobs = [['icon-180.png', 180, 180, icon(180)], ['icon-192.png', 192, 192, icon(192)],
  ['icon-512.png', 512, 512, icon(512)], ['share-preview.png', 1200, 630, share]];
for (const [name, w, h, html] of jobs) {
  const src = path.join(tmp, name + '.html');
  fs.writeFileSync(src, html);
  execFileSync(CHROME, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--allow-file-access-from-files',
    '--virtual-time-budget=3000', `--window-size=${w},${h}`, `--screenshot=${path.join(OUT, name)}`, pathToFileURL(src).href],
    { stdio: 'ignore' });
  console.log('wrote', name);
}
fs.rmSync(tmp, { recursive: true, force: true });
