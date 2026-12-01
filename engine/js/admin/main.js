// Admin bootstrap: router, navigation and the publish bar.

import { loadMeta } from '../core/config.js';
import { bus } from '../core/events.js';
import { KEYS } from '../core/storage.js';
import { mount, esc, on } from '../ui/dom.js';
import { toast } from '../ui/components/toast.js';
import { openModal, confirmModal } from '../ui/components/modal.js';
import { supportsDirectSave, secureAddressHint, questionsFolder } from '../data-sources/publishers.js';
import { createAdminStore } from './admin-store.js';
import * as dashboard from './views/dashboard.js';
import * as reviewList from './views/review-list.js';
import * as bulkReview from './views/bulk-review.js';
import * as editForm from './views/edit-form.js';
import * as adverts from './views/adverts.js';

const root = document.getElementById('admin');
const nav = document.getElementById('admin-nav');
const publishZone = document.getElementById('publish-zone');
let cleanup = null;
const ctx = { bus };

function parseHash() {
  const raw = location.hash.slice(1) || 'dashboard';
  const [path, qs = ''] = raw.split('?');
  return { path, params: new URLSearchParams(qs) };
}

function go(route) {
  if (location.hash.slice(1) === route) renderRoute();
  else location.hash = route;
}

function renderRoute() {
  if (typeof cleanup === 'function') cleanup();
  cleanup = null;
  const { path, params } = parseHash();
  let section = 'dashboard';
  if (path === 'review') { section = 'review'; cleanup = reviewList.render(root, ctx, params); }
  else if (path === 'bulk') { section = 'bulk'; cleanup = bulkReview.render(root, ctx); }
  else if (path.startsWith('edit/')) { section = 'review'; cleanup = editForm.render(root, ctx, decodeURIComponent(path.slice(5))); }
  else if (path === 'new') { section = 'new'; cleanup = editForm.render(root, ctx, null); }
  else if (path === 'adverts') { section = 'adverts'; cleanup = adverts.render(root, ctx); }
  else { cleanup = dashboard.render(root, ctx); }
  nav.querySelectorAll('a').forEach((a) => a.classList.toggle('is-active', a.dataset.section === section));
  window.scrollTo({ top: 0 });
}

function drawPublishZone() {
  const { store } = ctx;
  const c = store.counts();
  nav.querySelector('[data-section="review"] .n').textContent = c.pending ? ` (${c.pending})` : '';
  publishZone.innerHTML = store.dirty
    ? `${store.backup === 'failed'
        ? '<span class="badge badge-danger">Not backed up: publish now</span>'
        : '<span class="badge badge-gold dirty-badge">Unpublished changes</span>'}
       ${store.canUndo ? `<button class="btn btn-ghost btn-sm" data-action="undo" title="${esc(store.undoLabel)}">Undo</button>` : ''}
       <button class="btn btn-ghost btn-sm" data-action="discard">Discard</button>
       <button class="btn btn-primary btn-sm" data-action="publish">Publish</button>`
    : `<span class="muted" style="font-size:.75rem">${store.publishedAt ? 'All changes published' : 'Up to date with the question files'}</span>`;
}

async function doPublish() {
  const { store } = ctx;
  // On a network address (e.g. http://192.168.1.72:5500) Chrome/Edge won't allow saving into the folder.
  const secureUrl = secureAddressHint();
  if (secureUrl) {
    const ok = await confirmModal(
      'Download the question files?',
      `This page is open on a network address (${window.location.host}), so the browser won't let Publish save straight into ${questionsFolder()}. ` +
      `Three files will download now: copy them into ${questionsFolder()}, replacing the old ones. ` +
      `Next time, open the admin page at ${secureUrl.split('#')[0]} and Publish will save the files directly. ` +
      '(Unpublished changes are kept separately for each address, so finish publishing these here first.)',
      'Download', 'Cancel',
    );
    if (!ok) return;
  } else if (!supportsDirectSave()) {
    const ok = await confirmModal(
      'Download the question files?',
      `This browser can't save straight to your project folder. Three files will download — copy them into ${questionsFolder()}, replacing the old ones. (Chrome or Edge can save directly.)`,
      'Download', 'Cancel',
    );
    if (!ok) return;
  }
  try {
    const res = await store.publish();
    if (res.addedFromDisk) {
      const n = res.addedFromDisk;
      toast({ message: `Kept ${n} question${n === 1 ? '' : 's'} added to the files since this page loaded`, duration: 8000 });
    }
    if (res.method === 'direct') {
      toast({ message: 'Published — the game now uses these questions', tone: 'success' });
    } else {
      const done = await openModal({
        title: 'Files downloaded',
        message: `Copy pending-questions.json, approved-questions.json and rejected-questions.json into the ${questionsFolder()} folder. Then mark this as published.`,
        actions: [
          { label: 'Not yet', value: false, className: 'btn-ghost' },
          { label: "I've copied them", value: true, className: 'btn-primary' },
        ],
      });
      if (done) { store.markPublished(); toast({ message: 'Marked as published', tone: 'success' }); }
    }
  } catch (err) {
    if (err?.name === 'AbortError') return;
    console.error(err);
    // Publish reads the question files first, so a stopped local server shows up as a bare "Failed to fetch".
    const serverGone = err instanceof TypeError && /fetch/i.test(err.message);
    toast({
      message: serverGone
        ? `Publish couldn't reach ${location.host}: the local server has stopped. Start Live Server (Go Live) or "npm run dev" again on the same address, reload this page, then Publish. Your changes are kept.`
        : `Publish failed: ${err.message}`,
      tone: 'danger',
      duration: serverGone ? 15000 : undefined,
    });
  }
}

/** Says so if the browser couldn't keep a copy of the latest changes. */
function showBackupProblem() {
  const { store } = ctx;
  if (store.backup !== 'failed') return;
  toast({
    message: store.dirty
      ? "Your latest changes are NOT backed up in this browser. Don't refresh or close this tab: click Publish now."
      : "The browser couldn't update its old backup. If this page later says the question files changed on disk, check which version is newer before choosing.",
    tone: 'danger',
    duration: 15000,
  });
}

async function boot() {
  try {
    ctx.meta = await loadMeta();
    ctx.store = createAdminStore(ctx.meta);
    ctx.go = go;
    await ctx.store.load();
  } catch (err) {
    console.error(err);
    const isFile = location.protocol === 'file:';
    mount(root, `
      <section class="card notice">
        <span class="eyebrow">Admin</span>
        <h1>Couldn't load the question files</h1>
        ${isFile
          ? '<p>Open the project in VS Code, right-click <code>admin-review.html</code> and choose <strong>Open with Live Server</strong>.</p>'
          : `<p class="muted">${esc(err.message)}</p>`}
      </section>`);
    return;
  }

  bus.on('store:changed', drawPublishZone);
  bus.on('store:backup', () => { drawPublishZone(); showBackupProblem(); });
  drawPublishZone();
  showBackupProblem(); // loading can save too

  on(publishZone, 'click', '[data-action]', async (e, btn) => {
    const a = btn.dataset.action;
    if (a === 'publish') doPublish();
    if (a === 'undo') { ctx.store.undo(); toast({ message: 'Undone' }); }
    if (a === 'discard') {
      const ok = await confirmModal('Discard unpublished changes?', 'This reloads the published question files and throws away every change you haven\'t published.', 'Discard', 'Cancel', true);
      if (!ok) return;
      try {
        await ctx.store.discard();
        renderRoute();
        toast({ message: 'Changes discarded' });
      } catch (err) {
        console.error(err);
        toast({ message: `Couldn't discard your changes: ${err.message}`, tone: 'danger', duration: 10000 });
      }
    }
  });

  // Questions aren't kept in localStorage (see local-overlay-source.js), but unsaved advert changes are.
  window.addEventListener('storage-full', (e) => {
    if (e.detail?.key !== KEYS.adminAdverts) return;
    toast({ message: "Browser storage is full, so your advert changes are NOT backed up. Don't refresh or close this tab: click Save Adverts now.", tone: 'danger', duration: 15000 });
  });
  window.addEventListener('hashchange', renderRoute);
  window.addEventListener('beforeunload', (e) => {
    // Changes are normally kept in this browser, so this is only a gentle reminder. But if the latest
    // ones haven't been saved there, leaving the page would lose them.
    if (ctx.store.dirty && (ctx.store.backup !== 'saved' || !supportsDirectSave())) { e.preventDefault(); e.returnValue = ''; }
  });
  renderRoute();
}

boot();
