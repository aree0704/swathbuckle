// Smooth value noise in two dimensions, for the roll of the land and the patches of wild flowers.
import { hashCell } from './random.js';

export function smoothNoise(x, y, seed = 0) {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * fx * (fx * (fx * 6 - 15) + 10);
  const uy = fy * fy * fy * (fy * (fy * 6 - 15) + 10);
  const a = hashCell(ix, iy, seed);
  const b = hashCell(ix + 1, iy, seed);
  const c = hashCell(ix, iy + 1, seed);
  const d = hashCell(ix + 1, iy + 1, seed);
  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}

export function layeredNoise(x, y, layers = 3, seed = 0) {
  let sum = 0;
  let weight = 0.5;
  let total = 0;
  for (let i = 0; i < layers; i++) {
    sum += smoothNoise(x, y, seed + i * 17) * weight;
    total += weight;
    weight *= 0.5;
    x = x * 2.03 + 11.7;
    y = y * 2.03 - 5.3;
  }
  return sum / total;
}
