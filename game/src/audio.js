// Synthesised WebAudio sounds — no audio files. A tiny gamelan-flavoured
// palette: soft metallophone pings for plays, a wooden thock for attacks,
// a rising chime for healing and a short fanfare for victory.

let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function audio() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); }
    catch { ctx = null; }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, { type = 'sine', dur = 0.18, gain = 0.12, delay = 0, slide = 0 } = {}) {
  if (muted) return;
  const ac = audio();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t0 + dur);
  amp.gain.setValueAtTime(0, t0);
  amp.gain.linearRampToValueAtTime(gain, t0 + 0.012);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noise({ dur = 0.12, gain = 0.1, delay = 0, freq = 900 } = {}) {
  if (muted) return;
  const ac = audio();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const buffer = ac.createBuffer(1, ac.sampleRate * dur, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = freq;
  const amp = ac.createGain();
  amp.gain.value = gain;
  src.connect(filter).connect(amp).connect(ac.destination);
  src.start(t0);
}

// Pelog-ish scale degrees for the metallophone pings.
const SCALE = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];

export const sfx = {
  draw() { noise({ dur: 0.09, gain: 0.05, freq: 2400 }); },
  play() { tone(SCALE[2], { type: 'triangle', dur: 0.28, gain: 0.14 }); tone(SCALE[4], { type: 'sine', dur: 0.34, gain: 0.08, delay: 0.05 }); },
  spell() { tone(SCALE[1], { type: 'triangle', dur: 0.3, gain: 0.12, slide: 320 }); tone(SCALE[5], { dur: 0.36, gain: 0.08, delay: 0.09 }); },
  attack() { noise({ dur: 0.13, gain: 0.16, freq: 480 }); tone(140, { type: 'triangle', dur: 0.16, gain: 0.16, slide: -60 }); },
  hurt() { tone(220, { type: 'sawtooth', dur: 0.18, gain: 0.07, slide: -110 }); },
  death() { tone(392, { type: 'triangle', dur: 0.4, gain: 0.11, slide: -240 }); noise({ dur: 0.22, gain: 0.07, freq: 700 }); },
  heal() { [0, 2, 4].forEach((d, i) => tone(SCALE[d], { dur: 0.34, gain: 0.09, delay: i * 0.09 })); },
  turn() { tone(SCALE[0], { type: 'triangle', dur: 0.22, gain: 0.1 }); },
  error() { tone(196, { type: 'square', dur: 0.14, gain: 0.05 }); },
  win() { [0, 1, 2, 4, 5, 4, 5].forEach((d, i) => tone(SCALE[d], { type: 'triangle', dur: 0.42, gain: 0.13, delay: i * 0.14 })); },
  lose() { [4, 2, 1, 0].forEach((d, i) => tone(SCALE[d] / 2, { type: 'triangle', dur: 0.5, gain: 0.12, delay: i * 0.2 })); },
};
