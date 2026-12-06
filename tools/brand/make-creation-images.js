// Builds the Creation Records edition's home-screen icons and link-preview picture with headless Chrome (no npm install needed).
// Usage: node tools/brand/make-creation-images.js
// Writes editions/Creation/assets/img/icon-180.png, icon-192.png, icon-512.png and share-preview.png.
// Both are cut from the user's painting of Alan McGee (assets/img/mcgee.jpg, 1600 x 900), as on the "Mustard Wall" home screen.
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { execFileSync } = require('node:child_process');

const ROOT = path.resolve(__dirname, '../..');
const OUT = path.join(ROOT, 'editions/Creation/assets/img');
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const FONT = pathToFileURL(path.join(__dirname, 'Anton-Regular.ttf')).href;
const PAINTING = pathToFileURL(path.join(OUT, 'mcgee.jpg')).href;

const page = (w, h, body) => `<!doctype html><meta charset="utf-8"><style>
  @font-face { font-family: Anton; src: url("${FONT}"); }
  html, body { margin: 0; width: ${w}px; height: ${h}px; overflow: hidden; background: #e9a91f; }
</style><body>${body}</body>`;

// Home-screen icon: his face, full bleed (Android crops maskable icons to a circle, so the face sits in the middle).
// The painting is drawn 1.3 times the icon's height; his face is about 49% across and 34% down the picture (kept off the top edge).
const icon = (s) => {
  const h = s * 1.3, w = h * 16 / 9;
  const x = Math.round(s / 2 - w * 0.49), y = Math.min(0, Math.round(s / 2 - h * 0.34));
  return page(s, s, `<div style="width:${s}px;height:${s}px;background:url('${PAINTING}') ${x}px ${y}px / ${Math.round(w)}px ${Math.round(h)}px no-repeat, #e9a91f"></div>`);
};

// Link preview, 1200 x 630: the painting full bleed, the title in his shirt's cobalt on the yellow to his left.
const share = page(1200, 630, `<div style="position:relative;width:1200px;height:630px;font-family:Anton,Impact,sans-serif;
  background:url('${PAINTING}') 50% 22% / cover no-repeat, #e9a91f">
  <div style="position:absolute;left:46px;top:58px;width:380px">
    <div style="display:inline-block;padding:9px 13px;background:#0d1f5c;color:#e9a91f;font-size:20px;letter-spacing:5px">CREATION RECORDS EDITION</div>
    <div style="margin-top:20px;font-size:41px;letter-spacing:1px;line-height:1;white-space:nowrap;color:#0d1f5c">WHO WANTS TO SIGN TO</div>
    <div style="font-size:104px;letter-spacing:1px;line-height:1.02;color:#1f3fa6;text-shadow:4px 4px 0 rgba(13,31,92,.25)">CREATION</div>
    <div style="margin-top:14px;font-size:24px;letter-spacing:2px;line-height:1.3;color:#0d1f5c">EIGHT STAGES.<br>ONE WRONG ANSWER<br>AND YOU\u2019RE DROPPED.</div>
  </div></div>`);

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'creation-img-'));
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
