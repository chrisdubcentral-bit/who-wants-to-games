// Builds the Oasis edition's home-screen icons and link-preview picture with headless Chrome (no npm install needed).
// Usage: node tools/brand/make-oasis-images.js
// Writes editions/Oasis/assets/img/icon-180.png, icon-192.png, icon-512.png and share-preview.png.
// "Access All Areas" look, as on the game's home screen: the user's mod-roundel collage (assets/img/backdrop.webp)
// behind a cream pass with a red band, "Knebworth" in sky blue with a navy offset.
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { execFileSync } = require('node:child_process');

const ROOT = path.resolve(__dirname, '../..');
const OUT = path.join(ROOT, 'editions/Oasis/assets/img');
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const FONT = pathToFileURL(path.join(__dirname, 'Anton-Regular.ttf')).href;
const BACKDROP = pathToFileURL(path.join(OUT, 'backdrop.webp')).href;
const STAR = 'polygon(50% 0, 61% 35%, 98% 35%, 68% 57%, 79% 91%, 50% 70%, 21% 91%, 32% 57%, 2% 35%, 39% 35%)';

const page = (w, h, body) => `<!doctype html><meta charset="utf-8"><style>
  @font-face { font-family: Anton; src: url("${FONT}"); }
  html, body { margin: 0; width: ${w}px; height: ${h}px; overflow: hidden; background: #0d1735; }
</style><body>${body}</body>`;

// Home-screen icon: the collage's big mod roundel, from its top-left corner, filling the square
// (Android crops maskable icons to a circle, which the roundel already is).
const icon = (s) => page(s, s, `<div style="width:${s}px;height:${s}px;background:url('${BACKDROP}') 4% 2% / 200% auto no-repeat"></div>`);

// Link preview, 1200 x 630: the collage behind, the title on an Access All Areas pass hanging from a lanyard.
const share = page(1200, 630, `<div style="position:relative;width:1200px;height:630px;font-family:Anton,Impact,sans-serif;
    background:linear-gradient(rgba(13,23,53,.2),rgba(13,23,53,.2)),url('${BACKDROP}') 50% 45% / cover no-repeat">
  <div style="position:absolute;left:530px;top:-10px;width:22px;height:80px;background:repeating-linear-gradient(180deg,#1f3d8c 0 10px,#8cc4ec 10px 12px);transform:rotate(-14deg)"></div>
  <div style="position:absolute;left:648px;top:-10px;width:22px;height:80px;background:repeating-linear-gradient(180deg,#1f3d8c 0 10px,#8cc4ec 10px 12px);transform:rotate(14deg)"></div>
  <div style="position:absolute;left:575px;top:58px;width:50px;height:24px;border-radius:6px;background:linear-gradient(#d9dde6,#8b93a6)"></div>
  <div style="position:absolute;left:280px;top:78px;width:640px;height:520px;padding:12px;box-sizing:border-box;border-radius:18px;
      background:rgba(255,255,255,.22);outline:1px solid rgba(255,255,255,.6);box-shadow:0 24px 40px rgba(0,0,0,.55);transform:rotate(-1.2deg)">
    <div style="position:relative;height:100%;border-radius:6px;overflow:hidden;display:flex;flex-direction:column;align-items:center;text-align:center;
        background:radial-gradient(ellipse at 20% 10%,rgba(255,255,255,.5),transparent 50%),#efe3c4">
      <div style="align-self:stretch;padding:12px 0;background:#d1302b;color:#efe3c4;font-size:40px;letter-spacing:10px;line-height:1">ACCESS ALL AREAS</div>
      <div style="position:relative;align-self:stretch;height:110px;border-bottom:5px solid #1f3d8c;background:url('${BACKDROP}') 18% 18% / 230% no-repeat">
        <div style="position:absolute;left:18px;bottom:10px;width:44px;height:44px;background:#efb52c;clip-path:${STAR};transform:rotate(14deg)"></div>
      </div>
      <div style="margin-top:22px;font-size:54px;letter-spacing:3px;line-height:1;color:#13192e">WHO WANTS TO PLAY</div>
      <div style="font-size:118px;letter-spacing:3px;line-height:1.08;color:#5f9fd0;-webkit-text-stroke:2px #1f3d8c;text-shadow:6px 6px 0 #1f3d8c">KNEBWORTH</div>
      <div style="margin-top:6px;font-size:28px;letter-spacing:9px;color:#12224f">OASIS EDITION</div>
    </div>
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
