// The Last Lantern — shots: named states for the screenshots. A query of
// ?shot=cover (or talk, or lit) sets the game up exactly as the screenshot
// needs it, with the clock frozen so the frame is the same every time.
// These are the same states a player reaches by playing; they only skip the
// clicking. The game itself never reads ?shot= for anything but this.

import { freshState, giveItem, stepsCompleted } from './state.js';
import { say } from './dialogue.js';

// The cover: a fresh game, hotspot hints on, Bao speaking, pocket holding
// the brass key and the paper fan. The clock sits past the title card, so
// the whole scene is visible.
function coverState() {
  const state = freshState();
  state.showHints = true;
  state.frozenTime = 7.0;
  state.time = 7.0;
  return state;
}

// Mid-tale: the crate is open, the flint is found, Bao is telling you the
// wick is damp. Three objects in the pocket now.
function talkState() {
  const state = freshState();
  state.flags.metBao = true;
  state.flags.crateOpen = true;
  state.flags.hasFlint = true;
  giveItem(state, 'flint');
  state.stepsDone = stepsCompleted(state);
  state.showHints = true;
  state.frozenTime = 4.6;
  state.time = 4.6;
  say(state, 'Bao', 'You found my flint! Now the wick — it is soaked through. Fan it dry over the brazier, once the fire burns high.');
  return state;
}

// The ending: the shutter shut, the wick dry, the lantern lit and the quay
// full of fireflies, Bao's last line in the box.
function litState() {
  const state = freshState();
  state.flags.metBao = true;
  state.flags.crateOpen = true;
  state.flags.hasFlint = true;
  state.flags.brazierStoked = true;
  state.flags.wickDry = true;
  state.flags.shutterClosed = true;
  state.flags.lanternLit = true;
  state.flags.ended = true;
  state.flags.catPetted = true;
  giveItem(state, 'flint');
  state.stepsDone = stepsCompleted(state);
  state.frozenTime = 5.4;
  state.time = 5.4;
  say(state, 'Bao', 'There it burns — the last lantern of Rowan Quay. The market can sleep now, child. You did your grandmother proud.');
  return state;
}

export function stateForShot(shot) {
  switch (shot) {
    case 'cover': return coverState();
    case 'talk': return talkState();
    case 'lit': return litState();
    default: return null;
  }
}
