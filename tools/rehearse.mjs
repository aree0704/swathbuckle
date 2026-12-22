// Rehearses a picture's race without drawing it and prints where everybody stands when it would be taken.
//   node tools/rehearse.mjs cover [seed ...]
// It runs in the browser that takes the pictures: the sines of two JavaScript engines differ in the last digit,
// and after nine thousand steps that is a different race.
import { openBrowser } from './browser.mjs';

const [name, ...seeds] = process.argv.slice(2);
const browser = await openBrowser({ width: 320, height: 200 });
try {
  const page = await browser.newPage(320, 200);
  await page.go(`${browser.origin}/styles/look.css`);
  for (const seed of seeds.length ? seeds.map(Number) : [1]) {
    console.log(await page.evaluate(`(async () => {
      const { MOWER_CARDS } = await import('/src/mowers/handling-cards.js');
      const { describeStage, rehearse } = await import('/src/shot-mode/directions.js');
      const log = [];
      const note = (now, events) => { for (const e of events) if (e.kart === now.you && ['crate', 'use', 'spin'].includes(e.kind)) log.push(e.kind + '@' + now.you.travel + (e.item ? '=' + e.item : '')); };
      const { race, plan } = rehearse('${name}', ${seed}, MOWER_CARDS, undefined, note);
      let steps = 0;
      while (!plan.stop(race) && steps++ < plan.limit) { race.step(); note(race, race.takeEvents()); }
      const spun = race.karts.filter((k) => k.spin > 0).map((k) => k.mower.name);
      return 'seed ${seed} after ' + steps + ' steps, spinning now: ' + (spun.join(', ') || 'nobody') + ' ' + JSON.stringify(describeStage(race)) + ' ' + log.slice(-4).join(' ');
    })()`));
  }
} finally {
  await browser.close();
}
