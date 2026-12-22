// The race itself: a fixed step that drives, mows, hits and counts, with no drawing in it at all.
import { keepInside, shoveApart } from '../driving/bumping.js';
import { driveKart } from '../driving/drive.js';
import { makeKart } from '../driving/kart-state.js';
import { mowBehind } from '../driving/mow-behind.js';
import { mowStartingGrid } from '../fields/build-field.js';
import { CutMap } from '../grass/cut-map.js';
import { placeCrates, stepCrates } from '../items/crates.js';
import { stepHitTimers } from '../items/hits.js';
import { ITEMS } from '../items/item-list.js';
import { makeRandom } from '../maths/random.js';
import { sideOfPath } from '../maths/smooth-path.js';
import { makeGapBook, watchGaps } from './gap-watch.js';
import { countLaps } from './laps.js';
import { sortPlaces } from './places.js';

export const STEP = 1 / 60;
export const LIGHTS = 3.4;

export class Race {
  /** entries: [{mower, driver}] in grid order; a driver is a function (kart, race, dt) that fills kart.input. */
  constructor(field, entries, { laps = 3, seed = 1, cutMap = null, items = true } = {}) {
    this.field = field;
    this.laps = laps;
    this.random = makeRandom(seed * 7919 + 13);
    this.cutMap = cutMap ?? new CutMap(field.corridor, field.crop.cuts);
    if (!cutMap) mowStartingGrid(field, this.cutMap);
    this.karts = entries.map((entry, place) => makeKart(field, entry.mower, place, entry.driver));
    this.order = [...this.karts];
    this.crates = items ? placeCrates(field) : [];
    this.gapBook = makeGapBook(field);
    this.things = [];
    this.events = [];
    this.phase = 'ready';
    this.clock = -LIGHTS;
    this.ticks = 0;
  }

  step() {
    const dt = STEP;
    this.clock += dt;
    this.ticks++;
    if (this.phase === 'ready' && this.clock >= 0) {
      this.phase = 'racing';
      this.tell('go', null);
    }
    for (const kart of this.karts) {
      kart.driver(kart, this, dt);
      if (kart.warned > 0) kart.warned -= dt;
      driveKart(kart, this, dt);
      keepInside(kart, this, dt);
    }
    shoveApart(this.karts, this);
    for (const kart of this.karts) {
      mowBehind(kart, this, dt);
      stepHitTimers(kart, dt);
      if (this.phase !== 'ready') this.useItem(kart, dt);
      countLaps(kart, this);
    }
    if (this.ticks % 6 === 0) watchGaps(this);
    stepCrates(this, dt);
    this.things = this.things.filter((thing) => ITEMS[thing.kind].step(thing, this, dt));
    sortPlaces(this);
    if (this.phase === 'racing' && this.karts.every((k) => k.finished)) this.phase = 'done';
  }

  useItem(kart, dt) {
    kart.itemWait = Math.max(0, kart.itemWait - dt);
    const pressed = kart.input.item && !kart.held.item;
    kart.held.item = kart.input.item;
    if (!pressed || !kart.item || kart.itemWait > 0 || kart.spin > 0) return;
    const { item } = kart;
    kart.item = null;
    ITEMS[item].use(this, kart);
    this.tell('use', kart, { item });
  }

  addThing(thing) {
    this.things.push(thing);
  }

  tell(kind, kart, more = {}) {
    this.events.push({ kind, kart, at: this.clock, ...more });
  }

  takeEvents() {
    const list = this.events;
    this.events = [];
    return list;
  }

  standings() {
    return this.order;
  }

  kartAhead(kart) {
    const i = this.order.indexOf(kart);
    return i > 0 ? this.order[i - 1] : null;
  }

  /** Metres to the right of the centre line. */
  sideOf(point) {
    const i = this.field.corridor.nearestStep(point.x, point.z);
    return i < 0 ? 0 : sideOfPath(this.field.path, i, point.x, point.z);
  }

  /** A point `metres` further round the course from (x, z), `side` metres right of the centre line. */
  pointAhead(x, z, metres, side) {
    const { path, corridor } = this.field;
    const i = Math.max(0, corridor.nearestStep(x, z));
    const j = (i + Math.round(metres / path.spacing) + path.count * 2) % path.count;
    const limit = corridor.halfWidth - 1.5;
    const s = Math.max(-limit, Math.min(limit, side));
    return { x: path.x[j] - path.dz[j] * s, z: path.z[j] + path.dx[j] * s };
  }
}
