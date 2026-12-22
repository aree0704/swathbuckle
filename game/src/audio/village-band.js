// An original jig for a small village band: plucked tune, bass and a brushed beat, faster on the last lap.

// Two eight-bar tunes in 6/8, written as steps of the D mixolydian scale (null rests).
const SCALE = [0, 2, 4, 5, 7, 9, 10];
const TUNES = [
  [0, 2, 4, 7, 4, 2, 1, 3, 5, 8, 5, 3, 0, 2, 4, 7, 8, 9, 8, 6, 4, 5, 3, 1, 0, 2, 4, 7, 4, 2, 6, 5, 4, 3, 4, 5, 4, 2, 0, 1, 3, 1, 0, null, 0, 0, null, null],
  [7, null, 9, 11, 9, 7, 8, null, 6, 8, 6, 4, 7, 9, 11, 14, 11, 9, 8, 6, 4, 6, null, null, 7, null, 9, 11, 9, 7, 10, 9, 8, 6, 8, 9, 7, 4, 2, 3, 1, 3, 0, null, 0, 0, null, null],
];
const ROOTS = [0, 6, 0, 3, 0, 6, 3, 0];
const pitch = (step) => 293.66 * 2 ** ((SCALE[((step % 7) + 7) % 7] + 12 * Math.floor(step / 7)) / 12);

export class VillageBand {
  constructor(desk) {
    this.desk = desk;
    this.playing = false;
    this.step = 0;
    this.tempo = 1;
  }

  start() {
    this.playing = true;
    this.step = 0;
    this.next = 0;
  }

  stop() {
    this.playing = false;
  }

  /** Called every frame: writes the next fraction of a second of notes ahead of time. */
  update() {
    const { desk } = this;
    if (!this.playing || !desk.awake || desk.options.music <= 0) return;
    const { context } = desk;
    if (this.next < context.currentTime) this.next = context.currentTime + 0.05;
    while (this.next < context.currentTime + 0.22) {
      this.play(this.step, this.next);
      this.next += 0.158 / this.tempo * (this.step % 3 === 0 ? 1.08 : 0.96);
      this.step++;
    }
  }

  play(step, at) {
    const bar = Math.floor(step / 6) % 8;
    const part = Math.floor(step / 96) % 3;
    const tune = TUNES[Math.floor(step / 48) % 4 < 2 ? 0 : 1];
    const beat = step % 6;
    const line = tune[step % 48];
    if (line !== null) this.pluck(pitch(line), at, beat % 3 === 0 ? 0.2 : 0.13, 0.32, 'triangle');
    if (line !== null && part > 0 && beat % 3 === 0) this.pluck(pitch(line + 2), at, 0.07, 0.3, 'sawtooth');
    const root = ROOTS[bar];
    if (beat === 0) this.pluck(pitch(root) / 4, at, 0.36, 0.36, 'triangle');
    if (beat === 3) this.pluck(pitch(root + 4) / 4, at, 0.26, 0.3, 'triangle');
    if (beat === 2 || beat === 5) for (const third of [0, 2, 4]) this.pluck(pitch(root + third) / 2, at, 0.045, 0.12, 'sawtooth');
    this.brush(at, beat === 0 ? 0.1 : beat === 3 ? 0.13 : 0.035, beat === 3 ? 2400 : 6500);
  }

  pluck(frequency, at, loud, time, type) {
    const { context, music } = this.desk;
    const out = context.createGain();
    out.gain.setValueAtTime(loud, at);
    out.gain.exponentialRampToValueAtTime(0.0008, at + time);
    out.connect(music);
    const voice = context.createOscillator();
    voice.type = type;
    voice.frequency.value = frequency;
    voice.connect(out);
    voice.start(at);
    voice.stop(at + time);
    voice.onended = () => out.disconnect();
  }

  brush(at, loud, frequency) {
    const { context, music, noise } = this.desk;
    const out = context.createGain();
    out.gain.setValueAtTime(loud, at);
    out.gain.exponentialRampToValueAtTime(0.0008, at + 0.09);
    out.connect(music);
    const band = this.desk.filter('bandpass', frequency, 0.8, out);
    const source = context.createBufferSource();
    source.buffer = noise;
    source.connect(band);
    source.start(at, (at * 0.7) % 1.5, 0.1);
    source.onended = () => out.disconnect();
  }
}
