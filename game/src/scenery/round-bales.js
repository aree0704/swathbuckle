// Round bales left lying in rows on the pasture inside the course: they give the land a scale and long shadows.
import * as THREE from 'three';
import { softShadows } from '../lighting/soft-shadow.js';
import { makeRandom } from '../maths/random.js';

const RADIUS = 0.82;
const WIDTH = 1.25;
const ROW = 21;
const EVERY = 13;

export function layRoundBales(field) {
  const spots = findSpots(field);
  const mesh = new THREE.InstancedMesh(baleGeometry(), new THREE.MeshLambertMaterial({ vertexColors: true }), Math.max(1, spots.length));
  mesh.count = spots.length;
  const place = new THREE.Object3D();
  const tone = new THREE.Color();
  spots.forEach(([x, z, turn, size], i) => {
    // Settled into the turf on its lower side, so that no bale floats on a slope.
    const low = Math.min(...[[-0.7, 0], [0.7, 0], [0, -0.7], [0, 0.7]].map(([dx, dz]) => field.land.heightAt(x + dx, z + dz)));
    place.position.set(x, low + RADIUS * size * 0.9, z);
    place.rotation.y = turn;
    place.scale.setScalar(size);
    place.updateMatrix();
    mesh.setMatrixAt(i, place.matrix);
    mesh.setColorAt(i, tone.setScalar(0.86 + (i % 5) * 0.06));
  });
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  mesh.computeBoundingSphere();
  const { land } = field;
  const patches = softShadows(spots.map(([x, z, turn, size]) => ({ x, z, y: land.heightAt(x, z), turn, size, slope: land.slopeAt(x, z, 0.9) })), 2.2, 2.6, 0.72);
  const group = new THREE.Group();
  group.add(mesh, patches);
  return group;
}

// Along the rows the baler drove, wherever there is open grass.
function findSpots({ corridor, plan }) {
  const random = makeRandom((plan.seed ?? 1) * 31 + 5);
  const spots = [];
  const [lx, lz] = plan.landmark?.at ?? [999, 999];
  const turn = plan.haySlant ?? 0.32;
  const c = Math.cos(turn);
  const s = Math.sin(turn);
  for (let a = -200; a <= 200; a += ROW) for (let b = -200; b <= 200; b += EVERY) {
    if (random() < 0.42) continue;
    const u = a + random.range(-1.2, 1.2);
    const v = b + random.range(-4, 4);
    const x = u * c - v * s;
    const z = u * s + v * c;
    if (Math.max(Math.abs(x), Math.abs(z)) > 152 || corridor.distanceToEdge(x, z) < 5) continue;
    if (Math.hypot(x - lx, z - lz) < 13 || (plan.carpets ?? []).some((k) => Math.hypot(x - k.at[0], z - k.at[1]) < k.radius * 0.9)) continue;
    spots.push([x, z, -turn + random.range(-0.5, 0.5) + (random() < 0.15 ? 1.4 : 0), random.range(0.92, 1.12)]);
  }
  return spots;
}

// A drum on its side: windings on the round, a spiral of light and dark on the ends.
function baleGeometry() {
  const position = [];
  const normal = [];
  const color = [];
  const index = [];
  const around = 18;
  const straw = new THREE.Color('#cdb26c');
  const deep = new THREE.Color('#6e5426');
  const shade = new THREE.Color();
  const put = (x, y, z, nx, ny, nz, light) => {
    position.push(x, y, z);
    normal.push(nx, ny, nz);
    // Dark and damp where it lies in the grass, bleached along the top.
    shade.copy(deep).lerp(straw, light * (0.72 + 0.28 * (y / RADIUS))).multiplyScalar(0.42 + 0.5 * THREE.MathUtils.smoothstep(y / RADIUS, -1, 0.7));
    color.push(shade.r, shade.g, shade.b);
    return position.length / 3 - 1;
  };
  const bands = 6;
  for (let k = 0; k <= bands; k++) for (let i = 0; i <= around; i++) {
    const a = (i / around) * Math.PI * 2;
    const r = RADIUS * (k === 0 || k === bands ? 0.95 : 1);
    put((k / bands - 0.5) * WIDTH, Math.cos(a) * r, Math.sin(a) * r, 0, Math.cos(a), Math.sin(a), k % 2 ? 0.95 : 0.7);
  }
  for (let k = 0; k < bands; k++) for (let i = 0; i < around; i++) {
    const p = k * (around + 1) + i;
    index.push(p, p + around + 1, p + 1, p + 1, p + around + 1, p + around + 2);
  }
  for (const side of [-1, 1]) {
    const rings = [0.95, 0.86, 0.76, 0.66, 0.55, 0.44, 0.32, 0.2, 0];
    const first = position.length / 3;
    rings.forEach((part, ring) => { for (let i = 0; i <= around; i++) {
      const a = (i / around) * Math.PI * 2;
      put(side * WIDTH * (0.5 + (ring % 2) * 0.012), Math.cos(a) * RADIUS * part, Math.sin(a) * RADIUS * part, side, 0, 0, ring % 2 ? 0.12 : 0.7);
    } });
    for (let ring = 0; ring < rings.length - 1; ring++) for (let i = 0; i < around; i++) {
      const p = first + ring * (around + 1) + i;
      const q = p + around + 1;
      if (side > 0) index.push(p, p + 1, q, p + 1, q + 1, q);
      else index.push(p, q, p + 1, p + 1, q, q + 1);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(position, 3));
  geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normal, 3));
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(color, 3));
  geometry.setIndex(index);
  return geometry;
}
