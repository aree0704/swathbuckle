// Builds a playable field from its short description: course line, land, edges, gaps, crop and grid.
import { CROPS } from '../grass/crops.js';
import { smoothPath } from '../maths/smooth-path.js';
import { makeCorridor } from './corridor.js';
import { makeLand } from './land.js';

export const GRID_DEPTH = 34;

export function buildField(plan) {
  const path = smoothPath(plan.points, true, 1);
  const gaps = (plan.gaps ?? []).map((gap) => buildGap(gap, path));
  const corridor = makeCorridor(path, plan.halfWidth, gaps);
  const land = makeLand(plan.land, path, plan.ramps ?? []);
  return { plan, name: plan.name, crop: CROPS[plan.crop], path, gaps, corridor, land, length: path.length };
}

function buildGap(gap, path) {
  const point = (share) => {
    const i = Math.round(share * path.count) % path.count;
    return [path.x[i], path.z[i]];
  };
  const line = smoothPath([point(gap.leave), ...(gap.via ?? []), point(gap.join)], false, 1);
  const share = (gap.join - gap.leave + 1) % 1;
  return { ...gap, path: line, halfWidth: gap.halfWidth ?? 3.4, longWay: share * path.length, saves: Math.round(share * path.length - line.length) };
}

/** Starting places, two by two behind the line, with the pole on the right. */
export function gridPlace(field, place) {
  const { path } = field;
  const back = 6 + place * 3.4;
  const i = (path.count - Math.round(back / path.spacing)) % path.count;
  const side = (place % 2 ? -1 : 1) * 3.3 + (place % 4 > 1 ? 1.4 : -1.4);
  return { x: path.x[i] - path.dz[i] * side, z: path.z[i] + path.dx[i] * side, heading: Math.atan2(path.dx[i], path.dz[i]), side };
}

/** Mows the start so that every race begins on short grass with the whole field standing ahead. */
export function mowStartingGrid(field, cutMap) {
  const { path } = field;
  const at = (metres) => {
    const i = (path.count + Math.round(metres / path.spacing)) % path.count;
    return [path.x[i], path.z[i]];
  };
  for (let m = -GRID_DEPTH; m < 5; m += 3) {
    const a = at(m);
    const b = at(m + 3);
    cutMap.mowGrid(a[0], a[1], b[0], b[1], 7.2);
  }
}
