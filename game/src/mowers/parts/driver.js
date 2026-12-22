// The driver: a small sturdy figure who sits, holds the wheel, leans into a drift and throws up both arms at the end.
import * as THREE from 'three';
import { Bench } from './bench.js';
import { HATS } from './hats.js';

/** look: {skin, shirt, overalls, hair, hat, hatColour, scarf}. `hands` is where the steering grips are, seat at the origin. */
export function makeDriver(look, hands) {
  const paints = { main: look.overalls, trim: look.shirt, accent: look.scarf ?? '#d8261c' };
  const cloth = clothMaterials(look);
  const group = new THREE.Group();
  const hips = new THREE.Group();
  group.add(hips);

  const seatBench = new Bench(paints);
  Object.assign(seatBench.materials, cloth);
  seatBench.ball('overalls', 0.19, [0, 0.08, 0], [1.1, 0.78, 1]);
  for (const x of [-0.12, 0.12]) {
    seatBench.pipe('overalls', [[x, 0.08, 0.02], [x * 1.35, 0.16, 0.24], [x * 1.5, 0.12, 0.42]], 0.085, 12);
    seatBench.pipe('overalls', [[x * 1.5, 0.12, 0.4], [x * 1.45, -0.08, 0.47], [x * 1.4, -0.26, 0.5]], 0.07, 12);
    seatBench.box('boots', [0.13, 0.12, 0.26], [x * 1.4, -0.32, 0.57], [0, 0, 0], 0.05);
  }
  hips.add(seatBench.weld());

  const torso = new THREE.Group();
  torso.position.y = 0.1;
  hips.add(torso);
  const bench = new Bench(paints);
  Object.assign(bench.materials, cloth);
  bench.lathe('shirt', [[0.15, 0], [0.185, 0.08], [0.195, 0.2], [0.205, 0.32], [0.17, 0.42], [0.09, 0.47], [0.06, 0.49]], { scale: [1.08, 1, 0.82] }, 22);
  bench.lathe('overalls', [[0.162, -0.02], [0.197, 0.06], [0.207, 0.16], [0.21, 0.22], [0.2, 0.225]], { scale: [1.1, 1, 0.86] }, 22);
  bench.box('overalls', [0.25, 0.2, 0.03], [0, 0.29, 0.155], [-0.1, 0, 0], 0.015);
  for (const x of [-0.1, 0.1]) {
    bench.pipe('overalls', [[x, 0.38, 0.155], [x * 1.05, 0.46, 0.06], [x * 1.05, 0.45, -0.08], [x * 0.7, 0.3, -0.175], [x * 0.3, 0.2, -0.185]], 0.021, 8);
    bench.ball('brass', 0.017, [x, 0.375, 0.178]);
  }
  bench.box('overalls', [0.11, 0.09, 0.02], [0, 0.27, 0.178], [-0.1, 0, 0], 0.008);
  bench.add('scarf', new THREE.TorusGeometry(0.095, 0.034, 9, 20), { at: [0, 0.475, 0], turn: [Math.PI / 2, 0, 0], scale: [1, 0.95, 1] });
  bench.box('scarf', [0.075, 0.2, 0.022], [0.05, 0.4, -0.17], [0.25, 0.1, 0.2], 0.01);
  bench.box('scarf', [0.065, 0.17, 0.022], [-0.02, 0.4, -0.175], [0.3, 0, -0.15], 0.01);
  torso.add(bench.weld());

  const head = new THREE.Group();
  head.position.set(0, 0.6, 0.01);
  torso.add(head);
  const face = new Bench(paints);
  Object.assign(face.materials, cloth);
  face.ball('skin', 0.135, [0, 0.02, 0], [0.96, 1.08, 1]);
  face.ball('skin', 0.028, [0, 0.005, 0.138]);
  for (const x of [-0.13, 0.13]) face.ball('skin', 0.032, [x, 0.01, 0], [0.5, 1, 0.8]);
  for (const x of [-0.05, 0.05]) {
    face.ball('white', 0.024, [x, 0.04, 0.118], [1, 1.15, 0.6]);
    face.ball('pupil', 0.013, [x * 0.96, 0.038, 0.134], [1, 1.1, 0.5]);
    face.box('hair', [0.05, 0.012, 0.02], [x, 0.082, 0.128], [0, 0, x > 0 ? 0.15 : -0.15], 0.005);
  }
  face.box('pupil', [0.055, 0.01, 0.012], [0, -0.05, 0.126], [0, 0, 0.05], 0.004);
  face.ball('hair', 0.138, [0, 0.04, -0.022], [1.02, 1.06, 0.98]);
  HATS[look.hat](face, look);
  head.add(face.weld());

  const arms = [-1, 1].map((side) => makeArm(cloth, paints, side));
  for (const arm of arms) torso.add(arm.group);

  const figure = { group, hips, torso, head, arms, hands };
  reachFor(figure, 0);
  return figure;
}

function makeArm(cloth, paints, side) {
  const part = (build) => {
    const bench = new Bench(paints);
    Object.assign(bench.materials, cloth);
    build(bench);
    return bench.weld();
  };
  const group = new THREE.Group();
  const upper = part((b) => {
    b.ball('shirt', 0.078, [0, 0, 0]);
    b.rod('shirt', [0, 0, 0], [0, 0, 0.24], 0.066, 12, 0.055);
  });
  const lower = part((b) => {
    b.ball('shirt', 0.058, [0, 0, 0]);
    b.rod('shirt', [0, 0, 0], [0, 0, 0.08], 0.058, 12, 0.056);
    b.rod('skin', [0, 0, 0.07], [0, 0, 0.22], 0.043, 10, 0.036);
    b.ball('gloves', 0.052, [0, 0, 0.24], [0.9, 0.9, 1.15]);
  });
  group.add(upper, lower);
  return { group, upper, lower, side };
}

const shoulder = new THREE.Vector3();
const hand = new THREE.Vector3();
const elbow = new THREE.Vector3();
const along = new THREE.Vector3();
const bendWay = new THREE.Vector3();

/** Bends both arms so the gloves sit on the steering wheel, turned by `steer`, or wave overhead when `cheer` is 1. */
export function reachFor(figure, steer, cheer = 0) {
  for (const arm of figure.arms) {
    shoulder.set(arm.side * 0.2, 0.38, 0);
    const grip = figure.hands;
    const a = -steer + (arm.side > 0 ? 0 : Math.PI);
    hand.set(grip.x + Math.cos(a) * grip.radius, grip.y - 0.1 + Math.sin(a) * grip.radius * grip.tilt, grip.z + Math.sin(a) * grip.radius * Math.sqrt(1 - grip.tilt * grip.tilt));
    if (cheer > 0) hand.lerp(along.set(arm.side * 0.34, 0.86, 0.12), cheer);
    along.copy(hand).sub(shoulder);
    const reach = Math.min(0.47, Math.max(0.12, along.length()));
    along.normalize();
    const half = reach / 2;
    const out = Math.sqrt(Math.max(0.0001, 0.24 * 0.24 - half * half));
    bendWay.set(arm.side * 0.75, -0.65, -0.2).addScaledVector(along, -bendWay.dot(along)).normalize();
    elbow.copy(shoulder).addScaledVector(along, half).addScaledVector(bendWay, out);
    arm.upper.position.copy(shoulder);
    pointAlong(arm.upper, shoulder, elbow);
    arm.lower.position.copy(elbow);
    pointAlong(arm.lower, elbow, hand);
  }
}

const FORWARD = new THREE.Vector3(0, 0, 1);
function pointAlong(object, from, to) {
  object.quaternion.setFromUnitVectors(FORWARD, along.copy(to).sub(from).normalize());
}

function clothMaterials(look) {
  const cloth = (color, roughness = 0.88) => new THREE.MeshStandardMaterial({ color, roughness });
  return {
    skin: cloth(look.skin, 0.62), shirt: cloth(look.shirt), overalls: cloth(look.overalls), hair: cloth(look.hair, 0.8), scarf: cloth(look.scarf ?? '#d8261c'),
    boots: cloth('#3b2a1c', 0.6), gloves: cloth(look.gloves ?? '#c99a5a', 0.75), white: cloth('#ffffff', 0.3), pupil: cloth('#1a1512', 0.3), hat: cloth(look.hatColour, 0.8), band: cloth(look.bandColour ?? '#7a1f14', 0.7),
    shell: new THREE.MeshPhysicalMaterial({ color: look.hatColour, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.06 }),
    glassVeil: new THREE.MeshStandardMaterial({ color: '#3a3a34', transparent: true, opacity: 0.5, side: THREE.DoubleSide }),
    visor: new THREE.MeshPhysicalMaterial({ color: '#14202a', roughness: 0.08, metalness: 0.4, clearcoat: 1 }),
  };
}
