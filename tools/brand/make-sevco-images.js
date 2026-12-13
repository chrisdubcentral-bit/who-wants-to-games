// Builds the Sevco edition's home-screen icons and link-preview picture with headless Chrome (no npm install needed).
// Usage: node tools/brand/make-sevco-images.js   (needs the internet, for the Shrikhand and Alfa Slab One fonts)
// Writes editions/Sevco/assets/img/icon-180.png, icon-192.png, icon-512.png and share-preview.png.
// The icons are the bubble gum card emblem on dark blue; the link preview is the front page's shop sign over the card wall.
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { execFileSync } = require('node:child_process');

const ROOT = path.resolve(__dirname, '../..');
const OUT = path.join(ROOT, 'editions/Sevco/assets/img');
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const WALL = pathToFileURL(path.join(OUT, 'card-wall.jpg')).href;
const LOGO = pathToFileURL(path.join(OUT, 'logo.svg')).href;

const page = (w, h, body) => `<!doctype html><meta charset="utf-8">
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Alfa+Slab+One&family=Shrikhand&family=Inter:wght@700&display=block">
  <style>html, body { margin: 0; width: ${w}px; height: ${h}px; overflow: hidden; background: #0f2a5e; }</style><body>${body}</body>`;

// Home-screen icon, full bleed. Android crops maskable icons to a circle, so the card stays inside the middle 80%.
const icon = (s) => page(s, s, `<div style="width:${s}px;height:${s}px;display:grid;place-items:center;background:#0f2a5e">
  <img src="${LOGO}" style="width:88%;height:88%"></div>`);

// Link preview, 1200 x 630: the painted shop sign over the card wall.
const share = page(1200, 630, `<div style="width:1200px;height:630px;display:grid;place-items:center;background:url('${WALL}') 50% 50% / cover no-repeat">
  <div style="width:860px;padding:40px 30px 42px;text-align:center;background:#0f2a5e;border-radius:26px;box-shadow:0 0 0 7px #fff,0 0 0 14px #1d4fa3,0 0 0 19px #d22d2f,0 26px 50px rgba(0,0,0,.6)">
    <div style="display:inline-block;padding:11px 18px 11px 26px;border-radius:30px;background:#6cace4;color:#0f2a5e;font:700 22px/1 Inter,sans-serif;letter-spacing:.3em">SEVCO EDITION</div>
    <div style="margin-top:24px;font:400 42px/1.1 'Alfa Slab One',serif;letter-spacing:.08em;color:#6cace4">WHO WANTS TO WIN</div>
    <div style="margin-top:12px;font:400 80px/1 Shrikhand,serif;color:#fff;white-space:nowrap;text-shadow:3px 3px 0 #6cace4,6px 6px 0 #d22d2f">The Banter Years?</div>
    <div style="margin-top:26px;font:700 26px/1.3 Inter,sans-serif;color:#dce9f7">8 steps from glory to liquidation</div></div></div>`);

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'sevco-img-'));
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
