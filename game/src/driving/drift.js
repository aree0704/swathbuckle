// Drifting: hop, hold the slide, and let go with a charge. Two levels, shown by the colour of the sparks.
import { hop } from './drive.js';

export const DRIFT_LEVELS = [
  { after: 0.75, boost: 0.55, colour: '#ffd23a', name: 'gold' },
  { after: 1.7, boost: 1.15, colour: '#ff5a26', name: 'red' },
];

/** Returns the turn rate while sliding, or 0 when the wheels grip. */
export function stepDrift(kart, input, race, forward, dt) {
  const { drift } = kart;
  if (input.hop && !kart.held.hop) {
    hop(kart, 2);
    race.tell('hop', kart);
  }
  kart.held.hop = input.hop;
  if (!drift.side) {
    if (input.hop && kart.grounded && Math.abs(input.steer) > 0.25 && forward > 8) {
      drift.side = Math.sign(input.steer);
      drift.charge = 0;
      drift.level = 0;
      race.tell('drift', kart);
    }
    return 0;
  }
  if (!input.hop || forward < 6 || kart.spin > 0) {
    release(kart, race, forward >= 6 && kart.spin <= 0);
    return 0;
  }
  // Fresh grass under the deck charges the slide faster: cutting a curve pays.
  drift.charge += dt * (1 + Math.min(0.6, kart.freshRate * 0.03));
  const level = drift.charge >= DRIFT_LEVELS[1].after ? 2 : drift.charge >= DRIFT_LEVELS[0].after ? 1 : 0;
  if (level > drift.level) race.tell('charge', kart, { level });
  drift.level = level;
  const into = input.steer * drift.side;
  return drift.side * (1.02 + into * 0.62);
}

function release(kart, race, earned) {
  const { drift } = kart;
  if (earned && drift.level > 0) {
    kart.boost = Math.max(kart.boost, DRIFT_LEVELS[drift.level - 1].boost);
    race.tell('driftBoost', kart, { level: drift.level });
  }
  drift.side = 0;
  drift.charge = 0;
  drift.level = 0;
}
