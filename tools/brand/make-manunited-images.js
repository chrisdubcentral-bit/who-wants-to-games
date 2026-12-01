// Builds the Manchester United edition's home-screen icons and link-preview picture with headless Chrome (no npm install needed).
// Usage: node tools/brand/make-manunited-images.js
// Writes editions/ManUnited/assets/img/icon-180.png, icon-192.png, icon-512.png and share-preview.png.
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { execFileSync } = require('node:child_process');

const ROOT = path.resolve(__dirname, '../..');
const OUT = path.join(ROOT, 'editions/ManUnited/assets/img');
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const FONT = pathToFileURL(path.join(__dirname, 'Anton-Regular.ttf')).href;
const TARGET = fs.readFileSync(path.join(OUT, 'world-trophy.svg'), 'utf8');
const fill = (svg) => svg.replace('<svg ', '<svg width="100%" height="100%" ');

const page = (w, h, body) => `<!doctype html><meta charset="utf-8"><style>
  @font-face { font-family: Anton; src: url("${FONT}"); }
  html, body { margin: 0; width: ${w}px; height: ${h}px; overflow: hidden; background: #120a0b; }
  svg { display: block; }
</style><body>${body}</body>`;

const lights = 'radial-gradient(ellipse 40% 60% at 20% -10%, rgba(218,41,28,.5), transparent 70%), ' +
  'radial-gradient(ellipse 40% 60% at 80% 110%, rgba(242,194,48,.2), transparent 70%), #120a0b';

// Home-screen icon: full-bleed near-black (Android crops maskable icons to a circle, so the trophy sits inside the safe zone).
const icon = (s) => page(s, s, `<div style="width:${s}px;height:${s}px;display:grid;place-items:center;background:${lights}">
  <div style="width:${Math.round(s * 0.68)}px;height:${Math.round(s * 0.68)}px">${fill(TARGET)}</div></div>`);

// Link preview, 1200 x 630: the trophy on the left, the title on the right.
const share = page(1200, 630, `<div style="position:relative;width:1200px;height:630px;font-family:Anton,Impact,sans-serif;background:${lights}">
  <div style="position:absolute;left:60px;top:105px;width:420px;height:420px;filter:drop-shadow(0 18px 40px rgba(0,0,0,.8))">
    ${fill(TARGET)}</div>
  <div style="position:absolute;left:520px;right:40px;top:150px;text-align:center">
    <div style="font-size:50px;letter-spacing:4px;line-height:1;white-space:nowrap;color:#ffffff">WHO WANTS TO WIN</div>
    <div style="font-size:68px;letter-spacing:2px;line-height:1.08;white-space:nowrap;background:linear-gradient(180deg,#fff3c4 0%,#f2c230 45%,#b88a10 55%,#f7d867 100%);-webkit-background-clip:text;background-clip:text;color:transparent">THE CLUB WORLD CUP</div>
    <div style="height:3px;margin:22px 30px;background:linear-gradient(90deg, transparent, #da291c 25%, #f2c230 75%, transparent)"></div>
    <div style="font-size:34px;letter-spacing:6px;color:#f0473a">MANCHESTER UNITED EDITION</div>
    <div style="margin-top:30px;font-size:24px;letter-spacing:3px;white-space:nowrap;color:#f0e4e2">FROM RELEGATION FODDER TO WORLD CHAMPIONS.</div>
  </div></div>`);

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'manunited-img-'));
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
