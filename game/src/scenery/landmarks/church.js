// A flint church with a square tower, a shingled spire and a gold weathercock.
import { fieldBench } from '../field-bench.js';
import { gable, windowIn } from './walls.js';

export function buildChurch() {
  const b = fieldBench();
  b.box('stone', [6.4, 5.4, 12], [0, 2.4, 3], undefined, 0.06);
  gable(b, 'slate', { width: 7.4, length: 12.8, foot: 5, rise: 4.2, at: [0, 0, 3] });
  b.box('stone', [4.6, 13, 4.6], [0, 6, -5.2], undefined, 0.06);
  for (const y of [4.4, 8.6, 12.4]) b.box('stoneDark', [4.9, 0.28, 4.9], [0, y, -5.2]);
  for (const x of [-1, 1]) for (const z of [-1, 1]) {
    b.box('stoneDark', [0.7, 12.4, 0.7], [x * 2.25, 5.7, -5.2 + z * 2.25]);
    b.lathe('stoneDark', [[0.42, 0], [0.001, 1.5]], { at: [x * 2.1, 12.5, -5.2 + z * 2.1] }, 4);
  }
  b.lathe('slate', [[2.7, 12.5], [1.9, 14], [0.12, 22.5], [0.001, 22.6]], { at: [0, 0, -5.2], turn: [0, Math.PI / 4, 0] }, 8);
  b.rod('brass', [0, 22.4, -5.2], [0, 24, -5.2], 0.05, 6);
  b.box('brass', [0.08, 0.55, 1.3], [0, 23.7, -5.2], [0, 0.5, 0], 0.03);
  for (const s of [-1, 1]) {
    for (const z of [-0.5, 2.4, 5.3, 8]) windowIn(b, [s * 3.22, 3, z], s * Math.PI / 2, 0.95, 2.3);
    windowIn(b, [s * 2.32, 10.4, -5.2], s * Math.PI / 2, 1, 2.1);
    for (const z of [-2, 1, 4, 7, 9]) b.box('stoneDark', [0.7, 3.6, 0.55], [s * 3.4, 1.6, z]);
  }
  windowIn(b, [0, 10.4, -7.52], Math.PI, 1, 2.1);
  windowIn(b, [0, 10.4, -2.88], 0, 1, 2.1);
  windowIn(b, [0, 4, 9.02], 0, 2.1, 3.4);
  b.lathe('whitewash', [[1.25, 0], [1.25, 0.08], [0.001, 0.09]], { at: [0, 8, -7.56], turn: [-Math.PI / 2, 0, 0] }, 28);
  b.box('ink', [0.09, 0.95, 0.06], [0.2, 8.25, -7.72], [0, 0, -0.6]);
  b.box('ink', [0.08, 0.7, 0.06], [-0.2, 8.15, -7.72], [0, 0, 0.7]);
  b.box('timberDark', [1.5, 2.6, 0.2], [0, 1.2, -7.55], undefined, 0.05);
  // A few leaning headstones.
  for (const [x, z, a] of [[6, -2, 0.1], [7.4, 1, -0.08], [6.2, 4, 0.05], [-6, 0, -0.1], [-7.2, 3.5, 0.12]]) b.box('stone', [0.75, 1.1, 0.18], [x, 0.45, z], [a, a * 3, a], 0.08);
  return b.weld();
}
