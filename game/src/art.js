// The Last Lantern — art: every pixel of Rowan Quay's night market is painted
// here in code. No image files, no fonts from the web: gradients, shapes and
// a little trigonometry do the whole scene.

export const VIEW_W = 1280;
export const VIEW_H = 720;

// A tiny deterministic pseudo-random source, so the stars and cobbles sit in
// the same place every time the game loads.
function seeded(n) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
}

// ---------------------------------------------------------------- sky ----

function drawSky(ctx, t) {
  const sky = ctx.createLinearGradient(0, 0, 0, 380);
  sky.addColorStop(0, '#171d38');
  sky.addColorStop(0.55, '#2c2a52');
  sky.addColorStop(0.85, '#7a4460');
  sky.addColorStop(1, '#c96f4a');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW_W, 400);

  // Stars, twinkling gently.
  for (let i = 0; i < 90; i++) {
    const x = seeded(i) * VIEW_W;
    const y = seeded(i + 500) * 260;
    const tw = 0.45 + 0.55 * Math.abs(Math.sin(t * 0.9 + i));
    ctx.globalAlpha = tw * (0.35 + 0.65 * seeded(i + 900));
    ctx.fillStyle = '#ffeecf';
    const r = 0.6 + seeded(i + 300) * 1.5;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // A low, sleepy moon.
  const moon = ctx.createRadialGradient(1120, 78, 6, 1120, 78, 60);
  moon.addColorStop(0, 'rgba(255, 244, 214, 0.95)');
  moon.addColorStop(0.35, 'rgba(255, 238, 200, 0.55)');
  moon.addColorStop(1, 'rgba(255, 238, 200, 0)');
  ctx.fillStyle = moon;
  ctx.fillRect(1050, 8, 140, 140);
  ctx.fillStyle = '#ffedbe';
  ctx.beginPath();
  ctx.arc(1120, 78, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(214, 178, 120, 0.5)';
  ctx.beginPath();
  ctx.arc(1112, 72, 5, 0, Math.PI * 2);
  ctx.arc(1130, 86, 3.5, 0, Math.PI * 2);
  ctx.fill();
}

// ------------------------------------------------------- distant town ----

function drawRooftops(ctx) {
  ctx.fillStyle = '#1d2340';
  ctx.beginPath();
  ctx.moveTo(0, 400);
  const roofs = [
    [0, 330], [90, 330], [110, 300], [150, 300], [170, 340], [260, 340],
    [285, 305], [330, 305], [355, 345], [470, 345], [500, 315], [545, 315],
    [570, 350], [700, 350], [730, 318], [775, 318], [800, 352], [920, 352],
    [950, 320], [995, 320], [1020, 348], [1130, 348], [1160, 322],
    [1205, 322], [1230, 352], [1280, 352],
  ];
  for (const [x, y] of roofs) ctx.lineTo(x, y);
  ctx.lineTo(VIEW_W, 400);
  ctx.closePath();
  ctx.fill();

  // A few lit windows far away, so the town feels awake.
  for (let i = 0; i < 14; i++) {
    const x = 40 + seeded(i + 40) * 1200;
    const y = 322 + seeded(i + 80) * 26;
    ctx.fillStyle = seeded(i + 120) > 0.5 ? 'rgba(246, 196, 83, 0.85)' : 'rgba(232, 130, 90, 0.8)';
    ctx.fillRect(x, y, 7, 9);
  }
}

// ------------------------------------------------------- string lights ----

function drawStringLights(ctx, t) {
  const strands = [
    { x0: -20, y0: 60, x1: 640, y1: 150, x2: 1300, y2: 55 },
    { x0: -20, y0: 110, x1: 640, y1: 195, x2: 1300, y2: 105 },
  ];
  for (const s of strands) {
    ctx.strokeStyle = 'rgba(30, 22, 18, 0.9)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(s.x0, s.y0);
    ctx.quadraticCurveTo(s.x1, s.y1, s.x2, s.y2);
    ctx.stroke();
    for (let i = 0; i <= 16; i++) {
      const u = i / 16;
      const x = (1 - u) * (1 - u) * s.x0 + 2 * (1 - u) * u * s.x1 + u * u * s.x2;
      const y = (1 - u) * (1 - u) * s.y0 + 2 * (1 - u) * u * s.y1 + u * u * s.y2;
      const glow = 0.7 + 0.3 * Math.sin(t * 2 + i * 1.7);
      const warm = i % 3 === 0 ? '#f6c453' : i % 3 === 1 ? '#e8825a' : '#f2a65e';
      ctx.globalAlpha = glow;
      ctx.fillStyle = warm;
      ctx.beginPath();
      ctx.arc(x, y + 7, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = glow * 0.25;
      ctx.beginPath();
      ctx.arc(x, y + 7, 11, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
}

// ------------------------------------------------------------ the stall ----

function drawAwning(ctx) {
  // Striped canopy across the top of the stall.
  for (let i = 0; i < 16; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#a33327' : '#e8b64c';
    const x = i * 80;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + 80, 0);
    ctx.lineTo(x + 80, 78);
    ctx.lineTo(x + 40, 108);
    ctx.lineTo(x, 78);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = 'rgba(0, 0, 0, 0.18)';
  ctx.fillRect(0, 0, VIEW_W, 10);
  // Scalloped valance edge.
  ctx.fillStyle = '#7e261d';
  for (let i = 0; i < 16; i++) {
    ctx.beginPath();
    ctx.arc(i * 80 + 40, 104, 14, 0, Math.PI);
    ctx.fill();
  }
}

function drawBackWall(ctx) {
  // Plank wall behind the counter, warm and dark.
  const wall = ctx.createLinearGradient(0, 110, 0, 480);
  wall.addColorStop(0, '#4a3226');
  wall.addColorStop(1, '#33241b');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 104, VIEW_W, 376);
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.25)';
  ctx.lineWidth = 2;
  for (let y = 150; y < 480; y += 46) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(VIEW_W, y);
    ctx.stroke();
  }
  // A shelf of jars and small lanterns on the back wall.
  ctx.fillStyle = '#241811';
  ctx.fillRect(430, 300, 420, 10);
  for (let i = 0; i < 5; i++) {
    const x = 455 + i * 78;
    ctx.fillStyle = i % 2 === 0 ? '#7d5a3c' : '#5d7d6b';
    roundRect(ctx, x, 262, 34, 38, 6);
    ctx.fill();
    ctx.fillStyle = 'rgba(246, 196, 83, 0.75)';
    ctx.fillRect(x + 6, 270, 22, 4);
  }
  for (let i = 0; i < 3; i++) {
    const x = 500 + i * 130;
    ctx.fillStyle = '#d84a35';
    ellipse(ctx, x, 292, 13, 9);
    ctx.fill();
  }
}

function drawSignboard(ctx, t) {
  // The painted sign: TARO LANTERNS, swaying almost imperceptibly.
  const sway = Math.sin(t * 0.7) * 0.012;
  ctx.save();
  ctx.translate(330, 150);
  ctx.rotate(sway);
  ctx.strokeStyle = '#1c130c';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-58, -30);
  ctx.lineTo(-58, 0);
  ctx.moveTo(58, -30);
  ctx.lineTo(58, 0);
  ctx.stroke();
  ctx.fillStyle = '#2e2015';
  roundRect(ctx, -95, 0, 190, 58, 8);
  ctx.fill();
  ctx.strokeStyle = '#e8b64c';
  ctx.lineWidth = 3;
  roundRect(ctx, -95, 0, 190, 58, 8);
  ctx.stroke();
  ctx.fillStyle = '#f6d9a0';
  ctx.font = 'bold 26px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('TARO LANTERNS', 0, 30);
  ctx.restore();
}

// The side shutter: open it swings out and the wind gets in; shut, the stall
// is calm. Drawn flat when closed, angled open otherwise.
function drawShutter(ctx, state) {
  const closed = state.flags.shutterClosed;
  ctx.fillStyle = '#120d18';
  ctx.fillRect(14, 170, 96, 250);
  if (closed) {
    ctx.fillStyle = '#5d4128';
    ctx.fillRect(14, 170, 96, 250);
    ctx.strokeStyle = 'rgba(0,0,0,0.35)';
    ctx.lineWidth = 2;
    for (let y = 190; y < 420; y += 28) {
      ctx.beginPath();
      ctx.moveTo(14, y);
      ctx.lineTo(110, y);
      ctx.stroke();
    }
    ctx.strokeStyle = '#e8b64c';
    ctx.lineWidth = 3;
    ctx.strokeRect(14, 170, 96, 250);
    ctx.fillStyle = '#e8b64c';
    ctx.beginPath();
    ctx.arc(96, 295, 6, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Open shutter, swung out to the left, and the night wind slipping past.
    ctx.fillStyle = '#6b4c2e';
    ctx.beginPath();
    ctx.moveTo(14, 170);
    ctx.lineTo(64, 196);
    ctx.lineTo(64, 396);
    ctx.lineTo(14, 420);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.35)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 8; i++) {
      const y0 = 190 + i * 28;
      ctx.beginPath();
      ctx.moveTo(14, y0);
      ctx.lineTo(64, y0 + 22);
      ctx.stroke();
    }
    // Wind streaks through the open side.
    ctx.strokeStyle = 'rgba(214, 226, 255, 0.35)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 3; i++) {
      const y = 230 + i * 55;
      const off = (state.time * 260 + i * 90) % 260;
      ctx.beginPath();
      ctx.moveTo(120 + off, y);
      ctx.quadraticCurveTo(200 + off, y - 8, 260 + off, y + 4);
      ctx.stroke();
    }
  }
}

// ------------------------------------------------------------- lanterns ----

function drawPaperLantern(ctx, x, y, rx, ry, lit, t, glowScale = 1) {
  if (lit) {
    const glow = ctx.createRadialGradient(x, y, 10, x, y, 210 * glowScale);
    glow.addColorStop(0, 'rgba(255, 200, 100, 0.75)');
    glow.addColorStop(0.5, 'rgba(255, 160, 70, 0.32)');
    glow.addColorStop(1, 'rgba(255, 150, 60, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(x - 220 * glowScale, y - 220 * glowScale, 440 * glowScale, 440 * glowScale);
  }
  // Hanging cord.
  ctx.strokeStyle = '#1c130c';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x, y - ry - 46);
  ctx.lineTo(x, y - ry);
  ctx.stroke();
  // Body: warm red paper with ribs, brighter when lit.
  const body = ctx.createRadialGradient(x - rx * 0.4, y - ry * 0.4, 6, x, y, rx * 1.4);
  if (lit) {
    body.addColorStop(0, '#ffeeb8');
    body.addColorStop(0.5, '#ff9a4d');
    body.addColorStop(1, '#e0572e');
  } else {
    body.addColorStop(0, '#b96a52');
    body.addColorStop(0.5, '#93392a');
    body.addColorStop(1, '#6e2418');
  }
  ctx.fillStyle = body;
  ellipse(ctx, x, y, rx, ry);
  ctx.fill();
  // Ribs.
  ctx.strokeStyle = 'rgba(90, 20, 10, 0.45)';
  ctx.lineWidth = 2;
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx * Math.abs(Math.cos((i / 3) * 1.1)), ry, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  // Caps and tassel.
  ctx.fillStyle = '#e8b64c';
  ctx.fillRect(x - 16, y - ry - 4, 32, 10);
  ctx.fillRect(x - 16, y + ry - 6, 32, 10);
  ctx.strokeStyle = '#e8b64c';
  ctx.lineWidth = 3;
  const sway = Math.sin(t * 1.1) * 4;
  ctx.beginPath();
  ctx.moveTo(x, y + ry + 4);
  ctx.lineTo(x + sway, y + ry + 30);
  ctx.stroke();
  ctx.fillStyle = '#c93a26';
  ctx.beginPath();
  ctx.arc(x + sway, y + ry + 34, 5, 0, Math.PI * 2);
  ctx.fill();
}

function drawLanterns(ctx, state) {
  const t = state.time;
  const lit = state.flags.lanternLit;
  // The great lantern, centre stage.
  drawPaperLantern(ctx, 640, 265, 78, 88, lit, t, 1.15);
  // Two smaller companions, always lit, framing it.
  drawPaperLantern(ctx, 320, 250, 34, 40, true, t + 2, 0.55);
  drawPaperLantern(ctx, 962, 250, 34, 40, true, t + 4, 0.55);
}

// ------------------------------------------------------------- counter ----

function drawCounter(ctx) {
  const wood = ctx.createLinearGradient(0, 470, 0, 560);
  wood.addColorStop(0, '#7a5232');
  wood.addColorStop(1, '#54371f');
  ctx.fillStyle = wood;
  ctx.fillRect(0, 470, VIEW_W, 92);
  ctx.fillStyle = '#8d6540';
  ctx.fillRect(0, 470, VIEW_W, 10);
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.3)';
  ctx.lineWidth = 2;
  for (let x = 120; x < VIEW_W; x += 160) {
    ctx.beginPath();
    ctx.moveTo(x, 480);
    ctx.lineTo(x, 562);
    ctx.stroke();
  }
  // The floor in front of the stall, peeking under the panels.
  ctx.fillStyle = '#2b2136';
  ctx.fillRect(0, 562, VIEW_W, 158);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.04)';
  for (let i = 0; i < 40; i++) {
    const x = seeded(i + 700) * VIEW_W;
    const y = 570 + seeded(i + 740) * 140;
    ctx.beginPath();
    ctx.ellipse(x, y, 26 + seeded(i) * 20, 8, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

// ---------------------------------------------------------------- crate ----

function drawCrate(ctx, state) {
  const open = state.flags.crateOpen;
  const hasFlint = state.flags.hasFlint;
  ctx.save();
  ctx.translate(145, 430);
  // Body.
  ctx.fillStyle = '#6b4c2e';
  ctx.fillRect(-78, -6, 156, 52);
  ctx.fillStyle = '#7d5a38';
  ctx.fillRect(-78, -6, 156, 10);
  ctx.strokeStyle = 'rgba(0,0,0,0.4)';
  ctx.lineWidth = 2;
  ctx.strokeRect(-78, -6, 156, 52);
  ctx.beginPath();
  ctx.moveTo(-26, -6);
  ctx.lineTo(-26, 46);
  ctx.moveTo(26, -6);
  ctx.lineTo(26, 46);
  ctx.stroke();
  // Lid: shut flat, or thrown back when opened.
  if (open) {
    ctx.save();
    ctx.translate(-78, -6);
    ctx.rotate(-1.15);
    ctx.fillStyle = '#8a6540';
    ctx.fillRect(0, -12, 156, 12);
    ctx.strokeStyle = 'rgba(0,0,0,0.4)';
    ctx.strokeRect(0, -12, 156, 12);
    ctx.restore();
    // The flint glints inside until you take it.
    if (!hasFlint) {
      const tw = 0.6 + 0.4 * Math.sin(state.time * 4);
      ctx.globalAlpha = tw;
      ctx.fillStyle = '#ffe9a8';
      ctx.beginPath();
      ctx.moveTo(0, -22);
      ctx.lineTo(5, -10);
      ctx.lineTo(18, -10);
      ctx.lineTo(8, -2);
      ctx.lineTo(12, 10);
      ctx.lineTo(0, 2);
      ctx.lineTo(-12, 10);
      ctx.lineTo(-8, -2);
      ctx.lineTo(-18, -10);
      ctx.lineTo(-5, -10);
      ctx.closePath();
      ctx.fill();
      ctx.globalAlpha = 1;
    }
  } else {
    ctx.fillStyle = '#8a6540';
    ctx.fillRect(-78, -18, 156, 12);
    ctx.strokeStyle = 'rgba(0,0,0,0.4)';
    ctx.strokeRect(-78, -18, 156, 12);
    // A brass padlock, waiting for the key.
    ctx.fillStyle = '#e8b64c';
    roundRect(ctx, -12, -16, 24, 18, 4);
    ctx.fill();
    ctx.strokeStyle = '#e8b64c';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, -18, 9, Math.PI, 0);
    ctx.stroke();
  }
  ctx.restore();
}

// -------------------------------------------------------------- brazier ----

function drawBrazier(ctx, state) {
  const t = state.time;
  const stoked = state.flags.brazierStoked;
  const flameH = stoked ? 62 : 34;
  const flick = Math.sin(t * 9) * 4 + Math.sin(t * 13.7) * 3;
  ctx.save();
  ctx.translate(455, 470);
  // Glow on the counter.
  const glow = ctx.createRadialGradient(0, -30, 4, 0, -30, 110);
  glow.addColorStop(0, stoked ? 'rgba(255, 170, 70, 0.5)' : 'rgba(255, 150, 60, 0.3)');
  glow.addColorStop(1, 'rgba(255, 150, 60, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(-120, -150, 240, 160);
  // The iron pot.
  ctx.fillStyle = '#2b2b33';
  ctx.beginPath();
  ctx.moveTo(-58, -34);
  ctx.lineTo(58, -34);
  ctx.lineTo(44, 6);
  ctx.lineTo(-44, 6);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#3a3a44';
  ctx.fillRect(-62, -40, 124, 8);
  // Legs.
  ctx.fillStyle = '#23232a';
  ctx.fillRect(-48, 4, 8, 12);
  ctx.fillRect(40, 4, 8, 12);
  // Coals.
  for (let i = 0; i < 7; i++) {
    const x = -44 + i * 15 + seeded(i + 55) * 6;
    ctx.fillStyle = i % 2 ? '#ff7a2e' : '#ffb347';
    ctx.beginPath();
    ctx.arc(x, -34, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  // Flames, three tongues dancing.
  const tongues = [
    { x: -18, w: 16, h: flameH * 0.8 },
    { x: 0, w: 22, h: flameH },
    { x: 20, w: 14, h: flameH * 0.7 },
  ];
  for (const tongue of tongues) {
    const grad = ctx.createLinearGradient(0, -34, 0, -34 - tongue.h);
    grad.addColorStop(0, '#ff9a2e');
    grad.addColorStop(0.6, '#ffb347');
    grad.addColorStop(1, 'rgba(255, 220, 120, 0.9)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(tongue.x - tongue.w / 2, -34);
    ctx.quadraticCurveTo(tongue.x - tongue.w / 2 - 4, -34 - tongue.h * 0.6, tongue.x + flick * 0.3, -34 - tongue.h - flick);
    ctx.quadraticCurveTo(tongue.x + tongue.w / 2 + 4, -34 - tongue.h * 0.6, tongue.x + tongue.w / 2, -34);
    ctx.closePath();
    ctx.fill();
  }
  // Embers rising when stoked.
  if (stoked) {
    for (let i = 0; i < 10; i++) {
      const rise = ((t * 40 + i * 37) % 90);
      const x = Math.sin(i * 2.3 + t) * 22 * (rise / 90);
      ctx.globalAlpha = 1 - rise / 90;
      ctx.fillStyle = '#ffc46b';
      ctx.beginPath();
      ctx.arc(x, -40 - rise, 2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}

// ------------------------------------------------------------------ Bao ----
// Old Bao, the tea-seller: wide straw hat, white beard, teal robe. He reads
// by silhouette — the hat and the beard are the whole man at a glance.

function drawBao(ctx, state) {
  const t = state.time;
  const breathe = Math.sin(t * 1.4) * 2;
  ctx.save();
  ctx.translate(1075, 0);
  // Robe.
  ctx.fillStyle = '#2e7d6b';
  ctx.beginPath();
  ctx.moveTo(-72, 480);
  ctx.lineTo(-58, 330 + breathe);
  ctx.quadraticCurveTo(0, 318 + breathe, 58, 330 + breathe);
  ctx.lineTo(72, 480);
  ctx.closePath();
  ctx.fill();
  // Sash and apron fold.
  ctx.fillStyle = '#a33327';
  ctx.fillRect(-58, 396, 116, 14);
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-30, 336);
  ctx.lineTo(-22, 470);
  ctx.moveTo(30, 336);
  ctx.lineTo(22, 470);
  ctx.stroke();
  // Left arm resting on the counter, right arm holding the teapot.
  ctx.strokeStyle = '#2e7d6b';
  ctx.lineWidth = 20;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-56, 350);
  ctx.lineTo(-78, 420);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(56, 350);
  ctx.quadraticCurveTo(84, 380, 66, 408);
  ctx.stroke();
  // Hands.
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath();
  ctx.arc(-78, 424, 11, 0, Math.PI * 2);
  ctx.arc(66, 410, 11, 0, Math.PI * 2);
  ctx.fill();
  // Teapot in his right hand, steam curling off it.
  ctx.fillStyle = '#3d3d4d';
  ctx.beginPath();
  ctx.ellipse(88, 402, 20, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(104, 398);
  ctx.quadraticCurveTo(118, 392, 112, 384);
  ctx.lineTo(104, 390);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e8b64c';
  ctx.beginPath();
  ctx.arc(88, 386, 4, 0, Math.PI * 2);
  ctx.fill();
  for (let i = 0; i < 2; i++) {
    const phase = (t * 0.5 + i * 0.5) % 1;
    ctx.globalAlpha = 0.5 * (1 - phase);
    ctx.strokeStyle = '#f6e8c8';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(88 + i * 10 - 5, 382 - phase * 34);
    ctx.quadraticCurveTo(96 + Math.sin(t * 2 + i) * 6, 372 - phase * 34, 88 + i * 8, 362 - phase * 34);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  // Head and beard.
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath();
  ctx.arc(0, 292, 30, 0, Math.PI * 2);
  ctx.fill();
  // White beard, the shape of a spade.
  ctx.fillStyle = '#f2ede2';
  ctx.beginPath();
  ctx.moveTo(-26, 296);
  ctx.quadraticCurveTo(-28, 330, 0, 348);
  ctx.quadraticCurveTo(28, 330, 26, 296);
  ctx.quadraticCurveTo(0, 312, -26, 296);
  ctx.closePath();
  ctx.fill();
  // Moustache, eyes, smile.
  ctx.fillStyle = '#f2ede2';
  ellipse(ctx, -12, 300, 10, 4);
  ctx.fill();
  ellipse(ctx, 12, 300, 10, 4);
  ctx.fill();
  ctx.fillStyle = '#1c130c';
  ctx.beginPath();
  ctx.arc(-11, 286, 3, 0, Math.PI * 2);
  ctx.arc(11, 286, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#7a4a28';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 312, 7, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  // The wide straw hat.
  ctx.fillStyle = '#d9b36c';
  ctx.beginPath();
  ctx.ellipse(0, 262, 62, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-34, 262);
  ctx.quadraticCurveTo(0, 214, 34, 262);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#a33327';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-36, 258);
  ctx.quadraticCurveTo(0, 236, 36, 258);
  ctx.stroke();
  ctx.restore();
}

// ------------------------------------------------------------------ cat ----

function drawCat(ctx, state) {
  const t = state.time;
  const petted = state.flags.catPetted;
  ctx.save();
  ctx.translate(905, 452);
  // Tail, flicking when the cat is happy.
  const flick = petted ? Math.sin(t * 5) * 10 : Math.sin(t * 1.2) * 3;
  ctx.strokeStyle = '#c97e3f';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(52, 6);
  ctx.quadraticCurveTo(84, -6, 78 + flick, -30);
  ctx.stroke();
  // Curled body.
  ctx.fillStyle = '#c97e3f';
  ellipse(ctx, 0, 0, 58, 26);
  ctx.fill();
  ctx.strokeStyle = 'rgba(120, 60, 20, 0.5)';
  ctx.lineWidth = 3;
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.moveTo(i * 18 - 6, -22);
    ctx.quadraticCurveTo(i * 18, -6, i * 18 - 4, 12);
    ctx.stroke();
  }
  // Head, resting on its paws.
  ctx.fillStyle = '#c97e3f';
  ctx.beginPath();
  ctx.arc(-48, -8, 20, 0, Math.PI * 2);
  ctx.fill();
  // Ears.
  ctx.beginPath();
  ctx.moveTo(-64, -20);
  ctx.lineTo(-60, -34);
  ctx.lineTo(-50, -22);
  ctx.closePath();
  ctx.moveTo(-38, -22);
  ctx.lineTo(-34, -36);
  ctx.lineTo(-26, -22);
  ctx.closePath();
  ctx.fill();
  // Closed, content eyes and a pink nose.
  ctx.strokeStyle = '#5d2f16';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(-54, -8, 4, Math.PI * 1.1, Math.PI * 1.9);
  ctx.arc(-40, -8, 4, Math.PI * 1.1, Math.PI * 1.9);
  ctx.stroke();
  ctx.fillStyle = '#d96a6a';
  ctx.beginPath();
  ctx.moveTo(-50, -2);
  ctx.lineTo(-45, -2);
  ctx.lineTo(-47.5, 2);
  ctx.closePath();
  ctx.fill();
  // A contented "mrrp" puff when petted.
  if (petted) {
    ctx.globalAlpha = 0.8;
    ctx.fillStyle = '#f6d9a0';
    ctx.font = 'italic 15px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('mrrp.', -48, -44 + Math.sin(t * 2) * 2);
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}

// -------------------------------------------------------------- fireflies ----

function drawFireflies(ctx, state) {
  if (!state.flags.lanternLit) return;
  for (let i = 0; i < 16; i++) {
    const x = 200 + seeded(i + 210) * 880 + Math.sin(state.time * 0.6 + i * 2.1) * 36;
    const y = 130 + seeded(i + 260) * 300 + Math.cos(state.time * 0.8 + i * 1.3) * 24;
    const glow = 0.5 + 0.5 * Math.sin(state.time * 2.4 + i * 1.9);
    ctx.globalAlpha = 0.35 + 0.6 * glow;
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath();
    ctx.arc(x, y, 2.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 0.18 * glow;
    ctx.beginPath();
    ctx.arc(x, y, 8, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

// ------------------------------------------------------------ scene root ----

export function drawScene(ctx, state) {
  const t = state.time;
  drawSky(ctx, t);
  drawRooftops(ctx);
  drawStringLights(ctx, t);
  drawBackWall(ctx);
  drawSignboard(ctx, t);
  drawShutter(ctx, state);
  drawLanterns(ctx, state);
  drawCounter(ctx);
  drawCrate(ctx, state);
  drawBrazier(ctx, state);
  drawBao(ctx, state);
  drawCat(ctx, state);
  drawFireflies(ctx, state);
}
