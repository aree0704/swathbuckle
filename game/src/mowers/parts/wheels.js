// Tyres and rims: deep farm lugs, ribbed front wheels, small castors, each on its own axle.
import * as THREE from 'three';
import { Bench } from './bench.js';

/** A wheel on the x axis, centred on its hub. */
export function makeWheel(paints, { radius, width, rim = 'trim', hub = 'chrome', tread = 'lugs', dish = 0.4 }) {
  const bench = new Bench(paints);
  const across = { turn: [0, 0, Math.PI / 2] };
  const w = width / 2;
  const inner = radius * 0.6;
  // The tyre: a soft-shouldered ring.
  bench.lathe('rubber', [
    [inner, -w * 0.72], [inner + (radius - inner) * 0.25, -w * 0.96], [radius * 0.86, -w], [radius * 0.955, -w * 0.82], [radius * 0.985, -w * 0.4],
    [radius * 0.99, 0], [radius * 0.985, w * 0.4], [radius * 0.955, w * 0.82], [radius * 0.86, w], [inner + (radius - inner) * 0.25, w * 0.96], [inner, w * 0.72],
  ], across, 40);
  if (tread === 'lugs') addLugs(bench, radius, width, Math.round(radius * 46));
  else if (tread === 'ribs') for (const x of [-0.55, 0, 0.55]) bench.add('rubber', new THREE.TorusGeometry(radius * 0.985, radius * 0.035, 6, 36), { at: [x * w, 0, 0], turn: [0, Math.PI / 2, 0] });
  else addLugs(bench, radius, width, Math.round(radius * 60), 0.5);
  // The rim, dished on both sides, with a rolled lip.
  for (const side of [-1, 1]) {
    bench.lathe(rim, [
      [0.001, -w * dish], [inner * 0.42, -w * dish], [inner * 0.6, -w * (dish * 0.4)], [inner * 0.86, -w * (dish * 0.5)], [inner * 0.95, -w * 0.76], [inner * 1.03, -w * 0.8], [inner * 1.04, -w * 0.66],
    ].map(([r, y]) => [r, y]), { turn: [0, 0, side * Math.PI / 2] }, 32);
    bench.lathe(hub, [[0.001, -w * dish - 0.045], [radius * 0.09, -w * dish - 0.04], [radius * 0.12, -w * dish - 0.02], [radius * 0.13, -w * dish + 0.01]], { turn: [0, 0, side * Math.PI / 2] }, 18);
    for (let k = 0; k < 5; k++) {
      const a = (k / 5) * Math.PI * 2;
      bench.add('steel', new THREE.CylinderGeometry(radius * 0.035, radius * 0.035, 0.03, 6), { at: [side * (w * dish + 0.006), Math.cos(a) * inner * 0.31, Math.sin(a) * inner * 0.31], turn: [0, 0, Math.PI / 2] });
      bench.add('dark', new THREE.CylinderGeometry(inner * 0.1, inner * 0.1, 0.02, 12), { at: [side * (w * dish * 0.42 + 0.001), Math.cos(a + 0.6) * inner * 0.73, Math.sin(a + 0.6) * inner * 0.73], turn: [0, 0, Math.PI / 2] });
    }
  }
  const wheel = bench.weld();
  wheel.userData.radius = radius;
  return wheel;
}

function addLugs(bench, radius, width, count, small = 1) {
  const lug = new THREE.BoxGeometry(width * 0.56, radius * 0.1 * small, radius * 0.075);
  for (let k = 0; k < count; k++) {
    for (const side of [-1, 1]) {
      const a = ((k + (side > 0 ? 0.5 : 0)) / count) * Math.PI * 2;
      const place = new THREE.Object3D();
      place.rotation.order = 'XYZ';
      place.rotation.x = a;
      place.updateMatrix();
      const piece = lug.clone();
      piece.rotateY(side * 0.62);
      piece.rotateZ(side * -0.1);
      piece.translate(side * width * 0.24, radius * 0.985, 0);
      piece.applyMatrix4(place.matrix);
      bench.add('rubber', piece);
    }
  }
}
