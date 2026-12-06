// The Last Lantern — puzzles: the story's three steps, solved from what the
// scene tells you, not by combining everything with everything. Each use of
// an object on a hotspot gets a story answer, right or wrong.

import { giveItem, stepsCompleted } from './state.js';
import { baoLine, lookLine, narrate, say } from './dialogue.js';
import { playSound } from './audio.js';

// Plain clicks (no item armed) on each hotspot.
export function interact(state, hotspot) {
  const f = state.flags;
  switch (hotspot.id) {
    case 'bao': {
      f.metBao = true;
      say(state, 'Bao', baoLine(state));
      playSound('talk');
      return;
    }
    case 'lantern': {
      if (f.lanternLit) {
        narrate(state, 'The lantern burns gold and steady, and the whole quay leans a little closer to its light.');
      } else {
        narrate(state, lookLine(state, hotspot));
      }
      playSound('click');
      return;
    }
    case 'crate': {
      if (!f.crateOpen) {
        narrate(state, 'The crate is locked tight with a brass padlock. The key in your pocket fits it — your grandmother’s key.');
        playSound('rattle');
      } else if (!f.hasFlint) {
        // A plain click on the open crate takes the flint out.
        takeFlint(state);
      } else {
        narrate(state, lookLine(state, hotspot));
      }
      return;
    }
    case 'brazier': {
      narrate(state, lookLine(state, hotspot));
      playSound('click');
      return;
    }
    case 'shutter': {
      f.shutterClosed = !f.shutterClosed;
      if (f.shutterClosed) {
        narrate(state, 'You pull the shutter to and bolt it. The wind knocks once, twice — then gives up and goes elsewhere.');
        playSound('thunk');
      } else {
        narrate(state, 'You swing the shutter open. The night wind pours in, cold and busy, and the lantern sways on its cord.');
        playSound('creak');
      }
      return;
    }
    case 'cat': {
      f.catPetted = true;
      narrate(state, 'You scratch behind the cat’s ear. It purrs like a small engine, and does not bite. You are one of the three people it likes.');
      playSound('purr');
      return;
    }
    case 'sign': {
      narrate(state, lookLine(state, hotspot));
      playSound('click');
      return;
    }
    default: {
      narrate(state, lookLine(state, hotspot));
      playSound('click');
    }
  }
}

function takeFlint(state) {
  giveItem(state, 'flint');
  state.flags.hasFlint = true;
  state.stepsDone = stepsCompleted(state);
  say(state, 'Bao', 'You found my flint! Now the wick — it is soaked through. Fan it dry over the brazier, once the fire burns high.');
  playSound('pickup');
}

// Using an armed inventory item on a hotspot. The right pair moves the story;
// every wrong pair still gets a story answer, never a bare "that doesn't work".
export function useItemOn(state, itemId, hotspot) {
  const f = state.flags;
  const pair = `${itemId}:${hotspot.id}`;

  switch (pair) {
    case 'key:crate': {
      if (f.crateOpen) {
        narrate(state, 'The crate is already open. The flint is waiting inside.');
        return;
      }
      f.crateOpen = true;
      playSound('unlock');
      narrate(state, 'The brass key turns with a soft click. The crate lid creaks open — and there, wrapped in oilcloth, is Bao’s flint.');
      return;
    }
    case 'flint:lantern': {
      if (f.lanternLit) {
        narrate(state, 'The lantern already burns. No more sparks needed tonight.');
        return;
      }
      if (!f.hasFlint) return;
      if (!f.wickDry) {
        playSound('fizzle');
        narrate(state, 'The flint strikes — a bright spark, a thin hiss, and nothing. The wick is soaked through. It needs drying first.');
        return;
      }
      if (!f.shutterClosed) {
        playSound('spark');
        narrate(state, 'The wick catches! A small flame, brave and gold — and the wind leans in through the open shutter and blows it straight out.');
        return;
      }
      lightTheLantern(state);
      return;
    }
    case 'fan:brazier': {
      if (f.brazierStoked) {
        narrate(state, 'The brazier already roars. Fanning it more would only scatter the coals.');
        return;
      }
      f.brazierStoked = true;
      playSound('whoosh');
      narrate(state, 'You fan the brazier, slow and steady. The coals wake, the flames stand up tall, and the whole stall grows warmer.');
      return;
    }
    case 'fan:lantern': {
      if (f.lanternLit) {
        narrate(state, 'No need to fan a lantern that already burns.');
        return;
      }
      if (!f.brazierStoked) {
        narrate(state, 'You fan the lantern, but the wick is cold-damp and the air is cold. Warm the brazier first, then dry the wick in its heat.');
        playSound('fan');
        return;
      }
      if (f.wickDry) {
        narrate(state, 'The wick is already dry as old paper. It only wants a spark now.');
        return;
      }
      f.wickDry = true;
      state.stepsDone = stepsCompleted(state);
      playSound('dry');
      say(state, 'Bao', 'Dry! I can smell it from here — dry as old paper. Now strike the flint, child. But mind the wind.');
      return;
    }
    case 'fan:bao': {
      narrate(state, 'You fan Bao. He closes his eyes, smiles, and says, "Ah. If only the wind were so polite."');
      playSound('fan');
      return;
    }
    case 'fan:cat': {
      state.flags.catPetted = true;
      narrate(state, 'You fan the cat. It opens one eye, considers the breeze, and decides you may stay.');
      playSound('fan');
      return;
    }
    case 'flint:brazier': {
      narrate(state, 'Sparks dance off the flint and into the coals. The brazier does not mind — it was already burning.');
      playSound('spark');
      return;
    }
    case 'flint:cat': {
      narrate(state, 'The cat sees the flint, hears the click, and gives you a look that says: do not.');
      playSound('click');
      return;
    }
    case 'key:lantern':
    case 'key:brazier':
    case 'key:shutter':
    case 'key:sign':
    case 'key:bao':
    case 'key:cat': {
      narrate(state, 'The brass key fits only one thing in this market: the old crate. Everything else just looks at you.');
      playSound('rattle');
      return;
    }
    case 'flint:crate':
    case 'flint:shutter':
    case 'flint:sign':
    case 'flint:bao': {
      narrate(state, 'You strike the flint. A spark, a smell of struck stone — and nothing to catch it here.');
      playSound('spark');
      return;
    }
    case 'fan:crate':
    case 'fan:shutter':
    case 'fan:sign': {
      narrate(state, 'You fan it. The dust moves. Nothing else does.');
      playSound('fan');
      return;
    }
    default: {
      narrate(state, 'Those two do not belong together. The market keeps its own logic.');
      playSound('click');
    }
  }
}

function lightTheLantern(state) {
  state.flags.lanternLit = true;
  state.flags.ended = true;
  state.stepsDone = stepsCompleted(state);
  state.selected = null;
  playSound('ignite');
  say(state, 'Bao', 'There it burns — the last lantern of Rowan Quay. The market can sleep now, child. You did your grandmother proud.');
}

// Restart the whole tale from the beginning.
export function restart(state) {
  const keep = state;
  const fresh = {
    flags: {
      metBao: false, crateOpen: false, hasFlint: false, brazierStoked: false,
      wickDry: false, shutterClosed: false, lanternLit: false, catPetted: false, ended: false,
    },
    inventory: ['key', 'fan'],
    selected: null,
    dialogue: {
      speaker: 'Bao',
      text: 'The wind eats every flame tonight, child. Light the last lantern before the market sleeps — its wick is damp, and my flint is in the crate.',
      visible: true,
    },
    notice: '',
    noticeUntil: 0,
    hover: null,
    mouse: { x: -100, y: -100 },
    showHints: keep.showHints,
    frozenTime: keep.frozenTime,
    time: 0,
    stepsDone: 0,
  };
  Object.assign(state, fresh);
}
