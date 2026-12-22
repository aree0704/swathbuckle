// Every mower cuts wherever it drives. Drifting swings the deck wider; the wide deck doubles it.
import { fillBag } from '../bag/clippings-bag.js';

export function mowBehind(kart, race, dt) {
  const x = kart.x + Math.sin(kart.heading) * 0.35;
  const z = kart.z + Math.cos(kart.heading) * 0.35;
  const last = kart.deckAt ?? { x, z };
  kart.deckAt = { x, z };
  if (!kart.grounded || race.phase === 'ready') {
    kart.freshRate *= 0.9;
    return;
  }
  const width = kart.mower.handling.deck * (kart.drift.side ? 1.3 : 1) * (kart.wide > 0 ? 2.1 : 1);
  const passNumber = 1 + ((kart.lap * 8 + kart.number) % 254);
  const stripe = Math.floor((race.sideOf(kart) + 40) / 2.4) % 2;
  const fresh = race.cutMap.mow(last.x, last.z, x, z, width / 2, kart.number, passNumber, stripe);
  if (kart.mower.handling.roller) race.cutMap.mow(last.x, last.z, x, z, width / 2, kart.number, passNumber === 254 ? 1 : passNumber + 1, stripe);
  fillBag(kart, fresh, race.field.crop, dt);
  kart.cutArea = (kart.cutArea ?? 0) + fresh;
}
