// Synthesized sound: no audio assets, everything is WebAudio oscillators.
let ctx = null;
function audio() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; } }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, dur, type = 'sine', gain = 0.12, slide = 0, delay = 0) {
  const ac = audio(); if (!ac) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator(), g = ac.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, t0);
  if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t0 + dur);
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t0); osc.stop(t0 + dur + 0.02);
}
function noise(dur, gain = 0.1, delay = 0) {
  const ac = audio(); if (!ac) return;
  const t0 = ac.currentTime + delay;
  const len = Math.floor(ac.sampleRate * dur);
  const buf = ac.createBuffer(1, len, ac.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource(); src.buffer = buf;
  const g = ac.createGain(); g.gain.value = gain;
  const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 1400;
  src.connect(f).connect(g).connect(ac.destination);
  src.start(t0);
}
export const sfx = {
  click: () => tone(660, 0.07, 'triangle', 0.06),
  draw: () => { noise(0.09, 0.05); tone(420, 0.08, 'triangle', 0.04, 180); },
  play: () => { tone(520, 0.12, 'triangle', 0.09, 260); noise(0.08, 0.05); },
  hit: () => { noise(0.16, 0.16); tone(150, 0.18, 'sawtooth', 0.08, -80); },
  block: () => tone(240, 0.14, 'square', 0.05, 60),
  hurt: () => { tone(200, 0.22, 'sawtooth', 0.1, -110); noise(0.12, 0.1); },
  burn: () => { noise(0.3, 0.08); tone(880, 0.25, 'sine', 0.04, -420); },
  coin: () => { tone(1180, 0.09, 'square', 0.045); tone(1560, 0.14, 'square', 0.045, 0, 0.07); },
  heal: () => { tone(523, 0.2, 'sine', 0.07); tone(784, 0.28, 'sine', 0.07, 0, 0.1); },
  death: () => { tone(320, 0.5, 'triangle', 0.1, -240); noise(0.4, 0.08); },
  win: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.34, 'triangle', 0.09, 0, i * 0.13)),
  lose: () => [392, 330, 262, 196].forEach((f, i) => tone(f, 0.4, 'triangle', 0.09, 0, i * 0.16)),
  bell: () => { tone(1046, 0.7, 'sine', 0.06); tone(1568, 0.5, 'sine', 0.03); },
};
