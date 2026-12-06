// The Last Lantern — audio: every sound is synthesised live with WebAudio.
// No sound files are shipped, so the game loads nothing over the network and
// nothing at all until the player first clicks (browsers demand a gesture).

let audioContext = null;
let muted = false;

function context() {
  if (audioContext) return audioContext;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  audioContext = new AC();
  return audioContext;
}

// Call from the first pointer or key gesture so the context is allowed.
export function unlockAudio() {
  const ctx = context();
  if (ctx && ctx.state === 'suspended') void ctx.resume();
}

function tone(freq, dur, type, gain, when = 0, slideTo = null) {
  if (muted) return;
  const ctx = context();
  if (!ctx) return;
  const t0 = ctx.currentTime + when;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo !== null) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  amp.gain.setValueAtTime(0.0001, t0);
  amp.gain.exponentialRampToValueAtTime(gain, t0 + 0.012);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp);
  amp.connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noise(dur, gain, filterFreq, when = 0) {
  if (muted) return;
  const ctx = context();
  if (!ctx) return;
  const t0 = ctx.currentTime + when;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = filterFreq;
  filter.Q.value = 0.8;
  const amp = ctx.createGain();
  amp.gain.setValueAtTime(gain, t0);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(filter);
  filter.connect(amp);
  amp.connect(ctx.destination);
  src.start(t0);
  src.stop(t0 + dur);
}

export function playSound(name) {
  try {
    switch (name) {
      case 'click': tone(660, 0.07, 'triangle', 0.12); break;
      case 'talk': tone(520, 0.09, 'sine', 0.1); tone(392, 0.12, 'sine', 0.08, 0.07); break;
      case 'pickup': tone(880, 0.08, 'sine', 0.12); tone(1174, 0.14, 'sine', 0.1, 0.07); break;
      case 'unlock': tone(330, 0.1, 'square', 0.06); tone(495, 0.16, 'square', 0.06, 0.09); break;
      case 'rattle': noise(0.12, 0.14, 900); noise(0.1, 0.1, 700, 0.08); break;
      case 'spark': noise(0.16, 0.2, 3200); tone(1800, 0.1, 'sawtooth', 0.05, 0, 900); break;
      case 'fizzle': noise(0.5, 0.16, 2400); tone(300, 0.4, 'sine', 0.05, 0.05, 140); break;
      case 'whoosh': noise(0.7, 0.2, 500); tone(180, 0.6, 'sine', 0.08, 0, 320); break;
      case 'dry': noise(0.4, 0.1, 1800); tone(740, 0.12, 'sine', 0.08, 0.2); break;
      case 'fan': noise(0.35, 0.1, 1200); break;
      case 'thunk': tone(120, 0.16, 'sine', 0.2, 0, 70); noise(0.08, 0.14, 300); break;
      case 'creak': tone(220, 0.35, 'sawtooth', 0.04, 0, 160); break;
      case 'purr': tone(90, 0.5, 'sine', 0.12, 0, 110); tone(95, 0.5, 'sine', 0.1, 0.15, 115); break;
      case 'ignite': {
        noise(0.9, 0.16, 700);
        tone(523, 0.5, 'sine', 0.1, 0.05);
        tone(659, 0.5, 'sine', 0.1, 0.18);
        tone(784, 0.8, 'sine', 0.12, 0.32);
        tone(1046, 0.9, 'sine', 0.08, 0.48);
        break;
      }
      default: tone(440, 0.06, 'triangle', 0.08);
    }
  } catch {
    // Sound is garnish: a browser without audio still plays the game.
  }
}

export function toggleMute() {
  muted = !muted;
  return muted;
}
