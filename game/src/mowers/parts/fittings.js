// The small things that make a machine: seats, steering wheels, exhausts, lamps, vents, flags.
import * as THREE from 'three';
import { Bench } from './bench.js';

export function addSeat(bench, [x, y, z], { width = 0.48, back = 0.42 } = {}) {
  bench.box('seat', [width, 0.11, 0.44], [x, y, z], [-0.06, 0, 0], 0.05);
  bench.box('seat', [width * 0.98, back, 0.11], [x, y + back * 0.52, z - 0.23], [-0.2, 0, 0], 0.05);
  for (const k of [-1, 0, 1]) bench.box('trim', [0.012, back * 0.82, 0.118], [x + k * width * 0.24, y + back * 0.53, z - 0.229], [-0.2, 0, 0], 0.004);
  bench.box('dark', [width * 0.9, 0.03, 0.4], [x, y - 0.075, z], [0, 0, 0], 0.01);
  for (const sx of [-0.13, 0.13]) for (const sz of [-0.12, 0.12]) spring(bench, [x + sx, y - 0.2, z + sz], 0.13);
}

export function spring(bench, [x, y, z], height, radius = 0.032) {
  const points = [];
  for (let i = 0; i <= 28; i++) points.push([x + Math.cos(i * 0.9) * radius, y + (i / 28) * height, z + Math.sin(i * 0.9) * radius]);
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)));
  bench.add('steel', new THREE.TubeGeometry(curve, 70, 0.0075, 5));
}

/** A steering wheel that can be turned: returns {group, wheel, hands} with hands in the group's parent space. */
export function makeSteering(paints, { at, radius = 0.17, tilt = 0.9, column = 0.4 }) {
  const group = new THREE.Group();
  group.position.set(...at);
  group.rotation.x = tilt - Math.PI / 2;
  const still = new Bench(paints);
  still.rod('dark', [0, -column, 0], [0, -0.02, 0], 0.022);
  group.add(still.weld());
  const bench = new Bench(paints);
  bench.add('dark', new THREE.TorusGeometry(radius, 0.019, 10, 34), { turn: [Math.PI / 2, 0, 0] });
  for (let k = 0; k < 3; k++) {
    const a = k * 2.094 + 0.5;
    bench.rod('chrome', [0, 0, 0], [Math.cos(a) * radius, 0, Math.sin(a) * radius], 0.0095, 8);
  }
  bench.lathe('paint', [[0.045, -0.012], [0.045, 0.012], [0.03, 0.024], [0.001, 0.026]], {}, 18);
  const wheel = bench.weld();
  group.add(wheel);
  return { group, wheel, hands: { x: at[0], y: at[1], z: at[2], radius, tilt: Math.cos(tilt) } };
}

export function addExhaust(bench, points, radius = 0.032) {
  bench.pipe('chrome', points, radius, 14);
  const [x, y, z] = points[points.length - 1];
  bench.lathe('chrome', [[radius * 1.0, -0.02], [radius * 1.25, 0.03], [radius * 1.3, 0.05], [radius * 1.05, 0.05], [radius * 0.8, 0.0]], { at: [x, y, z] }, 18);
}

export function addLamp(bench, at, radius = 0.075, material = 'chrome') {
  bench.lathe(material, [[0.001, -radius * 1.2], [radius * 0.55, -radius * 1.0], [radius * 0.95, -radius * 0.35], [radius * 1.08, 0], [radius * 1.08, radius * 0.12], [radius * 0.94, radius * 0.12]], { at, turn: [Math.PI / 2, 0, 0] }, 24);
  bench.ball('lamp', radius * 0.94, [at[0], at[1], at[2] + 0.004], [1, 1, 0.34]);
}

export function addVents(bench, { side, count, at, size, gap, turn = 0 }) {
  for (let k = 0; k < count; k++) bench.box('dark', [0.012, size[0], size[1]], [side * at[0], at[1], at[2] + k * gap], [turn, 0, 0], 0.005);
}

export function addTailLamps(bench, x, y, z) {
  for (const s of [-1, 1]) {
    bench.lathe('chrome', [[0.05, 0], [0.052, 0.025], [0.04, 0.03]], { at: [s * x, y, z], turn: [-Math.PI / 2, 0, 0] }, 18);
    bench.ball('redLamp', 0.042, [s * x, y, z - 0.012], [1, 1, 0.5]);
  }
}

/** A whip aerial with a pennant in the racer's colour. Returned apart so that it can flutter. */
export function makePennant(colour, height = 1.25) {
  const group = new THREE.Group();
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.011, height, 6), new THREE.MeshStandardMaterial({ color: '#d8d8d0', roughness: 0.4, metalness: 0.6 }));
  pole.position.y = height / 2;
  const cloth = new THREE.PlaneGeometry(0.46, 0.26, 10, 2);
  cloth.translate(-0.23, 0, 0);
  const flag = new THREE.Mesh(cloth, new THREE.MeshStandardMaterial({ color: colour, roughness: 0.8, side: THREE.DoubleSide }));
  flag.position.y = height - 0.13;
  flag.rotation.y = -Math.PI / 2;
  const rest = cloth.getAttribute('position').array.slice();
  group.add(pole, flag);
  for (const m of [pole, flag]) m.castShadow = true;
  group.userData.flutter = (time, speed) => {
    const p = cloth.getAttribute('position');
    for (let i = 0; i < p.count; i++) {
      const out = -rest[i * 3] / 0.46;
      p.setY(i, rest[i * 3 + 1] * (1 - out * 0.62) - out * out * 0.05);
      p.setZ(i, Math.sin(out * 5.5 - time * (9 + speed * 0.6)) * 0.055 * out);
    }
    p.needsUpdate = true;
    cloth.computeVertexNormals();
    group.rotation.x = -Math.min(0.3, speed * 0.014);
  };
  return group;
}
