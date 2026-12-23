// How hard are the rivals? Three plain drivers who never drift or read the field race on all twelve fields.
//   node tools/plain-driver.mjs [level] [first seed] [part of a person's name]        level: easy, fair or hard
import { buildField } from '../game/src/fields/build-field.js';
import { FIELDS } from '../game/src/fields/all-fields.js';
import { MOWER_CARDS } from '../game/src/mowers/handling-cards.js';
import { Race } from '../game/src/race/race.js';
import { makeRivalDriver } from '../game/src/rivals/rival-driver.js';

const level = process.argv[2] ?? 'fair';
const firstSeed = Number(process.argv[3] ?? 3);
const only = process.argv[4] ?? '';

/** Full throttle, eyes on a point ahead at one side of the course. `skills` says what else this person has learnt. */
function plainDriver({ side, bursts = false, items = false, follows = false, gaps = false }) {
  let lane = side;
  let cut = null;
  let along = 0;
  return (kart, race) => {
    const { input } = kart;
    // One hidden gap, on every lap: slow the first time, a road of your own after that.
    if (gaps) {
      const [gap] = race.field.gaps;
      const until = Math.round(gap.leave * race.field.path.count) - kart.step;
      if (!cut && until > 0 && until < 14) { cut = gap.path; along = 0; }
      if (cut) {
        let least = Infinity;
        for (let i = 0; i < cut.count; i++) {
          const d = Math.hypot(cut.x[i] - kart.x, cut.z[i] - kart.z);
          if (d < least) { least = d; along = i; }
        }
        if (along >= cut.count - 6 || least > 25) cut = null;
        else along = Math.min(cut.count - 1, along + 8);
      }
    }
    if (follows) lane += (shortestGrass(kart, race, lane) - lane) * 0.05;
    const aim = cut ? { x: cut.x[along], z: cut.z[along] } : race.pointAhead(kart.x, kart.z, 9, lane);
    let turn = Math.atan2(aim.x - kart.x, aim.z - kart.z) - kart.heading;
    turn = Math.atan2(Math.sin(turn), Math.cos(turn));
    input.throttle = Math.abs(turn) > 0.8 && kart.speed > 8 ? 0.2 : 1;
    input.brake = 0;
    input.steer = Math.max(-1, Math.min(1, -turn * 2.4));
    input.hop = false;
    input.boost = bursts && (kart.boosting || kart.bag > 0.9);
    input.item = items && Boolean(kart.item);
  };
}

/** Anybody can see which way the grass is short: the lane with the least crop in the next twenty metres. */
function shortestGrass(kart, race, now) {
  let best = now;
  let least = Infinity;
  for (let side = -8; side <= 8; side += 2) {
    let sum = Math.abs(side - now) * 0.09;
    for (const metres of [7, 12, 18]) {
      const at = race.pointAhead(kart.x, kart.z, metres, side);
      sum += race.cutMap.heightAt(at.x, at.z);
    }
    if (sum < least) { least = sum; best = side; }
  }
  return best;
}

const PEOPLE = {
  'throttle only': { side: 0 },
  'and bursts the bag, uses items': { side: 1.5, bursts: true, items: true },
  'and follows the cut lanes': { side: 1.5, bursts: true, items: true, follows: true },
  'and opens one gap': { side: 1.5, bursts: true, items: true, follows: true, gaps: true },
};

for (const [name, skills] of Object.entries(PEOPLE).filter(([who]) => who.includes(only))) {
  const places = FIELDS.map((plan, n) => {
    const field = buildField(plan);
    const race = new Race(field, MOWER_CARDS.map((mower, i) => ({ mower, driver: i === 0 ? plainDriver(skills) : makeRivalDriver(mower, n + firstSeed, level) })), { seed: n + firstSeed });
    race.you = race.karts[0];
    while (!race.you.finished && race.clock < 330) { race.step(); race.events.length = 0; }
    const best = Math.min(...race.karts.filter((k) => k !== race.you && k.finished).map((k) => k.time));
    return race.you.finished ? `${race.you.place}(${(race.you.time - best).toFixed(0)}s)` : '-';
  });
  console.log(`${level}, ${name}: places ${places.join(' ')}`);
}
