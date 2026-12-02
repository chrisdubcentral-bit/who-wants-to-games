// Builds the Britpop edition's home-screen icons and link-preview picture with headless Chrome (no npm install needed).
// Usage: node tools/brand/make-britpop-images.js
// Writes editions/britpop/assets/img/icon-180.png, icon-192.png, icon-512.png and share-preview.png.
// "Wall of colour" look: the user's pop-art collage (assets/img/collage.jpg), torn cream paper and Anton lettering in
// red with a hard black shadow, as on the game's home screen.
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { execFileSync } = require('node:child_process');

const ROOT = path.resolve(__dirname, '../..');
const OUT = path.join(ROOT, 'editions/britpop/assets/img');
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const FONT = pathToFileURL(path.join(__dirname, 'Anton-Regular.ttf')).href;
const COLLAGE = pathToFileURL(path.join(OUT, 'collage.jpg')).href;

const TORN = 'polygon(0% 2%, 6% 0%, 11% 1.5%, 17% .3%, 24% 1.8%, 31% 0%, 38% 1.2%, 45% .2%, 52% 1.9%, 60% .4%, 67% 1.6%, 74% 0%, 81% 1.4%, 88% .3%, 94% 1.7%, 100% .5%, ' +
  '99.4% 10%, 100% 22%, 99% 35%, 100% 50%, 99.2% 64%, 100% 78%, 99.5% 90%, 100% 99%, 93% 100%, 86% 98.4%, 79% 99.8%, 71% 98.2%, 63% 100%, 55% 98.6%, ' +
  '47% 99.7%, 39% 98.1%, 31% 99.9%, 23% 98.5%, 15% 100%, 8% 98.6%, 0% 99.5%, .7% 88%, 0% 75%, .9% 61%, 0% 47%, .6% 33%, 0% 19%, .8% 8%)';
const STAR = 'polygon(50% 0, 61% 35%, 98% 35%, 68% 57%, 79% 91%, 50% 70%, 21% 91%, 32% 57%, 2% 35%, 39% 35%)';

const page = (w, h, body) => `<!doctype html><meta charset="utf-8"><style>
  @font-face { font-family: Anton; src: url("${FONT}"); }
  html, body { margin: 0; width: ${w}px; height: ${h}px; overflow: hidden; background: #0a1230; }
</style><body>${body}</body>`;

// Home-screen icon: the collage's big mod target, cropped from its top-left corner and filling the square
// (Android crops maskable icons to a circle, which the target already is).
const icon = (s) => page(s, s, `<div style="width:${s}px;height:${s}px;background:url('${COLLAGE}') 4.5% 0% / 222% auto no-repeat"></div>`);

// Link preview, 1200 x 630: the collage behind, the title on a torn sheet of paper.
const share = page(1200, 630, `<div style="position:relative;width:1200px;height:630px;font-family:Anton,Impact,sans-serif;
    background:linear-gradient(rgba(10,18,48,.3),rgba(10,18,48,.3)),url('${COLLAGE}') 50% 42% / cover no-repeat">
  <div style="position:absolute;left:230px;top:118px;width:740px;height:394px;transform:rotate(-1.5deg);filter:drop-shadow(0 18px 26px rgba(0,0,0,.6))">
    <div style="position:absolute;inset:0;clip-path:${TORN};background:radial-gradient(ellipse at 20% 10%,rgba(255,255,255,.5),transparent 50%),radial-gradient(ellipse at 90% 90%,rgba(150,110,50,.25),transparent 60%),#f1e6cc"></div>
    <div style="position:absolute;right:58px;top:-38px;width:92px;height:92px;background:#e8a51c;clip-path:${STAR};transform:rotate(14deg)"></div>
    <div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center">
      <div style="font-size:58px;letter-spacing:3px;line-height:1;color:#141414">WHO WANTS TO BE A</div>
      <div style="font-size:126px;letter-spacing:3px;line-height:1.1;color:#c3202a;-webkit-text-stroke:2px #141414;text-shadow:6px 6px 0 #141414">BRITPOP STAR</div>
      <div style="margin-top:10px;font-size:30px;letter-spacing:9px;color:#17639c">BRITPOP EDITION</div>
      <div style="margin-top:22px;font-size:24px;letter-spacing:2px;color:#2b2b2b">EIGHT STAGES. ONE WRONG ANSWER AND THE BAND SPLITS UP.</div>
    </div>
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
