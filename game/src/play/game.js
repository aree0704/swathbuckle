// The game from outside a race: which page is open, which race runs behind it, and what happens next.
import { OneShots } from '../audio/one-shots.js';
import { SoundDesk } from '../audio/sound-desk.js';
import { VillageBand } from '../audio/village-band.js';
import { CUPS } from '../fields/cups.js';
import { FIELDS, fieldById } from '../fields/all-fields.js';
import { LAST_NUMBER, fieldByNumber, todaysField } from '../fields/numbered-fields.js';
import { Controls } from '../input/controls.js';
import { PictureFinish } from '../lighting/picture-finish.js';
import { MOWERS } from '../mowers/all-mowers.js';
import { rosetteFor } from '../progress/rosettes.js';
import { SavedGame } from '../progress/saved-game.js';
import { Cup } from '../race/cup.js';
import { showCups } from '../screens/choose-cup.js';
import { showFields } from '../screens/choose-field.js';
import { showMowers } from '../screens/choose-mower.js';
import { showDrawing } from '../screens/field-drawing.js';
import { showHowToPlay } from '../screens/how-to-play.js';
import { takePortraits } from '../screens/mower-portraits.js';
import { showOptions } from '../screens/options-screen.js';
import { clearPages } from '../screens/page.js';
import { showPause } from '../screens/pause-screen.js';
import { showCupTable, showResults } from '../screens/results-screen.js';
import { showTitle } from '../screens/title-screen.js';
import { COUNTS_LINE } from './true-counts.js';
import { FrameGovernor } from './frame-governor.js';
import { RaceSession } from './race-session.js';

const SAMPLES = { high: 4, medium: 4, low: 2 };

export class Game {
  constructor(renderer) {
    this.renderer = renderer;
    this.saved = new SavedGame();
    this.desk = new SoundDesk(this.saved.options);
    this.shots = new OneShots(this.desk);
    this.band = new VillageBand(this.desk);
    this.controls = new Controls();
    this.controls.onCommand = (command, event) => this.command(command, event);
    this.governor = new FrameGovernor(() => this.resize());
    this.sound = (name) => this.shots.play(name);
    this.raceSeed = 1 + Math.floor(Math.random() * 100000);
    addEventListener('resize', () => this.resize());
    for (const kind of ['pointerdown', 'keydown']) addEventListener(kind, () => { this.desk.wake(); if (this.band.wanted && !this.band.playing) this.band.start(); });
  }

  get detail() {
    const { detail } = this.saved.options;
    return detail === 'auto' ? this.autoDetail ?? 'high' : detail;
  }

  async start() {
    await this.goHome();
    let last = performance.now();
    const loop = (now) => {
      requestAnimationFrame(loop);
      const dt = Math.min(0.5, (now - last) / 1000);
      last = now;
      if (!this.session || this.busy || this.still) return;
      this.session.frame(Math.min(dt, 0.1));
      this.band.update();
      this.governor.frame(dt);
      this.session.view.view.ease = this.governor.struggling && this.saved.options.detail === 'auto' ? 0.3 : 1;
      this.frames = (this.frames ?? 0) + 1;
    };
    requestAnimationFrame(loop);
  }

  resize() {
    const scale = Math.min(devicePixelRatio || 1, 1.5) * this.governor.scale;
    this.renderer.setPixelRatio(1);
    this.renderer.setSize(Math.round(innerWidth * scale), Math.round(innerHeight * scale), false);
    this.finish?.resize(Math.round(innerWidth * scale), Math.round(innerHeight * scale));
    this.session?.resize(innerWidth, innerHeight);
  }

  /** Clears the old race away and builds the next, behind a short notice. */
  async open(setup, notice) {
    this.busy = true;
    const cover = document.getElementById('notice');
    cover.textContent = notice;
    cover.className = 'on';
    await new Promise((done) => setTimeout(done, 60));
    this.session?.dispose();
    this.session = null;
    if (this.governor.struggling && this.saved.options.detail === 'auto') {
      this.autoDetail = this.autoDetail === 'medium' ? 'low' : 'medium';
      this.governor.struggling = false;
    }
    const samples = SAMPLES[this.detail];
    if (this.finish?.samples !== samples) { this.finish?.dispose(); this.finish = new PictureFinish(this.renderer, samples); }
    const { renderer, finish, desk, shots, controls } = this;
    this.session = new RaceSession({ renderer, finish, desk, shots, controls, options: this.saved.options, detail: this.detail, ...setup });
    this.resize();
    this.session.undrawn = this.still; // the play-test looks only when it wants to
    this.session.frame(0.001);
    this.busy = false;
    cover.className = '';
  }

  async goHome() {
    this.controls.driving = false;
    this.band.wanted = true;
    this.band.tempo = 0.92;
    this.cup = null;
    clearPages();
    if (this.session?.mode !== 'show') await this.open({ plan: fieldById('long-acre'), mode: 'show', seed: this.raceSeed }, 'Sharpening the blades');
    this.portraits ??= takePortraits(this.renderer, MOWERS);
    this.showHome();
  }

  showHome() {
    const { sound } = this;
    showTitle({
      race: () => this.pickField('race', 'Choose a field'),
      cup: () => this.pickCup(),
      trial: () => this.pickField('trial', 'Time trial: choose a field'),
      daily: () => { const plan = todaysField(); this.pickMower(`Today: ${plan.name}`, (id) => this.race(plan, 'race', id)); },
      how: () => showHowToPlay({ back: () => this.showHome(), sound }),
      options: () => this.showOptions(() => this.showHome()),
    }, { counts: COUNTS_LINE, rosettes: this.saved.rosettes, sound });
  }

  showOptions(back) {
    showOptions({ options: this.saved.options, onChange: () => { this.saved.keep(); this.desk.setLevels(); }, back, sound: this.sound });
  }

  pickField(mode, title) {
    const { sound } = this;
    const go = (plan) => this.pickMower(plan.name, (id) => this.race(plan, mode, id));
    showFields({ fields: FIELDS, saved: this.saved.data, mode, title, onPick: go, lastNumber: LAST_NUMBER, onNumber: (n) => go(fieldByNumber(n)), back: () => this.showHome(), sound });
  }

  pickCup() {
    showCups({ cups: CUPS, fieldById, done: this.saved.data.cups, sound: this.sound, back: () => this.showHome(), onPick: (plan) => this.pickMower(plan.name, (id) => {
      this.cup = new Cup(plan, MOWERS.map((m) => m.id));
      this.race(fieldById(this.cup.fieldId), 'race', id);
    }) });
  }

  pickMower(title, then) {
    const { saved, sound } = this;
    showMowers({ mowers: MOWERS, chosen: saved.data.mower, portraits: this.portraits, title: `${title}: choose your mower`, sound, back: () => this.showHome(), onPick: (id) => {
      saved.data.mower = id;
      saved.keep();
      then(id);
    } });
  }

  async race(plan, mode, mowerId) {
    this.last = { plan, mode, mowerId };
    clearPages();
    this.raceSeed++;
    const ghost = mode === 'trial' ? this.saved.data.ghosts[plan.id] ?? null : null;
    await this.open({ plan, mode, mowerId, seed: this.raceSeed, ghost, onEnd: (report) => this.finishRace(report) }, plan.name);
    this.controls.driving = true;
    this.band.tempo = 1.05;
    document.activeElement?.blur();
  }

  finishRace(report) {
    const { saved, sound, cup } = this;
    this.controls.driving = false;
    // A run alone has no place, and its times are kept apart from those of a race.
    const alone = report.mode === 'trial';
    const news = saved.recordRace(alone ? `${report.plan.id}/alone` : report.plan.id, report.time, report.bestLap, alone ? null : report.place);
    news.gaps = saved.recordGaps(report.plan.id, report.gaps.filter((g) => g.yours).map((g) => g.name));
    if (alone) {
      saved.recordTrial(report.plan.id, report.time, rosetteFor(report.time, report.par)?.colour ?? null);
      saved.recordGhost(report.plan.id, report.ghost);
    }
    const again = () => this.race(this.last.plan, this.last.mode, this.last.mowerId);
    const next = () => this.scoreCup(report);
    const results = () => showResults(report, { again, next, drawing, home: () => this.goHome() }, { news, table: Boolean(cup), last: cup?.last, sound });
    const drawing = () => {
      const { session } = this;
      session.riseAbove();
      showDrawing(session.race, session.race.you, { sound, back: () => { session.comeDown(); results(); } });
    };
    results();
  }

  scoreCup(report) {
    const { cup, sound, last } = this;
    const rows = cup.score(report.order);
    const over = cup.last;
    if (over) this.saved.recordCup(cup.plan.id, cup.placeOf(last.mowerId));
    showCupTable({ cup: cup.plan, rows, mowers: MOWERS, yours: last.mowerId, over, sound, acts: {
      home: () => this.goHome(),
      next: () => { cup.next(); this.race(fieldById(cup.fieldId), 'race', last.mowerId); },
    } });
  }

  command(command, event) {
    const { session } = this;
    if (!session || session.mode === 'show' || session.ended || this.busy) return;
    if (command === 'pause' && !session.paused) { event?.stopImmediatePropagation?.(); this.pause(); }
    else if (command === 'blur' && !session.paused) this.pause();
    else if (command === 'restart' && !session.paused) this.race(this.last.plan, this.last.mode, this.last.mowerId);
  }

  pause() {
    const { session, sound } = this;
    session.paused = true;
    this.controls.driving = false;
    const resume = () => { clearPages(); session.paused = false; this.controls.driving = true; document.activeElement?.blur(); };
    showPause({ resume, restart: () => this.race(this.last.plan, this.last.mode, this.last.mowerId), options: () => this.showOptions(() => this.pause()), quit: () => this.goHome() }, { fieldName: session.plan.name, sound });
  }
}
