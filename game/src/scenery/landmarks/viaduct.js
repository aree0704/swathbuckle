// A brick viaduct of five arches with a small green engine and two wagons crossing it.
import { fieldBench } from '../field-bench.js';

const SPAN = 9;

export function buildViaduct() {
  const b = fieldBench();
  const top = 13;
  const half = SPAN * 2.5;
  for (let k = 0; k <= 5; k++) {
    const x = -half + k * SPAN;
    b.box('tile', [2.2, top - 3, 4.4], [x, (top - 3) / 2 - 1, 0], undefined, 0.05);
    b.box('stone', [2.6, 0.5, 4.8], [x, top - 4.6, 0]);
    b.box('stone', [2.8, 1.6, 5], [x, -0.4, 0]);
  }
  // Each arch is a fan of wedge stones under a brick wall.
  for (let k = 0; k < 5; k++) {
    const x = -half + (k + 0.5) * SPAN;
    const r = SPAN / 2 - 1.1;
    for (let i = 0; i <= 12; i++) {
      const a = (i / 12) * Math.PI;
      b.box('stone', [0.75, 0.95, 4.7], [x + Math.cos(a) * (r + 0.35), top - 4.4 + Math.sin(a) * (r + 0.35), 0], [0, 0, a - Math.PI / 2], 0.03);
    }
    for (let i = 0; i < 9; i++) {
      const px = -r - 0.6 + (i + 0.5) * ((r * 2 + 1.2) / 9);
      const under = Math.sqrt(Math.max(0, (r + 0.6) ** 2 - px * px));
      const h = top - (top - 4.4 + under) + 0.1;
      if (h > 0.05) b.box('tile', [(r * 2 + 1.2) / 9 + 0.03, h, 4.4], [x + px, top - h / 2, 0], undefined, 0.01);
    }
  }
  b.box('stone', [half * 2 + 4, 0.5, 5.2], [0, top + 0.2, 0]);
  for (const z of [-2.4, 2.4]) b.box('tile', [half * 2 + 4, 0.9, 0.3], [0, top + 0.9, z]);
  const group = b.weld();
  const train = buildTrain();
  group.add(train);
  group.userData.update = (time) => {
    const t = ((time * 0.045) % 1) * 2;
    train.position.set((t < 1 ? t * 2 - 1 : 3 - t * 2) * (half - 7), top + 0.45, 0);
    train.rotation.y = t < 1 ? 0 : Math.PI;
  };
  return group;
}

function buildTrain() {
  const b = fieldBench();
  b.rod('leaf', [0.4, 1.35, 0], [4, 1.35, 0], 0.72, 18);
  b.box('leaf', [1.8, 2, 1.6], [-0.5, 1.6, 0]);
  b.box('ink', [2.1, 0.16, 1.9], [-0.5, 2.7, 0]);
  b.rod('ink', [3.4, 1.9, 0], [3.4, 2.9, 0], 0.2, 12, 0.28);
  b.ball('brass', 0.3, [2, 2.05, 0]);
  b.box('redBoard', [5.6, 0.25, 1.5], [1.2, 0.62, 0]);
  for (const x of [-0.6, 1, 2.4, 3.6]) for (const z of [-0.72, 0.72]) b.lathe('ink', [[0.48, -0.06], [0.48, 0.06], [0.001, 0.08]], { at: [x, 0.48, z], turn: [Math.PI / 2, 0, 0] }, 16);
  for (const x of [-4, -8.2]) {
    b.box('twine', [3.7, 1.7, 1.6], [x, 1.55, 0]);
    b.box('whitewash', [3.9, 0.16, 1.8], [x, 2.5, 0]);
    for (const k of [-1.1, 0, 1.1]) for (const z of [-0.82, 0.82]) b.box('pane', [0.7, 0.7, 0.05], [x + k, 1.8, z]);
    for (const k of [-1.2, 1.2]) for (const z of [-0.7, 0.7]) b.lathe('ink', [[0.38, -0.06], [0.38, 0.06], [0.001, 0.08]], { at: [x + k, 0.4, z], turn: [Math.PI / 2, 0, 0] }, 14);
  }
  return b.weld();
}
