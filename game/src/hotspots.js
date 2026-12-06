// The Last Lantern — hotspots: the things in the scene that answer back.
// Each one names its rectangle, its anchor (where the sparkle sits), and the
// words the cursor shows when it rests on it.

export const HOTSPOTS = [
  {
    id: 'lantern',
    name: 'the great lantern',
    rect: { x: 556, y: 168, width: 168, height: 192 },
    anchor: { x: 640, y: 412 },
    look: 'The last lantern of Rowan Quay. Its paper is dry now — one good spark and it will burn all night.',
    lookDamp: 'The last lantern of Rowan Quay. Its wick is soaked through; a spark would only hiss and die.',
  },
  {
    id: 'bao',
    name: 'Old Bao',
    rect: { x: 995, y: 208, width: 168, height: 272 },
    anchor: { x: 1075, y: 330 },
    look: 'Old Bao, tea-seller of forty years. He has watched this market grow up, stall by stall.',
  },
  {
    id: 'crate',
    name: 'the old crate',
    rect: { x: 58, y: 402, width: 172, height: 78 },
    anchor: { x: 145, y: 400 },
    look: 'An old crate, salt-worn and heavy. Something inside it glints when the lid moves.',
    lookOpen: 'The crate stands open. Bao keeps his flint in here, wrapped in oilcloth.',
  },
  {
    id: 'brazier',
    name: 'the brazier',
    rect: { x: 384, y: 368, width: 142, height: 118 },
    anchor: { x: 455, y: 356 },
    look: 'The brazier breathes low and orange. Its heat could dry a damp wick — if it burned higher.',
    lookStoked: 'The brazier roars now, throwing heat halfway across the stall.',
  },
  {
    id: 'shutter',
    name: 'the side shutter',
    rect: { x: 8, y: 164, width: 108, height: 262 },
    anchor: { x: 62, y: 300 },
    look: 'The side shutter hangs open, and the night wind slips straight through it.',
    lookClosed: 'The shutter is shut fast. The wind knocks, but it cannot get in.',
  },
  {
    id: 'cat',
    name: 'the stall cat',
    rect: { x: 838, y: 408, width: 152, height: 72 },
    anchor: { x: 905, y: 414 },
    look: 'The stall cat, curled tight as a cinnamon roll. It has claimed this corner for nine years.',
  },
  {
    id: 'sign',
    name: 'the painted sign',
    rect: { x: 228, y: 144, width: 204, height: 70 },
    anchor: { x: 330, y: 146 },
    look: 'TARO LANTERNS, painted in gold on black. Your grandmother painted it the year the quay was built.',
  },
];

export function hotspotAt(x, y) {
  for (let i = HOTSPOTS.length - 1; i >= 0; i--) {
    const h = HOTSPOTS[i];
    if (x >= h.rect.x && x < h.rect.x + h.rect.width && y >= h.rect.y && y < h.rect.y + h.rect.height) {
      return h;
    }
  }
  return null;
}

export function hotspotById(id) {
  return HOTSPOTS.find((h) => h.id === id) ?? null;
}

// The words the cursor carries. With an item armed, the cursor says what the
// item will do to the thing under it; otherwise it says what a plain click
// will do. This is the "cursor that says what answers back".
export function cursorLabel(state, hotspot) {
  if (!hotspot) return '';
  if (state.selected) {
    const itemName = state.selected === 'flint' ? "Bao's flint" : state.selected === 'fan' ? 'the paper fan' : 'the brass key';
    return `Use ${itemName} on ${hotspot.name}`;
  }
  switch (hotspot.id) {
    case 'bao': return 'Talk to Old Bao';
    case 'lantern': return state.flags.lanternLit ? 'Admire the lantern' : 'Look at the lantern';
    case 'crate': return state.flags.crateOpen ? 'Look in the crate' : 'Open the crate';
    case 'brazier': return 'Look at the brazier';
    case 'shutter': return state.flags.shutterClosed ? 'Open the shutter' : 'Shut the shutter';
    case 'cat': return 'Pet the cat';
    case 'sign': return 'Read the sign';
    default: return `Look at ${hotspot.name}`;
  }
}

// The little golden sparkles that mark what can be used. They pulse gently
// and, when hints are on (H key, or the cover screenshot), wear their names.
export function drawHotspotMarkers(ctx, state) {
  const t = state.time;
  for (const h of HOTSPOTS) {
    const pulse = 0.55 + 0.45 * Math.sin(t * 2.2 + h.anchor.x * 0.05);
    ctx.globalAlpha = state.showHints ? 0.95 : 0.45 * pulse + 0.2;
    ctx.fillStyle = '#ffd97a';
    ctx.beginPath();
    ctx.arc(h.anchor.x, h.anchor.y, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = (state.showHints ? 0.5 : 0.22) * pulse;
    ctx.strokeStyle = '#ffd97a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(h.anchor.x, h.anchor.y, 9 + pulse * 4, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 1;
    if (state.showHints) {
      ctx.font = 'bold 13px Georgia, serif';
      const label = cursorLabel(state, h);
      const w = ctx.measureText(label).width;
      ctx.fillStyle = 'rgba(20, 16, 28, 0.82)';
      ctx.beginPath();
      ctx.roundRect(h.anchor.x - w / 2 - 8, h.anchor.y - 30, w + 16, 20, 9);
      ctx.fill();
      ctx.fillStyle = '#ffe9a8';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, h.anchor.x, h.anchor.y - 19);
    }
  }
}
