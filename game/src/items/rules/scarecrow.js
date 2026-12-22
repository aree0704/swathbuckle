// Scarecrow: planted where you were. For a few seconds bees go for it instead of you, and rivals swerve round it.
import { near } from '../hits.js';

const STANDS = 9;

export function use(race, kart) {
  const at = { x: kart.x - Math.sin(kart.heading) * 2.6, z: kart.z - Math.cos(kart.heading) * 2.6 };
  kart.decoy = STANDS;
  kart.decoyAt = at;
  race.addThing({ kind: 'scarecrow', owner: kart, ...at, y: kart.y, lift: 0, life: STANDS, heading: kart.heading + Math.PI, solid: true });
}

export function step(thing, race, dt) {
  thing.life -= dt;
  for (const kart of race.karts) {
    if (kart === thing.owner || kart.grace > 0 || kart.bump > 0 || !near(kart, thing, 1.4)) continue;
    kart.bump = 0.7;
    kart.vx *= 0.6;
    kart.vz *= 0.6;
    race.tell('jolt', kart, { by: thing.owner });
    thing.life = 0;
  }
  return thing.life > 0;
}
