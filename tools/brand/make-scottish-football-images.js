// Builds the Scottish Football edition's home-screen icons and link-preview picture with headless Chrome (no npm install needed).
// Usage: node tools/brand/make-scottish-football-images.js [name ...]   e.g. share-hampden.jpg to make just that one
// Writes editions/scottish-football/assets/img/icon-180.png, icon-192.png, icon-512.png and share-hampden.jpg.
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { execFileSync } = require('node:child_process');

const ROOT = path.resolve(__dirname, '../..');
const OUT = path.join(ROOT, 'editions/scottish-football/assets/img');
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const FONT = pathToFileURL(path.join(__dirname, 'Anton-Regular.ttf')).href;
const HAMPDEN = pathToFileURL(path.join(OUT, 'hampden-under-the-lights.jpg')).href;

const page = (w, h, body) => `<!doctype html><meta charset="utf-8"><style>
  @font-face { font-family: Anton; src: url("${FONT}"); }
  html, body { margin: 0; width: ${w}px; height: ${h}px; overflow: hidden; background: #08102a; }
  svg { display: block; }
</style><body>${body}</body>`;

// Home-screen icon: the saltire with yellow edges across the Hampden photo (no cup). Chosen from
// mockups/scottish-football-icons (idea A with idea F's edges). It fills the whole square, so it still works when
// Android crops it to a circle. The browser tab icon, logo.svg, is the same flag without the photo.
const cross = (width, colour) => `<path d="M-30 -30 L542 542 M542 -30 L-30 542" stroke="${colour}" stroke-width="${width}" fill="none"/>`;
const icon = (s) => page(s, s, `<svg xmlns="http://www.w3.org/2000/svg" width="${s}" height="${s}" viewBox="0 0 512 512"><defs>
  <radialGradient id="vig" cx=".5" cy=".5" r=".72"><stop offset=".5" stop-color="#030818" stop-opacity="0"/><stop offset="1" stop-color="#030818" stop-opacity=".85"/></radialGradient>
  <filter id="sh" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="8" stdDeviation="8" flood-color="#000" flood-opacity=".75"/></filter></defs>
  <image href="${HAMPDEN}" x="-110" y="-20" width="740" height="555"/>
  <rect width="512" height="512" fill="#0065bd" opacity=".3"/><rect width="512" height="512" fill="url(#vig)" opacity=".75"/>
  <g filter="url(#sh)">${cross(100, '#f5c518')}${cross(76, '#ffffff')}</g></svg>`);

// Link preview, 1200 x 630: Hampden under the lights, as on the game's front page, with the title across it (no cup).
// It's a JPG because a photo this size is far bigger as a PNG, and WhatsApp can skip large link pictures.
const share = page(1200, 630, `<div style="position:relative;width:1200px;height:630px;overflow:hidden;font-family:Anton,Impact,sans-serif;text-align:center;background:
    radial-gradient(ellipse 22% 30% at 16% 0%, rgba(255,246,210,.3), transparent 70%),
    radial-gradient(ellipse 22% 30% at 84% 0%, rgba(255,246,210,.28), transparent 70%),
    radial-gradient(ellipse 62% 62% at 50% 50%, rgba(3,8,24,.72) 0%, rgba(3,8,24,.4) 60%, transparent 100%),
    linear-gradient(180deg, transparent 60%, rgba(3,8,24,.75) 100%),
    url('${HAMPDEN}') 50% 62% / cover no-repeat, #050d26">
  <div style="position:absolute;inset:0;box-shadow:inset 0 0 120px 20px rgba(0,0,0,.75)"></div>
  <div style="position:absolute;left:0;right:0;top:92px">
    <div style="font-size:100px;letter-spacing:4px;line-height:1;color:#ffffff;text-shadow:0 0 30px rgba(120,180,255,.5),0 5px 0 rgba(0,0,0,.6)">WHO WANTS TO WIN</div>
    <div style="font-size:150px;letter-spacing:3px;line-height:1.2;white-space:nowrap;background:linear-gradient(180deg,#fff3b8 0%,#f5c518 55%,#d9a400 100%);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 0 22px rgba(245,197,24,.5)) drop-shadow(0 5px 0 rgba(0,0,0,.7))">THE SCOTTISH CUP</div>
    <div style="height:3px;margin:14px 220px 20px;background:linear-gradient(90deg, transparent, #f5c518 25%, #f5c518 75%, transparent)"></div>
    <div style="font-size:40px;letter-spacing:10px;line-height:1.2;color:#ffffff;text-shadow:0 2px 8px #000">SCOTTISH FOOTBALL EDITION</div>
    <div style="margin-top:16px;font-size:32px;letter-spacing:2px;line-height:1.2;white-space:nowrap;color:#f5c518;text-shadow:0 2px 8px #000">EIGHT ROUNDS TO HAMPDEN. ONE WRONG ANSWER AND YOU’RE OUT.</div>
  </div></div>`);

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'scotfoot-img-'));
const jobs = [['icon-180.png', 180, 180, icon(180)], ['icon-192.png', 192, 192, icon(192)],
  ['icon-512.png', 512, 512, icon(512)], ['share-hampden.jpg', 1200, 630, share]];
const only = process.argv.slice(2);
for (const [name, w, h, html] of jobs) {
  if (only.length && !only.includes(name)) continue;
  const src = path.join(tmp, name + '.html');
  fs.writeFileSync(src, html);
  execFileSync(CHROME, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--allow-file-access-from-files',
    '--virtual-time-budget=3000', `--window-size=${w},${h}`, `--screenshot=${path.join(OUT, name)}`, pathToFileURL(src).href],
    { stdio: 'ignore' });
  console.log('wrote', name);
}
fs.rmSync(tmp, { recursive: true, force: true });
