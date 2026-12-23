// Where do the rosette times come from? Every mower runs a time trial alone on every field with the best rival at the
// wheel, first on standing grass and then on its own swath, and each time is held against the par that the game works out.
//   node tools/rosette-times.mjs [number ...]        numbers: also try these numbered fields
//   node tools/rosette-times.mjs 1-200               a range: is the red rosette within reach on every one of them?
import { buildField } from '../game/src/fields/build-field.js';
import { mowStartingGrid } from '../game/src/fields/build-field.js';
import { FIELDS } from '../game/src/fields/all-fields.js';
import { fieldByNumber } from '../game/src/fields/numbered-fields.js';
import { LEFT_OUT } from '../game/src/fields/proven-numbers.js';
import { CutMap } from '../game/src/grass/cut-map.js';
import { MOWER_CARDS } from '../game/src/mowers/handling-cards.js';
import { ROSETTES, parTime } from '../game/src/progress/rosettes.js';
import { GhostRecorder, mowGhostSwath } from '../game/src/race/ghost.js';
import { Race } from '../game/src/race/race.js';
import { makeRivalDriver } from '../game/src/rivals/rival-driver.js';

// A range such as 1-200 tries only those numbered fields and prints only the ones where nobody wins the red rosette.
const range = process.argv[2]?.match(/^(\d+)-(\d+)$/);
const numbers = range ? Array.from({ length: range[2] - range[1] + 1 }, (_, i) => Number(range[1]) + i).filter((n) => !LEFT_OUT.includes(n)) : process.argv.slice(2).map(Number);
const plans = [...(range ? [] : FIELDS), ...numbers.map((n) => fieldByNumber(n))];
let withoutRed = 0;

/** One run alone. Returns the time and the recording, whose swath the next run finds already cut. */
function runAlone(field, mower, ghost) {
  let cutMap = null;
  if (ghost) {
    cutMap = new CutMap(field.corridor, field.crop.cuts);
    mowStartingGrid(field, cutMap);
    mowGhostSwath(ghost, mower, cutMap);
  }
  const race = new Race(field, [{ mower, driver: makeRivalDriver(mower, 5, 'hard') }], { seed: 5, laps: 3, cutMap, items: false });
  const [you] = race.karts;
  const recorder = new GhostRecorder(mower.id);
  while (!you.finished && race.clock < 330) {
    race.step();
    race.events.length = 0;
    if (race.phase === 'racing' && !you.finished) recorder.step(you);
  }
  return { time: you.finished ? you.time : Infinity, ghost: recorder.finish(you.time, 3) };
}

for (const plan of plans) {
  const field = buildField(plan);
  const par = parTime(plan, field.length);
  const first = [];
  const second = [];
  for (const mower of MOWER_CARDS) {
    const run = runAlone(field, mower, null);
    first.push(run.time / par);
    second.push(runAlone(field, mower, run.ghost).time / par);
  }
  const red = second.some((t) => t <= ROSETTES[0].within);
  if (!red) withoutRed++;
  if (range && red) continue;
  const show = (list) => `${Math.min(...list).toFixed(3)}–${Math.max(...list).toFixed(3)}`;
  const won = ROSETTES.map((r) => `${r.colour} ${second.filter((t) => t <= r.within).length}`).join(', ');
  console.log(`${plan.name.padEnd(16)} ${plan.crop.padEnd(10)} par ${par.toFixed(1)} s · on standing grass ${show(first)} of par · on its own swath ${show(second)} · mowers in time: ${won}`);
}
console.log(`${plans.length} fields tried, ${plans.length - withoutRed} have a red rosette that at least one mower wins`);
