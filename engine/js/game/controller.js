// Runs a game: holds engine state, drives the lock-in/reveal timers,
// saves a refresh snapshot and records stats when the game ends.

import { initialState, reduce, summarise, STATUS, FINISHED } from './game-engine.js';
import { pickQuestions } from './question-picker.js';
import { recordGame } from './stats.js';
import { session, local, KEYS } from '../core/storage.js';
import { TIMING, RECENT_SEEN_LIMIT } from '../core/config.js';
import { ed, summaryLabels } from '../core/edition.js';
import { bus } from '../core/events.js';

export const ACTIVE = [STATUS.PLAYING, STATUS.LOCKED, STATUS.REVEALED];

export function createController({ stages, questions, activeCategories }) {
  let state = initialState(stages);
  let timers = [];
  let clockTimer = null;

  const stopClockTimer = () => { clearTimeout(clockTimer); clockTimer = null; };
  const clearTimers = () => { timers.forEach(clearTimeout); timers = []; stopClockTimer(); };
  const later = (fn, ms) => timers.push(setTimeout(fn, ms));

  function set(next) {
    if (next === state) return false;
    const wasFinished = FINISHED.includes(state.status);
    state = next;
    session.write(KEYS.gameSnapshot, state);
    bus.emit('game:state', state);
    if (!wasFinished && FINISHED.includes(state.status)) {
      const summary = summarise(state, summaryLabels());
      // Statistics count each season as its own game.
      const statsId = summary.season > 1 ? `${state.sessionId}:s${summary.season}` : state.sessionId;
      recordGame({ ...summary, correctCount: summary.seasonCorrectCount, lifelineUsed: summary.lifelineUsedThisSeason }, statsId, stages.length);
      bus.emit('game:finished', { state, summary });
    }
    return true;
  }

  const dispatch = (action) => set(reduce(state, action));

  function scheduleReveal() {
    later(() => {
      dispatch({ type: 'REVEAL' });
      scheduleAdvance();
    }, TIMING.lockInMs);
  }
  function scheduleAdvance() {
    later(() => dispatch({ type: 'ADVANCE' }), TIMING.revealMs);
  }

  /** Ends the question as wrong if its clock has run out. Returns true if it did. */
  function checkClock() {
    if (state.status !== STATUS.PLAYING || !state.deadline) return false;
    const end = Date.parse(state.deadline);
    if (Date.now() < end) return false;
    stopClockTimer();
    if (dispatch({ type: 'TIME_UP', at: new Date(Math.max(Date.now(), end)).toISOString() })) { scheduleAdvance(); return true; }
    return false;
  }

  /** Waits for the current question's clock to run out. Background tabs may fire late, so the screen also calls checkClock. */
  function armClock() {
    stopClockTimer();
    if (state.status !== STATUS.PLAYING || !state.deadline) return;
    const left = Date.parse(state.deadline) - Date.now();
    if (left <= 0) { checkClock(); return; }
    clockTimer = setTimeout(() => { clockTimer = null; if (!checkClock()) armClock(); }, left + 20);
  }

  return {
    get state() { return state; },
    get isActive() { return ACTIVE.includes(state.status); },
    get isFinished() { return FINISHED.includes(state.status); },

    /** Picks questions and starts a new game. Throws NotEnoughQuestionsError if the pool is too small. */
    start() {
      clearTimers();
      const seen = local.read(KEYS.seen, []);
      const picked = pickQuestions(questions, stages, { seen, activeCategories });
      local.write(KEYS.seen, [...picked.map((q) => q.id), ...seen].slice(0, RECENT_SEEN_LIMIT));
      dispatch({ type: 'START', questions: picked });
    },

    /** A champion plays on: new questions from the First Round, same run. Returns false if the game isn't won. */
    nextSeason() {
      if (state.status !== STATUS.WON || state.retired) return false;
      clearTimers();
      const fromIndex = Math.max(0, stages.findIndex((s) => s.key === ed('seasons.restartStage')));
      const seen = local.read(KEYS.seen, []);
      const picked = pickQuestions(questions, stages, { seen, activeCategories, fromIndex });
      local.write(KEYS.seen, [...picked.map((q) => q.id), ...seen].slice(0, RECENT_SEEN_LIMIT));
      return dispatch({ type: 'NEXT_SEASON', questions: picked, fromIndex });
    },

    /** A champion ends the run instead of playing on. Returns false if the game isn't won. */
    retire() {
      clearTimers();
      return dispatch({ type: 'RETIRE' });
    },

    select(index) {
      if (checkClock()) return;
      if (dispatch({ type: 'SELECT', index })) { stopClockTimer(); scheduleReveal(); }
    },

    /** Milliseconds each question gets, or 0 if this edition has the clock switched off. */
    get answerMs() { return answerMs(); },

    /** Starts the answer clock for the question now on screen (does nothing if it's already running). */
    startClock() {
      const ms = answerMs();
      if (!ms) return;
      dispatch({ type: 'CLOCK_START', ms });
      armClock();
    },

    checkClock,

    useFiftyFifty() { dispatch({ type: 'USE_5050' }); },

    /** Gives back time the game was held (an advert between stages), so it doesn't count in the player's time. */
    creditPause(ms) { dispatch({ type: 'PAUSE_CREDIT', ms }); },

    /** Restores a game after a page refresh. A locked answer still gets revealed — no retries. */
    resume(snapshot) {
      clearTimers();
      state = { ...snapshot, stages };
      bus.emit('game:state', state);
      if (state.status === STATUS.LOCKED) scheduleReveal();
      else if (state.status === STATUS.REVEALED) scheduleAdvance();
      else if (state.status === STATUS.PLAYING && state.deadline) armClock();   // the clock kept running while the page was away
    },

    /** Ends an abandoned game as knocked out at the current stage (resolving a locked answer first). */
    abandon(snapshot) {
      clearTimers();
      state = { ...snapshot, stages };
      if (state.status === STATUS.LOCKED) { state = reduce(state, { type: 'REVEAL' }); }
      if (state.status === STATUS.REVEALED) { state = reduce(state, { type: 'ADVANCE' }); }
      if (state.status === STATUS.PLAYING) { set(reduce(state, { type: 'FORFEIT' })); return; }
      // Finished during resolution — record it.
      const s = state; state = initialState(stages); set(s);
    },

    stop() { clearTimers(); },
  };
}

/** The edition's answer clock in milliseconds: "timer": { "seconds": n }, or 0 when "enabled" is false. */
function answerMs() {
  if (ed('timer.enabled') === false) return 0;
  const secs = Number(ed('timer.seconds'));
  return Number.isFinite(secs) && secs > 0 ? secs * 1000 : TIMING.answerMs;
}

export function readSnapshot() {
  const s = session.read(KEYS.gameSnapshot, null);
  return s && typeof s === 'object' && s.status ? s : null;
}
