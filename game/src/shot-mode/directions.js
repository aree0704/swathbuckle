// Who drives where in each picture, and when the picture is taken. No drawing here, so tools can rehearse it.
import { fieldById } from '../fields/all-fields.js';
import { buildField } from '../fields/build-field.js';
import { makeSeededField } from '../fields/seeded-field.js';
import { ITEMS } from '../items/item-list.js';
import { clamp } from '../maths/scalars.js';
import { Race } from '../race/race.js';
import { makeRivalDriver } from '../rivals/rival-driver.js';
import { direct } from './directed-driver.js';

const metresTo = (race, laps, metres) => laps * race.field.path.count + metres - race.you.travel;

/** Metres to the right of the middle of a lane. */
function offTheMiddle(line, kart) {
  let least = Infinity;
  let off = 0;
  for (let i = 0; i < line.count; i++) {
    const dx = kart.x - line.x[i];
    const dz = kart.z - line.z[i];
    if (dx * dx + dz * dz >= least) continue;
    least = dx * dx + dz * dz;
    off = dz * line.dx[i] - dx * line.dz[i];
  }
  return off;
}

/** Follows you through the hidden gap you opened: up to its mouth on the course, then down the lane, `back` metres behind. */
function throughTheCut(kart, race, mine, { back, aside }) {
  const { path, gaps: [gap] } = race.field;
  const his = alongTheCut(kart, race);
  if (his < path.count * (1 + gap.leave) - 24) return { lead: { travel: mine, boosting: false }, gap: -back, side: -2 };
  return { bold: 9, take: (input) => {
    input.boost = input.item = input.hop = false;
    // Off the middle of the lane, to the side the bag throws to.
    if (race.field.corridor.inGapOnly(kart.x, kart.z)) input.steer = clamp(input.steer + (aside - offTheMiddle(gap.path, kart)) * 0.35, -1, 1);
    kart.pace = clamp(1 + (mine - back - his) * 0.07 + (race.you.boosting ? 0.42 : 0), 0.5, 1.9);
  } };
}

/** Travel round the course, but counted along the hidden gap while you are inside it. */
function alongTheCut(you, race) {
  const [gap] = race.field.gaps;
  const { corridor, path } = race.field;
  if (!corridor.inGapOnly(you.x, you.z)) return you.travel;
  let best = 0;
  let least = Infinity;
  for (let i = 0; i < gap.path.count; i++) {
    const d = (gap.path.x[i] - you.x) ** 2 + (gap.path.z[i] - you.z) ** 2;
    if (d < least) { least = d; best = i; }
  }
  return (you.lap - 1) * path.count + path.count * (gap.leave + (gap.join - gap.leave) * (best / (gap.path.count - 1)));
}

export const DIRECTIONS = {
  // You cut a road through the standing hay on lap 1. On lap 2 it brings you out in front of the pack.
  cover: {
    field: 'long-acre',
    you: 'nell',
    grid: ['quick', 'reel', 'nell', 'duke', 'unit', 'lady', 'puffin', 'damson'],
    marks: { quick: [1, 2.3], puffin: [-1.5, 6.3], reel: [-9.5, 2.4], unit: [-21.5, 4.3], lady: [-28, 5.6], damson: [-36, 4.4] },
    lanes: { quick: 4.4, reel: 3.2, duke: 4, unit: 5.4, lady: 4.6, puffin: 3, damson: 5 },
    cue(kart, race) {
      const { you } = race;
      const lap = race.field.path.count;
      const mine = alongTheCut(you, race);
      if (kart === you) {
        if (you.travel < 160) return { bold: 9 };
        if (mine < lap - 300) return null;
        const put = mine - lap;
        if (put > 8 && !race.wideGiven) { race.wideGiven = true; you.item = 'wideDeck'; you.itemWait = 0; }
        // The wide deck goes on at the mouth of the cut, the bag for its last stretch; then the slide out into the road.
        return { bold: 9, take: (input) => {
          input.boost = put > 70;
          input.item = put > 8 && you.item === 'wideDeck';
          you.pace = put < 0 && put > -200 ? 0.8 : 1;
          if (put > 110) { race.sliding = (race.sliding ?? 0) + 1; input.steer = -0.7; input.hop = true; }
        } };
      }
      if (kart.travel < 190) return { side: this.lanes[kart.mower.id] };
      if (kart.travel < lap - 300) return null;
      // One is on your tail: the road you cut is open to everybody, and it gets your bag in the face.
      if (kart.mower.id === this.tail.who) return throughTheCut(kart, race, mine, this.tail);
      // They come past while you turn off, and are behind you when you come out.
      const [gap, side] = this.marks[kart.mower.id];
      // One of them sends a mole up the lane, under the wheels of the mower in front.
      const digs = kart.mower.id === 'reel' && race.sliding > this.moleAt;
      if (digs && !race.moleGiven) { race.moleGiven = true; kart.item = 'mole'; kart.itemWait = 0; }
      return { lead: { travel: mine, boosting: false }, gap: gap + (1 - clamp((mine - lap - 10) / 115, 0, 1)) * 48, side, take: (input) => { input.item = digs; } };
    },
    tail: { who: 'duke', back: 1.6, aside: -1.7 },
    moleAt: 24,
    until: (race) => race.you.travel > race.field.path.count + 5 && alongTheCut(race.you, race) > race.field.path.count + 90,
    stop: (race) => race.sliding > 20 && race.you.freshRate > 20 && race.sideOf(race.you) > -3,
    limit: 500,
  },

  // Three lamps lit, engines running, not one blade cut.
  grid: {
    field: 'long-acre',
    you: 'nell',
    grid: ['nell', 'quick', 'reel', 'unit', 'puffin', 'duke', 'damson', 'lady'],
    until: (race) => race.clock > -2.4,
    stop: (race) => race.clock > -0.9,
    limit: 240,
  },

  // The last hundred metres: a bale dropped for the mower on your tail, and the line.
  finish: {
    field: 'long-acre',
    you: 'nell',
    grid: ['quick', 'reel', 'nell', 'duke', 'unit', 'lady', 'puffin', 'damson'],
    marks: { quick: [-4.1, 0.9], duke: [-14, 1.4], reel: [-20, 0.4], lady: [-29, -1.5], unit: [-40, -3], damson: [-48, 3], puffin: [-56, -1] },
    cue(kart, race) {
      const left = metresTo(race, 3, 3);
      if (left > 330) return null;
      if (kart !== race.you) {
        const [gap, side] = this.marks[kart.mower.id];
        return { lead: race.you, gap, side };
      }
      if (left < 60 && !race.baleGiven) { race.baleGiven = true; kart.item = 'hayBale'; kart.itemWait = 0; }
      // The bag goes in one long burst down the hill, and its last breath is kept for the line.
      return { side: 1.2, take: (input) => { input.item = left < 7.5 && left > 4; input.hop = false; input.boost = true; } };
    },
    until: (race) => metresTo(race, 3, 3) < 62,
    stop: (race) => race.you.finished && race.clock - race.you.time > 0.15,
    limit: 400,
  },

  // A look at any field, half a minute into a race: ?shot=view&field=<id or number>.
  view: {
    field: 'long-acre',
    you: 'nell',
    grid: ['quick', 'reel', 'nell', 'duke', 'unit', 'lady', 'puffin', 'damson'],
    until: (race) => race.clock > 9,
    stop: (race) => race.clock > 9.6,
    limit: 60,
  },

  // What you see while driving, on the way to the first hidden gap: ?shot=chase&field=<id or number>.
  chase: {
    field: 'long-acre',
    you: 'nell',
    grid: ['quick', 'reel', 'unit', 'lady', 'nell', 'duke', 'puffin', 'damson'],
    until: (race) => race.you.travel > race.field.gaps[0].leave * race.field.path.count - 62,
    stop: (race) => race.you.travel > race.field.gaps[0].leave * race.field.path.count - 20,
    limit: 400,
  },

  // Everybody is home, and the field is a drawing of the whole race.
  above: {
    field: 'long-acre',
    you: 'nell',
    grid: ['quick', 'reel', 'nell', 'duke', 'unit', 'lady', 'puffin', 'damson'],
    // On lap 1 you are bold enough to open every gap you meet.
    cue: (kart, race) => (race.you.finished ? null : kart === race.you && race.you.lap === 1 ? { bold: 9 } : DIRECTIONS.finish.cue(kart, race)),
    until: (race) => race.phase === 'done' || race.clock > 260,
    stop: () => true,
    limit: 2,
  },
};

// The driving view again, at the moments that have to feel right: ?shot=boosting, ?shot=drifting, ?shot=spinning.
const moment = (shows, after) => ({
  ...DIRECTIONS.chase,
  until: (race) => race.you.lap > 1 && race.sideOf(race.you) < 99 && shows(race.you),
  stop: (race) => (race.shownFor = (race.shownFor ?? 0) + 1) > after,
});
DIRECTIONS.boosting = moment((you) => you.boosting && you.bag > 0.35, 14);
DIRECTIONS.drifting = moment((you) => you.drift.level > 0, 8);
DIRECTIONS.spinning = moment((you) => you.spin > 0, 16);

// All eight items used at once on the road ahead of you, to see whether each reads: ?shot=items.
DIRECTIONS.items = {
  ...DIRECTIONS.chase,
  until: (race) => race.you.lap > 1 && metresTo(race, 2, -150) < 60,
  stop(race) {
    race.shownFor = (race.shownFor ?? 0) + 1;
    if (race.shownFor === 1) {
      const { you } = race;
      Object.keys(ITEMS).forEach((name, i) => {
        const at = race.pointAhead(you.x, you.z, 17 + Math.floor(i / 2) * 6, i % 2 ? 3.6 : -3.6);
        const user = Object.assign(Object.create(you), { x: at.x, z: at.z, y: race.field.land.heightAt(at.x, at.z) });
        ITEMS[name].use(race, name === 'wideDeck' ? you : user);
      });
    }
    return race.shownFor > 34;
  },
};

/** The race of a picture, run to a second or two before its moment. */
export function rehearse(name, seed, mowers, fieldId, watch) {
  const plan = DIRECTIONS[name];
  const field = buildField(/^\d+$/.test(fieldId ?? '') ? makeSeededField(Number(fieldId)) : fieldById(fieldId ?? plan.field));
  const race = new Race(field, plan.grid.map((id) => {
    const mower = mowers.find((m) => m.id === id);
    const driver = makeRivalDriver(mower, seed);
    return { mower, driver: plan.cue ? direct(driver, (kart, now) => plan.cue(kart, now)) : driver };
  }), { seed });
  race.you = race.karts.find((k) => k.mower.id === plan.you);
  let guard = 0;
  while (!plan.until(race) && guard++ < 24000) {
    race.step();
    watch?.(race, race.takeEvents());
    race.events.length = 0;
  }
  return { race, plan, field };
}

/** One line on where everybody stands: metres ahead of you / metres right of the centre line. */
export function describeStage(race) {
  const { you } = race;
  return {
    clock: Number(race.clock.toFixed(2)), place: you.place, lap: you.lap, kmh: Math.round(you.speed * 3.6), bag: Number(you.bag.toFixed(2)), tall: Number(you.tall.toFixed(2)), fresh: Math.round(you.freshRate), drift: you.drift.side * you.drift.level, item: you.item,
    near: race.karts.map((k) => `${k.number}:${(k.travel - you.travel).toFixed(0)}/${race.sideOf(k).toFixed(1)}`).join(' '),
  };
}
