// A half-timbered mill over its race, with a great wheel that turns.
import * as THREE from 'three';
import { fieldBench } from '../field-bench.js';
import { gable, windowIn } from './walls.js';

export function buildWatermill() {
  const b = fieldBench();
  b.box('stone', [8, 4, 10], [0, 1.4, 0], undefined, 0.06);
  b.box('whitewash', [8.4, 3.4, 10.4], [0, 5, 0], undefined, 0.03);
  for (const z of [-5.2, 5.2]) {
    for (const x of [-4.1, -2, 0, 2, 4.1]) b.box('timberDark', [0.26, 3.4, 0.12], [x, 5, z]);
    for (const y of [3.4, 5, 6.6]) b.box('timberDark', [8.5, 0.24, 0.12], [0, y, z]);
    for (const s of [-1, 1]) b.box('timberDark', [0.2, 2.5, 0.12], [s * 3, 4.2, z], [0, 0, s * 0.9]);
  }
  for (const s of [-1, 1]) {
    for (const z of [-5, -2.5, 0, 2.5, 5]) b.box('timberDark', [0.12, 3.4, 0.26], [s * 4.22, 5, z]);
    for (const y of [3.4, 6.6]) b.box('timberDark', [0.12, 0.24, 10.4], [s * 4.22, y, 0]);
    for (const z of [-3.7, 3.7]) windowIn(b, [s * 4.22, 5.1, z], s * Math.PI / 2, 1.1, 1.2);
  }
  gable(b, 'tile', { width: 9.8, length: 11.6, foot: 6.4, rise: 4.4, fill: 'whitewash' });
  windowIn(b, [0, 8.2, 5.36], 0, 1.1, 1.2);
  windowIn(b, [0, 8.2, -5.36], Math.PI, 1.1, 1.2);
  b.box('tile', [1.2, 3, 1.2], [2, 10.6, -2.6]);
  b.box('timberDark', [1.4, 2.4, 0.2], [0, 1.4, 5.06]);
  b.box('stoneDark', [1, 1.4, 14], [-7.1, 0.2, 0]);
  b.box('pane', [1.9, 0.2, 15], [-5.6, 0.28, 0], undefined, 0.01);
  b.box('timber', [1.1, 0.3, 7], [-5.6, 6.6, -4.4], [0.06, 0, 0]);
  const group = b.weld();

  const w = fieldBench();
  for (const x of [-0.55, 0.55]) w.add('timberDark', new THREE.TorusGeometry(3.1, 0.14, 6, 40), { at: [x, 0, 0], turn: [0, Math.PI / 2, 0] });
  for (let k = 0; k < 16; k++) {
    const a = (k / 16) * Math.PI * 2;
    w.box('timber', [1.25, 0.95, 0.09], [0, Math.cos(a) * 2.95, Math.sin(a) * 2.95], [a, 0, 0], 0.01);
    if (k % 2 === 0) for (const x of [-0.55, 0.55]) w.rod('timber', [x, 0, 0], [x, Math.cos(a) * 3.1, Math.sin(a) * 3.1], 0.08, 6);
  }
  w.rod('steel', [-1.1, 0, 0], [1.6, 0, 0], 0.2, 12);
  const wheel = w.weld();
  wheel.position.set(-5.5, 2.9, 0);
  group.add(wheel);
  group.userData.update = (time) => { wheel.rotation.x = time * 0.5; };
  return group;
}
