// Hedges with height and shadow along the farm borders beyond the wall, with a gate gap here and there.
import * as THREE from 'three';
import { FIELD_SIZE, countryHeight } from '../fields/land.js';
import { makeRandom } from '../maths/random.js';
import { walkBorders } from './farm-borders.js';

const STEP = 4.4;
const REACH = 470;

export function plantHedgerows(field, seed, material) {
  const random = makeRandom(seed * 17 + 3);
  const spots = [];
  walkBorders(REACH, STEP, (x, z, turn) => {
    if (Math.max(Math.abs(x), Math.abs(z)) < FIELD_SIZE / 2 + 6 || Math.hypot(x, z) > REACH) return;
    if (random() < 0.06) return;
    spots.push({ x, z, turn, y: countryHeight(field.plan.land, x, z), high: random.range(0.8, 1.35) * (random() < 0.12 ? 1.6 : 1), tone: random.range(0.78, 1.12) });
  });
  const mesh = new THREE.InstancedMesh(hedgeLump(random), material, Math.max(1, spots.length));
  mesh.name = 'hedgerows';
  mesh.count = spots.length;
  const place = new THREE.Object3D();
  const tone = new THREE.Color();
  spots.forEach((s, i) => {
    place.position.set(s.x, s.y - 0.35, s.z);
    place.rotation.y = s.turn;
    place.scale.set(1, s.high, 1);
    place.updateMatrix();
    mesh.setMatrixAt(i, place.matrix);
    mesh.setColorAt(i, tone.setRGB(s.tone, s.tone * 1.02, s.tone * 0.92));
  });
  mesh.computeBoundingSphere();
  return { mesh, spots };
}

// One length of hedge: a long uneven loaf, dark at the foot and lit along its top.
function hedgeLump(random) {
  const geometry = new THREE.IcosahedronGeometry(1, 1);
  const p = geometry.getAttribute('position');
  const n = geometry.getAttribute('normal');
  const color = new Float32Array(p.count * 3);
  const foot = new THREE.Color('#24481a');
  const crown = new THREE.Color('#7da43c');
  const shade = new THREE.Color();
  const bumps = Array.from({ length: 6 }, () => [random.range(1.5, 5), random() * 6, random.range(1.5, 5), random() * 6]);
  for (let i = 0; i < p.count; i++) {
    const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)];
    let lump = 1;
    for (const [a, b, c, d] of bumps) lump += 0.045 * Math.sin(x * a * 2 + z * c + b) * Math.cos(y * c * 1.7 + d);
    p.setXYZ(i, x * 1.15 * lump, Math.max(0, y * 0.75 + 0.75) * lump * 1.35, z * 2.9 * lump);
    n.setXYZ(i, x * 0.75, y + 0.25, z * 0.35);
    shade.copy(foot).lerp(crown, Math.min(1, Math.max(0, y * 0.55 + 0.42 + (lump - 1) * 2)));
    shade.toArray(color, i * 3);
  }
  geometry.setAttribute('color', new THREE.BufferAttribute(color, 3));
  geometry.normalizeNormals(); // rounded by hand: the lump is lit as one soft loaf, not as facets
  return geometry;
}
