// The answer clock on the quiz screen: a ring that drains as the seconds run down, with the seconds in the middle.
// It reads the deadline from the game state (real time), so it stays right after a tab switch or a page refresh.
// Red and pulsing for the last 10 seconds; a soft tick for the last 5 (where sound is on) and a buzzer at 0.

import { announce } from '../dom.js';
import { playTick, playBuzzer } from '../../core/sound.js';

const R = 26;
const CIRCUMFERENCE = 2 * Math.PI * R;
const URGENT_SECS = 10;
const TICK_FROM_SECS = 5;

export const countdownHtml = () => `
  <svg viewBox="0 0 64 64" aria-hidden="true" focusable="false">
    <circle class="clock-track" cx="32" cy="32" r="${R}"/>
    <circle class="clock-fill" cx="32" cy="32" r="${R}" stroke-dasharray="${CIRCUMFERENCE.toFixed(2)}" stroke-dashoffset="0"/>
  </svg>
  <span class="clock-num"></span>`;

/**
 * @param {HTMLElement} el      the .answer-clock element
 * @param {object} opts
 * @param {number} opts.totalMs how long each question gets
 * @param {string} opts.timeUpText wording shown in the ring at 0
 * @param {() => void} opts.onZero called when the ring reaches 0 (the game then ends the question)
 */
export function createCountdown(el, { totalMs, timeUpText, onZero }) {
  el.innerHTML = countdownHtml();
  const fill = el.querySelector('.clock-fill');
  const num = el.querySelector('.clock-num');
  let frame = 0;
  let deadline = 0;
  let lastSecs = null;
  let rangOut = null;   // the deadline the buzzer last sounded for, so it only sounds once

  function draw(msLeft) {
    const left = Math.max(0, msLeft);
    const secs = Math.ceil(left / 1000);
    fill.style.strokeDashoffset = (CIRCUMFERENCE * (1 - left / totalMs)).toFixed(2);
    el.classList.toggle('is-urgent', left > 0 && secs <= URGENT_SECS);
    el.classList.toggle('is-out', left <= 0);
    num.textContent = left <= 0 ? timeUpText : String(secs);
    el.setAttribute('aria-label', left <= 0 ? timeUpText : `${secs} seconds left`);
    return secs;
  }

  function stop() { cancelAnimationFrame(frame); frame = 0; }

  function loop() {
    const left = deadline - Date.now();
    const secs = draw(left);
    if (secs !== lastSecs && lastSecs !== null && left > 0) {
      if (secs <= TICK_FROM_SECS) playTick();
      if (secs === URGENT_SECS || secs === TICK_FROM_SECS) announce(`${secs} seconds left`);
    }
    lastSecs = secs;
    if (left <= 0) {
      stop();
      if (rangOut !== deadline) { rangOut = deadline; playBuzzer(); }
      onZero();
      return;
    }
    frame = requestAnimationFrame(loop);
  }

  return {
    /** Shows the clock for this game state. */
    update(state, { running }) {
      const end = state.deadline ? Date.parse(state.deadline) : 0;
      if (state.status === 'revealed' && state.timedOut && state.selected === null) { stop(); draw(0); return; }
      if (!end) { stop(); lastSecs = null; draw(totalMs); return; }          // waiting to start: a full ring
      if (running) {
        if (end !== deadline) { deadline = end; lastSecs = null; }
        if (!frame) loop();
        return;
      }
      // Answer locked in (or the game moved on): freeze where it stopped.
      if (frame) { stop(); draw(deadline - Date.now()); }
      else if (end !== deadline) { deadline = end; draw(end - Date.now()); }   // e.g. back after a refresh, already locked in
    },
    destroy: stop,
  };
}
