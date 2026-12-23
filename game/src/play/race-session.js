// One race on screen, from the lights to the results: steps it, films it, scores it, sounds it.
import * as THREE from 'three';
import { RaceSounds } from '../audio/race-sounds.js';
import { RisingCamera, viewFromAbove } from '../camera/above-camera.js';
import { ChaseCamera } from '../camera/chase-camera.js';
import { ShowCamera, circleYou, sweepTheGrid } from '../camera/show-camera.js';
import { buildField } from '../fields/build-field.js';
import { mowStartingGrid } from '../fields/build-field.js';
import { CutMap } from '../grass/cut-map.js';
import { BigWord } from '../hud/big-word.js';
import { RaceHud } from '../hud/race-hud.js';
import { RaceNews } from '../hud/race-news.js';
import { makeYourDriver } from '../input/your-driver.js';
import { MOWERS, mowerById } from '../mowers/all-mowers.js';
import { ROSETTES, parTime } from '../progress/rosettes.js';
import { drawBetween, rememberPlaces } from '../race/between-steps.js';
import { DRAWING_FOCUS, DrawingView } from '../race/drawing-view.js';
import { GhostRecorder, mowGhostSwath } from '../race/ghost.js';
import { GhostView } from '../race/ghost-view.js';
import { RaceView } from '../race/race-view.js';
import { Race, STEP } from '../race/race.js';
import { makeRivalDriver } from '../rivals/rival-driver.js';
import { clockText } from '../screens/page.js';

const YOUR_GRID_PLACE = 5;
const RESULTS_AFTER = 3.6;

export class RaceSession {
  /** mode: 'race' (seven rivals), 'trial' (you and your ghost) or 'show' (all rivals, behind the menus). */
  constructor({ renderer, finish, desk, shots, controls, options, plan, mode, mowerId, seed = 1, laps = 3, detail = 'high', ghost = null, onEnd = () => {} }) {
    Object.assign(this, { renderer, finish, desk, controls, options, mode, onEnd, plan });
    this.field = buildField(plan);
    const cutMap = ghost ? this.fieldWithSwath(ghost) : null;
    this.race = new Race(this.field, this.entries(mowerId, seed), { seed, laps, cutMap, items: mode !== 'trial' });
    this.race.you = mode === 'show' ? null : this.race.karts.find((k) => k.mower.id === mowerId);
    this.view = new RaceView(renderer, this.race, detail);
    this.camera = new THREE.PerspectiveCamera(56, 1, 0.12, 6500);
    this.owed = 0;
    this.paused = false;
    this.sinceFinish = 0;
    if (mode === 'show') {
      this.show = new ShowCamera();
      for (let i = 0; i < 700; i++) this.race.step();
      this.race.takeEvents();
      return;
    }
    this.chase = new ChaseCamera(1);
    this.hud = new RaceHud(document.getElementById('race-panels'));
    this.word = new BigWord(this.hud.root);
    this.news = new RaceNews(this.hud, this.word, this.race);
    this.sounds = new RaceSounds(desk, shots, this.race);
    if (mode === 'trial') {
      this.recorder = new GhostRecorder(mowerId);
      if (ghost) this.ghostView = new GhostView(ghost, mowerById(ghost.mower), this.view.scene, this.field.land);
      const red = clockText(parTime(plan, this.field.length) * ROSETTES[0].within);
      this.hud.messages.say(ghost ? `Still cut. Red rosette: ${red}` : 'Cut a road for your next run', '#c9f27a', 4);
    }
  }

  fieldWithSwath(ghost) {
    const cutMap = new CutMap(this.field.corridor, this.field.crop.cuts);
    mowStartingGrid(this.field, cutMap);
    this.openedByGhost = mowGhostSwath(ghost, mowerById(ghost.mower), cutMap);
    return cutMap;
  }

  entries(mowerId, seed) {
    const { mode, options, controls } = this;
    const rival = (mower) => ({ mower, driver: makeRivalDriver(mower, seed, options.level) });
    if (mode === 'show') return MOWERS.map(rival);
    const you = mowerById(mowerId);
    const yours = { mower: you, driver: makeYourDriver(you, controls, seed) };
    if (mode === 'trial') return [yours];
    const others = MOWERS.filter((m) => m !== you);
    // A different front row every race, and you always start with somebody to chase.
    const first = seed % others.length;
    const grid = [...others.slice(first), ...others.slice(0, first)].map(rival);
    grid.splice(YOUR_GRID_PLACE, 0, yours);
    return grid;
  }

  resize(width, height) {
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    if (this.chase) {
      this.chase.eye.aspect = width / height;
      this.chase.eye.updateProjectionMatrix();
    }
  }

  frame(dt) {
    const { race } = this;
    if (!this.paused) {
      this.owed = Math.min(0.12, this.owed + dt);
      while (this.owed >= STEP) {
        this.owed -= STEP;
        this.stepOnce();
      }
    }
    const shown = this.paused ? 0 : dt;
    if (!this.undrawn) drawBetween(race.karts, this.owed / STEP, () => this.draw(shown));
    if (!this.paused && race.you?.finished) {
      this.sinceFinish += dt;
      if (this.sinceFinish > RESULTS_AFTER && !this.ended) {
        this.ended = true;
        this.hud.root.classList.add('off');
        this.onEnd(this.report());
      }
    }
  }

  stepOnce() {
    const { race } = this;
    rememberPlaces(race.karts);
    race.step();
    const events = race.takeEvents();
    this.view.hear(events);
    if (this.mode === 'show') return;
    if (this.recorder && race.phase === 'racing' && !race.you.finished) this.recorder.step(race.you);
    this.news.countDown();
    this.news.hear(events);
    this.sounds.hear(events);
    this.feel(events);
  }

  /** What the picture itself does when something hits you. */
  feel(events) {
    const { you } = this.race;
    for (const { kind, kart, hard = 1, other } of events) {
      if (kart !== you && other !== you) continue;
      if (!this.options.shake) continue;
      if (kind === 'wall' || kind === 'knock') this.chase.jolt(0.35 + hard * 0.4);
      if (kind === 'spin' || kind === 'jolt') this.chase.jolt(0.95);
      if (kind === 'thud') this.chase.jolt(0.42);
      if (kind === 'land') this.chase.jolt(0.3 + hard * 0.3);
      if (kind === 'finish') this.view.effects.confetti(you.x, you.y + 3, you.z, 260, 12);
    }
  }

  draw(dt) {
    const { race, camera, view } = this;
    const { you } = race;
    let lead = you;
    if (this.show) {
      this.show.follow(camera, race, dt);
      lead = null;
    } else {
      this.chase.follow(you, this.field.land, Math.max(dt, 0.0001), { lookBack: this.controls.lookBack && !you.finished, karts: race.karts });
      const swept = race.phase === 'ready' && sweepTheGrid(camera, race, this.chase);
      if (this.rising) this.rising.follow(camera, dt);
      else if (you.finished && this.sinceFinish > 0.7) circleYou(camera, race, this.sinceFinish);
      else if (!swept) {
        camera.position.copy(this.chase.eye.position);
        camera.quaternion.copy(this.chase.eye.quaternion);
        camera.fov = this.chase.eye.fov;
        camera.updateProjectionMatrix();
      }
      this.hud.root.classList.toggle('sweeping', Boolean(swept));
      this.hud.update(race, you, dt);
      this.word.update(dt);
      this.sounds.update(dt, this.paused || this.ended);
      this.ghostView?.update(race.clock, dt);
    }
    camera.updateMatrixWorld();
    view.advance(dt, camera, this.rising ? null : lead);
    view.prepare(camera, this.rising ? DRAWING_FOCUS : you ?? race.order[this.show.pick % race.order.length]);
    this.finish.render(view.scene, camera, you?.boosting ? 1.15 : 0);
  }

  /** After the finish: up over the field, to see what everybody cut. */
  riseAbove() {
    const from = viewFromAbove(this.field, this.camera.aspect);
    this.rising = new RisingCamera(this.camera, from);
    this.drawing = new DrawingView(this.view, this.race, this.race.you, from);
  }

  comeDown() {
    this.drawing?.close();
    this.rising = this.drawing = null;
  }

  report() {
    const { race, field } = this;
    const { you } = race;
    return {
      mode: this.mode, plan: this.plan, place: you.place, time: you.time, lapTimes: you.lapTimes, bestLap: Math.min(...you.lapTimes),
      order: race.order.map((k) => k.mower.id),
      rows: race.order.map((k) => ({ id: k.mower.id, name: k.mower.name, number: k.number, colour: k.mower.colour, time: k.finished ? k.time : null, share: race.cutMap.shareCutBy(k.number), you: k === you })),
      gaps: race.gapBook.map((page) => ({ name: page.gap.name, saves: page.gap.saves, by: page.openedBy?.mower.name ?? null, yours: page.openedBy === you, lap: page.openedLap, uses: page.uses })),
      par: parTime(this.plan, field.length), spins: you.spins, share: race.cutMap.shareCutBy(you.number), length: field.length,
      ghost: this.recorder?.finish(you.time, race.laps),
    };
  }

  dispose() {
    this.sounds?.stop();
    this.comeDown();
    this.view.dispose();
    if (this.hud) { this.hud.root.className = ''; this.hud.root.innerHTML = ''; }
  }
}
