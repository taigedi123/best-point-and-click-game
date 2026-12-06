// The Last Lantern — game state: one object holds everything the player has
// done, so the story, the puzzles and the NPC all read from the same truth.

export function freshState() {
  return {
    // Story flags. Bao the tea-seller reads these to remember what you did.
    flags: {
      metBao: false,        // you have talked to Bao at least once
      crateOpen: false,     // the old crate stands open
      hasFlint: false,      // you carry Bao's flint
      brazierStoked: false, // the brazier burns high
      wickDry: false,       // the lantern's wick is dry
      shutterClosed: false, // the side shutter is shut against the wind
      lanternLit: false,    // the last lantern burns
      catPetted: false,     // the stall cat has accepted you
      ended: false,         // the ending panel is showing
    },
    // What the player carries. The strip always shows at least two objects.
    inventory: ['key', 'fan'],
    selected: null,         // id of the inventory item armed for use, or null
    // Dialogue box content. `speaker` is shown in the box's name tag.
    dialogue: {
      speaker: 'Bao',
      text: 'The wind eats every flame tonight, child. Light the last lantern before the market sleeps — its wick is damp, and my flint is in the crate.',
      visible: true,
    },
    // Transient narration shown when the player examines something.
    notice: '',
    noticeUntil: 0,
    // Input / presentation state.
    hover: null,            // id of the hotspot under the mouse, or null
    mouse: { x: -100, y: -100 },
    showHints: false,       // draw hotspot labels (H key, or ?shot=cover)
    frozenTime: null,       // fixed clock for screenshots, or null
    time: 0,                // seconds since the game started
    // How many of the three lighting steps are done (flint, dry wick, calm wind).
    stepsDone: 0,
  };
}

// The three steps of lighting the lantern, in story order. The objective
// line at the top of the screen lights one lamp per finished step.
export const LIGHTING_STEPS = [
  { id: 'flint', label: 'Find the flint' },
  { id: 'wick', label: 'Dry the wick' },
  { id: 'wind', label: 'Calm the wind' },
];

export function stepsCompleted(state) {
  let done = 0;
  if (state.flags.hasFlint) done += 1;
  if (state.flags.wickDry) done += 1;
  if (state.flags.shutterClosed) done += 1;
  return done;
}

// The inventory catalogue: every object the player can ever carry, with the
// short name the strip shows and the line spoken when it is picked up.
export const ITEMS = {
  key: {
    name: 'Brass key',
    blurb: 'The key to the old crate, warm from your pocket.',
  },
  fan: {
    name: 'Paper fan',
    blurb: 'A painted paper fan. It moves more air than it looks like it should.',
  },
  flint: {
    name: "Bao's flint",
    blurb: "Bao's flint, struck a thousand times. It still bites.",
  },
};

export function giveItem(state, id) {
  if (!state.inventory.includes(id)) state.inventory.push(id);
}

export function takeItem(state, id) {
  state.inventory = state.inventory.filter((item) => item !== id);
  if (state.selected === id) state.selected = null;
}
