// The Last Lantern — inventory: the strip at the bottom right of the screen.
// Click an object to arm it, then click something in the scene to use it on.
// Click it again, or right-click, to put it away.

import { ITEMS } from './state.js';

export const STRIP = { x: 788, y: 560, width: 468, height: 96 };
const SLOT = 76;
const SLOT_GAP = 12;

// The rectangle of one inventory slot, so clicks on the strip hit-test.
export function slotRect(index) {
  return {
    x: STRIP.x + 16 + index * (SLOT + SLOT_GAP),
    y: STRIP.y + 14,
    width: SLOT,
    height: SLOT,
  };
}

export function itemAtStrip(x, y, state) {
  for (let i = 0; i < state.inventory.length; i++) {
    const r = slotRect(i);
    if (x >= r.x && x < r.x + r.width && y >= r.y && y < r.y + r.height) {
      return state.inventory[i];
    }
  }
  return null;
}

// Draw one object, small and readable at strip size: a key, a fan, a flint.
export function drawItemIcon(ctx, id, cx, cy, scale = 1) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  if (id === 'key') {
    ctx.strokeStyle = '#e8b64c';
    ctx.fillStyle = '#e8b64c';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(-8, -6, 9, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(20, 14);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(12, 6);
    ctx.lineTo(18, 12);
    ctx.moveTo(17, 3);
    ctx.lineTo(22, 9);
    ctx.stroke();
  } else if (id === 'fan') {
    ctx.fillStyle = '#d84a35';
    ctx.beginPath();
    ctx.moveTo(0, 8);
    ctx.lineTo(-20, -14);
    ctx.quadraticCurveTo(0, -26, 20, -14);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#f6d9a0';
    ctx.lineWidth = 2;
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.moveTo(0, 8);
      ctx.lineTo(i * 8, -16);
      ctx.stroke();
    }
    ctx.fillStyle = '#e8b64c';
    ctx.beginPath();
    ctx.arc(0, 10, 4, 0, Math.PI * 2);
    ctx.fill();
  } else if (id === 'flint') {
    ctx.fillStyle = '#8a8f98';
    ctx.beginPath();
    ctx.moveTo(-14, 8);
    ctx.lineTo(-4, -14);
    ctx.lineTo(14, -8);
    ctx.lineTo(10, 12);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#c9ccd4';
    ctx.beginPath();
    ctx.moveTo(-4, -14);
    ctx.lineTo(6, -12);
    ctx.lineTo(-2, 2);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#ffe9a8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(16, -12);
    ctx.lineTo(22, -18);
    ctx.moveTo(20, -6);
    ctx.lineTo(26, -8);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawInventoryStrip(ctx, state) {
  ctx.fillStyle = 'rgba(16, 12, 24, 0.88)';
  ctx.beginPath();
  ctx.roundRect(STRIP.x, STRIP.y, STRIP.width, STRIP.height, 12);
  ctx.fill();
  ctx.strokeStyle = '#c9a24b';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(STRIP.x, STRIP.y, STRIP.width, STRIP.height, 12);
  ctx.stroke();
  ctx.fillStyle = '#c9a24b';
  ctx.beginPath();
  ctx.roundRect(STRIP.x + 4, STRIP.y + 4, STRIP.width - 8, STRIP.height - 8, 9);
  ctx.stroke();

  ctx.fillStyle = 'rgba(246, 217, 160, 0.75)';
  ctx.font = 'bold 11px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText('POCKET', STRIP.x + 16, STRIP.y + 4 - 2);
  ctx.textAlign = 'left';

  state.inventory.forEach((id, i) => {
    const r = slotRect(i);
    const armed = state.selected === id;
    ctx.fillStyle = armed ? 'rgba(232, 182, 76, 0.35)' : 'rgba(246, 217, 160, 0.08)';
    ctx.beginPath();
    ctx.roundRect(r.x, r.y, r.width, r.height, 8);
    ctx.fill();
    ctx.strokeStyle = armed ? '#ffd97a' : 'rgba(201, 162, 75, 0.6)';
    ctx.lineWidth = armed ? 3 : 1.5;
    ctx.beginPath();
    ctx.roundRect(r.x, r.y, r.width, r.height, 8);
    ctx.stroke();
    drawItemIcon(ctx, id, r.x + r.width / 2, r.y + r.height / 2 - 4);
    ctx.fillStyle = '#f6e8c8';
    ctx.font = '11px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(ITEMS[id].name, r.x + r.width / 2, r.y + r.height - 6);
  });

  // The armed item's name, so the player always knows what they hold.
  if (state.selected) {
    ctx.fillStyle = '#ffe9a8';
    ctx.font = 'italic 12px Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText(`holding: ${ITEMS[state.selected].name} — click something to use it`, STRIP.x + STRIP.width - 14, STRIP.y + STRIP.height - 6);
  }
}
