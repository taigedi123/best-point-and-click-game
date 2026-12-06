// The Last Lantern — ui: the floating words and panels that sit above the
// painted scene: the cursor's label, the ending panel, and the title card.

import { cursorLabel } from './hotspots.js';

// The cursor's label: a small tag that follows the mouse and says what a
// click will do. Drawn on the canvas so it shows in screenshots too.
export function drawCursorLabel(ctx, state) {
  const hotspot = state.hover;
  if (!hotspot) return;
  const label = cursorLabel(state, hotspot);
  if (label === '') return;
  ctx.font = 'bold 14px Georgia, serif';
  const w = ctx.measureText(label).width;
  let x = state.mouse.x + 18;
  let y = state.mouse.y + 18;
  if (x + w + 20 > 1280) x = state.mouse.x - w - 26;
  if (y + 30 > 720) y = state.mouse.y - 34;
  ctx.fillStyle = 'rgba(20, 16, 28, 0.9)';
  ctx.beginPath();
  ctx.roundRect(x, y, w + 18, 24, 11);
  ctx.fill();
  ctx.strokeStyle = '#c9a24b';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(x, y, w + 18, 24, 11);
  ctx.stroke();
  ctx.fillStyle = '#ffe9a8';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x + 9, y + 13);
}

// The title card, shown for the first seconds of a fresh game.
export function drawTitleCard(ctx, state) {
  if (state.time > 6 || state.flags.metBao || state.flags.crateOpen) return;
  const fade = state.time < 0.6 ? state.time / 0.6 : state.time > 5 ? Math.max(0, 6 - state.time) : 1;
  ctx.globalAlpha = fade;
  ctx.fillStyle = 'rgba(16, 12, 24, 0.55)';
  ctx.fillRect(0, 0, 1280, 720);
  ctx.fillStyle = '#f6d9a0';
  ctx.font = 'bold 54px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('The Last Lantern', 640, 300);
  ctx.font = 'italic 20px Georgia, serif';
  ctx.fillStyle = '#e8b98a';
  ctx.fillText('a point and click tale of Rowan Quay', 640, 344);
  ctx.font = '16px Georgia, serif';
  ctx.fillStyle = '#f6e8c8';
  ctx.fillText('Click things. Talk to Bao. Light the last lantern before the market sleeps.', 640, 396);
  ctx.globalAlpha = 1;
}

// The ending panel, once the lantern burns. It sits on the left of the
// scene on purpose: the lit lantern, the fireflies and Bao stay visible
// beside it, so the ending is seen with the thing it celebrates.
export function drawEndingPanel(ctx, state) {
  if (!state.flags.ended) return;
  const px = 56;
  const py = 168;
  const pw = 470;
  const ph = 322;
  const cx = px + pw / 2;
  ctx.fillStyle = 'rgba(16, 12, 24, 0.26)';
  ctx.fillRect(0, 0, 1280, 720);
  ctx.fillStyle = 'rgba(24, 18, 32, 0.94)';
  ctx.beginPath();
  ctx.roundRect(px, py, pw, ph, 18);
  ctx.fill();
  ctx.strokeStyle = '#e8b64c';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(px, py, pw, ph, 18);
  ctx.stroke();
  ctx.fillStyle = '#ffd97a';
  ctx.font = 'bold 33px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('The Last Lantern', cx, py + 52);
  ctx.fillText('Burns', cx, py + 92);
  ctx.fillStyle = '#f6e8c8';
  ctx.font = '18px Georgia, serif';
  ctx.fillText('The wind gave up. The wick held.', cx, py + 152);
  ctx.fillText('The flame climbed the paper', cx, py + 178);
  ctx.fillText('and turned the whole quay gold.', cx, py + 204);
  ctx.font = 'italic 17px Georgia, serif';
  ctx.fillStyle = '#e8b98a';
  ctx.fillText('“You did your grandmother proud.”', cx, py + 248);
  ctx.fillText('— Bao', cx, py + 272);
  ctx.font = '15px Georgia, serif';
  ctx.fillStyle = 'rgba(246, 232, 200, 0.8)';
  ctx.fillText('Press R, or click here, to play again.', cx, py + 306);
}
