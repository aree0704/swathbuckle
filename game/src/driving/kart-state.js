// Everything the race knows about one mower.
import { gridPlace } from '../fields/build-field.js';

export function makeKart(field, mower, place, driver) {
  const spot = gridPlace(field, place);
  const step = field.corridor.nearestStep(spot.x, spot.z);
  return {
    mower,
    number: mower.number,
    driver,
    x: spot.x,
    z: spot.z,
    y: field.land.heightAt(spot.x, spot.z),
    rise: 0,
    grounded: true,
    heading: spot.heading,
    vx: 0,
    vz: 0,
    speed: 0,
    steer: 0,
    push: 0,
    slip: 0,
    tall: 0,
    passes: 0,
    freshRate: 0,
    drift: { side: 0, charge: 0, level: 0 },
    bag: 0,
    boost: 0,
    boosting: false,
    spin: 0,
    spins: 0,
    grace: 0,
    wet: 0,
    wide: 0,
    decoy: 0,
    bump: 0,
    item: null,
    itemWait: 0,
    step,
    travel: step - field.path.count,
    lap: 1,
    lapStart: 0,
    lapTimes: [],
    finished: false,
    time: 0,
    place: place + 1,
    gridPlace: place,
    input: { throttle: 0, brake: 0, steer: 0, hop: false, boost: false, item: false },
    held: { hop: false, item: false },
    gapsUsed: new Set(),
    wallTouch: 0,
    pinned: 0,
  };
}

/** 0 at the start of a spin, 1 at the end; the body turns through it exactly once. */
export const SPIN_TIME = 1.15;
export const spinTurn = (kart) => (kart.spin > 0 ? (1 - kart.spin / SPIN_TIME) * Math.PI * 2 : 0);
