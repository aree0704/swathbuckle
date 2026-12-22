// The mixing desk: one audio context, a sounds channel, a music channel, and shared noise to carve sounds from.

export class SoundDesk {
  constructor(options) {
    this.options = options;
    this.context = null;
  }

  /** Browsers only allow sound after a press, so the desk wakes on the first one. */
  wake() {
    if (this.context) { if (this.context.state === 'suspended') this.context.resume(); return; }
    const Context = window.AudioContext ?? window.webkitAudioContext;
    if (!Context) return;
    this.context = new Context();
    const squash = this.context.createDynamicsCompressor();
    squash.threshold.value = -16;
    squash.ratio.value = 5;
    squash.connect(this.context.destination);
    this.sounds = this.context.createGain();
    this.music = this.context.createGain();
    this.sounds.connect(squash);
    this.music.connect(squash);
    this.noise = this.makeNoise(2);
    this.setLevels();
  }

  get awake() { return this.context?.state === 'running'; }

  setLevels() {
    if (!this.context) return;
    const now = this.context.currentTime;
    this.sounds.gain.setTargetAtTime(this.options.sounds, now, 0.05);
    this.music.gain.setTargetAtTime(this.options.music * 0.95, now, 0.1);
  }

  makeNoise(seconds) {
    const { sampleRate } = this.context;
    const buffer = this.context.createBuffer(1, sampleRate * seconds, sampleRate);
    const out = buffer.getChannelData(0);
    let state = 12345;
    for (let i = 0; i < out.length; i++) {
      state = (state * 1103515245 + 12345) & 0x7fffffff;
      out[i] = state / 0x3fffffff - 1;
    }
    return buffer;
  }

  gain(value, to) {
    const node = this.context.createGain();
    node.gain.value = value;
    node.connect(to ?? this.sounds);
    return node;
  }

  filter(type, frequency, q, to) {
    const node = this.context.createBiquadFilter();
    node.type = type;
    node.frequency.value = frequency;
    node.Q.value = q;
    node.connect(to);
    return node;
  }

  tone(type, frequency, to) {
    const node = this.context.createOscillator();
    node.type = type;
    node.frequency.value = frequency;
    node.connect(to);
    node.start();
    return node;
  }

  hiss(to) {
    const node = this.context.createBufferSource();
    node.buffer = this.noise;
    node.loop = true;
    node.connect(to);
    node.start();
    return node;
  }
}
