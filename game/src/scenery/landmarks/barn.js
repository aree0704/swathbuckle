// A great red barn with white trim, a hayloft door and a lean-to.
import { addBale, fieldBench } from '../field-bench.js';
import { gable } from './walls.js';

export function buildBarn() {
  const b = fieldBench();
  b.box('stone', [10.6, 1, 15.6], [0, 0.1, 0], undefined, 0.05);
  b.box('redBoard', [10, 5.2, 15], [0, 3, 0], undefined, 0.03);
  for (let z = -7; z <= 7; z += 1) for (const s of [-1, 1]) b.box('twine', [0.07, 5, 0.07], [s * 5.03, 3, z], undefined, 0.01);
  // The hipped barn roof: a steep lower slope and a gentle upper one.
  for (const s of [-1, 1]) {
    b.box('slate', [3.3, 0.22, 16.4], [s * 4.35, 6.9, 0], [0, 0, -s * 1.08], 0.04);
    b.box('slate', [4.3, 0.22, 16.4], [s * 1.88, 9.05, 0], [0, 0, -s * 0.42], 0.04);
  }
  for (const s of [-1, 1]) {
    b.box('redBoard', [6.9, 2.8, 0.3], [0, 6.9, s * 7.34], undefined, 0.02);
    b.box('redBoard', [9, 1.2, 0.3], [0, 6, s * 7.34], undefined, 0.02);
    gable(b, 'slate', { width: 7, length: 0.9, foot: 8.2, rise: 1.35, at: [0, 0, s * 7.1], fill: 'redBoard' });
    b.box('whitewash', [4.4, 4.3, 0.2], [0, 2.5, s * 7.52], undefined, 0.03);
    b.box('redBoard', [4, 3.9, 0.24], [0, 2.5, s * 7.54], undefined, 0.03);
    for (const x of [-1, 1]) for (const t of [-1, 1]) b.box('whitewash', [0.16, 4.35, 0.06], [x, 2.5, s * 7.69], [0, 0, t * 0.47], 0.01);
    b.box('whitewash', [0.16, 4.2, 0.08], [0, 2.5, s * 7.7], undefined, 0.01);
    b.box('whitewash', [1.9, 1.9, 0.2], [0, 7, s * 7.52], undefined, 0.03);
    b.box('timberDark', [1.55, 1.55, 0.24], [0, 7, s * 7.54], undefined, 0.02);
    b.rod('timber', [0, 8.6, s * 7.2], [0, 8.6, s * 9], 0.1, 8);
  }
  b.box('slate', [3.6, 0.2, 8.4], [6.4, 3.7, 1], [0, 0, -0.32], 0.03);
  for (const z of [-2.6, 1, 4.6]) b.rod('timber', [7.6, 0, z], [7.6, 3.3, z], 0.12, 8);
  for (const [x, y, z, a] of [[6.3, 0.5, 0, 0.1], [6.4, 0.5, 2.2, -0.1], [6.3, 1.4, 1.1, 0.05], [-7, 0.5, 6, 0.6], [-7.4, 0.5, 4.4, 0.2], [-7.2, 1.4, 5.2, 0.4]]) addBale(b, [1.7, 0.9, 1], [x, y, z], a);
  b.lathe('whitewash', [[0.6, 9.8], [0.6, 10.8], [0.8, 10.9], [0.001, 11.7]], { at: [0, 0, 0] }, 8);
  return b.weld();
}
