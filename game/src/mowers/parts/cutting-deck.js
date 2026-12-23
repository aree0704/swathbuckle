// The cutting deck: a pressed steel shell with spinning blades beneath and a chute that throws the clippings.
import * as THREE from 'three';
import { Bench } from './bench.js';
import { makeDeckBelt } from './deck-belt.js';
import { stickGrass } from './stuck-grass.js';

/** A rotary deck `width` wide and `depth` long, at the origin on the ground. Returns {shell, blades}. */
export function makeRotaryDeck(paints, { width, depth = 0.72, spindles = 2, chute = 1, colour = 'paint' }) {
  const bench = new Bench(paints);
  const w = width / 2;
  const step = width / spindles;
  // Outline from above, scalloped round each blade.
  const outline = [];
  const scallops = 12;
  for (let s = 0; s < spindles; s++) for (let k = 0; k <= scallops; k++) {
    const a = Math.PI * (k / scallops);
    outline.push([-w + step * (s + 0.5) - Math.cos(a) * step * 0.54, Math.sin(a) * depth * 0.18 + depth * 0.36]);
  }
  for (let s = spindles - 1; s >= 0; s--) for (let k = 0; k <= scallops; k++) {
    const a = Math.PI * (k / scallops);
    outline.push([-w + step * (s + 0.5) + Math.cos(a) * step * 0.54, -Math.sin(a) * depth * 0.18 - depth * 0.36]);
  }
  const shape = new THREE.Shape(outline.map(([x, z]) => new THREE.Vector2(x, z)));
  const shell = new THREE.ExtrudeGeometry(shape, { depth: 0.12, bevelEnabled: true, bevelSize: 0.045, bevelThickness: 0.05, bevelSegments: 4, curveSegments: 8 });
  shell.rotateX(-Math.PI / 2);
  bench.add(colour, shell, { at: [0, 0.13, 0] });
  const skirt = new THREE.ExtrudeGeometry(shape, { depth: 0.05, bevelEnabled: true, bevelSize: 0.058, bevelThickness: 0.012, bevelSegments: 1, curveSegments: 8 });
  skirt.rotateX(-Math.PI / 2);
  bench.add('dark', skirt, { at: [0, 0.075, 0] });
  for (let s = 0; s < spindles; s++) {
    const x = -w + step * (s + 0.5);
    bench.lathe('dark', [[step * 0.3, 0.29], [step * 0.29, 0.315], [step * 0.12, 0.32], [step * 0.1, 0.36], [0.001, 0.362]], { at: [x, 0, 0] }, 24);
    bench.lathe('steel', [[0.05, 0.35], [0.05, 0.385], [0.028, 0.39], [0.001, 0.39]], { at: [x, 0, 0] }, 12);
    for (let k = 0; k < 4; k++) bench.add('steel', new THREE.CylinderGeometry(0.014, 0.014, 0.02, 6), { at: [x + Math.cos(k * 1.57 + 0.78) * step * 0.22, 0.326, Math.sin(k * 1.57 + 0.78) * step * 0.22] });
  }
  stickGrass(bench, { at: [0, 0.302, depth * 0.3], size: [width * 0.9, depth * 0.3], count: Math.round(width * 58), seed: Math.round(width * 100), droop: 0.3 });
  stickGrass(bench, { at: [0, 0.302, -depth * 0.3], size: [width * 0.9, depth * 0.26], count: Math.round(width * 26), seed: Math.round(width * 100) + 1 });
  // Yellow and black warning strip along the front lip, scuffed where it meets the stalks.
  for (let k = 0; k < 9; k++) bench.box(k % 2 ? 'dark' : 'trim', [width * 0.055, 0.03, 0.012], [(k - 4) * width * 0.056, 0.2, depth * 0.545 + 0.04 - (spindles > 1 && Math.abs(k - 4) < 2 ? 0.05 : 0)], [0, 0, 0.35], 0.004);
  for (const x of [-w * 0.72, w * 0.72]) {
    bench.box('steel', [0.03, 0.2, 0.05], [x, 0.24, depth * 0.56]);
    bench.add('rubber', new THREE.CylinderGeometry(0.075, 0.075, 0.05, 18), { at: [x, 0.08, depth * 0.62], turn: [0, 0, Math.PI / 2] });
    bench.add('trim', new THREE.CylinderGeometry(0.035, 0.035, 0.054, 12), { at: [x, 0.08, depth * 0.62], turn: [0, 0, Math.PI / 2] });
  }
  if (chute) {
    const x = chute * (w + 0.13);
    bench.box('dark', [0.32, 0.018, depth * 0.62], [x, 0.25, -0.02], [0, 0, -chute * 0.32], 0.008);
    for (const z of [-0.31, 0.29]) bench.box('dark', [0.3, 0.13, 0.016], [x, 0.185, z * depth], [0, 0, -chute * 0.3], 0.006);
    for (const z of [-0.2, 0, 0.2]) bench.box('trim', [0.05, 0.006, 0.05], [x + chute * 0.09, 0.236, z * depth], [0, 0.78, -chute * 0.32], 0.002);
  }
  const group = bench.weld();
  const belt = spindles > 1 ? makeDeckBelt(w - step * 0.5, step * 0.13, 0.352) : null;
  if (belt) group.add(belt);
  const blades = [];
  for (let s = 0; s < spindles; s++) {
    const bladeBench = new Bench(paints);
    bladeBench.box('steel', [step * 0.96, 0.014, 0.07], [0, 0, 0], [0, 0, 0], 0.004);
    // The pulley cap turns with the blade, so you can see from above that it is live.
    for (const a of [0, Math.PI / 2]) bladeBench.box('steel', [step * 0.17, 0.014, 0.026], [0, 0.312, 0], [0, a, 0], 0.004);
    const blade = bladeBench.weld();
    blade.position.set(-w + step * (s + 0.5), 0.09, 0);
    blade.rotation.y = s * 0.8;
    group.add(blade);
    blades.push(blade);
  }
  return { group, blades, belt, chuteAt: [chute * (w + 0.25), 0.2, 0] };
}

/** An old-fashioned reel: steel blades twisted round a drum between two side plates. */
export function makeReel(paints, { width, radius = 0.24 }) {
  const frame = new Bench(paints);
  const w = width / 2;
  for (const x of [-w, w]) {
    frame.lathe('paint', [[0.001, -0.04], [radius * 0.96, -0.04], [radius * 1.12, -0.028], [radius * 1.14, 0], [radius * 1.12, 0.028], [radius * 0.96, 0.04], [0.001, 0.04]], { at: [x, radius * 1.05, 0], turn: [0, 0, Math.PI / 2] }, 34);
    frame.lathe('chrome', [[0.001, -0.075], [0.055, -0.07], [0.075, -0.05], [0.08, 0]], { at: [x, radius * 1.05, 0], turn: [0, 0, (x > 0 ? 1 : -1) * Math.PI / 2] }, 18);
    for (let k = 0; k < 6; k++) frame.add('dark', new THREE.CylinderGeometry(0.036, 0.036, 0.09, 12), { at: [x, radius * (1.05 + Math.sin(k * 1.047) * 0.66), Math.cos(k * 1.047) * radius * 0.66], turn: [0, 0, Math.PI / 2] });
  }
  frame.rod('paint', [-w, radius * 2.2, -0.05], [w, radius * 2.2, -0.05], 0.042, 14);
  frame.box('steel', [width, 0.03, 0.12], [0, 0.05, -radius * 0.7], [0.3, 0, 0], 0.008);
  frame.rod('wood', [-w * 0.94, 0.09, -radius * 1.5], [w * 0.94, 0.09, -radius * 1.5], 0.085, 18);
  frame.box('dark', [width * 0.96, 0.02, 0.3], [0, radius * 1.95, -radius * 0.95], [-0.5, 0, 0], 0.008);
  const group = frame.weld();

  const spin = new Bench(paints);
  spin.rod('steel', [-w, 0, 0], [w, 0, 0], 0.03, 10);
  for (const x of [-0.66, -0.22, 0.22, 0.66]) spin.add('paint', new THREE.CylinderGeometry(radius * 0.6, radius * 0.6, 0.014, 20), { at: [x * w, 0, 0], turn: [0, 0, Math.PI / 2] });
  for (let k = 0; k < 7; k++) {
    const points = [];
    for (let i = 0; i <= 8; i++) {
      const a = (k / 7) * Math.PI * 2 + (i / 8) * 1.5;
      points.push(new THREE.Vector3((i / 4 - 1) * w * 0.97, Math.sin(a) * radius * 0.9, Math.cos(a) * radius * 0.9));
    }
    const strip = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 26, 0.022, 4);
    spin.add('chrome', strip);
  }
  const drum = spin.weld();
  drum.position.y = radius * 1.05;
  group.add(drum);
  return { group, blades: [], drum, chuteAt: [0, radius * 2.2, -radius] };
}
