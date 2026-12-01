// Builds the Oasis edition's home-screen icons and link-preview picture with headless Chrome (no npm install needed).
// Usage: node tools/brand/make-oasis-images.js
// Writes editions/oasis/assets/img/icon-180.png, icon-192.png, icon-512.png and share-preview.png.
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { execFileSync } = require('node:child_process');

const ROOT = path.resolve(__dirname, '../..');
const OUT = path.join(ROOT, 'editions/oasis/assets/img');
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const FONT = pathToFileURL(path.join(__dirname, 'Anton-Regular.ttf')).href;
const TICKET = fs.readFileSync(path.join(OUT, 'knebworth-ticket.svg'), 'utf8');
const PASS = fs.readFileSync(path.join(OUT, 'knebworth-pass.svg'), 'utf8');
const fill = (svg) => svg.replace('<svg ', '<svg width="100%" height="100%" ');

const page = (w, h, body) => `<!doctype html><meta charset="utf-8"><style>
  @font-face { font-family: Anton; src: url("${FONT}"); }
  html, body { margin: 0; width: ${w}px; height: ${h}px; overflow: hidden; background: #070c12; }
  svg { display: block; }
</style><body>${body}</body>`;

const lights = 'radial-gradient(ellipse 40% 60% at 20% -10%, rgba(140,196,236,.38), transparent 70%), ' +
  'radial-gradient(ellipse 40% 60% at 80% -10%, rgba(140,196,236,.3), transparent 70%), #070c12';

// Home-screen icon: full-bleed navy (Android crops maskable icons to a circle, so the pass sits inside the safe zone).
const icon = (s) => page(s, s, `<div style="width:${s}px;height:${s}px;display:grid;place-items:center;background:${lights}">
  <div style="width:${Math.round(s * 0.52)}px;height:${Math.round(s * 0.78)}px">${fill(PASS)}</div></div>`);

// Link preview, 1200 x 630: the ticket on the left, the title on the right.
const share = page(1200, 630, `<div style="position:relative;width:1200px;height:630px;font-family:Anton,Impact,sans-serif;background:${lights}">
  <div style="position:absolute;left:50px;top:200px;width:460px;height:230px;transform:rotate(-5deg);filter:drop-shadow(0 18px 40px rgba(0,0,0,.8))">
    ${fill(TICKET)}</div>
  <div style="position:absolute;left:560px;right:50px;top:130px;text-align:center">
    <div style="font-size:58px;letter-spacing:6px;line-height:1;color:#f6efdc">WHO WANTS TO PLAY</div>
    <div style="font-size:120px;letter-spacing:4px;line-height:1.08;background:linear-gradient(180deg,#dcefff 0%,#8cc4ec 55%,#5e9fd1 100%);-webkit-background-clip:text;background-clip:text;color:transparent">KNEBWORTH</div>
    <div style="height:3px;margin:22px 30px;background:linear-gradient(90deg, transparent, #8cc4ec 25%, #8cc4ec 75%, transparent)"></div>
    <div style="font-size:34px;letter-spacing:14px;color:#8cc4ec">OASIS EDITION</div>
    <div style="margin-top:30px;font-size:24px;letter-spacing:3px;white-space:nowrap;color:#d3dde6">EIGHT STAGES. ONE WRONG ANSWER AND IT\u2019S OVER.</div>
  </div></div>`);

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'oasis-img-'));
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
