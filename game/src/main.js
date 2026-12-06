// The Last Lantern — main: boot the game, run the loop, and answer the
// mouse and keyboard. Walking and using answer at once: a click on a hotspot
// acts immediately, with no waiting, and the cursor always says what a click
// will do. ?shot=cover|talk|lit stages a screenshot; ?autotest=1 plays the
// whole tale by scripted clicks and records the result on window.__autotest.

import { freshState } from './state.js';
import { drawScene, VIEW_W, VIEW_H } from './art.js';
import { hotspotAt, hotspotById, HOTSPOTS, drawHotspotMarkers } from './hotspots.js';
import { drawDialogueBox, drawObjective } from './dialogue.js';
import { drawInventoryStrip, itemAtStrip, STRIP } from './inventory.js';
import { interact, useItemOn, restart } from './puzzles.js';
import { unlockAudio, toggleMute } from './audio.js';
import { drawCursorLabel, drawTitleCard, drawEndingPanel } from './ui.js';
import { stateForShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

// Errors the game itself catches, so a play-test can read them back.
window.__gameErrors = [];
window.addEventListener('error', (event) => {
  window.__gameErrors.push(String(event.message ?? event.error ?? 'unknown error'));
});
window.addEventListener('unhandledrejection', (event) => {
  window.__gameErrors.push(`rejection: ${String(event.reason ?? 'unknown')}`);
});

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
let state = shot ? stateForShot(shot) ?? freshState() : freshState();
if (state.frozenTime !== null) state.time = state.frozenTime;
// A staged screenshot has no mouse in it, so no cursor label either.
if (shot) {
  state.mouse = { x: -100, y: -100 };
  state.hover = null;
}

// Expose the live state for play-testing (headless Chrome, CDP).
window.__game = {
  get state() { return state; },
  clickAt(x, y) { handleClick(x, y); },
  key(k) { handleKey(k); },
};

// ------------------------------------------------------------ rendering ----

function render() {
  ctx.clearRect(0, 0, VIEW_W, VIEW_H);
  drawScene(ctx, state);
  drawHotspotMarkers(ctx, state);
  drawObjective(ctx, state);
  drawDialogueBox(ctx, state);
  drawInventoryStrip(ctx, state);
  drawCursorLabel(ctx, state);
  drawTitleCard(ctx, state);
  drawEndingPanel(ctx, state);
}

let lastNow = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - lastNow) / 1000);
  lastNow = now;
  if (state.frozenTime === null) state.time += dt;
  render();
  requestAnimationFrame(frame);
}

// --------------------------------------------------------------- input ----

function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * VIEW_W,
    y: ((event.clientY - rect.top) / rect.height) * VIEW_H,
  };
}

function handleHover(x, y) {
  state.mouse = { x, y };
  state.hover = hotspotAt(x, y);
  canvas.style.cursor = state.hover ? 'pointer' : 'default';
}

function handleClick(x, y) {
  unlockAudio();
  // The ending panel: any click restarts the tale.
  if (state.flags.ended) {
    restart(state);
    return;
  }
  // The inventory strip first: arming or disarming an object.
  if (x >= STRIP.x && x < STRIP.x + STRIP.width && y >= STRIP.y && y < STRIP.y + STRIP.height) {
    const item = itemAtStrip(x, y, state);
    if (item) {
      state.selected = state.selected === item ? null : item;
    }
    return;
  }
  const hotspot = hotspotAt(x, y);
  if (!hotspot) {
    state.selected = null;
    return;
  }
  if (state.selected) {
    const item = state.selected;
    state.selected = null;
    useItemOn(state, item, hotspot);
  } else {
    interact(state, hotspot);
  }
}

canvas.addEventListener('mousemove', (event) => {
  const p = canvasPoint(event);
  handleHover(p.x, p.y);
});
canvas.addEventListener('click', (event) => {
  const p = canvasPoint(event);
  handleClick(p.x, p.y);
});
canvas.addEventListener('contextmenu', (event) => {
  event.preventDefault();
  state.selected = null;
});

function handleKey(key) {
  unlockAudio();
  const k = key.toLowerCase();
  if (k === 'h') {
    state.showHints = !state.showHints;
  } else if (k === 'm') {
    toggleMute();
  } else if (k === 'r') {
    restart(state);
  } else if (k === 'tab') {
    // Tab cycles the hotspots; Enter uses the one the label rests on.
    const order = HOTSPOTS.map((h) => h.id);
    const current = state.hover ? order.indexOf(state.hover.id) : -1;
    const next = hotspotById(order[(current + 1) % order.length]);
    if (next) {
      state.hover = next;
      state.mouse = { x: next.anchor.x, y: next.anchor.y };
      canvas.style.cursor = 'pointer';
    }
  } else if (k === 'enter' && state.hover) {
    if (state.selected) {
      const item = state.selected;
      state.selected = null;
      useItemOn(state, item, state.hover);
    } else {
      interact(state, state.hover);
    }
  }
}

window.addEventListener('keydown', (event) => {
  if (event.key === 'Tab') {
    event.preventDefault();
    handleKey('Tab');
  } else {
    handleKey(event.key);
  }
});

// ------------------------------------------------------------- autotest ----
// Plays the whole tale with scripted clicks and leaves a PASS/FAIL record on
// window.__autotest for the headless play-test to read.

function autotestStep(name, fn, check) {
  try {
    fn();
    const ok = check();
    window.__autotest.push(`${ok ? 'PASS' : 'FAIL'} ${name}`);
    return ok;
  } catch (err) {
    window.__autotest.push(`FAIL ${name}: ${err.message}`);
    return false;
  }
}

function runAutotest() {
  window.__autotest = [];
  const S = state;
  autotestStep('starts with key and fan', () => {}, () => S.inventory.includes('key') && S.inventory.includes('fan'));
  autotestStep('talk to Bao', () => handleClick(1075, 380), () => S.flags.metBao && S.dialogue.speaker === 'Bao');
  autotestStep('key opens crate', () => { S.selected = 'key'; handleClick(145, 430); }, () => S.flags.crateOpen);
  autotestStep('take the flint', () => handleClick(145, 430), () => S.flags.hasFlint && S.inventory.includes('flint'));
  autotestStep('flint on damp lantern fizzles', () => { S.selected = 'flint'; handleClick(640, 265); }, () => !S.flags.lanternLit && !S.flags.wickDry);
  autotestStep('fan stokes the brazier', () => { S.selected = 'fan'; handleClick(455, 440); }, () => S.flags.brazierStoked);
  autotestStep('fan dries the wick', () => { S.selected = 'fan'; handleClick(640, 265); }, () => S.flags.wickDry);
  autotestStep('flint on lantern blows out in wind', () => { S.selected = 'flint'; handleClick(640, 265); }, () => !S.flags.lanternLit);
  autotestStep('shut the shutter', () => handleClick(60, 300), () => S.flags.shutterClosed);
  autotestStep('flint lights the lantern', () => { S.selected = 'flint'; handleClick(640, 265); }, () => S.flags.lanternLit && S.flags.ended);
  autotestStep('ending panel shows', () => {}, () => S.flags.ended);
  autotestStep('restart works', () => handleClick(640, 340), () => !S.flags.lanternLit && S.inventory.length === 2);
  window.__autotestDone = true;
  document.title = window.__autotest.every((line) => line.startsWith('PASS')) ? 'AUTOTEST PASS' : 'AUTOTEST FAIL';
}

if (params.get('autotest') === '1') {
  // Let the first frame paint, then play.
  setTimeout(runAutotest, 400);
}

// The cursor label reads best when the mouse starts over the lantern —
// unless this is a staged screenshot, which has no mouse at all.
if (!shot) handleHover(640, 265);
requestAnimationFrame(frame);
