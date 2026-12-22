// Sprinkler: stands in the lane behind you and wets a wide patch where tyres let go.

const REACH = 6.5;

export function use(race, kart) {
  race.addThing({ kind: 'sprinkler', owner: kart, x: kart.x - Math.sin(kart.heading) * 3, z: kart.z - Math.cos(kart.heading) * 3, y: kart.y, lift: 0, life: 13, heading: kart.heading, reach: REACH });
}

export function step(thing, race, dt) {
  thing.life -= dt;
  if (thing.life > 12) return true;
  for (const kart of race.karts) {
    if (kart.grace > 0 || Math.hypot(kart.x - thing.x, kart.z - thing.z) > REACH) continue;
    if (kart.wet <= 0) race.tell('wet', kart, { by: thing.owner });
    kart.wet = 0.55;
  }
  return thing.life > 0;
}
