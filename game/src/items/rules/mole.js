// Mole: tunnels up the lane ahead of you and leaves a run of molehills that jolt whoever drives over them.
import { hop } from '../../driving/drive.js';
import { near } from '../hits.js';

export function use(race, kart) {
  const start = race.pointAhead(kart.x, kart.z, 7, race.sideOf(kart));
  race.addThing({ kind: 'mole', owner: kart, x: start.x, z: start.z, y: kart.y, lift: 0, side: race.sideOf(kart), dug: 0, next: 0, life: 14, heading: kart.heading, hills: [] });
}

export function step(thing, race, dt) {
  thing.life -= dt;
  if (thing.dug < 11) {
    const at = race.pointAhead(thing.x, thing.z, 27 * dt + 0.6, thing.side + Math.sin(thing.dug * 0.9) * 1.6);
    thing.heading = Math.atan2(at.x - thing.x, at.z - thing.z);
    const pace = 27 * dt;
    const far = Math.hypot(at.x - thing.x, at.z - thing.z) || 1;
    thing.x += ((at.x - thing.x) / far) * pace;
    thing.z += ((at.z - thing.z) / far) * pace;
    thing.y = race.field.land.heightAt(thing.x, thing.z);
    thing.next -= dt;
    if (thing.next <= 0) {
      thing.next = 0.17;
      thing.dug++;
      thing.hills.push({ x: thing.x, z: thing.z, y: thing.y, size: 0, hit: 0 });
      race.tell('molehill', thing.owner, { x: thing.x, z: thing.z, y: thing.y });
    }
  }
  for (const hill of thing.hills) {
    hill.size = Math.min(1, hill.size + dt * 5);
    for (const kart of race.karts) {
      if (kart.grace > 0 || kart.bump > 0 || (kart === thing.owner && thing.life > 12) || !kart.grounded || !near(kart, hill, 1.25)) continue;
      kart.bump = 0.8;
      kart.vx *= 0.62;
      kart.vz *= 0.62;
      hop(kart, 3.2);
      race.tell('jolt', kart, { by: thing.owner });
    }
  }
  return thing.life > 0;
}
