// What each item looks like out in the field: one clear silhouette and one colour apiece.
import * as THREE from 'three';
import { addBale, fieldBench } from '../../scenery/field-bench.js';

export const ITEM_SHAPES = {
  beehive() {
    const b = fieldBench();
    const hive = b.materials.hive ??= new THREE.MeshStandardMaterial({ color: '#f0a81a', roughness: 0.7, emissive: '#b86a00', emissiveIntensity: 0.18 });
    hive.side = THREE.DoubleSide;
    const sizes = [0.42, 0.52, 0.55, 0.5, 0.4, 0.24];
    sizes.forEach((r, i) => b.add('hive', new THREE.TorusGeometry(r * 0.78, 0.135, 10, 26), { at: [0, -0.42 + i * 0.19, 0], turn: [Math.PI / 2, 0, 0] }));
    b.lathe('hive', [[0.36, -0.48], [0.44, -0.2], [0.42, 0.2], [0.2, 0.58], [0.001, 0.66]], {}, 24);
    b.ball('ink', 0.15, [0, -0.2, 0.47], [1, 1.1, 0.5]);
    const group = b.weld();
    const bees = [];
    for (let k = 0; k < 9; k++) {
      const bee = beeShape();
      group.add(bee);
      bees.push(bee);
    }
    group.userData.update = (time) => {
      bees.forEach((bee, k) => {
        const a = time * (5 + (k % 3)) + k * 2.1;
        const r = 0.8 + 0.25 * Math.sin(time * 3 + k);
        bee.position.set(Math.cos(a) * r, Math.sin(time * 6 + k * 1.7) * 0.4 + 0.1, Math.sin(a) * r);
        bee.rotation.y = -a;
      });
      group.children[0].rotation.y = time * 2;
    };
    return group;
  },
  hayBale() {
    const b = fieldBench();
    b.lathe('straw', [[0.001, -0.62], [0.72, -0.62], [0.78, -0.56], [0.8, 0], [0.78, 0.56], [0.72, 0.62], [0.001, 0.62]], { at: [0, 0.76, 0], turn: [0, 0, Math.PI / 2] }, 30);
    for (const x of [-0.36, 0, 0.36]) b.add('twine', new THREE.TorusGeometry(0.8, 0.022, 6, 34), { at: [x, 0.76, 0], turn: [0, Math.PI / 2, 0] });
    for (const s of [-1, 1]) for (const r of [0.18, 0.34, 0.5, 0.65]) b.add('twine', new THREE.TorusGeometry(r, 0.012, 4, 30), { at: [s * 0.625, 0.76, 0], turn: [0, Math.PI / 2, 0] });
    return b.weld();
  },
  seedBomb() {
    const b = fieldBench();
    b.ball('leaf', 0.42, [0, 0, 0]);
    b.add('yellow', new THREE.TorusGeometry(0.42, 0.06, 8, 26), { turn: [Math.PI / 2, 0, 0] });
    b.lathe('timber', [[0.12, 0.36], [0.12, 0.52], [0.001, 0.53]], {}, 14);
    for (let k = 0; k < 4; k++) b.box('leaf', [0.1, 0.34, 0.03], [Math.cos(k * 1.57) * 0.1, 0.64, Math.sin(k * 1.57) * 0.1], [Math.sin(k * 1.57) * 0.5, 0, -Math.cos(k * 1.57) * 0.5], 0.012);
    const group = b.weld();
    group.userData.update = (time) => group.rotation.set(time * 9, time * 3, 0);
    return group;
  },
  mole() {
    const b = fieldBench();
    b.ball('soil', 0.62, [0, 0, 0], [1, 0.55, 1.15]);
    b.ball('fur', 0.3, [0, 0.34, 0.2], [0.95, 1, 1.15]);
    b.ball('nose', 0.09, [0, 0.36, 0.56]);
    b.boxes('nose', [0.2, 0.06, 0.18], [0.3, 0.24, 0.4], [0.3, 0.3, 0], 0.028);
    b.ball('yellow', 0.24, [0, 0.52, 0.12], [1, 0.62, 1.05]);
    b.box('yellow', [0.34, 0.03, 0.16], [0, 0.5, 0.36], [0.15, 0, 0], 0.012);
    return b.weld();
  },
  sprinkler() {
    const b = fieldBench();
    for (let k = 0; k < 3; k++) b.rod('blue', [0, 0.62, 0], [Math.cos(k * 2.09) * 0.5, 0, Math.sin(k * 2.09) * 0.5], 0.045);
    b.lathe('blue', [[0.13, 0.55], [0.15, 0.66], [0.09, 0.8], [0.001, 0.82]], {}, 16);
    b.rod('brass', [0, 0.78, -0.12], [0, 1.02, 0.34], 0.045);
    const group = b.weld();
    group.userData.spray = true;
    group.userData.update = (time) => { group.rotation.y = time * 2.6; };
    return group;
  },
  scarecrow() {
    const b = fieldBench();
    b.rod('timber', [0, 0, 0], [0, 2.1, 0], 0.055);
    b.rod('timber', [-0.85, 1.5, 0], [0.85, 1.5, 0], 0.045);
    b.lathe('redBoard', [[0.34, 0.72], [0.3, 1.1], [0.24, 1.6], [0.1, 1.7]], {}, 14);
    b.rods('redBoard', [0.1, 1.52, 0], [0.7, 1.5, 0], 0.11, 10);
    for (const s of [-1, 1]) for (let k = 0; k < 5; k++) b.rod('straw', [s * 0.7, 1.5, 0], [s * (0.92 + (k % 2) * 0.05), 1.4 + k * 0.05, (k - 2) * 0.05], 0.014, 5);
    b.ball('sail', 0.23, [0, 1.92, 0]);
    b.lathe('straw', [[0.44, 2.03], [0.24, 2.07], [0.21, 2.3], [0.001, 2.42]], {}, 20);
    for (const x of [-0.08, 0.08]) b.ball('ink', 0.032, [x, 1.96, 0.2]);
    b.box('ink', [0.16, 0.025, 0.03], [0, 1.83, 0.21], [0, 0, 0.1], 0.01);
    const group = b.weld();
    group.userData.update = (time) => { group.rotation.z = Math.sin(time * 5) * 0.09; };
    return group;
  },
  rainCloud() {
    const group = new THREE.Group();
    const grey = new THREE.MeshStandardMaterial({ color: '#8fa0b8', roughness: 1 });
    const dark = new THREE.MeshStandardMaterial({ color: '#5e6e88', roughness: 1 });
    [[0, 0, 0, 2.4], [2.1, -0.2, 0.3, 1.8], [-2.2, -0.1, -0.2, 1.9], [0.9, 0.9, -0.4, 1.7], [-1, 0.8, 0.5, 1.6], [3.4, -0.4, 0, 1.2], [-3.5, -0.4, 0.2, 1.2]].forEach(([x, y, z, r], i) => {
      const puff = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 3), i % 3 ? grey : dark);
      puff.position.set(x, y, z);
      puff.scale.y = 0.72;
      puff.castShadow = true;
      group.add(puff);
    });
    const drops = new THREE.BufferGeometry();
    const list = [];
    for (let i = 0; i < 260; i++) {
      const x = Math.sin(i * 12.9) * 4;
      const z = Math.cos(i * 7.3) * 1.8;
      const y = -((i * 0.618) % 1) * 11;
      list.push(x, y, z, x + 0.05, y - 0.85, z);
    }
    drops.setAttribute('position', new THREE.Float32BufferAttribute(list, 3));
    const rain = new THREE.LineSegments(drops, new THREE.LineBasicMaterial({ color: '#cfe6ff', transparent: true, opacity: 0.6 }));
    group.add(rain);
    group.userData.update = (time) => { rain.position.y = -((time * 14) % 1.2); };
    return group;
  },
};

/** A molehill, for each place the mole came up. */
export function molehillShape() {
  const b = fieldBench();
  b.lathe('soil', [[0.86, -0.05], [0.66, 0.12], [0.4, 0.36], [0.16, 0.5], [0.001, 0.53]], {}, 16);
  for (let k = 0; k < 9; k++) b.ball('soil', 0.09, [Math.cos(k * 2.4) * (0.5 + (k % 3) * 0.13), 0.14 - (k % 3) * 0.04, Math.sin(k * 2.4) * (0.5 + (k % 3) * 0.13)]);
  return b.weld();
}

function beeShape() {
  const b = fieldBench();
  b.ball('yellow', 0.075, [0, 0, 0], [0.8, 0.8, 1.3]);
  b.add('ink', new THREE.TorusGeometry(0.058, 0.02, 6, 12), { at: [0, 0, 0.02] });
  b.ball('ink', 0.05, [0, 0, 0.1]);
  b.boxes('sail', [0.12, 0.008, 0.07], [0.07, 0.07, 0], [0, 0, 0.5], 0.003);
  return b.weld();
}
