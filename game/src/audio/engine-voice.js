// Your mower's own noise: a thumping engine, whining blades that labour in tall grass, and the swish of the cut.

const TUNING = {
  nell: { idle: 34, top: 92, type: 'sawtooth', whine: 410 },
  duke: { idle: 27, top: 74, type: 'sawtooth', whine: 330 },
  reel: { idle: 46, top: 138, type: 'square', whine: 620 },
  unit: { idle: 88, top: 260, type: 'triangle', whine: 740 },
  puffin: { idle: 62, top: 150, type: 'triangle', whine: 300 },
  lady: { idle: 18, top: 46, type: 'sawtooth', whine: 260 },
  quick: { idle: 40, top: 118, type: 'square', whine: 520 },
  damson: { idle: 24, top: 70, type: 'sawtooth', whine: 360 },
};

export class EngineVoice {
  constructor(desk, mowerId) {
    this.desk = desk;
    this.tuning = TUNING[mowerId] ?? TUNING.nell;
    const { tuning } = this;
    this.out = desk.gain(0);
    const box = desk.filter('lowpass', 620, 1.1, this.out);
    this.box = box;
    this.low = desk.tone(tuning.type, tuning.idle, desk.gain(0.34, box));
    this.high = desk.tone('sawtooth', tuning.idle * 2.02, desk.gain(0.16, box));
    // The thump: a slow wobble on the loudness, once per firing.
    this.thump = desk.tone('sine', tuning.idle / 4, desk.gain(0.13, this.out.gain));
    this.whineGain = desk.gain(0, this.out);
    this.whine = desk.tone('triangle', tuning.whine, this.whineGain);
    this.cutGain = desk.gain(0);
    this.cutBand = desk.filter('bandpass', 2600, 0.8, this.cutGain);
    this.cut = desk.hiss(this.cutBand);
    this.jetGain = desk.gain(0);
    this.jet = desk.hiss(desk.filter('bandpass', 900, 0.6, this.jetGain));
    this.slideGain = desk.gain(0);
    this.slide = desk.hiss(desk.filter('bandpass', 1500, 2.2, this.slideGain));
  }

  update(kart, quiet) {
    const now = this.desk.context.currentTime;
    const set = (param, value, ease = 0.06) => param.setTargetAtTime(value, now, ease);
    const { idle, top, whine } = this.tuning;
    const pace = Math.min(1.35, Math.abs(kart.speed) / 19);
    const load = kart.tall;
    const turns = idle + (top - idle) * pace * (1 - load * 0.16) + (kart.boosting ? idle * 0.7 : 0) + kart.input.throttle * idle * 0.12;
    set(this.low.frequency, turns);
    set(this.high.frequency, turns * 2.02);
    set(this.thump.frequency, turns / 4);
    set(this.box.frequency, 420 + pace * 900 + (kart.boosting ? 900 : 0) - load * 160);
    set(this.out.gain, quiet ? 0 : 0.2 + pace * 0.08);
    // Blades scream on a clean lane and bog down in the tall.
    set(this.whine.frequency, whine * (0.72 + pace * 0.55 - load * 0.34), 0.09);
    set(this.whineGain.gain, quiet ? 0 : 0.045 + pace * 0.03);
    set(this.cutGain.gain, quiet ? 0 : Math.min(0.34, kart.freshRate * 0.012) + load * 0.05);
    set(this.cutBand.frequency, 1700 + pace * 1600 - load * 500);
    set(this.jetGain.gain, quiet ? 0 : kart.boosting ? 0.42 : 0, kart.boosting ? 0.03 : 0.16);
    set(this.slideGain.gain, quiet || !kart.drift.side ? 0 : 0.09 + kart.drift.level * 0.05);
  }

  stop() {
    for (const node of [this.low, this.high, this.thump, this.whine, this.cut, this.jet, this.slide]) node.stop();
    for (const node of [this.out, this.cutGain, this.jetGain, this.slideGain]) node.disconnect();
  }
}
