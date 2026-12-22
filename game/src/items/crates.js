// Seed-packet crates on posts above the grass: drive through one and draw an item.
import { drawItem } from './item-list.js';

const ROWS = [0.12, 0.31, 0.5, 0.69, 0.9];
const SIDES = [-7.6, -2.6, 2.6, 7.6];
const BACK_AFTER = 4.5;
const REACH = 1.75;

export function placeCrates(field) {
  const { path, corridor } = field;
  const crates = [];
  for (const share of field.plan.crates ?? ROWS) {
    const i = Math.round(share * path.count) % path.count;
    for (const side of SIDES) {
      const x = path.x[i] - path.dz[i] * side;
      const z = path.z[i] + path.dx[i] * side;
      if (corridor.distanceToEdge(x, z) > -1.5) continue;
      crates.push({ x, z, y: field.land.heightAt(x, z), heading: Math.atan2(path.dx[i], path.dz[i]), away: 0, step: i, side });
    }
  }
  for (const gap of field.gaps) {
    const mid = Math.floor(gap.path.count / 2);
    const x = gap.path.x[mid];
    const z = gap.path.z[mid];
    crates.push({ x, z, y: field.land.heightAt(x, z), heading: Math.atan2(gap.path.dx[mid], gap.path.dz[mid]), away: 0, step: -1, side: 0 });
  }
  return crates;
}

export function stepCrates(race, dt) {
  for (const crate of race.crates) {
    if (crate.away > 0) {
      crate.away -= dt;
      continue;
    }
    for (const kart of race.karts) {
      if (Math.abs(kart.x - crate.x) > REACH || Math.abs(kart.z - crate.z) > REACH) continue;
      crate.away = BACK_AFTER;
      race.tell('crate', kart, { crate });
      if (!kart.item && !kart.finished) {
        kart.item = drawItem(race.random, kart.place, race.karts.length);
        kart.itemWait = 0.5;
      }
      break;
    }
  }
}
