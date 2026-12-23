// Where one farm ends and the next begins: the same sums as the ground shader does, so hedges stand on the painted lines.

const fract = (v) => v - Math.floor(v);

export function hash21(x, y) {
  let a = fract(x * 0.1031);
  let b = fract(y * 0.1031);
  let c = a;
  const d = a * (b + 33.33) + b * (c + 33.33) + c * (a + 33.33);
  a += d;
  b += d;
  c += d;
  return fract((a + b) * c);
}

export function valueNoise(x, y) {
  const i = Math.floor(x);
  const j = Math.floor(y);
  let u = x - i;
  let v = y - j;
  u = u * u * (3 - 2 * u);
  v = v * v * (3 - 2 * v);
  const low = hash21(i, j) * (1 - u) + hash21(i + 1, j) * u;
  const high = hash21(i, j + 1) * (1 - u) + hash21(i + 1, j + 1) * u;
  return low * (1 - v) + high * v;
}

export const FARM = { wide: 118, deep: 92, warp: 70, split: 0.55 };

const warpX = (x, z) => x + valueNoise(x * 0.006, z * 0.006) * FARM.warp;
const warpZ = (x, z) => z + valueNoise(x * 0.006 + 40, z * 0.006 + 40) * FARM.warp;

/** Walks every farm border within `reach` metres and calls visit(x, z, turn) each `step` metres. */
export function walkBorders(reach, step, visit) {
  const lines = Math.ceil((reach + FARM.warp) / FARM.deep) + 1;
  for (let k = -lines; k <= lines; k++) {
    for (let run = -reach; run <= reach; run += step) {
      alongColumn(k, run, step, visit);
      alongColumn(k + 0.5, run, step, visit);
      alongRow(k, run, step, visit);
    }
  }
}

function alongColumn(k, z, step, visit) {
  const x = solve((x0) => FARM.wide * k - (warpX(x0, z) - x0));
  // Only some farms are split down the middle.
  if (k % 1 && hash21(Math.floor(k) + 3, Math.floor(warpZ(x, z) / FARM.deep) + 3) <= FARM.split) return;
  const next = solve((x0) => FARM.wide * k - (warpX(x0, z + step) - x0));
  visit(x, z, Math.atan2(next - x, step));
}

function alongRow(k, x, step, visit) {
  const z = solve((z0) => FARM.deep * k - (warpZ(x, z0) - z0));
  const next = solve((z0) => FARM.deep * k - (warpZ(x + step, z0) - z0));
  visit(x, z, Math.atan2(step, next - z));
}

function solve(better) {
  let v = 0;
  for (let i = 0; i < 18; i++) v = better(v);
  return v;
}
