// One very old oak with a swing, a bench round its trunk and a tree house.
import * as THREE from 'three';
import { makeRandom } from '../../maths/random.js';
import { fieldBench } from '../field-bench.js';
import { foliageMaterial, treeGeometry } from '../trees.js';

export function buildOak() {
  const b = fieldBench();
  const random = makeRandom(5);
  b.lathe('timberDark', [[2.7, -1], [1.9, 0.6], [1.5, 2.4], [1.45, 5], [1.7, 6.4]], {}, 14);
  const limbs = [];
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * Math.PI * 2 + random() * 0.4;
    const out = 4.6 + random() * 2.6;
    const end = [Math.cos(a) * out, 8.4 + random() * 3.4, Math.sin(a) * out];
    b.rod('timberDark', [Math.cos(a) * 0.7, 5, Math.sin(a) * 0.7], end, 0.62, 9, 0.24);
    limbs.push(end);
  }
  b.add('timberPale', new THREE.TorusGeometry(3.2, 0.32, 5, 10), { at: [0, 0.75, 0], turn: [Math.PI / 2, 0, 0], scale: [1, 1, 0.4] });
  for (let k = 0; k < 10; k++) b.rod('timber', [Math.cos(k * 0.628) * 3.2, -0.3, Math.sin(k * 0.628) * 3.2], [Math.cos(k * 0.628) * 3.2, 0.7, Math.sin(k * 0.628) * 3.2], 0.09, 6);
  b.box('timberPale', [3.4, 0.2, 3], [1.9, 6.3, 1.9], [0, 0.78, 0]);
  b.box('timberPale', [2.5, 1.9, 2.1], [2, 7.3, 2], [0, 0.78, 0]);
  b.box('redBoard', [3.1, 0.18, 1.7], [1.7, 8.65, 2.5], [0.5, 0.78, 0]);
  b.box('redBoard', [3.1, 0.18, 1.7], [2.5, 8.65, 1.6], [-0.5, 0.78, 0]);
  b.box('ink', [0.8, 0.8, 0.1], [2.8, 7.4, 2.75], [0, 0.78, 0]);
  for (let y = 0.5; y < 6; y += 0.55) b.box('timberPale', [0.9, 0.12, 0.12], [1.15 + y * 0.06, y, 1.15 + y * 0.06], [0, 0.78, 0]);
  const group = b.weld();
  // The crown: many round clumps, so that it reads as one cloud of leaf.
  const crown = new THREE.InstancedMesh(treeGeometry('bush', 4, 0.6), foliageMaterial(), 26);
  const spot = new THREE.Object3D();
  for (let k = 0; k < 26; k++) {
    const limb = limbs[k % 8];
    const lift = k < 8 ? 0 : k < 16 ? 2.6 : 4.4;
    const pull = k < 8 ? 1.12 : k < 16 ? 0.72 : 0.32;
    spot.position.set(limb[0] * pull + random() * 1.4 - 0.7, limb[1] + lift - 2.6, limb[2] * pull + random() * 1.4 - 0.7);
    spot.rotation.y = random() * 6.28;
    spot.scale.setScalar(2.5 + random() * 0.9);
    spot.updateMatrix();
    crown.setMatrixAt(k, spot.matrix);
  }
  crown.castShadow = crown.receiveShadow = true;
  group.add(crown);
  const s = fieldBench();
  for (const x of [-0.5, 0.5]) s.rod('twine', [x, 0, 0], [x, -6.4, 0], 0.035, 5);
  s.box('timberPale', [1.4, 0.12, 0.5], [0, -6.4, 0]);
  const swing = s.weld();
  swing.position.set(-4.4, 8, 2);
  group.add(swing);
  group.userData.update = (time) => { swing.rotation.x = Math.sin(time * 1.3) * 0.28; };
  return group;
}
