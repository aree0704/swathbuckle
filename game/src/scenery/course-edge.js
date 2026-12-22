// The clear edge of every course: drystone wall, hedge, rail fence or rope and bunting, open only at the gaps.
import * as THREE from 'three';
import { makeRandom } from '../maths/random.js';
import { foliageMaterial, treeGeometry } from './trees.js';

const CHUNK = 34;

export class CourseEdge {
  constructor(field) {
    this.group = new THREE.Group();
    this.chunks = [];
    const kind = field.plan.edge ?? 'wall';
    for (const run of edgeRuns(field)) {
      for (let i = 0; i < run.length - 1; i += CHUNK) {
        const part = run.slice(i, i + CHUNK + 1);
        if (part.length < 2) continue;
        const built = EDGE_KINDS[kind](part, field, i);
        const middle = part[Math.floor(part.length / 2)];
        for (const mesh of [...built.close, ...built.far]) this.group.add(mesh);
        this.chunks.push({ ...built, middle });
      }
    }
  }

  update(camera) {
    for (const chunk of this.chunks) {
      const away = Math.hypot(camera.position.x - chunk.middle.x, camera.position.z - chunk.middle.z);
      const close = away < 75;
      for (const mesh of chunk.close) mesh.visible = close;
      for (const mesh of chunk.far) mesh.visible = !close;
    }
  }
}

/** Follows both sides of the course and the gaps, a point a metre, broken wherever another lane crosses. */
function edgeRuns(field) {
  const { path, corridor, land, gaps } = field;
  const runs = [];
  const follow = (line, half, closed) => {
    for (const side of [-1, 1]) {
      let run = [];
      const flush = () => { if (run.length > 1) runs.push(run); run = []; };
      for (let k = 0; k <= line.count - (closed ? 0 : 1); k++) {
        const i = k % line.count;
        const x = line.x[i] - line.dz[i] * side * (half + 0.45);
        const z = line.z[i] + line.dx[i] * side * (half + 0.45);
        const last = run[run.length - 1];
        if (corridor.distanceToEdge(x, z) < 0.12) { flush(); continue; }
        if (last && Math.hypot(x - last.x, z - last.z) < 0.7) continue;
        run.push({ x, z, y: land.heightAt(x, z) });
      }
      flush();
    }
  };
  follow(path, corridor.halfWidth, true);
  for (const gap of gaps) follow(gap.path, gap.halfWidth, false);
  return runs;
}

const material = {};
const once = (name, make) => (material[name] ??= make());
const place = new THREE.Object3D();
const tone = new THREE.Color();

function instances(geometry, mat, list, casts = true) {
  const mesh = new THREE.InstancedMesh(geometry, mat, Math.max(1, list.length));
  list.forEach((item, i) => {
    place.position.set(item.x, item.y, item.z);
    place.rotation.set(item.rx ?? 0, item.turn ?? 0, item.rz ?? 0, 'YXZ');
    place.scale.set(...(item.scale ?? [1, 1, 1]));
    place.updateMatrix();
    mesh.setMatrixAt(i, place.matrix);
    mesh.setColorAt(i, tone.set(item.colour ?? '#ffffff'));
  });
  mesh.count = list.length;
  mesh.castShadow = casts;
  mesh.receiveShadow = true;
  mesh.computeBoundingSphere();
  return mesh;
}

/** A plain upright strip that stands in for the edge when it is far away. */
function strip(run, height, width, colour) {
  const position = [];
  const index = [];
  for (let i = 0; i < run.length; i++) {
    const a = run[Math.max(0, i - 1)];
    const b = run[Math.min(run.length - 1, i + 1)];
    const len = Math.hypot(b.x - a.x, b.z - a.z) || 1;
    const nx = (-(b.z - a.z) / len) * (width / 2);
    const nz = ((b.x - a.x) / len) * (width / 2);
    const { x, y, z } = run[i];
    position.push(x - nx, y - 0.2, z - nz, x - nx, y + height, z - nz, x + nx, y + height, z + nz, x + nx, y - 0.2, z + nz);
    if (i) for (let k = 0; k < 3; k++) { const o = (i - 1) * 4 + k; index.push(o, o + 1, o + 4, o + 1, o + 5, o + 4); }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(position, 3));
  geometry.setIndex(index);
  const flat = geometry.toNonIndexed();
  flat.computeVertexNormals();
  const mesh = new THREE.Mesh(flat, once(`strip${colour}`, () => new THREE.MeshLambertMaterial({ color: colour, side: THREE.DoubleSide })));
  mesh.receiveShadow = true;
  return mesh;
}

const turnAt = (run, i) => {
  const a = run[Math.max(0, i - 1)];
  const b = run[Math.min(run.length - 1, i + 1)];
  return Math.atan2(b.x - a.x, b.z - a.z);
};

const EDGE_KINDS = {
  wall(run, field, seed) {
    const random = makeRandom(seed + Math.round(run[0].x * 7));
    const stones = [];
    const tones = ['#b3aa94', '#9a917d', '#c2b9a2', '#8b8474', '#a8a08e', '#93907a'];
    for (let i = 0; i < run.length - 1; i++) {
      const turn = turnAt(run, i);
      for (let course = 0; course < 4; course++) {
        const cope = course === 3;
        const across = cope ? 3 : 2;
        for (let k = 0; k < across; k++) {
          const t = (k + 0.5 + (course % 2) * 0.25 + random.range(-0.06, 0.06)) / across;
          const x = run[i].x + (run[i + 1].x - run[i].x) * t;
          const z = run[i].z + (run[i + 1].z - run[i].z) * t;
          const y = run[i].y + (run[i + 1].y - run[i].y) * t;
          stones.push({
            x: x + random.range(-0.03, 0.03), z: z + random.range(-0.03, 0.03), y: y + 0.12 + course * 0.235 + (cope ? 0.05 : 0), turn: turn + random.range(-0.1, 0.1), rz: random.range(-0.06, 0.06), rx: cope ? random.range(-0.25, 0.25) : random.range(-0.05, 0.05),
            scale: cope ? [0.4, 0.3 * random.range(0.85, 1.25), 0.22 * random.range(0.8, 1.2)] : [0.5 - course * 0.04, 0.25, (1.02 / across) * random.range(0.9, 1.08)], colour: tones[random.whole(0, tones.length - 1)],
          });
        }
      }
    }
    return { close: [instances(once('stoneShape', stoneShape), once('stoneSkin', () => new THREE.MeshStandardMaterial({ roughness: 0.95 })), stones)], far: [strip(run, 1.0, 0.5, '#a39b87')] };
  },
  hedge(run, field, seed) {
    const random = makeRandom(seed + 3);
    const shrubs = [];
    for (let i = 0; i < run.length; i += 1) shrubs.push({ ...run[i], y: run[i].y - 0.35, turn: random() * 6.28, scale: [0.62, 0.72 * random.range(0.9, 1.2), 0.62] });
    return { close: [instances(once('shrub', () => treeGeometry('bush', 4, 0.6)), once('foliage', foliageMaterial), shrubs)], far: [strip(run, 1.35, 1.0, '#44702a')] };
  },
  fence(run) {
    const posts = [];
    const rails = [];
    for (let i = 0; i < run.length - 1; i += 2) {
      posts.push({ ...run[i], y: run[i].y + 0.5, turn: turnAt(run, i), scale: [0.11, 1.25, 0.11] });
      const next = run[Math.min(run.length - 1, i + 2)];
      const len = Math.hypot(next.x - run[i].x, next.z - run[i].z);
      for (const h of [0.42, 0.78, 1.06]) rails.push({ x: (run[i].x + next.x) / 2, z: (run[i].z + next.z) / 2, y: (run[i].y + next.y) / 2 + h, turn: Math.atan2(next.x - run[i].x, next.z - run[i].z), rx: -Math.atan2(next.y - run[i].y, len), scale: [0.04, 0.1, len + 0.08] });
    }
    const box = once('box', () => new THREE.BoxGeometry(1, 1, 1));
    const wood = once('fenceWood', () => new THREE.MeshStandardMaterial({ color: '#d8cdb4', roughness: 0.85 }));
    return { close: [instances(box, wood, [...posts, ...rails])], far: [strip(run, 1.1, 0.1, '#cfc4aa')] };
  },
  bunting(run) {
    const built = buntingRun(run, 1.55, 4);
    return { close: built, far: [strip(run, 0.32, 0.3, '#f6f1e2')] };
  },
  chalk(run) {
    const boards = [];
    for (let i = 0; i < run.length - 1; i++) boards.push({ ...run[i], y: run[i].y + 0.2, turn: turnAt(run, i), scale: [0.12, 0.42, 1.06], colour: Math.floor(i / 2) % 2 ? '#f7f3e8' : '#d8342a' });
    return { close: [instances(once('box', () => new THREE.BoxGeometry(1, 1, 1)), once('board', () => new THREE.MeshStandardMaterial({ roughness: 0.7 })), boards)], far: [strip(run, 0.45, 0.2, '#efe6d8')] };
  },
};

function stoneShape() {
  const geometry = new THREE.BoxGeometry(1, 1, 1, 2, 2, 2);
  const p = geometry.getAttribute('position');
  for (let i = 0; i < p.count; i++) {
    const v = new THREE.Vector3().fromBufferAttribute(p, i);
    const round = v.clone().normalize().multiplyScalar(0.62);
    v.lerp(round, 0.34);
    p.setXYZ(i, v.x, v.y, v.z);
  }
  geometry.computeVertexNormals();
  return geometry;
}

const FLAG_COLOURS = ['#d8261c', '#fff4dc', '#2456d8', '#f2b90f', '#12a5a0', '#ee6a12'];

/** Posts, rope and little triangular flags along a run of points. */
export function buntingRun(run, height = 2, every = 5) {
  const posts = [];
  const position = [];
  const normal = [];
  const color = [];
  const flag = (a, b, c, colour) => {
    tone.set(colour);
    const n = new THREE.Vector3().crossVectors(b.clone().sub(a), c.clone().sub(a)).normalize();
    for (const p of [a, b, c]) { position.push(p.x, p.y, p.z); normal.push(n.x, n.y, n.z); color.push(tone.r, tone.g, tone.b); }
  };
  let count = 0;
  for (let i = 0; i < run.length - 1; i += every) {
    const a = run[i];
    const b = run[Math.min(run.length - 1, i + every)];
    posts.push({ x: a.x, y: a.y + height / 2, z: a.z, scale: [1, height + 0.2, 1] });
    const pieces = every * 2;
    const at = (t) => new THREE.Vector3(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t + height - Math.sin(Math.PI * t) * 0.32, a.z + (b.z - a.z) * t);
    for (let k = 0; k < pieces; k++) {
      const p = at(k / pieces);
      const q = at((k + 1) / pieces);
      const up = new THREE.Vector3(0, 0.022, 0);
      flag(p, q, p.clone().add(up), '#f6efdc');
      flag(q, q.clone().add(up), p.clone().add(up), '#f6efdc');
      const l = p.clone().lerp(q, 0.12);
      const r = p.clone().lerp(q, 0.88);
      const tip = p.clone().lerp(q, 0.5);
      tip.y -= 0.38;
      const swing = Math.sin(count * 1.7) * 0.09;
      tip.x += swing;
      tip.z += swing;
      flag(l, r, tip, FLAG_COLOURS[count++ % FLAG_COLOURS.length]);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(position, 3));
  geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normal, 3));
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(color, 3));
  const flags = new THREE.Mesh(geometry, once('flags', () => new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })));
  flags.castShadow = true;
  const poles = instances(once('pole', () => new THREE.CylinderGeometry(0.05, 0.06, 1, 8)), once('poleSkin', () => new THREE.MeshStandardMaterial({ color: '#f4ead0', roughness: 0.6 })), posts);
  return [flags, poles];
}
