// Cozy, gentle Web Audio sound effects. No external files or requests.
// Respects the mute toggle and stays silent if audio is unavailable.

let ctx = null;
let muted = false;

function audio() {
  if (muted || typeof window === 'undefined') return null;
  const Ctor = window.AudioContext || window.webkitAudioContext;
  if (!Ctor) return null;
  if (!ctx) ctx = new Ctor();
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
}

function tone(freq, endFreq, duration, type = 'sine', gain = 0.08, delay = 0) {
  const c = audio();
  if (!c) return;
  const t = c.currentTime + delay;
  const osc = c.createOscillator();
  const vol = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (endFreq !== freq) osc.frequency.exponentialRampToValueAtTime(endFreq, t + duration);
  vol.gain.setValueAtTime(0.0001, t);
  vol.gain.linearRampToValueAtTime(gain, t + 0.015);
  vol.gain.exponentialRampToValueAtTime(0.0001, t + duration);
  osc.connect(vol);
  vol.connect(c.destination);
  osc.start(t);
  osc.stop(t + duration + 0.02);
}

export function isMuted() {
  return muted;
}

export function setMuted(next) {
  muted = Boolean(next);
  return muted;
}

export function playBuild(type = 'house') {
  if (type === 'park') {
    tone(440, 660, 0.14, 'triangle', 0.07);
    tone(660, 880, 0.16, 'sine', 0.05, 0.05);
  } else if (type === 'factory') {
    tone(190, 140, 0.14, 'triangle', 0.07);
    tone(260, 320, 0.1, 'sine', 0.04, 0.05);
  } else if (type === 'road') {
    tone(280, 340, 0.08, 'sine', 0.06);
  } else if (type === 'clear') {
    tone(300, 150, 0.12, 'triangle', 0.06);
  } else {
    tone(360, 520, 0.11, 'triangle', 0.075);
  }
}

export function playUndo() {
  tone(420, 300, 0.09, 'sine', 0.05);
}

export function playTurn() {
  tone(523.25, 523.25, 0.14, 'sine', 0.06, 0);
  tone(659.25, 659.25, 0.16, 'sine', 0.06, 0.09);
  tone(783.99, 783.99, 0.24, 'sine', 0.055, 0.18);
}

export function playWin() {
  [523.25, 659.25, 783.99, 1046.5].forEach((note, i) => {
    tone(note, note, 0.26, 'triangle', 0.065, i * 0.1);
  });
}

// A very quiet wind: looping filtered noise whose loudness slowly rises and falls.
// Started only after a click (the game start), and faded out whenever it should be silent.
let wind = null;

export function setWind(level) {
  if (level > 0) {
    const c = audio();
    if (!c) { setWind(0); return; }
    if (!wind) {
      const len = c.sampleRate * 2;
      const buf = c.createBuffer(1, len, c.sampleRate);
      const data = buf.getChannelData(0);
      let last = 0;
      for (let i = 0; i < len; i++) {
        last = (last + 0.02 * (((i * 7919) % 2003) / 1001.5 - 1)) / 1.02; // soft, deterministic rumble
        data[i] = last * 3;
      }
      const src = c.createBufferSource();
      src.buffer = buf;
      src.loop = true;
      const filter = c.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 520;
      filter.Q.value = 0.6;
      const gain = c.createGain();
      gain.gain.value = 0;
      const lfo = c.createOscillator(); // slow swell, about one breath every 11 seconds
      lfo.frequency.value = 0.09;
      const depth = c.createGain();
      depth.gain.value = 0.35;
      const swell = c.createGain();
      swell.gain.value = 0.65;
      lfo.connect(depth);
      depth.connect(swell.gain);
      src.connect(filter);
      filter.connect(swell);
      swell.connect(gain);
      gain.connect(c.destination);
      src.start();
      lfo.start();
      wind = { src, lfo, gain };
    }
    wind.gain.gain.setTargetAtTime(level, c.currentTime, 0.8);
  } else if (wind) {
    const c = ctx;
    wind.gain.gain.setTargetAtTime(0, c.currentTime, 0.15);
    const old = wind;
    wind = null;
    setTimeout(() => { try { old.src.stop(); old.lfo.stop(); } catch { /* already stopped */ } }, 900);
  }
}
