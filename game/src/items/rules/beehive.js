// Beehive: follows the course to the mower ahead, hums louder as it closes, and spins it once.
import { near, spinOnce } from '../hits.js';

export function use(race, kart) {
  const target = race.kartAhead(kart);
  race.addThing({ kind: 'beehive', owner: kart, target, x: kart.x + Math.sin(kart.heading) * 2.2, z: kart.z + Math.cos(kart.heading) * 2.2, y: kart.y, lift: 1.1, life: 9, speed: Math.max(23, kart.speed + 7), heading: kart.heading });
}

export function step(thing, race, dt) {
  const { target } = thing;
  thing.life -= dt;
  if (thing.life <= 0) return false;
  let aim;
  if (target && target.decoy > 0 && target.decoyAt) aim = target.decoyAt;
  else if (target && Math.hypot(target.x - thing.x, target.z - thing.z) < 16) aim = target;
  else aim = race.pointAhead(thing.x, thing.z, 9, target ? race.sideOf(target) : 0);
  const want = Math.atan2(aim.x - thing.x, aim.z - thing.z);
  let turn = want - thing.heading;
  turn = Math.atan2(Math.sin(turn), Math.cos(turn));
  thing.heading += Math.max(-4.5 * dt, Math.min(4.5 * dt, turn));
  thing.x += Math.sin(thing.heading) * thing.speed * dt;
  thing.z += Math.cos(thing.heading) * thing.speed * dt;
  thing.y = race.field.land.heightAt(thing.x, thing.z);
  if (target) target.warned = Math.max(target.warned ?? 0, Math.hypot(target.x - thing.x, target.z - thing.z) < 24 ? 0.3 : 0);
  if (aim !== target && aim === target?.decoyAt && Math.hypot(aim.x - thing.x, aim.z - thing.z) < 1.5) {
    race.tell('decoyed', target, { thing });
    return false;
  }
  for (const kart of race.karts) {
    if (kart === thing.owner || !near(kart, thing, 1.7)) continue;
    spinOnce(kart, race, thing.owner, 'beehive');
    return false;
  }
  return true;
}
