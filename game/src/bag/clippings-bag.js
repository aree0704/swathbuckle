// The clippings bag is the boost: cutting fresh grass fills it, and bursting it throws you forward.

export const FULL_BAG_SQUARE_METRES = 95;
const BURST_PER_SECOND = 0.3;

/** Adds what the deck has just cut, in square metres. */
export function fillBag(kart, freshArea, crop, dt) {
  kart.freshRate += (freshArea / dt - kart.freshRate) * Math.min(1, dt * 8);
  if (freshArea <= 0) return;
  const room = FULL_BAG_SQUARE_METRES * kart.mower.handling.bag;
  kart.bag = Math.min(1, kart.bag + (freshArea * crop.bag) / room);
}

/** Holding boost empties the bag; a drift's charge boosts for free. */
export function spendBag(kart, input, race, dt) {
  const was = kart.boosting;
  kart.boosting = false;
  if (kart.boost > 0) {
    kart.boost -= dt;
    kart.boosting = true;
  }
  if (input.boost && kart.bag > 0 && (was || kart.bag > 0.06)) {
    kart.bag = Math.max(0, kart.bag - BURST_PER_SECOND * dt);
    kart.boosting = true;
    kart.bursting = true;
  } else kart.bursting = false;
  if (kart.boosting && !was) race.tell('burst', kart);
}
