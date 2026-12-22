// Three steel grain silos with a conveyor leg between them and a painted cob of maize.
import { fieldBench } from '../field-bench.js';

export function buildSilo() {
  const b = fieldBench();
  const drum = (x, z, radius, height) => {
    const ribs = [];
    for (let y = 0; y <= height; y += 0.55) ribs.push([radius, y], [radius + 0.06, y + 0.27]);
    b.lathe('steel', [...ribs, [radius + 0.12, height + 0.1], [radius * 0.25, height + radius * 0.6], [radius * 0.22, height + radius * 0.72], [0.001, height + radius * 0.76]], { at: [x, -0.4, z] }, 32);
    b.box('stone', [radius * 2.3, 0.8, radius * 2.3], [x, -0.1, z], undefined, 0.08);
    b.box('yellow', [0.05, height * 0.98, 0.5], [x + radius + 0.12, height / 2, z], undefined, 0.01);
    for (let y = 0.6; y < height; y += 0.5) b.rod('ink', [x + radius + 0.2, y, z - 0.24], [x + radius + 0.2, y, z + 0.24], 0.025, 5);
  };
  drum(0, 0, 2.9, 12);
  drum(-6.4, 1.2, 2.5, 9.4);
  drum(5.9, 1.6, 2.2, 7.8);
  b.rod('redBoard', [-3.2, 0, -2.4], [-3.2, 16.6, -2.4], 0.38, 4);
  b.box('redBoard', [1.1, 1.3, 1.1], [-3.2, 16.8, -2.4]);
  for (const [x, y, z] of [[0, 13.8, 0], [-6.4, 11, 1.2], [5.9, 9.4, 1.6]]) b.rod('steel', [-3.2, 16.6, -2.4], [x, y, z], 0.17, 8);
  for (let y = 2; y < 16; y += 2.4) b.rod('steel', [-3.2, y, -2.4], [-0.6, y - 1.2, -2.2], 0.06, 6);
  // The cob, painted big enough to steer by.
  b.ball('yellow', 1, [0, 7.4, 2.72], [0.95, 2.6, 0.36]);
  for (const s of [-1, 1]) b.ball('leaf', 1, [s * 0.9, 6.1, 2.75], [0.45, 2, 0.34], [0, 0, s * -0.35]);
  return b.weld();
}
