// A ring of standing stones, some with lintels, one fallen.
import { makeRandom } from '../../maths/random.js';
import { fieldBench } from '../field-bench.js';

export function buildStones() {
  const b = fieldBench();
  const random = makeRandom(12);
  const count = 12;
  const radius = 9.5;
  for (let k = 0; k < count; k++) {
    const a = (k / count) * Math.PI * 2;
    const [x, z] = [Math.sin(a) * radius, Math.cos(a) * radius];
    if (k === 7) { b.box('stone', [5.4, 1.2, 1.8], [x * 1.1, 0.5, z * 1.1], [0.1, a + 0.5, 0.05], 0.4); continue; }
    const tall = 5 + random() * 0.8;
    b.box(k % 3 ? 'stone' : 'stoneDark', [2, tall, 1.2], [x, tall / 2 - 0.5, z], [random() * 0.08 - 0.04, a, random() * 0.08 - 0.04], 0.36);
    if (k % 4 === 0) {
      const next = ((k + 0.5) / count) * Math.PI * 2;
      b.box('stone', [5.8, 1, 1.4], [Math.sin(next) * radius * 0.97, 5.3, Math.cos(next) * radius * 0.97], [0, next, 0], 0.3);
    }
  }
  for (const [x, z, a, h] of [[0, -2.5, 0, 7], [3, 1.6, 2, 6.4], [-3, 1.6, -2, 6.6]]) b.box('stoneDark', [2.1, h, 1.3], [x, h / 2 - 0.5, z], [0, a, 0], 0.4);
  b.box('stone', [3.2, 0.9, 1.5], [0, 0.35, 0.6], [0, 0.2, 0], 0.3);
  return b.weld();
}
