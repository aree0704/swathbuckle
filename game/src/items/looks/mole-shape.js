// The mole, waist-deep in a fresh hill: helmet with a lamp, round eyes, pink snout, two teeth and both great paws up.
import * as THREE from 'three';
import { fieldBench } from '../../scenery/field-bench.js';

export function moleShape() {
  const group = new THREE.Group();
  group.add(freshHill());
  const { body, paws } = digger();
  group.add(body);
  group.scale.setScalar(0.92);
  group.userData.update = (time) => {
    // Up for a look round, down for another shovelful.
    body.position.y = 0.06 + Math.abs(Math.sin(time * 7)) * 0.1;
    body.rotation.z = Math.sin(time * 7) * 0.09;
    paws.forEach((paw, i) => { paw.rotation.x = -0.15 + Math.sin(time * 15 + i * Math.PI) * 0.35; });
  };
  return group;
}

function freshHill() {
  const b = fieldBench();
  b.lathe('soil', [[1.02, -0.06], [0.84, 0.1], [0.58, 0.3], [0.42, 0.4], [0.32, 0.36], [0.001, 0.3]], {}, 18);
  // Clods: large ones round the mouth of the hole, crumbs rolled down to the foot.
  for (let k = 0; k < 26; k++) {
    const a = k * 2.4;
    const out = 0.4 + (k / 26) * 0.72;
    const size = 0.13 - (k / 26) * 0.07;
    b.add('soil', new THREE.DodecahedronGeometry(size, 0), { at: [Math.cos(a) * out, Math.max(0.02, 0.45 - (out - 0.4) * 0.62), Math.sin(a) * out], turn: [k, k * 1.7, 0] });
  }
  return b.weld();
}

function digger() {
  const b = fieldBench();
  addColours(b);
  b.ball('coat', 0.34, [0, 0.42, 0], [1, 1.35, 0.95]);
  b.ball('belly', 0.24, [0, 0.46, 0.13], [0.95, 1.25, 0.95]);
  b.ball('coat', 0.33, [0, 0.98, 0.02], [1.04, 0.95, 1]);
  // A long snout that turns up at the end.
  b.ball('coat', 0.19, [0, 0.9, 0.3], [1, 0.8, 1.25]);
  b.ball('muzzle', 0.135, [0, 0.89, 0.44], [1.05, 0.8, 1]);
  b.ball('pink', 0.09, [0, 0.96, 0.58], [1.15, 0.95, 0.9]);
  for (const s of [-1, 1]) {
    b.ball('eye', 0.105, [s * 0.135, 1.08, 0.255], [0.92, 1.12, 0.6]);
    b.ball('ink', 0.05, [s * 0.115, 1.075, 0.318], [0.9, 1.15, 0.5]);
    b.ball('eye', 0.016, [s * 0.1, 1.105, 0.345]);
    b.box('eye', [0.055, 0.1, 0.03], [s * 0.031, 0.765, 0.47], [0.1, 0, 0], 0.012);
    for (const k of [-1, 0, 1]) b.rod('ink', [s * 0.1, 0.89, 0.46], [s * 0.36, 0.9 + k * 0.075, 0.4], 0.006, 5);
  }
  b.box('ink', [0.17, 0.045, 0.05], [0, 0.805, 0.445], [0, 0, 0], 0.02);
  // The helmet of a miner, pushed back.
  b.lathe('yellow', [[0.35, 1.12], [0.345, 1.2], [0.29, 1.34], [0.17, 1.43], [0.001, 1.46]], { at: [0, 0.03, -0.03], turn: [-0.08, 0, 0] }, 24);
  b.lathe('yellow', [[0.43, 1.12], [0.44, 1.14], [0.34, 1.17]], { at: [0, 0.03, 0.01], turn: [-0.08, 0, 0] }, 24);
  b.lathe('chrome', [[0.001, 0], [0.09, 0.005], [0.095, 0.07], [0.07, 0.08]], { at: [0, 1.29, 0.27], turn: [Math.PI / 2 - 0.3, 0, 0] }, 18);
  b.ball('lamp', 0.068, [0, 1.312, 0.335], [1, 1, 0.55]);
  const body = b.weld();
  const paws = [-1, 1].map((s) => {
    const arm = fieldBench();
    addColours(arm);
    arm.rod('coat', [0, 0, 0], [s * 0.24, 0.2, 0.12], 0.1, 12, 0.085);
    arm.ball('pink', 0.15, [s * 0.31, 0.32, 0.17], [1.05, 1.15, 0.5]);
    for (let k = 0; k < 4; k++) arm.rod('claw', [s * 0.31 + (k - 1.5) * 0.07, 0.42, 0.18], [s * 0.31 + (k - 1.5) * 0.1, 0.6 - Math.abs(k - 1.5) * 0.035, 0.24], 0.03, 7, 0.006);
    const paw = arm.weld();
    paw.position.set(s * 0.26, 0.62, 0.08);
    body.add(paw);
    return paw;
  });
  return { body, paws };
}

const stock = {};
function addColours(bench) {
  const plain = (name, color, roughness) => (stock[name] ??= new THREE.MeshStandardMaterial({ color, roughness }));
  Object.assign(bench.materials, {
    coat: plain('coat', '#4a4553', 0.95), belly: plain('belly', '#8b8090', 0.95), muzzle: plain('muzzle', '#a2929a', 0.9),
    pink: plain('pink', '#f58f9c', 0.5), eye: plain('eye', '#ffffff', 0.25), claw: plain('claw', '#f6e9cf', 0.4),
  });
}
