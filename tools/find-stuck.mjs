// Follows the mower that never finishes a field and says where it stands and what it is trying to do.
//   node tools/find-stuck.mjs <number or id> [seed]
import { fieldById } from '../game/src/fields/all-fields.js';
import { buildField } from '../game/src/fields/build-field.js';
import { makeSeededField } from '../game/src/fields/seeded-field.js';
import { MOWER_CARDS } from '../game/src/mowers/handling-cards.js';
import { Race } from '../game/src/race/race.js';
import { makeRivalDriver } from '../game/src/rivals/rival-driver.js';

const [id, seedText] = process.argv.slice(2);
const numbered = /^\d+$/.test(id);
const seed = Number(seedText ?? (numbered ? id : 1));
const field = buildField(numbered ? makeSeededField(Number(id)) : fieldById(id));
const drivers = MOWER_CARDS.map((mower) => makeRivalDriver(mower, seed));
const race = new Race(field, MOWER_CARDS.map((mower, i) => ({ mower, driver: drivers[i] })), { seed });
while (race.phase !== 'done' && race.clock < 330) { race.step(); race.events.length = 0; }
race.karts.forEach((kart, i) => {
  if (kart.finished) return;
  console.log(kart.mower.id, 'lap', kart.lap, 'step', kart.step, 'of', field.path.count, 'travel', kart.travel, 'side', race.sideOf(kart).toFixed(1), 'edge', field.corridor.distanceToEdge(kart.x, kart.z).toFixed(2), 'gap', drivers[i].mind.gap?.name ?? '-', 'along', drivers[i].mind.along, 'gapOnly', field.corridor.inGapOnly(kart.x, kart.z));
  for (let n = 0; n < 5; n++) {
    for (let k = 0; k < 90; k++) race.step();
    console.log(' ', kart.x.toFixed(1), kart.z.toFixed(1), 'heading', kart.heading.toFixed(2), 'speed', kart.speed.toFixed(1), JSON.stringify(kart.input), 'stuck', drivers[i].mind.stuck.toFixed(1), 'back', drivers[i].mind.back.toFixed(1), 'step', kart.step);
  }
});
