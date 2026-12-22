// A rival weighs the lanes in front of it: follow a swath and be fast, or cut standing grass and fill the bag.
import { groundSpeed } from '../driving/top-speed.js';
import { ITEMS } from '../items/item-list.js';

const LANES = [-9, -7.4, -5.8, -4.2, -2.8, -1.4, 0, 1.4, 2.8, 4.2, 5.8, 7.4, 9];
const LOOK = [4, 8, 13, 19, 26, 34];

/** The side of the course, in metres right of the centre line, that costs this driver least. */
export function chooseLine(kart, race, mind) {
  const { path, crop, corridor } = race.field;
  const limit = corridor.halfWidth - 1.7;
  const here = race.sideOf(kart);
  let best = mind.side;
  let bestCost = Infinity;
  const wantsGrass = mind.cutter * (1.1 - kart.bag) * 1.5;
  for (const lane of LANES) {
    if (Math.abs(lane) > limit) continue;
    let cost = Math.abs(lane - mind.side) * 0.018 + Math.abs(lane - mind.line) * 0.006 + (Math.abs(lane) > limit - 1.6 ? 0.08 : 0);
    let from = 0;
    for (const metres of LOOK) {
      const j = (kart.step + Math.round(metres / path.spacing)) % path.count;
      const blend = Math.min(1, metres / 15);
      const side = here + (lane - here) * blend;
      const x = path.x[j] - path.dz[j] * side;
      const z = path.z[j] + path.dx[j] * side;
      const tall = race.cutMap.heightAt(x, z);
      const passes = race.cutMap.passesAt(x, z);
      const length = (metres - from) * (1 - path.bend[j] * side);
      from = metres;
      cost += length / groundSpeed(crop, tall, passes) - tall * wantsGrass * 0.12;
    }
    cost += trafficCost(kart, race, lane) + thingCost(kart, race, lane) - crateGain(kart, race, lane);
    if (cost < bestCost) { bestCost = cost; best = lane; }
  }
  return best;
}

function trafficCost(kart, race, lane) {
  let cost = 0;
  for (const other of race.karts) {
    if (other === kart) continue;
    const ahead = other.travel - kart.travel;
    if (ahead < -3 || ahead > 13) continue;
    const off = Math.abs(race.sideOf(other) - lane);
    // Wheel to wheel there is room for one: somebody has to cut a line of their own.
    if (ahead < 3.2 && off < 2.6) { cost += (1 - off / 2.6) * 0.34; continue; }
    if (off < 2.3) cost += (1 - off / 2.3) * (kart.speed > other.speed + 0.5 ? 0.42 : 0.12) * (1 - ahead / 18);
  }
  return cost;
}

function thingCost(kart, race, lane) {
  let cost = 0;
  for (const thing of race.things) {
    if (ITEMS[thing.kind] && !['hayBale', 'mole', 'sprinkler', 'scarecrow'].includes(thing.kind)) continue;
    for (const spot of thing.hills ?? [thing]) {
      const step = race.field.corridor.nearestStep(spot.x, spot.z);
      let ahead = step - kart.step;
      if (ahead < -race.field.path.count / 2) ahead += race.field.path.count;
      if (ahead < 1 || ahead > 30) continue;
      const reach = thing.reach ?? 2.6;
      const off = Math.abs(race.sideOf(spot) - lane);
      if (off < reach) cost += (1 - off / reach) * 0.55;
    }
  }
  return cost;
}

function crateGain(kart, race, lane) {
  if (kart.item) return 0;
  let gain = 0;
  for (const crate of race.crates) {
    if (crate.step < 0 || crate.away > 1) continue;
    let ahead = crate.step - kart.step;
    if (ahead < -race.field.path.count / 2) ahead += race.field.path.count;
    if (ahead < 3 || ahead > 34) continue;
    const off = Math.abs(crate.side - lane);
    if (off < 1.6) gain = Math.max(gain, 0.55 * (1 - off / 1.6));
  }
  return gain;
}
