// Builds the Britpop edition's home-screen icons and link-preview picture with headless Chrome (no npm install needed).
// Usage: node tools/brand/make-britpop-images.js
// Writes editions/britpop/assets/img/icon-180.png, icon-192.png, icon-512.png and share-preview.png.
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { execFileSync } = require('node:child_process');

const ROOT = path.resolve(__dirname, '../..');
const OUT = path.join(ROOT, 'editions/britpop/assets/img');
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const FONT = pathToFileURL(path.join(__dirname, 'Anton-Regular.ttf')).href;
const TARGET = fs.readFileSync(path.join(OUT, 'mod-target.svg'), 'utf8');
const DISC = fs.readFileSync(path.join(OUT, 'platinum-disc.svg'), 'utf8');
const fill = (svg) => svg.replace('<svg ', '<svg width="100%" height="100%" ');

const page = (w, h, body) => `<!doctype html><meta charset="utf-8"><style>
  @font-face { font-family: Anton; src: url("${FONT}"); }
  html, body { margin: 0; width: ${w}px; height: ${h}px; overflow: hidden; background: #0a1230; }
  svg { display: block; }
</style><body>${body}</body>`;

const lights = 'radial-gradient(ellipse 40% 60% at 20% -10%, rgba(215,38,46,.42), transparent 70%), ' +
  'radial-gradient(ellipse 40% 60% at 80% 110%, rgba(47,98,214,.38), transparent 70%), #0a1230';

// Home-screen icon: full-bleed navy (Android crops maskable icons to a circle, so the target sits inside the safe zone).
const icon = (s) => page(s, s, `<div style="width:${s}px;height:${s}px;display:grid;place-items:center;background:${lights}">
  <div style="width:${Math.round(s * 0.68)}px;height:${Math.round(s * 0.68)}px">${fill(TARGET)}</div></div>`);

// Link preview, 1200 x 630: the mod target on the left, the title on the right.
const share = page(1200, 630, `<div style="position:relative;width:1200px;height:630px;font-family:Anton,Impact,sans-serif;background:${lights}">
  <div style="position:absolute;left:60px;top:105px;width:420px;height:420px;filter:drop-shadow(0 18px 40px rgba(0,0,0,.8))">
    ${fill(TARGET)}</div>
  <div style="position:absolute;left:560px;right:50px;top:130px;text-align:center">
    <div style="font-size:50px;letter-spacing:4px;line-height:1;white-space:nowrap;color:#ffffff">WHO WANTS TO BE A</div>
    <div style="font-size:104px;letter-spacing:4px;line-height:1.08;background:linear-gradient(180deg,#ff6a6f 0%,#d7262e 45%,#ffffff 50%,#6f96f0 55%,#2f62d6 100%);-webkit-background-clip:text;background-clip:text;color:transparent">BRITPOP STAR</div>
    <div style="height:3px;margin:22px 30px;background:linear-gradient(90deg, transparent, #d7262e 25%, #2f62d6 75%, transparent)"></div>
    <div style="font-size:34px;letter-spacing:8px;color:#ef4a50">BRITPOP EDITION</div>
    <div style="margin-top:30px;font-size:24px;letter-spacing:3px;white-space:nowrap;color:#dfe5f2">EIGHT STAGES. ONE WRONG ANSWER AND YOU SPLIT UP.</div>
  </div></div>`);

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'britpop-img-'));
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
