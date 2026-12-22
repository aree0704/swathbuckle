// A white tower mill with a boat-shaped cap and four turning sails.
import * as THREE from 'three';
import { fieldBench } from '../field-bench.js';

export function buildWindmill() {
  const b = fieldBench();
  b.lathe('stone', [[3.6, -1.5], [3.5, 0.9], [3.35, 1.0]], {}, 36);
  b.lathe('whitewash', [[3.3, 1.0], [2.9, 5], [2.45, 10.4], [2.5, 10.6]], {}, 36);
  b.lathe('timberDark', [[2.75, 10.5], [2.8, 10.7], [2.6, 10.85]], {}, 36);
  b.lathe('timber', [[2.62, 10.8], [2.5, 11.9], [1.9, 13], [0.9, 13.7], [0.001, 13.9]], {}, 28);
  b.ball('brass', 0.22, [0, 14.05, 0]);
  b.lathe('timber', [[3.4, 4.6], [4.5, 4.62], [4.5, 4.75], [3.3, 4.78]], {}, 36);
  for (let k = 0; k < 18; k++) {
    const a = (k / 18) * Math.PI * 2;
    b.rod('timberPale', [Math.cos(a) * 4.4, 4.7, Math.sin(a) * 4.4], [Math.cos(a) * 4.4, 5.6, Math.sin(a) * 4.4], 0.045, 6);
    b.rod('timber', [Math.cos(a) * 3.1, 3.2, Math.sin(a) * 3.1], [Math.cos(a) * 4.35, 4.65, Math.sin(a) * 4.35], 0.06, 6);
  }
  b.add('timberPale', new THREE.TorusGeometry(4.4, 0.05, 6, 44), { at: [0, 5.6, 0], turn: [Math.PI / 2, 0, 0] });
  b.box('timberDark', [1.3, 2.3, 0.3], [0, 1.6, 3.18], [-0.08, 0, 0], 0.04);
  b.box('redBoard', [1.05, 2.05, 0.3], [0, 1.55, 3.24], [-0.08, 0, 0], 0.03);
  for (const [a, y] of [[0.5, 6.6], [-0.6, 7.6], [2.2, 3.2], [2.6, 7.2], [-2.0, 6.4]]) {
    const r = 3.38 - y * 0.082;
    b.box('timberDark', [0.86, 1.06, 0.2], [Math.sin(a) * r, y, Math.cos(a) * r], [0, a, 0], 0.03);
    b.box('pane', [0.66, 0.86, 0.2], [Math.sin(a) * (r + 0.03), y, Math.cos(a) * (r + 0.03)], [0, a, 0], 0.01);
  }
  b.rod('timberDark', [0, 12.0, 1.4], [0, 12.2, 3.6], 0.22, 14);
  const group = b.weld();

  const s = fieldBench();
  s.ball('timberDark', 0.42, [0, 0, 0]);
  for (let k = 0; k < 4; k++) {
    const turn = [0, 0, (k * Math.PI) / 2];
    const at = (x, y) => [x * Math.cos(turn[2]) - y * Math.sin(turn[2]), x * Math.sin(turn[2]) + y * Math.cos(turn[2]), 0];
    s.box('timberPale', [0.2, 8.2, 0.16], at(0, 4.1), turn, 0.03);
    s.add('sail', new THREE.PlaneGeometry(1.5, 6.2, 1, 6), { at: at(0.82, 4.9), turn: [0, 0.14, turn[2]] });
    for (let j = 0; j < 9; j++) s.box('timber', [1.62, 0.07, 0.07], at(0.76, 1.9 + j * 0.76), turn, 0.01);
    for (const x of [0.8, 1.55]) s.box('timber', [0.07, 6.3, 0.07], at(x, 4.9), turn, 0.01);
  }
  const sails = s.weld();
  sails.position.set(0, 12.22, 3.75);
  group.add(sails);
  group.userData.update = (time) => { sails.rotation.z = time * 0.42; };
  return group;
}
