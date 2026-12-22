// A red and white lighthouse with a keeper's cottage and a slow turning lamp.
import * as THREE from 'three';
import { fieldBench } from '../field-bench.js';
import { gable, windowIn } from './walls.js';

export function buildLighthouse() {
  const b = fieldBench();
  const radiusAt = (y) => 2.7 - y * 0.075;
  b.lathe('stone', [[3.6, -1], [3.5, 0.7], [2.9, 0.9]], {}, 32);
  for (let k = 0; k < 6; k++) b.lathe(k % 2 ? 'whitewash' : 'redBoard', [[radiusAt(k * 2.7), 0.8 + k * 2.7], [radiusAt((k + 1) * 2.7), 0.8 + (k + 1) * 2.7]], {}, 32);
  b.lathe('ink', [[1.5, 16.9], [2.3, 17.2], [2.3, 17.45], [1.2, 17.5]], {}, 32);
  for (let k = 0; k < 14; k++) {
    const a = (k / 14) * Math.PI * 2;
    b.rod('ink', [Math.cos(a) * 2.2, 17.4, Math.sin(a) * 2.2], [Math.cos(a) * 2.2, 18.4, Math.sin(a) * 2.2], 0.035, 5);
  }
  b.add('ink', new THREE.TorusGeometry(2.2, 0.045, 6, 32), { at: [0, 18.4, 0], turn: [Math.PI / 2, 0, 0] });
  b.lathe('pane', [[1.2, 17.5], [1.2, 19.6]], {}, 16);
  b.lathe('redBoard', [[1.55, 19.5], [1.3, 20.2], [0.3, 21], [0.001, 21.1]], {}, 24);
  b.ball('brass', 0.22, [0, 21.3, 0]);
  for (const [a, y] of [[0.2, 4], [2.4, 7], [0.5, 10], [2.8, 13]]) windowIn(b, [Math.sin(a) * radiusAt(y), y + 0.8, Math.cos(a) * radiusAt(y)], a, 0.6, 1);
  b.box('timberDark', [1.1, 2.1, 0.4], [0, 1.7, 2.6]);
  b.box('whitewash', [4.6, 3, 6], [5.4, 1.4, -0.4]);
  gable(b, 'slate', { width: 5.4, length: 6.8, foot: 2.8, rise: 2.2, at: [5.4, 0, -0.4], fill: 'whitewash' });
  for (const z of [-2, 1.2]) windowIn(b, [7.72, 1.7, z], Math.PI / 2, 0.8, 1);
  windowIn(b, [5.4, 1.7, 2.62], 0, 0.9, 1);
  b.box('tile', [0.7, 1.6, 0.7], [5.4, 5.2, -2.4]);
  const group = b.weld();
  const l = fieldBench();
  l.box('glow', [1.5, 0.9, 0.3], [0, 0, 0], undefined, 0.1);
  const lamp = l.weld();
  lamp.position.y = 18.6;
  group.add(lamp);
  group.userData.update = (time) => { lamp.rotation.y = time * 0.9; };
  return group;
}
