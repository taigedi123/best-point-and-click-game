// The Last Lantern — dialogue: Old Bao remembers what you did, and his
// lines change with the story. The box at the bottom of the screen is where
// the game talks to the player; every line here is written for it.

export function say(state, speaker, text) {
  state.dialogue = { speaker, text, visible: true };
}

// A short narration in the box, spoken by no one (the game itself).
export function narrate(state, text) {
  say(state, '', text);
}

// What Bao says when you talk to him, depending on how far the lighting has
// gone. He remembers the flint, the damp wick and the wind — and the cat.
export function baoLine(state) {
  const f = state.flags;
  if (f.lanternLit) {
    return 'There it burns — the last lantern of Rowan Quay. The market can sleep now, child. You did your grandmother proud.';
  }
  if (f.shutterClosed && f.wickDry && f.hasFlint) {
    return 'The shutter is shut, the wick is dry, and you hold my flint. Strike it, child. Light her.';
  }
  if (f.wickDry && f.hasFlint) {
    return 'Dry wick, good. But listen to that wind — it will eat your flame before it catches. Shut the side shutter first.';
  }
  if (f.hasFlint && !f.wickDry) {
    return 'You found my flint! Now the wick — it is soaked through. Fan it dry over the brazier, once the fire burns high.';
  }
  if (f.crateOpen && !f.hasFlint) {
    return 'The flint is in the crate, child. Take it — it has waited long enough for a steady hand.';
  }
  if (f.metBao) {
    return 'The key to the crate is in your pocket — your grandmother’s key. Open it, and mind the cat. She bites strangers.';
  }
  return 'The wind eats every flame tonight, child. Light the last lantern before the market sleeps — its wick is damp, and my flint is in the crate.';
}

// What the game says when the player examines something, without an item.
export function lookLine(state, hotspot) {
  const f = state.flags;
  switch (hotspot.id) {
    case 'lantern':
      return f.lanternLit
        ? 'The lantern burns gold and steady, and the whole quay leans a little closer to its light.'
        : f.wickDry
          ? hotspot.look
          : hotspot.lookDamp;
    case 'crate':
      return f.crateOpen ? hotspot.lookOpen : hotspot.look;
    case 'brazier':
      return f.brazierStoked ? hotspot.lookStoked : hotspot.look;
    case 'shutter':
      return f.shutterClosed ? hotspot.lookClosed : hotspot.look;
    default:
      return hotspot.look;
  }
}

// Word-wrap a line for the dialogue box, which is 700px wide inside.
export function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line === '' ? word : `${line} ${word}`;
    if (ctx.measureText(test).width > maxWidth && line !== '') {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line !== '') lines.push(line);
  return lines;
}

// Draw the dialogue box: a dark panel with a gold rim, a name tag when
// someone is speaking, and the current line wrapped inside it.
export function drawDialogueBox(ctx, state) {
  if (!state.dialogue.visible) return;
  const x = 24;
  const y = 560;
  const w = 740;
  const h = 96;
  ctx.fillStyle = 'rgba(16, 12, 24, 0.88)';
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 12);
  ctx.fill();
  ctx.strokeStyle = '#c9a24b';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 12);
  ctx.stroke();
  ctx.fillStyle = '#c9a24b';
  ctx.beginPath();
  ctx.roundRect(x + 4, y + 4, w - 8, h - 8, 9);
  ctx.stroke();
  if (state.dialogue.speaker !== '') {
    ctx.fillStyle = '#a33327';
    ctx.beginPath();
    ctx.roundRect(x + 16, y - 13, 92, 26, 8);
    ctx.fill();
    ctx.fillStyle = '#ffe9a8';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(state.dialogue.speaker, x + 62, y + 1);
  }
  ctx.fillStyle = '#f6e8c8';
  ctx.font = '17px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  const lines = wrapText(ctx, state.dialogue.text, w - 44);
  lines.slice(0, 3).forEach((line, i) => {
    ctx.fillText(line, x + 22, y + 20 + i * 22);
  });
  // A small "more" hint when the line is Bao's.
  if (state.dialogue.speaker === 'Bao') {
    ctx.fillStyle = 'rgba(246, 217, 160, 0.6)';
    ctx.font = 'italic 12px Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText('click Bao to talk again', x + w - 14, y + h - 18);
  }
}

// The objective line at the top of the screen, with one little lamp per
// finished step of the lighting.
export function drawObjective(ctx, state) {
  const steps = [
    { done: state.flags.hasFlint, label: 'flint' },
    { done: state.flags.wickDry, label: 'dry wick' },
    { done: state.flags.shutterClosed, label: 'calm wind' },
  ];
  ctx.fillStyle = 'rgba(16, 12, 24, 0.72)';
  ctx.beginPath();
  ctx.roundRect(24, 18, 430, 40, 10);
  ctx.fill();
  ctx.fillStyle = '#f6d9a0';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('Light the last lantern', 40, 39);
  steps.forEach((step, i) => {
    const cx = 238 + i * 68;
    ctx.beginPath();
    ctx.arc(cx, 38, 10, 0, Math.PI * 2);
    ctx.fillStyle = step.done ? '#ffb347' : 'rgba(246, 217, 160, 0.25)';
    ctx.fill();
    ctx.strokeStyle = '#c9a24b';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    if (step.done) {
      ctx.fillStyle = '#fff3cf';
      ctx.beginPath();
      ctx.arc(cx, 38, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  });
  ctx.fillStyle = 'rgba(246, 217, 160, 0.75)';
  ctx.font = '12px Georgia, serif';
  ctx.fillText('H: hints', 1210, 38);
}
