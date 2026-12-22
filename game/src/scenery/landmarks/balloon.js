// A striped hot-air balloon on a long tether, swaying over the field.
import * as THREE from 'three';
import { fieldBench } from '../field-bench.js';

export function buildBalloon() {
  const group = new THREE.Group();
  const b = fieldBench();
  const gores = 16;
  const profile = [];
  for (let i = 0; i <= 18; i++) {
    const t = i / 18;
    const y = t * 13;
    const r = t < 0.62 ? 0.9 + 5.3 * Math.sin((t / 0.62) * Math.PI * 0.5) ** 0.86 : 6.2 * Math.sqrt(Math.max(0, 1 - ((t - 0.62) / 0.38) ** 2));
    profile.push(new THREE.Vector2(Math.max(0.001, r), y));
  }
  for (let k = 0; k < gores; k++) {
    const piece = new THREE.LatheGeometry(profile, 3, (k / gores) * Math.PI * 2, (Math.PI * 2) / gores);
    b.add(['redBoard', 'sail', 'blue', 'yellow'][k % 4], piece, { at: [0, 5, 0] });
  }
  b.box('straw', [1.7, 1.3, 1.7], [0, 1.2, 0], undefined, 0.1);
  b.box('twine', [1.85, 0.16, 1.85], [0, 1.88, 0], undefined, 0.05);
  for (const x of [-0.8, 0.8]) for (const z of [-0.8, 0.8]) b.rod('twine', [x, 1.8, z], [x * 1.1, 5.2, z * 1.1], 0.03, 5);
  b.lathe('glow', [[0.16, 3.4], [0.34, 3.9], [0.001, 5.2]], {}, 10);
  const balloon = b.weld();
  group.add(balloon);
  const t = fieldBench();
  t.box('stone', [1.6, 0.8, 1.6], [0, 0.3, 0]);
  const post = t.weld();
  group.add(post);
  const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1, 5), new THREE.MeshStandardMaterial({ color: '#c9a05a' }));
  group.add(rope);
  const from = new THREE.Vector3(0, 0.6, 0);
  const to = new THREE.Vector3();
  const update = (time) => {
    balloon.position.set(Math.sin(time * 0.21) * 1.6, 9 + Math.sin(time * 0.33) * 0.8, Math.cos(time * 0.17) * 1.2);
    balloon.rotation.set(Math.sin(time * 0.3) * 0.03, time * 0.05, Math.cos(time * 0.26) * 0.03);
    to.copy(balloon.position).y += 0.6;
    rope.position.lerpVectors(from, to, 0.5);
    rope.scale.y = from.distanceTo(to);
    rope.quaternion.setFromUnitVectors(rope.up, to.clone().sub(from).normalize());
  };
  update(0);
  group.userData.update = update;
  return group;
}
