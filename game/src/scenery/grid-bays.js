// The eight places on the starting grid, chalked on the grass: a bar to stop at and a short line down either side.
import * as THREE from 'three';
import { gridPlace } from '../fields/build-field.js';
import { paintedTexture } from './field-bench.js';

const BAY = { wide: 2.9, long: 1.9, nose: 2.05, line: 0.3 };
const STEP = 0.3;

export function chalkGridBays(field, places = 8) {
  const position = [];
  const uv = [];
  const index = [];
  // One chalk line from a to b in the bay's own space (x to the left, z ahead), following the ground.
  const chalk = (spot, a, b) => {
    const sin = Math.sin(spot.heading);
    const cos = Math.cos(spot.heading);
    const long = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const side = [(b[1] - a[1]) / long, -(b[0] - a[0]) / long];
    const steps = Math.ceil(long / STEP);
    for (let i = 0; i <= steps; i++) {
      for (const k of [-0.5, 0.5]) {
        const across = a[0] + ((b[0] - a[0]) * i) / steps + side[0] * k * BAY.line;
        const ahead = a[1] + ((b[1] - a[1]) * i) / steps + side[1] * k * BAY.line;
        const x = spot.x + across * cos + ahead * sin;
        const z = spot.z - across * sin + ahead * cos;
        position.push(x, field.land.heightAt(x, z) + 0.05, z);
        uv.push(((i / steps) * long) / 1.6 + spot.x, k + 0.5);
      }
      const v = position.length / 3 - 2;
      if (i > 0) index.push(v - 2, v, v - 1, v, v + 1, v - 1);
    }
  };
  const half = BAY.wide / 2;
  for (let place = 0; place < places; place++) {
    const spot = gridPlace(field, place);
    chalk(spot, [-half, BAY.nose], [half, BAY.nose]);
    for (const s of [-half, half]) chalk(spot, [s, BAY.nose], [s, BAY.nose - BAY.long]);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(position, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geometry.setAttribute('normal', new THREE.Float32BufferAttribute(position.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3));
  geometry.setIndex(index);
  const mesh = new THREE.Mesh(geometry, new THREE.MeshLambertMaterial({
    color: '#f4efe0', map: chalkTexture(), transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
  }));
  mesh.receiveShadow = true;
  return mesh;
}

/** Powder on grass: solid in the middle, crumbling at both edges. */
function chalkTexture() {
  const map = paintedTexture(256, 32, (pen, w, h) => {
    let s = 11;
    const random = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 4200; i++) {
      const y = (0.5 + (random() - 0.5) * (0.35 + random() * 0.65)) * h;
      pen.fillStyle = `rgba(255,255,255,${0.35 + random() * 0.6})`;
      pen.fillRect(random() * w, y, 1 + random() * 4, 1 + random() * 2);
    }
  });
  map.wrapS = THREE.RepeatWrapping;
  return map;
}
