// Who drives where in each picture, and when the picture is taken. No drawing here, so tools can rehearse it.
import { fieldById } from '../fields/all-fields.js';
import { buildField } from '../fields/build-field.js';
import { Race } from '../race/race.js';
import { makeRivalDriver } from '../rivals/rival-driver.js';
import { direct } from './directed-driver.js';

const COVER_AT = -54;
const metresTo = (race, laps, metres) => laps * race.field.path.count + metres - race.you.travel;

export const DIRECTIONS = {
  cover: {
    field: 'long-acre',
    you: 'nell',
    grid: ['quick', 'reel', 'nell', 'duke', 'unit', 'lady', 'puffin', 'damson'],
    marks: { duke: [8.5, 1.5], lady: [7, 6.6], quick: [24, 2], unit: [-14, 2], damson: [-20, 0], reel: [-26, 2], puffin: [-32, 1] },
    cue(kart, race) {
      const left = metresTo(race, 2, COVER_AT);
      if (left > 420) return null;
      if (kart !== race.you) {
        const [gap, side] = this.marks[kart.mower.id];
        const outside = Math.abs(side) > 5;
        return { lead: race.you, gap: outside && left < 45 ? gap + 12 : gap, side: outside && left > 32 ? 2 : side };
      }
      if (left > 21) return { side: left > 70 ? 2.6 : 0.4, take: (input) => { input.boost = false; input.hop = false; input.item = false; } };
      return { side: -7, take: (input) => { input.hop = true; input.steer = left > 9 ? -0.95 : 0.1; input.boost = false; input.item = false; } };
    },
    until: (race) => metresTo(race, 2, COVER_AT) < 34,
    stop: (race) => race.sideOf(race.you) < -3.1 && race.you.freshRate > 8,
    limit: 240,
  },
};

/** The race of a picture, run to a second or two before its moment. */
export function rehearse(name, seed, mowers, fieldId) {
  const plan = DIRECTIONS[name];
  const field = buildField(fieldById(fieldId ?? plan.field));
  const race = new Race(field, plan.grid.map((id) => {
    const mower = mowers.find((m) => m.id === id);
    const driver = makeRivalDriver(mower, seed);
    return { mower, driver: plan.cue ? direct(driver, (kart, now) => plan.cue(kart, now)) : driver };
  }), { seed });
  race.you = race.karts.find((k) => k.mower.id === plan.you);
  let guard = 0;
  while (!plan.until(race) && guard++ < 24000) {
    race.step();
    race.takeEvents();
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
