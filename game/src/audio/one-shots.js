// Short sounds, each built on the spot from a tone or a burst of noise.

export class OneShots {
  constructor(desk) {
    this.desk = desk;
  }

  /** A note that slides from one pitch to another and fades. */
  note({ from, to = from, time = 0.2, loud = 0.3, type = 'triangle', wait = 0 }) {
    const { desk } = this;
    if (!desk.awake) return;
    const at = desk.context.currentTime + wait;
    const out = desk.gain(0);
    const voice = desk.context.createOscillator();
    voice.type = type;
    voice.frequency.setValueAtTime(from, at);
    voice.frequency.exponentialRampToValueAtTime(Math.max(20, to), at + time);
    out.gain.setValueAtTime(0, at);
    out.gain.linearRampToValueAtTime(loud, at + 0.008);
    out.gain.exponentialRampToValueAtTime(0.001, at + time);
    voice.connect(out);
    voice.start(at);
    voice.stop(at + time + 0.03);
    voice.onended = () => out.disconnect();
  }

  /** A burst of filtered noise: thuds, swishes, straw, spray. */
  puff({ from, to = from, time = 0.2, loud = 0.4, q = 1, type = 'bandpass', wait = 0 }) {
    const { desk } = this;
    if (!desk.awake) return;
    const at = desk.context.currentTime + wait;
    const out = desk.gain(0);
    const band = desk.filter(type, from, q, out);
    band.frequency.setValueAtTime(from, at);
    band.frequency.exponentialRampToValueAtTime(Math.max(30, to), at + time);
    out.gain.setValueAtTime(loud, at);
    out.gain.exponentialRampToValueAtTime(0.001, at + time);
    const source = desk.context.createBufferSource();
    source.buffer = desk.noise;
    source.connect(band);
    source.start(at, (at * 0.37) % 1.4, time + 0.05);
    source.onended = () => out.disconnect();
  }

  play(name, loud = 1) {
    SHOTS[name]?.(this, loud);
  }
}

const SHOTS = {
  thud(s, v) { s.puff({ from: 240, to: 70, time: 0.24, loud: 0.8 * v, type: 'lowpass' }); s.puff({ from: 3200, to: 1100, time: 0.3, loud: 0.22 * v }); },
  wall(s, v) { s.note({ from: 130, to: 48, time: 0.2, loud: 0.5 * v }); s.puff({ from: 900, to: 260, time: 0.24, loud: 0.5 * v }); },
  knock(s, v) { s.note({ from: 320, to: 120, time: 0.1, loud: 0.3 * v, type: 'square' }); s.puff({ from: 1400, to: 500, time: 0.1, loud: 0.3 * v }); },
  hop(s, v) { s.note({ from: 190, to: 330, time: 0.09, loud: 0.12 * v }); },
  land(s, v) { s.puff({ from: 190, to: 60, time: 0.22, loud: 0.6 * v, type: 'lowpass' }); },
  charge1(s) { s.note({ from: 620, to: 930, time: 0.14, loud: 0.2 }); },
  charge2(s) { s.note({ from: 830, to: 1460, time: 0.2, loud: 0.24 }); s.note({ from: 1240, to: 1860, time: 0.2, loud: 0.12, wait: 0.05 }); },
  burst(s) { s.puff({ from: 300, to: 2600, time: 0.35, loud: 0.65 }); s.note({ from: 90, to: 210, time: 0.3, loud: 0.3, type: 'sawtooth' }); },
  crate(s) { [660, 880, 1320].forEach((from, i) => s.note({ from, time: 0.13, loud: 0.2, wait: i * 0.055 })); s.puff({ from: 2600, to: 900, time: 0.12, loud: 0.25 }); },
  use(s) { s.note({ from: 420, to: 760, time: 0.16, loud: 0.24, type: 'square' }); },
  spin(s) { s.note({ from: 820, to: 130, time: 0.85, loud: 0.3, type: 'sawtooth' }); s.puff({ from: 1800, to: 300, time: 0.6, loud: 0.4 }); },
  warn(s) { s.note({ from: 330, to: 350, time: 0.12, loud: 0.22, type: 'sawtooth' }); s.note({ from: 340, to: 320, time: 0.12, loud: 0.22, type: 'sawtooth', wait: 0.14 }); },
  straw(s, v) { s.puff({ from: 3400, to: 700, time: 0.4, loud: 0.55 * v, q: 0.6 }); },
  regrow(s, v) { s.puff({ from: 500, to: 3800, time: 0.7, loud: 0.35 * v, q: 0.7 }); s.note({ from: 220, to: 660, time: 0.6, loud: 0.12 * v }); },
  splash(s, v) { s.puff({ from: 2400, to: 700, time: 0.35, loud: 0.4 * v, q: 0.5 }); },
  rain(s, v) { s.puff({ from: 5200, to: 3600, time: 1.3, loud: 0.25 * v, q: 0.4 }); s.note({ from: 70, to: 40, time: 0.8, loud: 0.4 * v }); },
  light(s) { s.note({ from: 523, time: 0.22, loud: 0.3, type: 'square' }); },
  go(s) { s.note({ from: 1046, time: 0.6, loud: 0.3, type: 'square' }); s.note({ from: 1568, time: 0.5, loud: 0.12, type: 'square' }); },
  lap(s) { [784, 988, 1175].forEach((from, i) => s.note({ from, time: 0.2, loud: 0.22, wait: i * 0.09 })); },
  gap(s) { [523, 784, 1046, 1568].forEach((from, i) => s.note({ from, time: 0.24, loud: 0.2, wait: i * 0.07 })); },
  win(s) { [[523, 0], [659, 0.13], [784, 0.26], [1046, 0.42], [784, 0.62], [1046, 0.75]].forEach(([from, wait]) => { s.note({ from, time: 0.42, loud: 0.26, wait, type: 'square' }); s.note({ from: from / 2, time: 0.42, loud: 0.2, wait }); }); },
  done(s) { [[784, 0], [659, 0.15], [523, 0.32]].forEach(([from, wait]) => s.note({ from, time: 0.4, loud: 0.25, wait })); },
  menu(s) { s.note({ from: 540, to: 600, time: 0.05, loud: 0.12 }); },
  choose(s) { s.note({ from: 600, to: 900, time: 0.1, loud: 0.18 }); s.puff({ from: 2200, to: 900, time: 0.08, loud: 0.15 }); },
};
