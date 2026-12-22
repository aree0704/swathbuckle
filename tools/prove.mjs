// Races 8 mowers on a field without drawing, and says what happened: finishing times, gaps, shares cut.
//   node tools/prove.mjs [field id ...] [--seed 1]
import { buildField } from '../game/src/fields/build-field.js';
import { FIELDS } from '../game/src/fields/all-fields.js';
import { MOWER_CARDS } from '../game/src/mowers/handling-cards.js';
import { Race } from '../game/src/race/race.js';
import { makeRivalDriver } from '../game/src/rivals/rival-driver.js';

const args = process.argv.slice(2);
const at = args.indexOf('--seed');
const seed = at < 0 ? 1 : Number(args.splice(at, 2)[1]);
const chosen = args.length ? FIELDS.filter((f) => args.includes(f.id)) : FIELDS;

for (const plan of chosen) {
  const began = Date.now();
  const field = buildField(plan);
  const race = new Race(field, MOWER_CARDS.map((mower) => ({ mower, driver: makeRivalDriver(mower, seed) })), { seed });
  const counts = {};
  while (race.phase !== 'done' && race.clock < 400) {
    race.step();
    for (const e of race.takeEvents()) counts[e.kind] = (counts[e.kind] ?? 0) + 1;
  }
  const line = race.standings().map((k) => `${k.number}:${k.finished ? k.time.toFixed(1) : `STUCK lap ${k.lap} step ${k.step}`}`).join(' ');
  console.log(`${plan.id} ${Math.round(field.length)} m, gaps ${field.gaps.map((g) => `${g.name} -${g.saves} m`).join(', ')}`);
  console.log(`  ${line}`);
  console.log(`  laps ${race.standings()[0].lapTimes.map((t) => t.toFixed(1)).join(' ')} · cut ${(race.karts.reduce((s, k) => s + race.cutMap.shareCutBy(k.number), 0) * 100).toFixed(0)}% · ${JSON.stringify(counts)} · ${Date.now() - began} ms`);
}
