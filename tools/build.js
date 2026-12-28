// Builds dist/: a game-only copy of the project, ready to upload to a web host (e.g. Netlify).
// Run from the project root:  node tools/build.js
//
// The folder layout is kept, so the pages' relative paths (../../engine, ../../media/ads) still work.
// Left out: the question review page, pending and rejected questions, import batches, tests and docs.
// The online Top 100 isn't in dist/: Netlify deploys it from netlify/functions and netlify/database.

const fs = require('node:fs');
const path = require('node:path');
const { loadQuestionPage, questionPageHtml, linkFromGame } = require('./question-pages.js');

const ROOT = path.resolve(__dirname, '..');
const DIST = path.join(ROOT, 'dist');

const EDITION_FILES = [
  'index.html',
  'manifest.webmanifest',
  'theme.css',
  'edition.css',
  'about-card.css',
  'assets',
  'data/edition.json',
  'data/adverts.json',
  'data/meta',
  'data/questions/approved-questions.json',
];
const ENGINE_JS = ['core', 'data-sources', 'game', 'ui'];
const VIDEO = /\.(mp4|webm)$/i;

const warnings = [];

function copy(from, to, filter = () => true) {
  fs.cpSync(from, to, { recursive: true, filter: (src) => filter(src) });
}

function copyEngine() {
  copy(path.join(ROOT, 'engine/css'), path.join(DIST, 'engine/css'),
    (src) => path.basename(src) !== 'admin.css');
  for (const dir of ENGINE_JS) {
    copy(path.join(ROOT, 'engine/js', dir), path.join(DIST, 'engine/js', dir));
  }
}

function copyAdverts() {
  const from = path.join(ROOT, 'media/ads');
  if (!fs.existsSync(from)) return;
  const videos = fs.readdirSync(from).filter((f) => VIDEO.test(f));
  for (const file of videos) {
    const to = path.join(DIST, 'media/ads', file);
    fs.mkdirSync(path.dirname(to), { recursive: true });
    fs.copyFileSync(path.join(from, file), to);
  }
}

/** The site logo, icons and link-preview picture used by the front page (made by tools/brand/make-brand.js). */
const BRAND_FILES = ['logo.svg', 'logo-mark.svg', 'icon-180.png', 'icon-192.png', 'icon-512.png', 'share-1200x630.png'];

function copyBrand() {
  for (const file of BRAND_FILES) {
    const from = path.join(ROOT, 'media/brand', file);
    if (!fs.existsSync(from)) { warnings.push(`media/brand/${file} is missing`); continue; }
    fs.mkdirSync(path.join(DIST, 'media/brand'), { recursive: true });
    fs.copyFileSync(from, path.join(DIST, 'media/brand', file));
  }
}

/**
 * Copies of the icon at the addresses browsers, phones and search engines try without reading the page.
 * favicon.ico holds 16, 32 and 48 pixel versions of icon-512.png; remake it if the logo changes.
 */
const ROOT_ICONS = {
  'favicon.ico': 'favicon.ico',
  'apple-touch-icon.png': 'icon-180.png',
  'apple-touch-icon-precomposed.png': 'icon-180.png',
};

function copyRootIcons() {
  for (const [to, file] of Object.entries(ROOT_ICONS)) {
    const from = path.join(ROOT, 'media/brand', file);
    if (!fs.existsSync(from)) { warnings.push(`media/brand/${file} is missing, so /${to} is left out`); continue; }
    fs.copyFileSync(from, path.join(DIST, to));
  }
}

/** Copies one edition and returns what its carousel card shows. */
function copyEdition(id) {
  const from = path.join(ROOT, 'editions', id);
  const to = path.join(DIST, 'editions', id);
  for (const item of EDITION_FILES) {
    const src = path.join(from, item);
    if (!fs.existsSync(src)) {
      if (item !== 'assets' && item !== 'edition.css' && item !== 'about-card.css' && item !== 'data/adverts.json') warnings.push(`${id}: ${item} is missing`);
      continue;
    }
    copy(src, path.join(to, item));
  }
  // Frozen Top 40s from before a fresh board (tools/make-hall-of-fame.mjs), linked from the Top 40 screen.
  for (const file of fs.readdirSync(from).filter((f) => /^hall-of-fame-[\w-]+\.html$/.test(f))) {
    fs.copyFileSync(path.join(from, file), path.join(to, file));
  }

  let manifest = {};
  try {
    manifest = JSON.parse(fs.readFileSync(path.join(from, 'manifest.webmanifest'), 'utf8'));
  } catch { /* fall back to the folder name */ }
  let edition = {};
  try {
    edition = JSON.parse(fs.readFileSync(path.join(from, 'data/edition.json'), 'utf8'));
  } catch { /* the carousel card falls back to the title */ }
  // The home screen's words, with {team}, {prize} and so on filled in, for the carousel
  const vars = edition.vars || {};
  const fill = (text) => String(text || '').replace(/\{(\w+)\}/g, (m, k) => (k in vars ? vars[k] : m));
  const home = edition.text?.home || {};
  const prize = edition.images?.home || edition.images?.prize;
  return {
    id,
    title: manifest.name || id,
    description: manifest.description || '',
    background: /^#[0-9a-f]{3,8}$/i.test(manifest.background_color || '') ? manifest.background_color : '#151b18',
    home: {
      top: fill(home.titleTop) || 'Who Wants To Win',
      accent: fill(home.titleAccent) || manifest.short_name || id,
      edition: fill(home.edition),
      tagline: fill(home.tagline),
      start: fill(vars.start) || 'Play',
      prize: prize && fs.existsSync(path.join(from, prize)) ? `editions/${id}/${prize}` : null,
      // Describes the prize picture for search engines and screen readers; edition.json images.homeAlt, else the title
      prizeAlt: edition.images?.homeAlt || fill(home.titleAccent) || '',
    },
    aboutStyles: fs.existsSync(path.join(from, 'about-card.css')) ? `editions/${id}/about-card.css` : null,
  };
}

/** The site's own address: Netlify sets URL during its builds, SITE_URL overrides it. Empty for local builds. */
function siteAddress() {
  return (process.env.SITE_URL || process.env.URL || '').replace(/\/+$/, '');
}

/**
 * Short addresses for each edition (/celtic → /editions/celtic/). They redirect rather than rewrite, because the
 * game pages load the engine from ../../engine and so must be served from /editions/<id>/. Netlify keeps the
 * query string (e.g. ?utm_source=shared-score) and also matches /celtic/.
 *
 * Netlify keeps serving the whole site at its netlify.app address as well as the domain, so the first rule sends
 * that address to the same page on the domain. It names the host, so the domain itself, deploy previews and local
 * builds are not matched. An old short link takes two hops (netlify.app/celtic → domain/celtic → /editions/celtic/).
 */
function writeRedirects(ids) {
  // Netlify's redirects are case-sensitive, so list the ways people are likely to type each short address
  const spellings = (id) => {
    const lower = id.toLowerCase();
    const first = lower[0].toUpperCase() + lower.slice(1); // Scottish-football
    const each = lower.replace(/(^|-)[a-z]/g, (c) => c.toUpperCase()); // Scottish-Football
    return [...new Set([id, lower, first, each])];
  };
  const lines = [
    '# The old netlify.app address goes to the same page on the site\'s own domain, query string included',
    `${OLD_SITE}/*  ${LIVE_SITE}/:splat  301!`,
    '',
    '# Short addresses for each edition, with and without capitals',
    ...ids.flatMap((id) => spellings(id).map((from) => `/${from}  /editions/${id}/  301`)),
    // Cut-off versions of /oasis that visitors have asked for (Netlify's "not found" list, December 2026)
    ...ids.filter((id) => id === 'Oasis').flatMap((id) => ['oa', 'oas'].map((from) => `/${from}  /editions/${id}/  301`)),
  ];
  fs.writeFileSync(path.join(DIST, '_redirects'), `# Written by tools/build.js\n${lines.join('\n')}\n`);
}

/** The live address, used for the sitemap when the build isn't run by Netlify (which sets URL). */
const LIVE_SITE = 'https://whowantstowin.co.uk';
/** The site's netlify.app address, used before the domain (2026-12-06). writeRedirects forwards it to LIVE_SITE. */
const OLD_SITE = 'https://whowantstowin.netlify.app';

/**
 * Search engines: robots.txt and sitemap.xml list the public pages, and _headers (read by Netlify) keeps the
 * admin pages and the contact form's thank-you page out of search results.
 */
function writeSearchFiles(ids, questionPages) {
  // Lower case, because Netlify redirects /editions/Oasis/ to /editions/oasis/ and a sitemap should list final addresses
  const site = siteAddress() || LIVE_SITE;
  const pages = ['/', '/about.html', '/contact.html', ...ids.map((id) => `/editions/${encodeURIComponent(id.toLowerCase())}/`),
    ...questionPages.map((p) => `/${p.slug}/`)];
  const urls = pages.map((p) => `  <url><loc>${esc(site + p)}</loc></url>`).join('\n');
  fs.writeFileSync(path.join(DIST, 'sitemap.xml'),
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`);
  fs.writeFileSync(path.join(DIST, 'robots.txt'),
    `User-agent: *\nDisallow: /admin/\n\nSitemap: ${site}/sitemap.xml\n`);
  fs.writeFileSync(path.join(DIST, '_headers'),
    '/admin/*\n  X-Robots-Tag: noindex, nofollow\n\n/thanks.html\n  X-Robots-Tag: noindex\n');
}

/** The "questions and answers" pages (tools/question-pages.js), each linked from its game's home page. */
function writeQuestionPages(pages) {
  for (const page of pages) {
    const gameFile = path.join(DIST, 'editions', page.id, 'index.html');
    const game = fs.readFileSync(gameFile, 'utf8');
    const image = game.match(/property="og:image" content="[^"]*?(assets\/[^"]+)"/)?.[1] || 'assets/img/share-preview.png';
    const others = pages.filter((p) => p !== page);
    fs.mkdirSync(path.join(DIST, page.slug), { recursive: true });
    fs.writeFileSync(path.join(DIST, page.slug, 'index.html'), questionPageHtml(page, { site: siteAddress(), image, others, esc }));
    const linked = linkFromGame(game, page, esc);
    if (linked) fs.writeFileSync(gameFile, linked);
    else warnings.push(`${page.id}: no "About this quiz" panel, so the game doesn't link to its question page`);
  }
}

/**
 * Link previews need full addresses: turns the relative og:image in an edition's index.html into one and adds
 * og:url. Netlify sets URL (the site's main address) during its builds; SITE_URL overrides it.
 */
function absoluteShareTags(id) {
  const file = path.join(DIST, 'editions', id, 'index.html');
  let html = fs.readFileSync(file, 'utf8');
  if (!/property="og:image"/.test(html)) return;
  const site = siteAddress();
  if (!site) {
    warnings.push(`${id}: no site address (Netlify sets URL when it builds), so link previews have no picture in this build`);
    return;
  }
  const page = `${site}/editions/${id}/`;
  html = html.replace(/(<meta property="og:image" content=")(?!https?:)([^"]+)"/, (m, a, rel) => `${a}${new URL(rel, page).href}"`);
  if (!/property="og:url"/.test(html)) {
    // The short address, the same one the Share button uses.
    html = html.replace(/(\s*)(<meta property="og:image" )/, `$1<meta property="og:url" content="${esc(`${site}/${id}`)}">$1$2`);
  }
  fs.writeFileSync(file, html);
}

/** Reads an edition's adverts: data/adverts.json, or adverts.breaks in edition.json for older editions. */
function readAdverts(editionDir) {
  const read = (p) => { try { return JSON.parse(fs.readFileSync(path.join(editionDir, p), 'utf8')); } catch { return null; } };
  return read('data/adverts.json')?.adverts ?? read('data/edition.json')?.adverts?.breaks ?? [];
}

/** Warns about adverts that won't play: missing videos, or dates that leave them switched off. */
function checkAdverts(id) {
  const editionDir = path.join(DIST, 'editions', id);
  const today = new Date().toISOString().slice(0, 10);
  const isDay = (v) => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v);
  for (const ad of readAdverts(editionDir)) {
    const name = ad.name || ad.id || ad.label || 'an advert';
    if (ad.enabled === false) continue;
    if (isDay(ad.until) && ad.until < today) { warnings.push(`${id}: advert "${name}" ended on ${ad.until}, so it won't play`); continue; }
    if (isDay(ad.from) && isDay(ad.until) && ad.until < ad.from) warnings.push(`${id}: advert "${name}" ends before it starts`);
    for (const shape of ['landscape', 'portrait']) {
      const file = ad[shape];
      if (!file || /^https?:\/\//i.test(file)) continue;
      if (!fs.existsSync(path.resolve(editionDir, file))) {
        warnings.push(`${id}: advert video not found, testers won't see it: ${file}`);
      }
    }
  }
}

/** Warns about editions the online Top 100 doesn't know about yet (server/top100/editions.js). */
function checkTop100(ids) {
  const src = fs.readFileSync(path.join(ROOT, 'server/top100/editions.js'), 'utf8');
  for (const id of ids) {
    // The game sends the id from its edition.json, which can differ from the folder name (Oasis/ is "oasis")
    let key = id;
    try { key = JSON.parse(fs.readFileSync(path.join(ROOT, 'editions', id, 'data/edition.json'), 'utf8')).id || id; } catch { /* use the folder name */ }
    if (!new RegExp(`^\\s*["']?${key}["']?:`, 'm').test(src)) warnings.push(`${id}: "${key}" is not in server/top100/editions.js, so its Top 100 won't work online`);
  }
}

function esc(text) {
  return String(text).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
}

/** The link-preview tags from an edition's built page, so links to the site's front page get the same preview. */
function previewTags(id) {
  try {
    const page = fs.readFileSync(path.join(DIST, 'editions', id, 'index.html'), 'utf8');
    const tags = page.match(/<meta (property="og:|name="twitter:)[^>]*>/g) ?? [];
    return tags.map((tag) => `
  ${tag}`).join('');
  } catch { return ''; }
}

/** One edition's front page in miniature, for the carousel on the front and About pages (moved by about.js). */
function aboutCard(e) {
  const h = e.home;
  return `          <div class="card" data-title="${esc(e.title)}" data-desc="${esc(e.description)}"><a class="front ${esc(e.id)}" href="editions/${encodeURIComponent(e.id)}/index.html" style="--card: ${e.background}" draggable="false" aria-label="Play ${esc(e.title)}"><span class="bg"></span><span class="inner">${h.prize ? `<img class="prize" src="${esc(h.prize)}" alt="${esc(h.prizeAlt)}" draggable="false">` : ''}<span class="top">${esc(h.top)}</span><span class="accent">${esc(h.accent)}</span>${h.edition ? `<span class="edition">${esc(h.edition)}</span>` : ''}${h.tagline ? `<span class="tagline">${esc(h.tagline)}</span>` : ''}<span class="start">${esc(h.start)}</span></span></a></div>`;
}

/**
 * The About, Contact and Thanks pages (about.html, contact.html, thanks.html and site.css at the project root).
 * The About page's carousel is filled with the hosted editions (between the editions:start / editions:end
 * markers) and each one's about-card.css is linked (between the edition-styles markers). contact.html holds a
 * Netlify form, which Netlify finds when it deploys dist/ and emails out (set the address under Forms → Form
 * notifications).
 */
const SITE_PAGES = ['about.html', 'about.js', 'contact.html', 'thanks.html', 'site.css',
  'google00518cfe901410b4.html', 'BingSiteAuth.xml']; // last two: Google and Bing ownership checks, must stay on the site

function writeSitePages(editions) {
  for (const file of SITE_PAGES) {
    let text = fs.readFileSync(path.join(ROOT, file), 'utf8');
    if (file === 'about.html') {
      text = fillCarousel(text, editions);
      const styles = /<!-- edition-styles:start[^>]*-->[\s\S]*?<!-- edition-styles:end -->\n?/;
      if (!styles.test(text)) throw new Error('about.html: the edition-styles:start / edition-styles:end markers are missing');
      text = text.replace(styles, () => editionStyles(editions));
      text = text.replace(/<!-- carousel:(start|end)[^>]*-->\n?/g, '');
    }
    fs.writeFileSync(path.join(DIST, file), text);
  }
}

/** Links to the hosted editions' own card styles (about-card.css). */
function editionStyles(editions) {
  return editions.filter((e) => e.aboutStyles).map((e) => `  <link rel="stylesheet" href="${esc(e.aboutStyles)}">\n`).join('');
}

/** Puts the hosted editions' cards between the editions:start / editions:end markers. */
function fillCarousel(text, editions) {
  const list = /<!-- editions:start[^>]*-->[\s\S]*?<!-- editions:end -->\n?/;
  if (!list.test(text)) throw new Error('about.html: the editions:start / editions:end markers are missing');
  return text.replace(list, () => `${editions.map(aboutCard).join('\n')}\n`);
}

/** The carousel from about.html (between the carousel markers), so the front page always has the same one. */
function carousel(editions) {
  const about = fs.readFileSync(path.join(ROOT, 'about.html'), 'utf8');
  const part = about.match(/<!-- carousel:start[^>]*-->\r?\n?([\s\S]*?)<!-- carousel:end -->/);
  if (!part) throw new Error('about.html: the carousel:start / carousel:end markers are missing');
  return fillCarousel(part[1], editions);
}

/** Plain text links to each hosted edition, under the front page's carousel ("Celtic Quiz" from "… · Celtic Quiz", or "Christmas Quiz" from its accent word). */
function editionLinks(editions) {
  const name = (e) => (e.title.includes(' · ') ? e.title.split(' · ').pop() : `${e.home.accent} Quiz`);
  return `    <nav class="edition-links" aria-label="All quizzes">${editions.map((e) => `<a href="editions/${encodeURIComponent(e.id)}/index.html">${esc(name(e))}</a>`).join('')}</nav>\n`;
}

/** The line under those links to the "questions and answers" pages, for the editions that have one. */
function questionLinks(pages) {
  if (!pages.length) return '';
  return `    <p class="question-links">Quiz questions and answers: ${pages.map((p) => `<a href="${p.slug}/">${esc(p.name)}</a>`).join(' · ')}</p>\n`;
}

/** The site's front page: the carousel with two or more editions, or straight to the game with only one. */
function writeLandingPage(editions, questionPages) {
  const link = (e) => `editions/${encodeURIComponent(e.id)}/index.html`;
  const head = `<!doctype html>
<html lang="en-GB">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">`;

  const html = editions.length === 1
    ? `${head}${previewTags(editions[0].id)}
  <meta http-equiv="refresh" content="0; url=${link(editions[0])}">
  <title>${esc(editions[0].title)}</title>
</head>
<body>
  <p><a href="${link(editions[0])}">Play ${esc(editions[0].title)}</a></p>
</body>
</html>
`
    : `${head}
  <title>Who Wants To Win · Choose your quiz</title>
  <meta name="description" content="One wrong answer and you're out. Pick a quiz and see if you can make the Top 40.">
  <link rel="icon" type="image/png" sizes="192x192" href="media/brand/icon-192.png">
  <link rel="apple-touch-icon" href="media/brand/icon-180.png">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="Who Wants To Win">
  <meta property="og:title" content="Who Wants To Win · Choose your quiz">
  <meta property="og:description" content="One wrong answer and you're out. Pick a quiz and see if you can make the Top 40.">${siteAddress() ? `
  <meta property="og:url" content="${esc(siteAddress())}/">
  <meta property="og:image" content="${esc(siteAddress())}/media/brand/share-1200x630.png">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="Who Wants To Win: gold lettering on a green quiz-show answer plate">` : ''}
  <meta name="twitter:card" content="summary_large_image">
  <meta name="theme-color" content="#0b0f0d">
  <link rel="stylesheet" href="site.css">
${editionStyles(editions)}</head>
<body>
  <main>
    <img class="logo home-logo" src="media/brand/logo.svg" alt="Who Wants To Win" width="1000" height="204">
    <h1>Choose your quiz</h1>
    <p class="lead">One wrong answer and you're out. How far can you go?</p>
${carousel(editions)}${editionLinks(editions)}${questionLinks(questionPages)}    <p class="foot"><a href="about.html">About</a> · <a href="contact.html">Contact us</a> · <a href="https://x.com/WhoWants2Win" target="_blank" rel="noopener">@WhoWants2Win</a> · <a href="https://www.instagram.com/whowantstowingames/" target="_blank" rel="noopener">Instagram</a> · <a href="https://www.facebook.com/profile.php?id=61597127965129" target="_blank" rel="noopener">Facebook</a></p>
  </main>
  <script src="about.js"></script>
</body>
</html>
`;
  fs.writeFileSync(path.join(DIST, 'index.html'), html);
}

function listFiles(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    return entry.isDirectory() ? listFiles(full) : [full];
  });
}

function approvedCount(editionDir) {
  try {
    return JSON.parse(fs.readFileSync(path.join(editionDir, 'data/questions/approved-questions.json'), 'utf8')).questions.length;
  } catch { return 0; }
}

function build() {
  fs.rmSync(DIST, { recursive: true, force: true });
  fs.mkdirSync(DIST, { recursive: true });

  copyEngine();
  copyAdverts();
  copyBrand();
  copyRootIcons();

  const editionsDir = path.join(ROOT, 'editions');
  const found = fs.readdirSync(editionsDir, { withFileTypes: true })
    .filter((e) => e.isDirectory() && fs.existsSync(path.join(editionsDir, e.name, 'index.html')))
    .map((e) => e.name)
    .sort();
  // An edition still being written (no approved questions yet) is left off the hosted site.
  // "hosted": false in an edition's data/edition.json holds it back from the hosted site until it's ready.
  const ids = found.filter((id) => {
    let hosted = true;
    try { hosted = JSON.parse(fs.readFileSync(path.join(editionsDir, id, 'data/edition.json'), 'utf8')).hosted !== false; } catch { /* treat as hosted */ }
    if (!hosted) { warnings.push(`${id}: "hosted": false in data/edition.json, so it is left out of this build`); return false; }
    if (approvedCount(path.join(editionsDir, id))) return true;
    warnings.push(`${id}: no approved questions yet, so it is left out of this build`);
    return false;
  });
  if (!ids.length) throw new Error('No editions with approved questions found in editions/');

  const editions = ids.map(copyEdition);
  ids.forEach(checkAdverts);
  ids.forEach(absoluteShareTags);
  checkTop100(ids);
  // Top 100 moderation page (password-protected by TOP100_ADMIN_KEY, not linked from the game).
  copy(path.join(ROOT, 'admin/top100.html'), path.join(DIST, 'admin/top100.html'));
  copy(path.join(ROOT, 'admin/stats.html'), path.join(DIST, 'admin/stats.html'));
  const questionPages = ids.map((id) => loadQuestionPage(path.join(ROOT, 'editions', id), id, warnings)).filter(Boolean)
    .sort((a, b) => a.name.localeCompare(b.name));
  writeLandingPage(editions, questionPages);
  writeSitePages(editions);
  writeRedirects(ids);
  writeQuestionPages(questionPages);
  writeSearchFiles(ids, questionPages);

  const files = listFiles(DIST);
  const bytes = files.reduce((sum, f) => sum + fs.statSync(f).size, 0);
  console.log(`Built dist/ with ${files.length} files (${(bytes / 1024 / 1024).toFixed(1)} MB)`);
  console.log(`Editions: ${ids.join(', ')}`);
  for (const w of warnings) console.warn(`Warning: ${w}`);
  console.log('Next: drag the dist folder onto your Netlify site (see README, "Sharing a test link").');
}

build();
