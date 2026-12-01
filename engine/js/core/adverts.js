// The edition's adverts (data/adverts.json) and the rules for which ones are showing on a given day.
// Pure apart from the loaded list, so the game, the admin page and the tests all use the same rules.
//
// Each advert: { id, name, enabled, from, until, label, url, linkText, landscape, portrait, skipAfterMs }
//   enabled      false switches it off whatever the dates say
//   from, until  optional 'YYYY-MM-DD' dates, both inclusive, in the player's own time zone
//   (older files also have "after", a stage key; it's no longer used, since every edition has the same breaks)
//
// Advert breaks come after round 2, then after every 4 rounds (6, 10, ...), counted within each season.
//
// The file's "order" says which advert plays in a break:
//   'turns'   (the default) the adverts showing today take turns, in the order listed, carrying on from game to game
//   'random'  one of the adverts showing today, picked at random, with no advert shown twice in the same game

export const ORDERS = ['turns', 'random'];

export const FIRST_BREAK = 2;   // the first advert break comes after this round
export const BREAK_EVERY = 4;   // and then one every this many rounds

/** True when an advert break follows the round with this number (stage.order: 1 is the first round). */
export const isBreakAfter = (round) => Number.isInteger(round)
  && round >= FIRST_BREAK && (round - FIRST_BREAK) % BREAK_EVERY === 0;

let adverts = [];
let order = 'turns';

export function setAdverts(list, newOrder = 'turns') {
  adverts = Array.isArray(list) ? list.filter((a) => a && typeof a === 'object') : [];
  order = ORDERS.includes(newOrder) ? newOrder : 'turns';
}
export const getAdverts = () => adverts;
export const getAdvertOrder = () => order;

const DAY = /^\d{4}-\d{2}-\d{2}$/;
export const isDay = (v) => typeof v === 'string' && DAY.test(v);

/** Today (or the given date) as 'YYYY-MM-DD' in local time. */
export function dayKey(date = new Date()) {
  const pad = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/**
 * Where an advert stands on the given day:
 *   'showing'   plays in the game today
 *   'off'       switched off
 *   'scheduled' switched on, but its start date hasn't come yet
 *   'expired'   switched on, but its end date has passed
 *   'no-video'  has no video file, so it can't play
 */
export function advertStatus(ad, today = dayKey()) {
  if (!ad || (!ad.landscape && !ad.portrait)) return 'no-video';
  if (ad.enabled === false) return 'off';
  if (isDay(ad.from) && today < ad.from) return 'scheduled';
  if (isDay(ad.until) && today > ad.until) return 'expired';
  return 'showing';
}

export const isShowing = (ad, today) => advertStatus(ad, today) === 'showing';

/** The adverts showing today, in the order listed. */
export function showingToday(list, today = dayKey()) {
  return (Array.isArray(list) ? list : []).filter((a) => a && isShowing(a, today));
}

/**
 * Random order: one of the adverts showing today, leaving out the ones already shown this game (usedIds)
 * while there are others left. Undefined when none are showing.
 */
export function randomAdvert(list, usedIds = [], rand = Math.random, today = dayKey()) {
  const showing = showingToday(list, today);
  if (!showing.length) return undefined;
  const unseen = showing.filter((a) => !usedIds.includes(a.id));
  const pool = unseen.length ? unseen : showing;
  return pool[Math.min(pool.length - 1, Math.floor(rand() * pool.length))];
}

/** Problems that would stop an advert working properly (shown on the admin page, checked by the build). */
export function advertProblems(ad) {
  const out = [];
  if (!ad.name?.trim()) out.push('Give it a name.');
  if (!ad.landscape && !ad.portrait) out.push('Add at least one video file.');
  if (ad.from && !isDay(ad.from)) out.push('The start date is not a valid date.');
  if (ad.until && !isDay(ad.until)) out.push('The end date is not a valid date.');
  if (isDay(ad.from) && isDay(ad.until) && ad.until < ad.from) out.push('The end date is before the start date.');
  if (ad.url && !/^https?:\/\//i.test(ad.url)) out.push('The link must start with https:// (or http://).');
  if (ad.skipAfterMs != null && !(Number.isFinite(ad.skipAfterMs) && ad.skipAfterMs >= 0)) out.push('The skip delay must be a number of seconds.');
  return out;
}
