// Where you may drive: a grid of distances to the edge of the course, negative inside, with its hidden gaps.
import { FIELD_SIZE } from './land.js';

const GRID = 640;
const FAR = 14;

export function makeCorridor(path, halfWidth, gaps) {
  const cell = FIELD_SIZE / GRID;
  const edge = new Float32Array(GRID * GRID).fill(FAR);
  const gapEdge = new Float32Array(GRID * GRID).fill(FAR);
  const nearest = new Int16Array(GRID * GRID).fill(-1);
  const nearestD = new Float32Array(GRID * GRID).fill(1e9);

  const stamp = (line, half, onCell, reach) => {
    for (let k = 0; k < line.count; k++) {
      const ci = (line.x[k] + FIELD_SIZE / 2) / cell;
      const cj = (line.z[k] + FIELD_SIZE / 2) / cell;
      const r = (half + reach) / cell;
      const jLast = Math.min(GRID - 1, Math.floor(cj + r));
      const iLast = Math.min(GRID - 1, Math.floor(ci + r));
      for (let j = Math.max(0, Math.ceil(cj - r)); j <= jLast; j++) {
        for (let i = Math.max(0, Math.ceil(ci - r)); i <= iLast; i++) {
          const x = (i + 0.5) * cell - FIELD_SIZE / 2 - line.x[k];
          const z = (j + 0.5) * cell - FIELD_SIZE / 2 - line.z[k];
          onCell(j * GRID + i, Math.sqrt(x * x + z * z), k);
        }
      }
    }
  };
  stamp(path, halfWidth, (o, d, k) => {
    if (d - halfWidth < edge[o]) edge[o] = d - halfWidth;
    if (d < nearestD[o]) { nearestD[o] = d; nearest[o] = k; }
  }, FAR);
  for (const gap of gaps) {
    stamp(gap.path, gap.halfWidth, (o, d) => { if (d - gap.halfWidth < gapEdge[o]) gapEdge[o] = d - gap.halfWidth; }, FAR);
  }

  const read = (grid, x, z) => {
    const gx = Math.max(0, Math.min(GRID - 1.001, (x + FIELD_SIZE / 2) / cell - 0.5));
    const gz = Math.max(0, Math.min(GRID - 1.001, (z + FIELD_SIZE / 2) / cell - 0.5));
    const i = Math.floor(gx);
    const j = Math.floor(gz);
    const fx = gx - i;
    const fz = gz - j;
    const o = j * GRID + i;
    return (grid[o] * (1 - fx) + grid[o + 1] * fx) * (1 - fz) + (grid[o + GRID] * (1 - fx) + grid[o + GRID + 1] * fx) * fz;
  };
  const courseEdge = (x, z) => read(edge, x, z);
  const distanceToEdge = (x, z) => Math.min(read(edge, x, z), read(gapEdge, x, z));
  const inGapOnly = (x, z) => read(gapEdge, x, z) < 0 && read(edge, x, z) > 0;
  const nearestStep = (x, z) => {
    const i = Math.max(0, Math.min(GRID - 1, Math.floor((x + FIELD_SIZE / 2) / cell)));
    const j = Math.max(0, Math.min(GRID - 1, Math.floor((z + FIELD_SIZE / 2) / cell)));
    return nearest[j * GRID + i];
  };
  return { courseEdge, distanceToEdge, inGapOnly, nearestStep, halfWidth };
}
