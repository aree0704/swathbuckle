// A scarecrow as tall as a house, arms out, with crows that are not impressed.
import { fieldBench } from '../field-bench.js';

export function buildScarecrow() {
  const b = fieldBench();
  b.rod('timber', [0, -1, 0], [0, 11.5, 0], 0.36, 10);
  b.rod('timber', [-6.6, 9, 0], [6.6, 9.3, 0], 0.26, 10);
  b.lathe('blue', [[2.6, 1.6], [2.1, 4], [1.9, 5.6]], {}, 18);
  b.box('yellow', [1.2, 1.2, 0.2], [0.9, 3.4, 2.15], [-0.12, 0.35, 0.1], 0.04);
  b.box('redBoard', [1, 1, 0.2], [-1, 2.5, 2.25], [-0.12, -0.35, -0.1], 0.04);
  b.lathe('redBoard', [[2.1, 5.2], [2.3, 7.4], [1.8, 9.6], [0.8, 10.2]], {}, 18);
  for (const y of [6, 7.2, 8.4]) b.lathe('sail', [[2.32 - Math.abs(y - 7.2) * 0.1, y], [2.32 - Math.abs(y - 7.2) * 0.1, y + 0.3]], {}, 18);
  for (const s of [-1, 1]) {
    b.rod('redBoard', [s * 1.4, 9, 0], [s * 5.4, 9.2, 0], 0.95, 14, 0.7);
    for (let k = 0; k < 9; k++) b.rod('straw', [s * 5.3, 9.2, 0], [s * (6.7 + (k % 3) * 0.25), 9.2 + Math.sin(k * 0.9) * 0.85, Math.cos(k * 0.9) * 0.8], 0.08, 5, 0.02);
    b.rod('timberDark', [s * 1.1, 5.6, 1.7], [s * 0.8, 9.4, 1.5], 0.17, 6);
  }
  for (let k = 0; k < 16; k++) b.rod('straw', [Math.cos(k * 0.4) * 1.9, 1.9, Math.sin(k * 0.4) * 1.9], [Math.cos(k * 0.4) * 2.5, 0.5 + (k % 3) * 0.2, Math.sin(k * 0.4) * 2.5], 0.09, 5, 0.02);
  b.ball('sail', 1.75, [0, 11.7, 0], [1, 1.08, 1]);
  for (const s of [-1, 1]) {
    b.ball('ink', 0.27, [s * 0.6, 12, 1.58], [1, 1, 0.5]);
    b.box('ink', [0.7, 0.12, 0.1], [s * 0.62, 12.55, 1.5], [0, 0, s * -0.25], 0.02);
  }
  b.lathe('tile', [[0.28, 0], [0.001, 1.1]], { at: [0, 11.6, 1.6], turn: [Math.PI / 2, 0, 0] }, 12);
  for (let k = -3; k <= 3; k++) b.box('ink', [0.26, 0.34, 0.08], [k * 0.3, 10.95 + k * k * 0.035, 1.62 - Math.abs(k) * 0.05], [0, 0, 0.15], 0.02);
  b.lathe('twine', [[1.5, 10.1], [1.1, 10.35], [1.5, 10.6]], {}, 16);
  b.lathe('straw', [[3.5, 12.7], [3.4, 12.9], [1.7, 13.2], [1.5, 14.8], [0.7, 15.3], [0.001, 15.4]], { turn: [0.06, 0, 0.05] }, 26);
  b.lathe('redBoard', [[1.72, 13.2], [1.68, 13.75]], { turn: [0.06, 0, 0.05] }, 26);
  for (const [x, y, z, a] of [[4.2, 10.3, 0, 0.4], [-3.6, 10.2, 0.1, -0.8], [0.4, 15.6, 0, 2]]) {
    b.ball('ink', 0.36, [x, y, z], [0.8, 0.85, 1.5], [0, a, 0]);
    b.ball('ink', 0.22, [x + Math.sin(a) * 0.5, y + 0.36, z + Math.cos(a) * 0.5]);
    b.rod('yellow', [x + Math.sin(a) * 0.6, y + 0.34, z + Math.cos(a) * 0.6], [x + Math.sin(a) * 0.98, y + 0.28, z + Math.cos(a) * 0.98], 0.07, 5, 0.01);
  }
  return b.weld();
}
