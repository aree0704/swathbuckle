// Who drives where in each picture, and when the picture is taken. No drawing here, so tools can rehearse it.
import { fieldById } from '../fields/all-fields.js';
import { buildField } from '../fields/build-field.js';
import { makeSeededField } from '../fields/seeded-field.js';
import { ITEMS } from '../items/item-list.js';
import { Race } from '../race/race.js';
import { makeRivalDriver } from '../rivals/rival-driver.js';
import { direct } from './directed-driver.js';

const COVER_AT = -84;
const metresTo = (race, laps, metres) => laps * race.field.path.count + metres - race.you.travel;

export const DIRECTIONS = {
  cover: {
    field: 'long-acre',
    you: 'nell',
    grid: ['quick', 'reel', 'nell', 'duke', 'unit', 'lady', 'puffin', 'damson'],
    marks: { duke: [7, 1.9], lady: [2, 6], unit: [-16, 2], quick: [-21, 0], damson: [-26, 1], reel: [-31, 2], puffin: [-37, 1] },
    cue(kart, race) {
      const left = metresTo(race, 2, COVER_AT);
      // On lap 1 most of the field takes one line down this straight: the lane you see is theirs.
      const first = metresTo(race, 1, COVER_AT);
      if (first < 190 && first > -110) return { side: { duke: 2.5, lady: 5.4, puffin: 0.3, damson: -0.9, reel: 3.2, unit: 0.6 }[kart.mower.id] ?? 1.5 };
      if (left > 420) return kart === race.you ? { take: (input) => { input.item = input.item && left > 560; } } : null;
      if (left > 185 && kart === race.you) return { side: -2.6, take: (input) => { input.item = false; } };
      if (kart !== race.you) {
        const [gap, side] = this.marks[kart.mower.id];
        const outside = Math.abs(side) > 5;
        return { lead: race.you, gap: outside && left < 45 ? gap + 12 : gap, side: outside && left > 32 ? 2 : side };
      }
      if (left > 15) return { side: 1.5, take: (input) => { input.boost = false; input.hop = false; input.item = false; } };
      return { side: -7, take: (input) => { input.hop = true; input.steer = race.sideOf(kart) > -1.6 ? -0.95 : 1; input.boost = false; input.item = false; } };
    },
    until: (race) => metresTo(race, 2, COVER_AT) < 34,
    // The picture waits until the slide has been throwing fresh clippings for most of a second.
    stop(race) {
      if (race.you.freshRate > 7 && race.you.drift.side && race.sideOf(race.you) < -3) race.throwing = (race.throwing ?? 0) + 1;
      return race.throwing > 26 || (race.throwing > 3 && race.sideOf(race.you) < -6.1);
    },
    limit: 240,
  },

  // Three lamps lit, engines running, not one blade cut.
  grid: {
    field: 'long-acre',
    you: 'nell',
    grid: ['quick', 'reel', 'unit', 'lady', 'damson', 'puffin', 'duke', 'nell'],
    until: (race) => race.clock > -2.4,
    stop: (race) => race.clock > -0.9,
    limit: 240,
  },

  // The last hundred metres: a bale dropped for the mower on your tail, and the line.
  finish: {
    field: 'long-acre',
    you: 'nell',
    grid: ['quick', 'reel', 'nell', 'duke', 'unit', 'lady', 'puffin', 'damson'],
    marks: { quick: [-4.2, 1.7], duke: [-14, -0.6], reel: [-21, 4], lady: [-29, -1.5], unit: [-40, -3], damson: [-48, 3], puffin: [-56, -1] },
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
