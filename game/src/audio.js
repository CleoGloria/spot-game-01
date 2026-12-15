// WebAudio synth: bubbly pops for finds, a soft wake-up arpeggio, a dull
// thud for wrong clicks. No audio files, everything is oscillators.

let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function ensureCtx() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.16, slideTo = null, delay = 0) {
  if (muted) return;
  const ac = ensureCtx();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const env = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  env.gain.setValueAtTime(0, t0);
  env.gain.linearRampToValueAtTime(gain, t0 + 0.012);
  env.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(env).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

// A find pops higher as the streak climbs, then the woken creature chirps.
export function soundFound(streak) {
  const base = 520 + Math.min(streak, 8) * 55;
  tone(base, 0.16, 'sine', 0.2, base * 1.8);
  tone(base * 1.5, 0.22, 'triangle', 0.14, null, 0.07);
  tone(base * 2, 0.3, 'sine', 0.1, null, 0.14);
}

export function soundWrong() {
  tone(160, 0.22, 'square', 0.07, 90);
}

export function soundHint() {
  tone(880, 0.35, 'sine', 0.1, 1320);
  tone(1320, 0.4, 'sine', 0.07, null, 0.12);
}

export function soundWin() {
  [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.42, 'triangle', 0.15, null, i * 0.11));
}

export function soundLose() {
  [392, 330, 262].forEach((f, i) => tone(f, 0.4, 'sine', 0.12, null, i * 0.16));
}

export function soundClick() {
  tone(700, 0.07, 'triangle', 0.08, 900);
}
