// Efectos de sonido sintetizados con Web Audio: no necesitan ficheros.

let ctx: AudioContext | undefined;

function audio(): AudioContext | undefined {
  if (typeof AudioContext === 'undefined') return undefined;
  ctx ??= new AudioContext();
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

function tone(freq: number, start: number, dur: number, type: OscillatorType = 'sine', gain = 0.18) {
  const a = audio();
  if (!a) return;
  const t0 = a.currentTime + start;
  const osc = a.createOscillator();
  const g = a.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(gain, t0 + 0.02);
  g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  osc.connect(g).connect(a.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

export const sfx = {
  /** Pulsación de tecla: un "pop" corto cuya nota cambia con la tecla. */
  key(seed = 0) {
    const notes = [523, 587, 659, 698, 784, 880, 988];
    tone(notes[Math.abs(seed) % notes.length], 0, 0.18, 'triangle', 0.15);
  },
  count(n: number) {
    tone(440 + n * 40, 0, 0.15, 'triangle', 0.16);
  },
  right() {
    [523, 659, 784].forEach((f, i) => tone(f, i * 0.09, 0.25, 'triangle'));
  },
  wrong() {
    tone(330, 0, 0.18, 'sine', 0.12);
    tone(262, 0.14, 0.25, 'sine', 0.12);
  },
  win() {
    [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, i * 0.12, 0.3, 'triangle'));
  },
};
