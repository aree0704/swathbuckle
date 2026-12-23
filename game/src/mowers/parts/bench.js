// The workbench: collects shaped parts by material and welds each material into one mesh.
import * as THREE from 'three';
import { RoundedBoxGeometry } from '../../../vendor/three-addons/geometries/RoundedBoxGeometry.js';
import { makeMaterials } from './materials.js';

const place = new THREE.Matrix4();
const turnTo = new THREE.Quaternion();
const euler = new THREE.Euler();
const UP = new THREE.Vector3(0, 1, 0);

export class Bench {
  constructor(paints) {
    this.materials = makeMaterials(paints);
    this.piles = new Map();
  }

  /** Adds a geometry made of `material`, moved to `at`, turned by `turn` [x, y, z] and scaled. */
  add(material, geometry, { at = [0, 0, 0], turn = [0, 0, 0], scale = [1, 1, 1] } = {}) {
    turnTo.setFromEuler(euler.set(turn[0], turn[1], turn[2]));
    const s = typeof scale === 'number' ? [scale, scale, scale] : scale;
    place.compose(new THREE.Vector3(...at), turnTo, new THREE.Vector3(...s));
    const loose = geometry.index ? geometry.toNonIndexed() : geometry.clone();
    loose.applyMatrix4(place);
    if (place.determinant() < 0) flipFaces(loose);
    if (!this.piles.has(material)) this.piles.set(material, []);
    this.piles.get(material).push(loose);
    return this;
  }

  both(material, geometry, { at, turn = [0, 0, 0], scale }) {
    this.add(material, geometry, { at, turn, scale });
    return this.add(material, geometry, { at: [-at[0], at[1], at[2]], turn: [turn[0], -turn[1], -turn[2]], scale });
  }

  box(material, size, at, turn, round = 0.02) {
    return this.add(material, roundedBox(size, round), { at, turn });
  }

  boxes(material, size, at, turn, round = 0.02) {
    return this.both(material, roundedBox(size, round), { at, turn });
  }

  /** A bar from one point to another. */
  rod(material, from, to, radius, sides = 10, radiusEnd = radius) {
    const a = new THREE.Vector3(...from);
    const b = new THREE.Vector3(...to);
    const way = b.clone().sub(a);
    const geometry = new THREE.CylinderGeometry(radiusEnd, radius, way.length(), sides);
    turnTo.setFromUnitVectors(UP, way.clone().normalize());
    place.compose(a.add(b).multiplyScalar(0.5), turnTo, new THREE.Vector3(1, 1, 1));
    geometry.applyMatrix4(place);
    return this.add(material, geometry);
  }

  rods(material, from, to, radius, sides) {
    this.rod(material, from, to, radius, sides);
    return this.rod(material, [-from[0], from[1], from[2]], [-to[0], to[1], to[2]], radius, sides);
  }

  /** A bent pipe through several points. */
  pipe(material, points, radius, sides = 10, closed = false) {
    const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)), closed, 'catmullrom', 0.4);
    return this.add(material, new THREE.TubeGeometry(curve, points.length * 7, radius, sides, closed));
  }

  /** A turned part: `profile` is a list of [radius, height], outside going up. */
  lathe(material, profile, options, sides = 28) {
    return this.add(material, new THREE.LatheGeometry(profile.map(([r, y]) => new THREE.Vector2(Math.max(0.0001, r), y)), sides), options);
  }

  /** A side view [z, y] pushed out to a width, with rounded edges. */
  slab(material, outline, width, { at = [0, 0, 0], bevel = 0.03, holes = [], curved = true, turn } = {}) {
    const points = outline.map(([z, y]) => new THREE.Vector2(z, y));
    const shape = new THREE.Shape();
    if (curved) {
      shape.moveTo(points[0].x, points[0].y);
      shape.splineThru([...points.slice(1), points[0]]);
    } else shape.setFromPoints(points);
    for (const hole of holes) {
      const path = new THREE.Path();
      path.absarc(hole[0], hole[1], hole[2], 0, Math.PI * 2, true);
      shape.holes.push(path);
    }
    const depth = Math.max(0.001, width - bevel * 2);
    const geometry = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 3, curveSegments: 14 });
    geometry.translate(0, 0, -depth / 2);
    markBevels(geometry, (x, y, z) => Math.abs(z) > 0.15 && Math.abs(z) < 0.97);
    geometry.rotateY(-Math.PI / 2);
    return this.add(material, geometry, { at, turn });
  }

  ball(material, radius, at, scale = [1, 1, 1], turn) {
    return this.add(material, new THREE.SphereGeometry(radius, 20, 14), { at, scale, turn });
  }

  /** Welds everything added so far into one group, one mesh per material. */
  weld() {
    const group = new THREE.Group();
    for (const [name, pieces] of this.piles) {
      const material = this.materials[name];
      if (!material) throw new Error(`no material called ${name}`);
      material.side = THREE.DoubleSide;
      const mesh = new THREE.Mesh(weldPieces(pieces), material);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      mesh.name = name;
      group.add(mesh);
    }
    this.piles = new Map();
    return group;
  }
}

function roundedBox(size, round) {
  const geometry = new RoundedBoxGeometry(size[0], size[1], size[2], 2, Math.min(round, Math.min(...size) * 0.49));
  return markBevels(geometry, (x, y, z) => Math.max(Math.abs(x), Math.abs(y), Math.abs(z)) < 0.96);
}

/** Notes at each corner whether it lies on a rounded edge, where paint is the first to go. */
function markBevels(geometry, onEdge) {
  const n = geometry.getAttribute('normal');
  const bevel = new Float32Array(n.count);
  for (let i = 0; i < n.count; i++) bevel[i] = onEdge(n.getX(i), n.getY(i), n.getZ(i)) ? 1 : 0;
  geometry.setAttribute('bevel', new THREE.BufferAttribute(bevel, 1));
  return geometry;
}

function flipFaces(geometry) {
  for (const name of ['position', 'normal', 'uv', 'bevel']) {
    const a = geometry.getAttribute(name);
    if (!a) continue;
    const n = a.itemSize;
    for (let i = 0; i < a.count; i += 3) {
      for (let k = 0; k < n; k++) {
        const keep = a.array[(i + 1) * n + k];
        a.array[(i + 1) * n + k] = a.array[(i + 2) * n + k];
        a.array[(i + 2) * n + k] = keep;
      }
    }
  }
}

export function weldPieces(pieces) {
  let count = 0;
  for (const p of pieces) count += p.getAttribute('position').count;
  const out = new THREE.BufferGeometry();
  for (const [name, size] of [['position', 3], ['normal', 3], ['uv', 2], ['bevel', 1]]) {
    const all = new Float32Array(count * size);
    let o = 0;
    for (const p of pieces) {
      const a = p.getAttribute(name);
      if (a) all.set(a.array.subarray(0, a.count * size), o);
      o += p.getAttribute('position').count * size;
    }
    out.setAttribute(name, new THREE.BufferAttribute(all, size));
  }
  faceTheirNormals(out);
  return out;
}

// Every triangle is wound to agree with its normals, so that no hull or hub is ever invisible from outside.
function faceTheirNormals(geometry) {
  const p = geometry.getAttribute('position').array;
  const n = geometry.getAttribute('normal').array;
  const uv = geometry.getAttribute('uv').array;
  const bevel = geometry.getAttribute('bevel').array;
  const swap = (list, a, b, size) => { for (let k = 0; k < size; k++) [list[a * size + k], list[b * size + k]] = [list[b * size + k], list[a * size + k]]; };
  for (let i = 0; i < p.length; i += 9) {
    const ux = p[i + 3] - p[i], uy = p[i + 4] - p[i + 1], uz = p[i + 5] - p[i + 2];
    const vx = p[i + 6] - p[i], vy = p[i + 7] - p[i + 1], vz = p[i + 8] - p[i + 2];
    const agree = (uy * vz - uz * vy) * (n[i] + n[i + 3] + n[i + 6]) + (uz * vx - ux * vz) * (n[i + 1] + n[i + 4] + n[i + 7]) + (ux * vy - uy * vx) * (n[i + 2] + n[i + 5] + n[i + 8]);
    if (agree >= 0) continue;
    const c = i / 3;
    swap(p, c + 1, c + 2, 3);
    swap(n, c + 1, c + 2, 3);
    swap(uv, c + 1, c + 2, 2);
    swap(bevel, c + 1, c + 2, 1);
  }
}
