// Rehearses a picture's race without drawing it and prints where everybody stands when it would be taken.
//   node tools/rehearse.mjs cover [seed ...]
import { MOWER_CARDS } from '../game/src/mowers/handling-cards.js';
import { describeStage, rehearse } from '../game/src/shot-mode/directions.js';

const [name, ...seeds] = process.argv.slice(2);
for (const seed of seeds.length ? seeds.map(Number) : [1]) {
  const log = [];
  const { race, plan } = rehearse(name, seed, MOWER_CARDS, undefined, (now, events) => {
    for (const e of events) if (e.kart === now.you && ['crate', 'use', 'spin', 'lap'].includes(e.kind)) log.push(`${e.kind}@${now.you.travel}${e.item ? `=${e.item}` : ''}/${now.you.item}`);
  });
  console.log(log.slice(-12).join(' '));
  let steps = 0;
  while (!plan.stop(race) && steps++ < plan.limit) race.step();
  console.log(`seed ${seed} after ${steps} steps`, JSON.stringify(describeStage(race)));
}
