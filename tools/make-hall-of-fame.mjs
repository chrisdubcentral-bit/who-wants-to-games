// Turns a saved Top 40 into a fixed Hall of Fame page that never changes again.
//
//   node tools/make-hall-of-fame.mjs <board.json> <out.html> [--frozen 2026-12-05] [--version 1]
//
// board.json is what GET /api/top100?edition=celtic returns ({ ok, board: [...] }), or a plain array of entries.
// The page loads the Celtic edition's own styles, worked out from where out.html is, so it looks like the live
// Top 40. Names and towns are copied as they are: once published they're permanent.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const EDITION = path.join(ROOT, 'editions/celtic');

const [boardFile, outFile, ...rest] = process.argv.slice(2);
if (!boardFile || !outFile) {
  console.error('Usage: node tools/make-hall-of-fame.mjs <board.json> <out.html> [--frozen YYYY-MM-DD] [--version N]');
  process.exit(1);
}
const opt = (name, fallback) => { const i = rest.indexOf(`--${name}`); return i >= 0 ? rest[i + 1] : fallback; };
const frozen = opt('frozen', new Date().toISOString().slice(0, 10));
const version = opt('version', '1');

const raw = JSON.parse(fs.readFileSync(boardFile, 'utf8'));
const board = (Array.isArray(raw) ? raw : raw.board).slice(0, 40);
const edition = JSON.parse(fs.readFileSync(path.join(EDITION, 'data/edition.json'), 'utf8'));

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ukDate = (iso) => new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Europe/London' });
const longDate = (ymd) => new Date(`${ymd}T12:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
const duration = (ms) => {
  if (!Number.isFinite(ms)) return '—';
  const t = Math.round(ms / 1000), h = Math.floor(t / 3600), m = Math.floor((t % 3600) / 60), s = t % 60;
  const pad = (n) => String(n).padStart(2, '0');
  return h ? `${h}:${pad(m)}:${pad(s)}` : `${m}:${pad(s)}`;
};

// Paths from the page to the edition and the engine, so the same tool serves the mockup and the real page.
const outDir = path.dirname(path.resolve(outFile));
const rel = (p) => path.relative(outDir, p).split(path.sep).join('/') || '.';
const ed = rel(EDITION);
const engine = rel(path.join(ROOT, 'engine'));
const prizeImg = `${ed}/${edition.images.prize}`;
const prizes = edition.vars?.prizes ?? 'European Cups';
const gamePage = ed === '.' ? './' : `${ed}/`;

const rows = board.map((e, i) => {
  const pos = i + 1;
  const cups = Number.isFinite(e.cups) ? e.cups : e.result === 'won' ? 1 : 0;
  const cupsCell = cups
    ? `<span class="cups" aria-label="${cups} ${cups === 1 ? edition.vars?.prize ?? 'cup' : prizes}"><img src="${esc(prizeImg)}" alt="" width="15" height="18"><span aria-hidden="true">× ${cups}</span></span>`
    : `<span class="no-cups" aria-label="No ${esc(prizes)}">—</span>`;
  const round = e.result === 'won' ? '<span class="reached is-champ">Final</span>' : `<span class="reached">${esc(e.stageReachedLabel ?? '—')}</span>`;
  return `
          <tr>
            <td class="pos"><span class="pos-badge ${pos <= 3 ? `pos-${pos}` : ''}">${pos}</span></td>
            <td class="who"><strong>${esc(e.name)}</strong><span class="town">${esc(e.town)}</span></td>
            <td class="num">${cupsCell}</td>
            <td class="num col-round">${round}</td>
            <td class="num">${esc(e.roundsPlayed ?? '—')}</td>
            <td class="num">${e.lifelineUsed ? 'Used' : '<span class="clean">Not used</span>'}</td>
            <td class="num">${esc(duration(e.durationMs))}</td>
            <td class="when">${esc(ukDate(e.date))}</td>
          </tr>`;
}).join('');

const title = `Hall of Fame v${version} · The Original Top 40 · Who Wants To Win The European Cup`;
const html = `<!doctype html>
<html lang="en-GB">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <meta name="theme-color" content="#06100B">
  <title>${esc(title)}</title>
  <meta name="description" content="The Celtic Edition's original Top 40, as it stood on ${esc(longDate(frozen))}.">
  <link rel="icon" href="${esc(ed)}/assets/img/logo.svg" type="image/svg+xml">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Montserrat:wght@600;700;800;900&display=swap">
  <link rel="stylesheet" href="${esc(ed)}/theme.css">
  <link rel="stylesheet" href="${esc(engine)}/css/base.css">
  <link rel="stylesheet" href="${esc(engine)}/css/components.css">
  <link rel="stylesheet" href="${esc(engine)}/css/game.css">
  <link rel="stylesheet" href="${esc(engine)}/css/chrome.css">
  <style>
    .frozen-note { margin-top: var(--sp-2); font-size: var(--fs-sm); color: var(--gold-bright); font-weight: 600; }
  </style>
</head>
<body>
  <main id="app" class="container">
    <section class="screen">
      <header class="page-head has-corner-action">
        <a class="btn btn-sm page-corner-action" href="${esc(gamePage)}">Home</a>
        <span class="eyebrow">Hall of Fame v${esc(version)}</span>
        <h1>The Original Top 40</h1>
        <p class="frozen-note">Frozen on ${esc(longDate(frozen))}, the day the harder questions arrived.</p>
        <p class="muted board-rules">${esc(edition.text?.top100?.rules?.replace('{prizes}', prizes) ?? '')}</p>
      </header>
      <div class="card board-wrap">
        <table class="board">
          <caption class="sr-only">The original Top 40, frozen on ${esc(longDate(frozen))}</caption>
          <thead>
            <tr>
              <th scope="col" class="pos">#</th>
              <th scope="col">Player</th>
              <th scope="col" class="num">Cups</th>
              <th scope="col" class="num col-round">Round</th>
              <th scope="col" class="num" title="Total rounds played">Rounds</th>
              <th scope="col" class="num">50:50</th>
              <th scope="col" class="num">Time</th>
              <th scope="col" class="when">Date</th>
            </tr>
          </thead>
          <tbody>${rows}
          </tbody>
        </table>
      </div>
      <div class="page-actions">
        <a class="btn btn-primary" href="${esc(gamePage)}#top100">See the New Top 40</a>
        <a class="btn btn-ghost" href="${esc(gamePage)}">Play</a>
      </div>
    </section>
  </main>
</body>
</html>
`;

fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(outFile, html);
console.log(`Wrote ${outFile}: ${board.length} entries, frozen ${frozen}`);
