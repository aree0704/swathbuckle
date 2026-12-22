// Races 8 mowers on every numbered field without drawing, and keeps only the fields that hold up:
// everybody finishes, nobody wins by a mile, and a hidden gap was opened and beats the long way once it is cut.
//   node tools/prove-numbers.mjs [from] [to] [--write]     --write saves the list the game uses
import { writeFileSync } from 'node:fs';
import { availableParallelism } from 'node:os';
import { fileURLToPath } from 'node:url';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { buildField } from '../game/src/fields/build-field.js';
import { makeSeededField } from '../game/src/fields/seeded-field.js';
import { MOWER_CARDS } from '../game/src/mowers/handling-cards.js';
import { Race } from '../game/src/race/race.js';
import { makeRivalDriver } from '../game/src/rivals/rival-driver.js';
import { gapSaving } from '../game/src/rivals/weigh-gap.js';

function prove(number) {
  const field = buildField(makeSeededField(number));
  if (!field.gaps.length) return { number, why: 'no gap' };
  const race = new Race(field, MOWER_CARDS.map((mower) => ({ mower, driver: makeRivalDriver(mower, number) })), { seed: number });
  while (race.phase !== 'done' && race.clock < 330) { race.step(); race.events.length = 0; }
  const late = race.karts.filter((k) => !k.finished).length;
  if (late) return { number, why: `${late} never finished` };
  const times = race.order.map((k) => k.time);
  if (times[7] - times[0] > 40) return { number, why: 'spread out' };
  const paid = race.gapBook.filter((page) => page.openedBy && gapSaving(page.gap, race) > 0.2).length;
  if (!paid) return { number, why: 'no gap paid' };
  return { number, time: times[0], spread: times[7] - times[0], paid };
}

if (isMainThread) {
  const args = process.argv.slice(2);
  const [from = 1, to = 60] = args.filter((a) => /^\d+$/.test(a)).map(Number);
  const began = Date.now();
  const hands = Math.max(1, Math.min(5, availableParallelism() - 1));
  const results = (await Promise.all(Array.from({ length: hands }, (_, hand) => new Promise((done, fail) => {
    const worker = new Worker(fileURLToPath(import.meta.url), { workerData: { from, to, hand, hands } });
    worker.on('message', done);
    worker.on('error', fail);
  })))).flat().sort((a, b) => a.number - b.number);
  const good = results.filter((r) => !r.why);
  const reasons = {};
  for (const r of results) if (r.why) (reasons[r.why] ??= []).push(r.number);
  console.log(`${good.length} of ${results.length} fields hold up · winners ${Math.min(...good.map((r) => r.time)).toFixed(0)}-${Math.max(...good.map((r) => r.time)).toFixed(0)} s · ${((Date.now() - began) / 1000).toFixed(0)} s of work`);
  console.log(JSON.stringify(reasons).slice(0, 900));
  if (args.includes('--write')) {
    const lines = [];
    for (let i = 0; i < good.length; i += 25) lines.push(`  ${good.slice(i, i + 25).map((r) => r.number).join(', ')},`);
    writeFileSync(fileURLToPath(new URL('../game/src/fields/proven-numbers.js', import.meta.url)), `// Written by tools/prove-numbers.mjs: 8 mowers raced each of these to the finish and opened a gap that pays.\nexport const PROVEN_NUMBERS = [\n${lines.join('\n')}\n];\n`);
  }
} else {
  const { from, to, hand, hands } = workerData;
  const list = [];
  for (let n = from + hand; n <= to; n += hands) list.push(prove(n));
  parentPort.postMessage(list);
}
