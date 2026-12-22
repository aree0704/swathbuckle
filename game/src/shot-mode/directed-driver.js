// For screenshots: the same rival driver, but told where to be on the course when the picture is taken.
import { clamp } from '../maths/scalars.js';

/** Wraps a rival driver. `cue(kart, race)` returns null, or {side, gap, lead, take(input)} to direct it. */
export function direct(driver, cue) {
  return (kart, race, dt) => {
    // Whoever is inside a gap drives it to the end before taking orders.
    const wish = cue(kart, race);
    const order = race.field.corridor.inGapOnly(kart.x, kart.z) || driver.mind.gap ? wish && !wish.lead && { take: wish.take } : wish;
    driver.mind.keepToCourse = Boolean(wish?.lead || wish?.side !== undefined);
    driver.mind.usualBold ??= driver.mind.bold;
    driver.mind.bold = wish?.bold ?? driver.mind.usualBold;
    if (order?.side !== undefined) {
      driver.mind.think = 1;
      driver.mind.side = order.side;
      driver.mind.gapSeen = -1;
    }
    driver(kart, race, dt);
    if (order?.lead) {
      const off = order.lead.travel + order.gap - kart.travel;
      kart.pace = clamp(1 + off * 0.05 + (order.lead.boosting ? 0.42 : 0), 0.4, 1.9);
      kart.input.boost = false;
      kart.input.item = false;
      kart.input.hop = false;
    }
    order?.take?.(kart.input, kart);
  };
}
