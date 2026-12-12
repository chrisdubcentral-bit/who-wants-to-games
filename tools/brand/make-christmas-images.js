// Builds the Christmas edition's home-screen icons and link-preview picture with headless Chrome (no npm install needed).
// Usage: node tools/brand/make-christmas-images.js   (needs the internet, for the Cinzel Decorative font)
// Writes editions/Christmas/assets/img/icon-180.png, icon-192.png, icon-512.png and share-preview.png.
// The icons are the gold bauble on the northern lights; the link preview is the front page's picture and title.
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { execFileSync } = require('node:child_process');

const ROOT = path.resolve(__dirname, '../..');
const OUT = path.join(ROOT, 'editions/Christmas/assets/img');
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const FOREST = pathToFileURL(path.join(OUT, 'forest.webp')).href;
const BAUBLE = pathToFileURL(path.join(OUT, 'bauble.svg')).href;

const page = (w, h, body) => `<!doctype html><meta charset="utf-8">
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cinzel+Decorative:wght@700;900&family=Figtree:wght@700&display=block">
  <style>html, body { margin: 0; width: ${w}px; height: ${h}px; overflow: hidden; background: #070c2c; }</style><body>${body}</body>`;

// Home-screen icon, full bleed. Android crops maskable icons to a circle, so the bauble stays inside the middle 80%.
const icon = (s) => page(s, s, `<div style="width:${s}px;height:${s}px;display:grid;place-items:center;
  background:radial-gradient(circle at 50% 52%, rgba(7,12,44,.1) 30%, rgba(7,12,44,.6) 100%), url('${FOREST}') 58% 0 / auto 210% no-repeat, #070c2c">
  <img src="${BAUBLE}" style="height:68%;filter:drop-shadow(0 ${s * 0.02}px ${s * 0.04}px rgba(3,6,28,.8))"></div>`);

// Link preview, 1200 x 630: the front page's picture, with the title in the sky.
const share = page(1200, 630, `<div style="position:relative;width:1200px;height:630px;text-align:center;font-family:'Cinzel Decorative',serif;
  background:linear-gradient(180deg, rgba(7,12,44,.45), rgba(7,12,44,0) 50%, rgba(7,12,44,.75)), url('${FOREST}') 50% 40% / cover no-repeat, #070c2c">
  <div style="padding-top:44px;font-size:50px;font-weight:700;line-height:1.1;color:#fff;text-shadow:0 2px 14px rgba(7,12,44,.9)">Who Wants To Win</div>
  <div style="font-size:138px;font-weight:900;line-height:1.05;background:linear-gradient(180deg,#fff1c4 0%,#f0c362 42%,#b9781d 66%,#ffe3a0 100%);
    -webkit-background-clip:text;color:transparent;filter:drop-shadow(0 2px 1px rgba(50,20,0,.9)) drop-shadow(0 6px 18px rgba(7,12,44,.8))">Christmas</div>
  <div style="position:absolute;left:0;right:0;bottom:40px;font:700 34px Figtree,sans-serif;color:#fff;text-shadow:0 2px 6px #070c2c,0 0 18px #070c2c">
    One wrong answer and you\u2019re out in the snow</div></div>`);

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'christmas-img-'));
const jobs = [['icon-180.png', 180, 180, icon(180)], ['icon-192.png', 192, 192, icon(192)],
  ['icon-512.png', 512, 512, icon(512)], ['share-preview.png', 1200, 630, share]];
for (const [name, w, h, html] of jobs) {
  const src = path.join(tmp, name + '.html');
  fs.writeFileSync(src, html);
  execFileSync(CHROME, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--allow-file-access-from-files',
    '--virtual-time-budget=10000', `--window-size=${w},${h}`, `--screenshot=${path.join(OUT, name)}`, pathToFileURL(src).href],
    { stdio: 'ignore' });
  console.log('wrote', name);
}
