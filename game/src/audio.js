// Tiny WebAudio harbour sounds: card slap, coin bank, water release, storm rumble. No audio files.
let ctx = null;
function ac() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; } }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}
function tone(freq, dur, type, gain, slideTo) {
  const a = ac(); if (!a) return;
  const o = a.createOscillator(), g = a.createGain(), t = a.currentTime;
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur);
}
export const sfx = {
  card() { tone(320, 0.08, "triangle", 0.12, 180); },
  bank() { tone(880, 0.12, "square", 0.06); setTimeout(() => tone(1320, 0.18, "square", 0.06), 70); setTimeout(() => tone(1760, 0.22, "square", 0.05), 140); },
  release() { tone(520, 0.35, "sine", 0.1, 190); },
  storm() { tone(70, 0.7, "sawtooth", 0.09, 45); tone(110, 0.5, "triangle", 0.07, 60); },
  win() { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.25, "triangle", 0.1), i * 110)); },
  lose() { [392, 330, 262, 196].forEach((f, i) => setTimeout(() => tone(f, 0.3, "triangle", 0.1), i * 140)); },
  click() { tone(660, 0.05, "triangle", 0.07); },
};
