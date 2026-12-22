// The clippings bag: stitched canvas on a steel hoop. It hangs slack when empty and swells round as it fills.
import * as THREE from 'three';
import { makeRandom } from '../../maths/random.js';
import { Bench } from './bench.js';

const RINGS = 14;
const AROUND = 28;

/** size: [width, height, depth]. The bag hangs from a hoop at the origin's top edge. */
export function makeGrassBag(paints, size, number) {
  const bench = new Bench(paints);
  const [w, h, d] = size;
  bench.pipe('steel', [[-w / 2, 0, d / 2], [w / 2, 0, d / 2], [w / 2, 0.02, -d / 2], [-w / 2, 0.02, -d / 2]], 0.021, 8, true);
  bench.rods('steel', [w / 2, 0, d / 2], [w / 2 - 0.03, -h * 0.92, d / 2], 0.014);
  bench.pipe('accent', [[-w * 0.3, 0.05, -d / 2 - 0.01], [-w * 0.2, 0.11, -d / 2 - 0.05], [w * 0.2, 0.11, -d / 2 - 0.05], [w * 0.3, 0.05, -d / 2 - 0.01]], 0.018, 8);
  const group = bench.weld();

  const canvas = new THREE.Mesh(softBox(), bench.materials.canvas);
  const piping = new THREE.Mesh(seamStrips(), new THREE.MeshStandardMaterial({ color: '#7c4a26', roughness: 0.8, side: THREE.DoubleSide }));
  const heap = new THREE.Mesh(clippingsHeap(), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, side: THREE.DoubleSide }));
  for (const mesh of [canvas, piping, heap]) {
    mesh.castShadow = mesh.receiveShadow = true;
    group.add(mesh);
  }
  const plate = numberPlate(number, paints.main);
  plate.position.set(0, -h * 0.44, -d / 2 - 0.097);
  plate.rotation.set(-0.06, Math.PI, 0);
  plate.scale.set(h * 0.6, h * 0.6, 1);
  group.add(plate);

  let shown = -1;
  const setFill = (fill) => {
    if (Math.abs(fill - shown) < 0.015) return;
    shown = fill;
    shapeBag(canvas.geometry, w, h, d, fill);
    shapeSeams(piping.geometry, w, h, d, fill);
    heap.visible = fill > 0.12;
    heap.scale.set(w * 0.44, 0.04 + fill * 0.17, d * 0.44);
    heap.position.y = -0.1 + fill * 0.1;
    const push = d * (0.02 + fill * 0.13);
    plate.position.z = -d / 2 - 0.03 - push;
  };
  setFill(0.4);
  group.userData.setFill = setFill;
  return group;
}

/** A point on the cloth: `t` runs from the hoop to the bottom, `a` round the bag in steps of AROUND. */
function clothPoint(t, a, w, h, d, fill, grow = 1) {
  const low = Math.min(1, t * 1.18);
  const round = Math.sqrt(Math.max(0, 1 - Math.max(0, (t - 0.72) / 0.28) ** 2));
  const swell = 1 + Math.sin(Math.PI * Math.min(1, t * 1.05)) * (0.24 * fill - 0.1 * (1 - fill));
  const turn = (a / AROUND) * Math.PI * 2 + Math.PI / 4;
  const c = Math.cos(turn);
  const s = Math.sin(turn);
  const square = 0.42 + fill * 0.16;
  const cx = Math.sign(c) * Math.abs(c) ** square;
  const cz = Math.sign(s) * Math.abs(s) ** square;
  const wrinkle = 1 + Math.sin(a * 2.9 + t * 9) * 0.022 * (1.4 - fill) * Math.sin(Math.PI * t);
  const wide = swell * round * wrinkle * grow;
  return [cx * (w / 2) * wide, -h * (0.72 + 0.28 * fill) * low * (0.94 + 0.06 * Math.cos(a)), cz * (d / 2) * wide];
}

const SEAMS = [3.5, 10.5, 17.5, 24.5];

/** Narrow strips of piping down the four corners of the cloth and once round under the hoop. */
function seamStrips() {
  const geometry = new THREE.BufferGeometry();
  const index = [];
  const strips = [...SEAMS.map((a) => ({ along: RINGS, at: (k) => [k / RINGS, a] })), { along: AROUND, at: (k) => [0.055, k] }];
  let first = 0;
  for (const { along } of strips) {
    for (let k = 0; k < along; k++) index.push(first + k * 2, first + k * 2 + 1, first + k * 2 + 2, first + k * 2 + 1, first + k * 2 + 3, first + k * 2 + 2);
    first += (along + 1) * 2;
  }
  geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(first * 3), 3));
  geometry.setIndex(index);
  geometry.userData.strips = strips;
  return geometry;
}

function shapeSeams(geometry, w, h, d, fill) {
  const p = geometry.getAttribute('position');
  let o = 0;
  geometry.userData.strips.forEach(({ along, at }, s) => {
    for (let k = 0; k <= along; k++) {
      const [t, a] = at(k);
      const hoop = s === SEAMS.length;
      p.setXYZ(o++, ...clothPoint(hoop ? t - 0.016 : t, hoop ? a : a - 0.13, w, h, d, fill, 1.022));
      p.setXYZ(o++, ...clothPoint(hoop ? t + 0.016 : t, hoop ? a : a + 0.13, w, h, d, fill, 1.022));
    }
  });
  p.needsUpdate = true;
  geometry.computeVertexNormals();
  geometry.computeBoundingSphere();
}

function softBox() {
  const geometry = new THREE.BufferGeometry();
  const count = (RINGS + 1) * (AROUND + 1);
  geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(count * 3), 3));
  const uv = new Float32Array(count * 2);
  const index = [];
  for (let r = 0; r <= RINGS; r++) {
    for (let a = 0; a <= AROUND; a++) {
      const o = r * (AROUND + 1) + a;
      uv[o * 2] = (a / AROUND) * 3;
      uv[o * 2 + 1] = r / RINGS;
      if (r === RINGS || a === AROUND) continue;
      index.push(o, o + 1, o + AROUND + 1, o + 1, o + AROUND + 2, o + AROUND + 1);
    }
  }
  geometry.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  geometry.setIndex(index);
  return geometry;
}

function shapeBag(geometry, w, h, d, fill) {
  const p = geometry.getAttribute('position');
  for (let r = 0; r <= RINGS; r++) for (let a = 0; a <= AROUND; a++) p.setXYZ(r * (AROUND + 1) + a, ...clothPoint(r / RINGS, a, w, h, d, fill));
  p.needsUpdate = true;
  geometry.computeVertexNormals();
  geometry.computeBoundingSphere();
}

/** A soft mound with some hundreds of cut blades lying on it every way. */
function clippingsHeap() {
  const random = makeRandom(77);
  const position = [];
  const normal = [];
  const color = [];
  const index = [];
  const greens = ['#4f7d22', '#7fae35', '#a9c552', '#c9b45a'].map((c) => new THREE.Color(c));
  const put = (p, n, c) => { position.push(p.x, p.y, p.z); normal.push(n.x, n.y, n.z); color.push(c.r, c.g, c.b); return position.length / 3 - 1; };
  const n = new THREE.Vector3();
  const p = new THREE.Vector3();
  const lump = (v) => 1 + 0.07 * Math.sin(v.x * 7 + v.z * 5) * Math.cos(v.z * 9 - v.x * 3);
  const across = 20;
  const down = 7;
  for (let r = 0; r <= down; r++) for (let a = 0; a <= across; a++) {
    const tilt = (r / down) * Math.PI * 0.62;
    n.set(Math.sin(tilt) * Math.cos((a / across) * Math.PI * 2), Math.cos(tilt), Math.sin(tilt) * Math.sin((a / across) * Math.PI * 2));
    put(p.copy(n).multiplyScalar(lump(n) * 0.97), n, greens[0]);
    if (r < down && a < across) {
      const o = r * (across + 1) + a;
      index.push(o, o + 1, o + across + 1, o + 1, o + across + 2, o + across + 1);
    }
  }
  const way = new THREE.Vector3();
  const wide = new THREE.Vector3();
  const corner = new THREE.Vector3();
  for (let i = 0; i < 420; i++) {
    const tilt = Math.acos(1 - random() * 1.25);
    const a = random() * Math.PI * 2;
    n.set(Math.sin(tilt) * Math.cos(a), Math.cos(tilt), Math.sin(tilt) * Math.sin(a));
    p.copy(n).multiplyScalar(lump(n) + 0.01 + random() * 0.05);
    way.set(random() - 0.5, (random() - 0.5) * 0.5, random() - 0.5).cross(n).normalize().addScaledVector(n, random() * 0.35);
    wide.crossVectors(way, n).normalize().multiplyScalar(0.022 + random() * 0.018);
    way.multiplyScalar(0.12 + random() * 0.2);
    const shade = greens[1 + Math.floor(random() ** 1.4 * 3)];
    const first = put(corner.copy(p).add(wide), n, shade);
    put(corner.copy(p).sub(wide), n, shade);
    put(corner.copy(p).add(way), n, shade);
    index.push(first, first + 1, first + 2);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(position, 3));
  geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normal, 3));
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(color, 3));
  geometry.setIndex(index);
  return geometry;
}

/** A white plate with the racer's number, one unit high. */
export function numberPlate(number, colour) {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const pen = canvas.getContext('2d');
  pen.fillStyle = '#fffaf0';
  pen.beginPath();
  pen.arc(size / 2, size / 2, size * 0.48, 0, Math.PI * 2);
  pen.fill();
  pen.lineWidth = size * 0.055;
  pen.strokeStyle = colour;
  pen.stroke();
  pen.fillStyle = '#17140f';
  pen.font = `${size * 0.66}px Slab, serif`;
  pen.textAlign = 'center';
  pen.textBaseline = 'middle';
  pen.fillText(String(number), size / 2, size * 0.53);
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshStandardMaterial({ map, transparent: true, roughness: 0.5, polygonOffset: true, polygonOffsetFactor: -2 }));
  mesh.receiveShadow = true;
  return mesh;
}
