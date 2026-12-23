// Where do the rosette times come from? Every mower runs a time trial alone on every field with the best rival at the
// wheel, first on standing grass and then on its own swath, and each time is held against the par that the game works out.
//   node tools/rosette-times.mjs [number ...]        numbers: also try these numbered fields
import { buildField } from '../game/src/fields/build-field.js';
import { mowStartingGrid } from '../game/src/fields/build-field.js';
import { FIELDS } from '../game/src/fields/all-fields.js';
import { fieldByNumber } from '../game/src/fields/numbered-fields.js';
import { CutMap } from '../game/src/grass/cut-map.js';
import { MOWER_CARDS } from '../game/src/mowers/handling-cards.js';
import { ROSETTES, parTime } from '../game/src/progress/rosettes.js';
import { GhostRecorder, mowGhostSwath } from '../game/src/race/ghost.js';
import { Race } from '../game/src/race/race.js';
import { makeRivalDriver } from '../game/src/rivals/rival-driver.js';

const plans = [...FIELDS, ...process.argv.slice(2).map((n) => fieldByNumber(Number(n)))];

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
  const show = (list) => `${Math.min(...list).toFixed(3)}–${Math.max(...list).toFixed(3)}`;
  const won = ROSETTES.map((r) => `${r.colour} ${second.filter((t) => t <= r.within).length}`).join(', ');
  console.log(`${plan.name.padEnd(16)} par ${par.toFixed(1)} s · on standing grass ${show(first)} of par · on its own swath ${show(second)} · mowers in time: ${won}`);
}
