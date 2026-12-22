// Seed bomb: lobbed up the course; where it lands the crop stands tall again right across the lane.

export function use(race, kart) {
  const ahead = race.kartAhead(kart);
  const gap = ahead ? Math.min(60, Math.max(18, (ahead.travel - kart.travel) + 14)) : 30;
  const goal = race.pointAhead(kart.x, kart.z, gap, ahead ? race.sideOf(ahead) : race.sideOf(kart));
  race.addThing({ kind: 'seedBomb', owner: kart, x: kart.x, z: kart.z, y: kart.y, from: { x: kart.x, z: kart.z }, goal, flight: 0, time: 0.95, lift: 1.5, heading: kart.heading, life: 5 });
}

export function step(thing, race, dt) {
  thing.flight += dt / thing.time;
  const t = Math.min(1, thing.flight);
  thing.x = thing.from.x + (thing.goal.x - thing.from.x) * t;
  thing.z = thing.from.z + (thing.goal.z - thing.from.z) * t;
  thing.y = race.field.land.heightAt(thing.x, thing.z);
  thing.lift = 1.5 + Math.sin(Math.PI * t) * 9 - t * 1.4;
  if (t < 1) return true;
  const side = race.sideOf(thing);
  for (let m = -5; m <= 9; m += 2) {
    const a = race.pointAhead(thing.x, thing.z, m, side - 6);
    const b = race.pointAhead(thing.x, thing.z, m, side + 6);
    race.cutMap.regrow(a.x, a.z, b.x, b.z, 1.5);
  }
  race.tell('regrow', thing.owner, { x: thing.x, z: thing.z, y: thing.y });
  return false;
}
