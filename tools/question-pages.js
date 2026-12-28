// "40 Celtic Quiz Questions and Answers" pages, for people (and search engines) looking for quiz questions.
// Used by tools/build.js. An edition gets a page when it has data/question-page.json, which holds the address,
// title, introduction and, for each section, the ids of the questions with an optional background note.
// The questions, options and answers come from approved-questions.json at every build, so corrections made on the
// admin page show up here too, and a question that is no longer approved drops off (with a warning).

const fs = require('node:fs');
const path = require('node:path');

const readJson = (file) => JSON.parse(fs.readFileSync(file, 'utf8'));

/** Reads an edition's question page, with the questions filled in, or null when it doesn't have one. */
function loadQuestionPage(editionDir, id, warnings) {
  const file = path.join(editionDir, 'data/question-page.json');
  if (!fs.existsSync(file)) return null;
  const page = readJson(file);
  const approved = new Map(readJson(path.join(editionDir, 'data/questions/approved-questions.json')).questions.map((q) => [q.id, q]));
  const sections = page.sections.map((s) => ({
    ...s,
    questions: s.questions.flatMap((item) => {
      const q = approved.get(item.id);
      if (!q) { warnings.push(`${id}: ${item.id} is on the question page but isn't approved, so it is left off`); return []; }
      return [{ text: q.question, options: q.options, answer: q.options[q.correctAnswer], note: item.note || '' }];
    }),
  })).filter((s) => s.questions.length);
  const count = sections.reduce((n, s) => n + s.questions.length, 0);
  const fill = (text) => String(text).replaceAll('{count}', count);
  return { ...page, id, count, sections, title: fill(page.title), description: fill(page.description), intro: page.intro.map(fill) };
}

/** The page's HTML. It is served from /<slug>/, one folder down from the site's root. */
function questionPageHtml(page, { site, image, others, esc }) {
  const game = `../editions/${page.id.toLowerCase()}/`;
  let n = 0;
  const question = (q) => {
    n += 1;
    return `      <li class="qa" value="${n}">
        <h3>${esc(q.text)}</h3>
        <ul class="qa-options">${q.options.map((o) => `<li>${esc(o)}</li>`).join('')}</ul>
        <details><summary>Show answer</summary><p><strong>${esc(q.answer)}</strong></p>${q.note ? `<p>${esc(q.note)}</p>` : ''}</details>
      </li>`;
  };
  const play = `<a class="btn btn-primary" href="${game}">Play the full ${esc(page.name)} quiz</a>`;
  const share = site ? `
  <link rel="canonical" href="${esc(site)}/${page.slug}/">
  <meta property="og:url" content="${esc(site)}/${page.slug}/">
  <meta property="og:image" content="${esc(`${site}/editions/${page.id.toLowerCase()}/${image}`)}">` : '';
  return `<!doctype html>
<html lang="en-GB">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(page.title)} · Who Wants To Win</title>
  <meta name="description" content="${esc(page.description)}">${share}
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="Who Wants To Win">
  <meta property="og:title" content="${esc(page.title)}">
  <meta property="og:description" content="${esc(page.description)}">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="icon" type="image/png" sizes="192x192" href="../media/brand/icon-192.png">
  <link rel="apple-touch-icon" href="../media/brand/icon-180.png">
  <meta name="theme-color" content="${esc(page.colours.bg)}">
  <link rel="stylesheet" href="../site.css">
  <style>:root { --bg: ${page.colours.bg}; --glow: ${page.colours.glow}; --card: ${page.colours.card}; --accent: ${page.colours.accent}; }</style>
</head>
<body class="qa-page">
  <main>
    <a class="logo-link" href="../"><img class="logo" src="../media/brand/logo.svg" alt="Who Wants To Win" width="1000" height="204"></a>
    <h1>${esc(page.title)}</h1>
${page.intro.map((p) => `    <p class="lead">${esc(p)}</p>`).join('\n')}
    <div class="qa-actions">${play}<button class="btn" type="button" id="toggle-all" hidden>Show all answers</button></div>
${page.sections.map((s) => `
    <h2>${esc(s.heading)}</h2>
    <ol class="qa-list" start="${n + 1}">
${s.questions.map(question).join('\n')}
    </ol>`).join('\n')}

    <section class="qa-end">
      <h2>${esc(page.endHeading)}</h2>
      <p>${esc(page.endText)}</p>
      <div class="qa-actions">${play}</div>
    </section>
${others.length ? `    <p class="foot">More questions: ${others.map((o) => `<a href="../${o.slug}/">${esc(o.title)}</a>`).join(' · ')}</p>\n` : ''}    <p class="foot"><a href="../">All our quizzes</a> · <a href="../about.html">About</a> · <a href="../contact.html">Spotted a mistake? Tell us</a></p>
  </main>
  <script>
    (() => {
      const button = document.getElementById('toggle-all');
      const all = [...document.querySelectorAll('.qa details')];
      let open = false;
      button.hidden = false;
      button.addEventListener('click', () => {
        open = !open;
        all.forEach((d) => { d.open = open; });
        button.textContent = open ? 'Hide all answers' : 'Show all answers';
      });
    })();
  </script>
</body>
</html>
`;
}

/** Adds the link to the question page to the "About this quiz" panel on the edition's built home page. */
function linkFromGame(html, page, esc) {
  const panel = /(<section class="about-quiz"[\s\S]*?)(\s*<\/section>)/;
  if (!panel.test(html)) return null;
  return html.replace(panel, (m, body, end) => `${body}\n    <p><a href="../../${page.slug}/">${esc(page.title)}</a></p>${end}`);
}

module.exports = { loadQuestionPage, questionPageHtml, linkFromGame };
