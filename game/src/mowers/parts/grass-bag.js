// The clippings bag: stitched canvas on a steel hoop. It hangs slack when empty and swells round as it fills.
import * as THREE from 'three';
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
  const piping = new THREE.Mesh(softBox(true), bench.materials.accent);
  const heap = new THREE.Mesh(clippingsHeap(), new THREE.MeshStandardMaterial({ color: '#6d9a2c', roughness: 1 }));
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
    shapeBag(piping.geometry, w, h, d, fill);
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

function softBox(seamsOnly = false) {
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
      const seam = a % 7 === 3 || r === 1;
      if (seamsOnly && !seam) continue;
      index.push(o, o + 1, o + AROUND + 1, o + 1, o + AROUND + 2, o + AROUND + 1);
    }
  }
  geometry.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  geometry.setIndex(index);
  geometry.userData.seam = seamsOnly;
  return geometry;
}

function shapeBag(geometry, w, h, d, fill) {
  const p = geometry.getAttribute('position');
  const grow = geometry.userData.seam ? 1.012 : 1;
  for (let r = 0; r <= RINGS; r++) {
    const t = r / RINGS;
    const low = Math.min(1, t * 1.18);
    const round = Math.sqrt(Math.max(0, 1 - Math.max(0, (t - 0.72) / 0.28) ** 2));
    const swell = 1 + Math.sin(Math.PI * Math.min(1, t * 1.05)) * (0.24 * fill - 0.1 * (1 - fill));
    for (let a = 0; a <= AROUND; a++) {
      const turn = (a / AROUND) * Math.PI * 2 + Math.PI / 4;
      const c = Math.cos(turn);
      const s = Math.sin(turn);
      const square = 0.42 + fill * 0.16;
      const cx = Math.sign(c) * Math.abs(c) ** square;
      const cz = Math.sign(s) * Math.abs(s) ** square;
      const wrinkle = 1 + Math.sin(a * 2.9 + t * 9) * 0.022 * (1.4 - fill) * Math.sin(Math.PI * t);
      p.setXYZ(r * (AROUND + 1) + a, cx * (w / 2) * swell * round * wrinkle * grow, -h * (0.72 + 0.28 * fill) * low * (0.94 + 0.06 * Math.cos(a)), cz * (d / 2) * swell * round * wrinkle * grow);
    }
  }
  p.needsUpdate = true;
  geometry.computeVertexNormals();
  geometry.computeBoundingSphere();
}

function clippingsHeap() {
  const geometry = new THREE.IcosahedronGeometry(1, 4);
  const p = geometry.getAttribute('position');
  for (let i = 0; i < p.count; i++) {
    const n = Math.sin(p.getX(i) * 23) * Math.cos(p.getZ(i) * 19) * Math.sin(p.getY(i) * 17 + p.getX(i) * 7);
    p.setXYZ(i, p.getX(i) * (1 + n * 0.05), p.getY(i) * (1 + n * 0.24), p.getZ(i) * (1 + n * 0.05));
  }
  geometry.computeVertexNormals();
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
