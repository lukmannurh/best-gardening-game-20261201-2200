// Sunglow Garden — all sound is synthesised with WebAudio. One job: tiny
// pleasant blips, no audio files, no network.

let ctx = null;
let muted = false;

export function ensureAudio() {
  if (!ctx) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      ctx = new AC();
    } catch {
      ctx = null;
    }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
}

export function isMuted() {
  return muted;
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

function tone(freq, dur, type = 'sine', vol = 0.12, when = 0, slideTo = null) {
  if (muted || !ensureAudio()) return;
  const t0 = ctx.currentTime + when;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain).connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noise(dur, vol = 0.1, when = 0, freq = 1200) {
  if (muted || !ensureAudio()) return;
  const t0 = ctx.currentTime + when;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = freq;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(vol, t0);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(filter).connect(gain).connect(ctx.destination);
  src.start(t0);
}

export const sfx = {
  click() { tone(660, 0.06, 'triangle', 0.08); },
  buy() { tone(520, 0.08, 'triangle', 0.1); tone(780, 0.1, 'triangle', 0.1, 0.06); },
  plant() { tone(300, 0.12, 'sine', 0.14, 0, 180); noise(0.08, 0.05, 0, 900); },
  water() { noise(0.28, 0.12, 0, 1600); tone(420, 0.2, 'sine', 0.05, 0, 240); },
  harvest() {
    tone(523, 0.1, 'triangle', 0.12);
    tone(659, 0.1, 'triangle', 0.12, 0.07);
    tone(784, 0.16, 'triangle', 0.12, 0.14);
  },
  coin() { tone(988, 0.09, 'sine', 0.09); tone(1319, 0.14, 'sine', 0.09, 0.06); },
  weed() { tone(220, 0.1, 'square', 0.06, 0, 140); },
  error() { tone(180, 0.12, 'square', 0.07); },
  day() {
    tone(392, 0.12, 'triangle', 0.1);
    tone(523, 0.12, 'triangle', 0.1, 0.1);
    tone(659, 0.2, 'triangle', 0.1, 0.2);
  },
  rain() { noise(0.5, 0.06, 0, 900); },
  win() {
    [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.22, 'triangle', 0.11, i * 0.12));
  },
};
