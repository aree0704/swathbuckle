// The lie of the land: a height for every point, from a short list of hills, dips and ramps.
import { layeredNoise } from '../maths/noise.js';
import { clamp, mix, smoothstep } from '../maths/scalars.js';

export const FIELD_SIZE = 320;
const GRID = 641;

/** Height of the open country, before any ramp is laid on the course. */
export function countryHeight(land, x, z) {
  let y = 0;
  for (const part of land) y += LAND_PARTS[part.kind](part, x, z);
  const far = smoothstep(150, 700, Math.hypot(x, z));
  if (far > 0) y += far * (layeredNoise(x * 0.0023 + 4, z * 0.0023 - 7, 3, 91) * 120 - 34);
  return y;
}

const LAND_PARTS = {
  // A slope that climbs from a foot line: `toward` is the uphill direction.
  hillside(p, x, z) {
    const along = (x - p.foot[0]) * p.toward[0] + (z - p.foot[1]) * p.toward[1];
    const across = -(x - p.foot[0]) * p.toward[1] + (z - p.foot[1]) * p.toward[0];
    const wave = Math.sin(across * 0.021 + (p.phase ?? 0)) * (p.wave ?? 9);
    const t = clamp((along + wave) / p.length, 0, 1.35);
    const rise = t < 1 ? t * t * (3 - 2 * t) * 0.55 + t * 0.45 : 1 + (t - 1) * 0.3;
    return p.height * rise;
  },
  mound(p, x, z) {
    const d = Math.hypot((x - p.at[0]) / p.radius, (z - p.at[1]) / (p.radiusZ ?? p.radius));
    return d >= 1 ? 0 : p.height * (1 - smoothstep(0, 1, d));
  },
  roll(p, x, z) {
    return (layeredNoise(x * p.scale + 31, z * p.scale + 17, 3, p.seed ?? 5) - 0.5) * 2 * p.height;
  },
  terraces(p, x, z) {
    const along = (x - p.foot[0]) * p.toward[0] + (z - p.foot[1]) * p.toward[1];
    const step = clamp(along / p.length, 0, 1) * p.steps;
    const whole = Math.floor(step);
    return (whole + smoothstep(0.55, 1, step - whole)) * (p.height / p.steps);
  },
  bowl(p, x, z) {
    const d = Math.hypot(x - p.at[0], z - p.at[1]) / p.radius;
    return p.height * smoothstep(0.25, 1, d);
  },
};

/** A baked height grid over the field with quick lookups; outside it the open country carries on. */
export function makeLand(parts, path, ramps = []) {
  const grid = new Float32Array(GRID * GRID);
  const cell = FIELD_SIZE / (GRID - 1);
  for (let j = 0; j < GRID; j++) {
    for (let i = 0; i < GRID; i++) grid[j * GRID + i] = countryHeight(parts, i * cell - FIELD_SIZE / 2, j * cell - FIELD_SIZE / 2);
  }
  for (const ramp of ramps) layRamp(grid, cell, path, ramp);

  const heightAt = (x, z) => {
    const gx = (x + FIELD_SIZE / 2) / cell;
    const gz = (z + FIELD_SIZE / 2) / cell;
    if (gx < 0 || gz < 0 || gx >= GRID - 1 || gz >= GRID - 1) return countryHeight(parts, x, z);
    const i = Math.floor(gx);
    const j = Math.floor(gz);
    const fx = gx - i;
    const fz = gz - j;
    const o = j * GRID + i;
    return mix(mix(grid[o], grid[o + 1], fx), mix(grid[o + GRID], grid[o + GRID + 1], fx), fz);
  };
  const slopeAt = (x, z, e = 0.7) => ({
    x: (heightAt(x + e, z) - heightAt(x - e, z)) / (2 * e),
    z: (heightAt(x, z + e) - heightAt(x, z - e)) / (2 * e),
  });
  return { heightAt, slopeAt, parts };
}

// A ramp rises along the course for `run` metres to `height`, then drops away: a jump.
function layRamp(grid, cell, path, ramp) {
  const start = Math.round(ramp.at * path.count);
  const half = ramp.width / 2;
  const reach = Math.ceil((ramp.run + 3 + half) / cell) + 2;
  const cx = path.x[start % path.count];
  const cz = path.z[start % path.count];
  const dx = path.dx[start % path.count];
  const dz = path.dz[start % path.count];
  const ci = Math.round((cx + FIELD_SIZE / 2) / cell);
  const cj = Math.round((cz + FIELD_SIZE / 2) / cell);
  for (let j = Math.max(0, cj - reach); j < Math.min(GRID, cj + reach); j++) {
    for (let i = Math.max(0, ci - reach); i < Math.min(GRID, ci + reach); i++) {
      const x = i * cell - FIELD_SIZE / 2 - cx;
      const z = j * cell - FIELD_SIZE / 2 - cz;
      const along = x * dx + z * dz;
      const side = Math.abs(-x * dz + z * dx - (ramp.side ?? 0));
      if (along < 0 || along > ramp.run + 2.4 || side > half + 1.5) continue;
      const up = along < ramp.run ? (along / ramp.run) ** 1.6 : 1 - smoothstep(ramp.run, ramp.run + 2.4, along);
      grid[j * GRID + i] += ramp.height * up * (1 - smoothstep(half - 0.5, half + 1.5, side));
    }
  }
}
