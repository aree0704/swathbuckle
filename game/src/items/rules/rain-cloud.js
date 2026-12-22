// Rain cloud: finds the leader and rains on the road ahead of them, so that their lane grows tall again.

export function use(race, kart) {
  const leader = race.standings()[0] === kart ? race.standings()[1] : race.standings()[0];
  race.addThing({ kind: 'rainCloud', owner: kart, target: leader, x: kart.x, z: kart.z, y: kart.y, lift: 11, life: 7.5, heading: 0, arrived: false });
}

export function step(thing, race, dt) {
  const { target } = thing;
  thing.life -= dt;
  const goal = race.pointAhead(target.x, target.z, 15, race.sideOf(target));
  const dx = goal.x - thing.x;
  const dz = goal.z - thing.z;
  const far = Math.hypot(dx, dz);
  const pace = Math.min(far, (thing.arrived ? 24 : 75) * dt);
  if (far > 0.01) {
    thing.x += (dx / far) * pace;
    thing.z += (dz / far) * pace;
  }
  thing.y = race.field.land.heightAt(thing.x, thing.z);
  if (!thing.arrived && far < 4) {
    thing.arrived = true;
    race.tell('rain', target, { by: thing.owner });
  }
  if (thing.arrived) {
    const side = race.sideOf(thing);
    const a = race.pointAhead(thing.x, thing.z, 0, side - 5);
    const b = race.pointAhead(thing.x, thing.z, 0, side + 5);
    race.cutMap.regrow(a.x, a.z, b.x, b.z, 0.9);
  }
  return thing.life > 0 && !target.finished;
}
