// A hit spins a mower exactly once, then leaves it alone for a moment.
import { SPIN_TIME } from '../driving/kart-state.js';

const GRACE = 2.2;

/** Spins `kart` once. Returns false when it is already spinning, in its grace, or shielded. */
export function spinOnce(kart, race, by, item) {
  if (kart.spin > 0 || kart.grace > 0 || kart.finished) return false;
  kart.spin = SPIN_TIME;
  kart.spins++;
  kart.grace = SPIN_TIME + GRACE;
  kart.boost = 0;
  kart.drift.side = 0;
  kart.drift.level = 0;
  race.tell('spin', kart, { by, item });
  return true;
}

export function stepHitTimers(kart, dt) {
  for (const name of ['spin', 'grace', 'wet', 'wide', 'decoy', 'bump']) kart[name] = Math.max(0, kart[name] - dt);
}

export const near = (kart, thing, reach) => Math.hypot(kart.x - thing.x, kart.z - thing.z) < reach && Math.abs(kart.y - thing.y) < 2.2;
