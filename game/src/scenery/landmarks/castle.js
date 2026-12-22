// A small ruined castle: a keep, a gatehouse, one good tower and one broken, and a flag that still flies.
import { fieldBench } from '../field-bench.js';
import { battlements } from './walls.js';

export function buildCastle() {
  const b = fieldBench();
  const tower = (x, z, radius, height, whole = true) => {
    b.lathe('stone', [[radius + 0.5, -1], [radius + 0.2, 0.6], [radius, 1.2], [radius, height - 1], [radius + 0.35, height - 0.6], [radius + 0.35, height], [radius - 0.5, height], [radius - 0.5, height - 0.8], [0.001, height - 0.8]], { at: [x, 0, z] }, 20);
    if (whole) battlements(b, 'stone', radius + 0.08, height + 0.45, 9, [x, z]);
    else for (const [a, h] of [[0.3, 1.8], [0.9, 1], [1.6, 2.4], [2.2, 1.3]]) b.box('stone', [1.3, h, 0.8], [x + Math.sin(a) * radius * 0.9, height + h / 2 - 0.3, z + Math.cos(a) * radius * 0.9], [0.06, a, 0.05], 0.12);
    for (let k = 0; k < 4; k++) b.box('ink', [0.22, 1.3, 0.3], [x + Math.sin(k * 1.6 + 0.4) * radius, height * (0.35 + 0.14 * k), z + Math.cos(k * 1.6 + 0.4) * radius], [0, k * 1.6 + 0.4, 0]);
  };
  tower(-8, 7, 2.4, 11.5);
  tower(8, 7, 2.4, 10.4);
  tower(8.5, -7, 2.7, 7, false);
  tower(-8, -7, 2.5, 12.6);
  const wall = (x0, z0, x1, z1, height) => {
    const len = Math.hypot(x1 - x0, z1 - z0);
    const turn = Math.atan2(x1 - x0, z1 - z0);
    b.box('stoneDark', [1.3, height, len], [(x0 + x1) / 2, height / 2 - 0.4, (z0 + z1) / 2], [0, turn, 0], 0.05);
    for (let d = 1; d < len; d += 1.7) b.box('stoneDark', [1.3, 0.8, 0.9], [x0 + ((x1 - x0) * d) / len, height, z0 + ((z1 - z0) * d) / len], [0, turn, 0], 0.04);
  };
  wall(-8, 7, -2.6, 7.6, 6.6);
  wall(2.6, 7.6, 8, 7, 6.6);
  wall(-8, 7, -8, -7, 6.2);
  wall(-8, -7, 3, -7, 6.4);
  wall(8, 7, 8.4, 0, 5.4);
  for (const x of [-2.4, 2.4]) b.box('stone', [2.2, 8.8, 3.2], [x, 3.8, 7.8], undefined, 0.06);
  b.box('stone', [7, 3, 3], [0, 7.2, 7.8], undefined, 0.06);
  for (const x of [-2.9, -1, 1, 2.9]) b.box('stone', [1.1, 0.9, 0.7], [x, 9.1, 9]);
  for (const x of [-0.9, -0.3, 0.3, 0.9]) b.box('timberDark', [0.14, 5.4, 0.14], [x, 3, 9]);
  for (const y of [1.4, 3, 4.6]) b.box('timberDark', [2.5, 0.14, 0.14], [0, y, 9]);
  b.box('stone', [7, 13.4, 7], [-1.6, 6, -1.4], undefined, 0.1);
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) b.box('stoneDark', [1.7, 15.2, 1.7], [-1.6 + x * 3.2, 6.9, -1.4 + z * 3.2], undefined, 0.06);
  for (const x of [-1.6, 0, 1.6]) for (const z of [-3.5, 3.5]) b.box('stone', [0.9, 1, 0.6], [-1.6 + x, 13.1, -1.4 + z]);
  b.rod('timberPale', [-1.6, 12.6, -1.4], [-1.6, 19, -1.4], 0.09, 8);
  b.box('redBoard', [2.9, 1.7, 0.06], [-0.1, 17.9, -1.4], [0, 0.2, 0.05], 0.02);
  b.box('yellow', [0.5, 1.7, 0.08], [-0.4, 17.9, -1.42], [0, 0.2, 0.05], 0.02);
  return b.weld();
}
