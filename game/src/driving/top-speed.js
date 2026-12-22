// How fast the ground lets you go: tall grass is slow, cut grass is road, rolled grass is quicker still.
import { KMH } from '../grass/crops.js';
import { clamp, mix } from '../maths/scalars.js';

/** Metres a second for a stretch: `tall` 0..1 is how much crop stands in front of the deck, `passes` how often it was cut. */
export function groundSpeed(crop, tall, passes) {
  const road = mix(crop.road, crop.rolled, clamp((passes - 1) / 2, 0, 1));
  return mix(road, crop.tall, clamp(tall, 0, 1)) * KMH;
}

/** Nobody has mown a hidden gap for years: until it is cut, its growth is thicker than the field's. */
export const thicketDrag = (tall) => mix(1, 0.7, clamp(tall, 0, 1));

/** What stands just ahead of the deck, felt at three points across it. */
export function feelGround(cutMap, kart, reach = 1.5) {
  const sin = Math.sin(kart.heading);
  const cos = Math.cos(kart.heading);
  const half = kart.mower.handling.deck * 0.36;
  let tall = 0;
  let passes = 0;
  for (const side of [-half, 0, half]) {
    const x = kart.x + sin * reach - cos * side;
    const z = kart.z + cos * reach + sin * side;
    tall += cutMap.heightAt(x, z) / 3;
    passes += cutMap.passesAt(x, z) / 3;
  }
  return { tall, passes };
}
