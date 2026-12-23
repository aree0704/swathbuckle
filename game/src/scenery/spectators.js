// The village has come to watch: small groups behind the wall at the start, at the corners and where the cuts come out.
import * as THREE from 'three';
import { makeRandom } from '../maths/random.js';
import { weldPieces } from '../mowers/parts/bench.js';

const SHIRTS = ['#d8261c', '#2456d8', '#f2b90f', '#fff6df', '#ee6a12', '#e8408f', '#12a5a0', '#6fb4e8', '#7038c4', '#f4ead0'];
const SKINS = ['#e8b088', '#c98a5e', '#8d5a3a', '#f0c4a0', '#6b4128'];
const HATS = ['#f4d27a', '#fff4dc', '#c23a26', '#3d5f9a', '#f0c860'];
const LEGS = ['#4a72b4', '#7a5c3e', '#35507c', '#b8a274'];

export class Spectators {
  constructor(field, seed) {
    this.random = makeRandom(seed * 29 + 41);
    this.people = findStands(field, this.random);
    this.group = new THREE.Group();
    this.group.name = 'spectators';
    const part = (geometry, colours) => {
      const mesh = new THREE.InstancedMesh(geometry, new THREE.MeshLambertMaterial(), Math.max(1, this.people.length));
      mesh.count = this.people.length;
      this.people.forEach((p, i) => mesh.setColorAt(i, new THREE.Color(colours[p.pick % colours.length])));
      mesh.frustumCulled = false;
      this.group.add(mesh);
      return mesh;
    };
    const ball = (r, x, y, z, sx = 1, sy = 1, sz = 1) => new THREE.SphereGeometry(r, r > 0.12 ? 10 : 6, r > 0.12 ? 8 : 4).scale(sx, sy, sz).translate(x, y, z).toNonIndexed();
    const limb = (r, from, to) => {
      const way = new THREE.Vector3(...to).sub(new THREE.Vector3(...from));
      const middle = new THREE.Vector3(...from).addScaledVector(way, 0.5);
      return new THREE.CylinderGeometry(r * 0.85, r, way.length(), 7).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), way.normalize())).translate(middle.x, middle.y, middle.z).toNonIndexed();
    };
    const slab = (w, h, d, x, y, z) => new THREE.BoxGeometry(w, h, d).translate(x, y, z).toNonIndexed();
    // Built a little large in the head and hands, as a toy maker would: at forty metres that is all there is to read.
    // Trousers with a seat and a bib with two straps; the bib stands a finger's width in front of the shirt.
    part(weldPieces([
      limb(0.085, [-0.13, 0.06, 0], [-0.1, 0.78, 0]), limb(0.085, [0.13, 0.06, 0], [0.1, 0.78, 0]), ball(0.19, 0, 0.82, 0, 1.05, 0.7, 0.78),
      slab(0.24, 0.26, 0.05, 0, 1.03, 0.145), slab(0.045, 0.3, 0.03, -0.1, 1.24, 0.125), slab(0.045, 0.3, 0.03, 0.1, 1.24, 0.125),
    ]), LEGS);
    // One arm up and waving, the other bent on the hip or out to the side.
    part(weldPieces([
      ball(0.21, 0, 1.06, 0, 1, 1.35, 0.72), ball(0.2, 0, 1.24, 0, 1.18, 0.7, 0.7),
      limb(0.066, [0.21, 1.3, 0], [0.4, 1.46, 0.05]), limb(0.056, [0.4, 1.46, 0.05], [0.42, 1.76, 0.1]),
      limb(0.066, [-0.21, 1.3, 0], [-0.42, 1.12, 0.04]), limb(0.056, [-0.42, 1.12, 0.04], [-0.3, 0.92, 0.17]),
    ]), SHIRTS);
    part(weldPieces([limb(0.065, [0, 1.36, 0], [0, 1.5, 0]), ball(0.17, 0, 1.6, 0, 0.94, 1.08, 0.96), ball(0.036, 0, 1.58, 0.17), ball(0.07, 0.42, 1.83, 0.11), ball(0.066, -0.28, 0.89, 0.2)]), SKINS);
    // Eyes, an open mouth and boots.
    part(weldPieces([ball(0.025, -0.06, 1.635, 0.148, 1, 1.3, 0.6), ball(0.025, 0.06, 1.635, 0.148, 1, 1.3, 0.6), ball(0.05, 0, 1.52, 0.135, 1.15, 0.75, 0.5), ball(0.1, -0.13, 0.05, 0.05, 0.85, 0.65, 1.4), ball(0.1, 0.13, 0.05, 0.05, 0.85, 0.65, 1.4)]), ['#241a14']);
    part(weldPieces([ball(0.172, 0, 1.72, -0.01, 1, 0.72, 1), new THREE.CylinderGeometry(0.29, 0.3, 0.025, 14).translate(0, 1.715, 0).toNonIndexed()]), HATS);
    this.place = new THREE.Object3D();
    this.update(0);
  }

  /** They bounce on their toes, each in their own time. Nobody stands right in front of the lens at `eye`. */
  update(time, eye) {
    const { place } = this;
    this.people.forEach((p, i) => {
      const inTheWay = eye && (p.x - eye.x) ** 2 + (p.z - eye.z) ** 2 < 30;
      place.position.set(p.x, p.y + Math.max(0, Math.sin(time * p.beat + p.pick)) * 0.14, p.z);
      place.rotation.set(0, p.turn, Math.sin(time * p.beat * 0.5 + p.pick) * 0.08);
      place.scale.setScalar(inTheWay ? 0 : p.size);
      place.updateMatrix();
      for (const mesh of this.group.children) mesh.setMatrixAt(i, place.matrix);
    });
    for (const mesh of this.group.children) mesh.instanceMatrix.needsUpdate = true;
  }
}

function findStands({ path, corridor, land, gaps, plan }, random) {
  const people = [];
  const crowd = (step, side, count, spread) => {
    for (let k = 0; k < count; k++) {
      const i = (Math.round(step + random.range(-spread, spread)) + path.count * 2) % path.count;
      const off = side * (corridor.halfWidth + random.range(1.3, 3.4));
      const x = path.x[i] - path.dz[i] * off;
      const z = path.z[i] + path.dx[i] * off;
      if (Math.max(Math.abs(x), Math.abs(z)) > 157 || corridor.distanceToEdge(x, z) < 1.1) continue;
      people.push({ x, z, y: land.heightAt(x, z), turn: Math.atan2(path.x[i] - x, path.z[i] - z) + random.range(-0.4, 0.4), size: random.range(0.82, 1.12) * (random() < 0.2 ? 0.72 : 1), pick: random.whole(0, 59), beat: random.range(5, 9) });
    }
  };
  for (const side of [-1, 1]) {
    crowd(4, side, 26, 20);
    crowd(-32, side, 12, 14);
  }
  // Where a hidden gap comes back to the course there is always something to see.
  for (const gap of gaps) for (const side of [-1, 1]) crowd(gap.join * path.count - 4, side, 13, 16);
  for (let k = 0; k < 7; k++) crowd(random() * path.count, random.sign(), 6, 5);
  return people.slice(0, plan.crowd ?? 190);
}
