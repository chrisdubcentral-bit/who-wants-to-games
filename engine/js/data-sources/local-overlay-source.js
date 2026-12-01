// The admin's unpublished working copy, kept in IndexedDB.
// The game also reads it so an admin can preview changes before publishing.
//
// It used to be in localStorage, but every edition on the same address shares about 5 million
// characters there and one edition's questions take 1 to 1.5 million. Old copies are moved across
// by moveOldWorkingCopies(). Only a small marker stays in localStorage: it tells the game there is
// something to preview, so players' browsers never open the database.

import { local, KEYS } from '../core/storage.js';
import { APP } from '../core/config.js';

const DB = 'wwtw-working-copies'; // shared by every edition; each has its own key
const STORE = 'copies';
const OLD_KEY = /:admin:working$/;

const ownKey = () => APP.storagePrefix + KEYS.adminWorking;

/** Runs one request and resolves once its transaction has finished, so a write really is saved. */
function idb(mode, fn) {
  return new Promise((resolve, reject) => {
    const open = indexedDB.open(DB, 1);
    open.onupgradeneeded = () => open.result.createObjectStore(STORE);
    open.onerror = () => reject(open.error);
    open.onsuccess = () => {
      const db = open.result;
      const fail = (err) => { db.close(); reject(err); };
      try {
        const tx = db.transaction(STORE, mode);
        const req = fn(tx.objectStore(STORE));
        tx.oncomplete = () => { db.close(); resolve(req.result); };
        tx.onabort = () => fail(tx.error ?? new Error('The browser cancelled the save.')); // includes "disk full"
      } catch (err) { fail(err); }
    };
  });
}

// Reads and writes run one at a time, in the order they were asked for, even if one fails.
let queue = Promise.resolve();
function inTurn(task) {
  const run = queue.then(task);
  queue = run.catch(() => {});
  return run;
}

function parse(raw) {
  if (raw == null) return null;
  const w = JSON.parse(raw);
  if (!w || typeof w !== 'object') return null;
  if (w.dirty && !['pending', 'approved', 'rejected'].every((c) => Array.isArray(w[c]))) return null;
  return w;
}

const getCopy = async (key) => parse(await idb('readonly', (s) => s.get(key)));

/**
 * This edition's working copy, or null. One without unpublished changes is only { dirty: false, publishedAt }.
 * Rejects if the browser can't read it. Don't treat that as "no copy": the next save would replace it.
 */
export function loadWorkingCopy() {
  return inTurn(async () => {
    const copy = await getCopy(ownKey());
    if (copy?.dirty) return copy;
    const old = local.read(KEYS.adminWorking, null); // still here if it couldn't be moved
    return (old?.dirty && parse(JSON.stringify(old))) || copy;
  });
}

/** For the game: the working copy if there are unpublished changes, else null. Never rejects. */
export async function loadPreviewCopy() {
  if (!local.read(KEYS.adminHasWorking, false) && !local.read(KEYS.adminWorking, null)?.dirty) return null;
  try {
    const copy = await loadWorkingCopy();
    return copy?.dirty ? copy : null;
  } catch (err) {
    console.warn('[storage] could not read the unpublished questions, so using the published ones', err);
    return null;
  }
}

/** Resolves once the copy is saved; rejects if it couldn't be. */
export function saveWorkingCopy(working) {
  // Turned into text now, so changes made while this waits its turn can't get into it half-finished.
  const dirty = !!working.dirty;
  const raw = JSON.stringify(dirty ? working : { dirty: false, publishedAt: working.publishedAt ?? null });
  return inTurn(async () => {
    await idb('readwrite', (s) => s.put(raw, ownKey()));
    local.remove(KEYS.adminWorking);
    if (dirty) local.write(KEYS.adminHasWorking, true);
    else local.remove(KEYS.adminHasWorking);
  });
}

export function clearWorkingCopy() {
  return inTurn(async () => {
    await idb('readwrite', (s) => s.delete(ownKey()));
    local.remove(KEYS.adminWorking);
    local.remove(KEYS.adminHasWorking);
  });
}

/**
 * Moves every edition's old localStorage copy into IndexedDB, which frees the space they all share.
 * Copies with no unpublished changes are just removed. An old copy is only removed once it has been
 * saved, and one that can't be read or moved is left where it is.
 */
export function moveOldWorkingCopies() {
  return inTurn(async () => {
    let keys = [];
    try { keys = Object.keys(window.localStorage).filter((k) => OLD_KEY.test(k)); } catch { /* storage blocked */ }
    for (const key of keys) {
      try {
        const raw = window.localStorage.getItem(key);
        const old = parse(raw);
        if (!old) continue;
        if (old.dirty) {
          if ((await getCopy(key))?.dirty) continue; // never replace newer unpublished work
          await idb('readwrite', (s) => s.put(raw, key));
        }
        if (window.localStorage.getItem(key) !== raw) continue; // another tab has just changed it
        window.localStorage.removeItem(key);
        if (old.dirty) {
          window.localStorage.setItem(key.slice(0, -KEYS.adminWorking.length) + KEYS.adminHasWorking, 'true');
        }
      } catch (err) {
        console.warn(`[storage] could not move ${key}, so it was left where it is`, err);
      }
    }
  });
}
