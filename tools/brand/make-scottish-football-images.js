// Builds the Scottish Football edition's home-screen icons and link-preview picture with headless Chrome (no npm install needed).
// Usage: node tools/brand/make-scottish-football-images.js
// Writes editions/scottish-football/assets/img/icon-180.png, icon-192.png, icon-512.png and share-preview.png.
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { execFileSync } = require('node:child_process');

const ROOT = path.resolve(__dirname, '../..');
const OUT = path.join(ROOT, 'editions/scottish-football/assets/img');
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const FONT = pathToFileURL(path.join(__dirname, 'Anton-Regular.ttf')).href;
const CUP = fs.readFileSync(path.join(OUT, 'scottish-cup.svg'), 'utf8');
const fill = (svg) => svg.replace('<svg ', '<svg width="100%" height="100%" ');

const page = (w, h, body) => `<!doctype html><meta charset="utf-8"><style>
  @font-face { font-family: Anton; src: url("${FONT}"); }
  html, body { margin: 0; width: ${w}px; height: ${h}px; overflow: hidden; background: #08102a; }
  svg { display: block; }
</style><body>${body}</body>`;

const lights = 'radial-gradient(ellipse 32% 55% at 12% -10%, rgba(255,255,255,.26), transparent 70%), ' +
  'radial-gradient(ellipse 32% 55% at 88% -10%, rgba(255,255,255,.2), transparent 70%), ' +
  'radial-gradient(ellipse 80% 45% at 50% 112%, rgba(0,101,189,.4), transparent 70%), #08102a';

// Home-screen icon: full-bleed navy (Android crops maskable icons to a circle, so the cup sits inside the safe zone).
const icon = (s) => page(s, s, `<div style="width:${s}px;height:${s}px;display:grid;place-items:center;background:${lights}">
  <div style="width:${Math.round(s * 0.5)}px;height:${Math.round(s * 0.68)}px">${fill(CUP)}</div></div>`);

// Link preview, 1200 x 630: the cup on the left, the title on the right.
const share = page(1200, 630, `<div style="position:relative;width:1200px;height:630px;font-family:Anton,Impact,sans-serif;background:${lights}">
  <div style="position:absolute;left:110px;top:90px;width:340px;height:460px;filter:drop-shadow(0 18px 40px rgba(0,0,0,.8))">
    ${fill(CUP)}</div>
  <div style="position:absolute;left:500px;right:40px;top:150px;text-align:center">
    <div style="font-size:62px;letter-spacing:6px;line-height:1;color:#ffffff">WHO WANTS TO WIN</div>
    <div style="font-size:88px;letter-spacing:2px;line-height:1.15;white-space:nowrap;background:linear-gradient(180deg,#fff3b8 0%,#f5c518 55%,#d9a400 100%);-webkit-background-clip:text;background-clip:text;color:transparent">THE SCOTTISH CUP</div>
    <div style="height:3px;margin:22px 30px;background:linear-gradient(90deg, transparent, #f5c518 25%, #f5c518 75%, transparent)"></div>
    <div style="font-size:32px;letter-spacing:10px;color:#f5c518">SCOTTISH FOOTBALL EDITION</div>
    <div style="margin-top:30px;font-size:20px;letter-spacing:2px;white-space:nowrap;color:#d4dbe8">EIGHT ROUNDS TO HAMPDEN. ONE WRONG ANSWER AND YOU\u2019RE OUT.</div>
  </div></div>`);

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'scotfoot-img-'));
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
