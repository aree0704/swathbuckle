// Hay bale: rolls off your tail and sits in the lane. The first mower into it spins once and the bale bursts.
import { near, spinOnce } from '../hits.js';

export function use(race, kart) {
  race.addThing({ kind: 'hayBale', owner: kart, x: kart.x - Math.sin(kart.heading) * 3, z: kart.z - Math.cos(kart.heading) * 3, y: kart.y, lift: 0, life: 40, armed: 0.35, heading: kart.heading, solid: true });
}

export function step(thing, race, dt) {
  thing.life -= dt;
  thing.armed -= dt;
  if (thing.life <= 0) return false;
  for (const kart of race.karts) {
    if ((kart === thing.owner && thing.life > 38.5) || thing.armed > 0 || !near(kart, thing, 1.75)) continue;
    spinOnce(kart, race, thing.owner, 'hayBale');
    race.tell('baleBurst', kart, { thing });
    return false;
  }
  return true;
}
