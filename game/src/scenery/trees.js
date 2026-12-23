// Round summer trees and bushes: a crown of many small leaf clumps, lit as one soft shape.
import * as THREE from 'three';
import { FIELD_SIZE, countryHeight } from '../fields/land.js';
import { makeRandom } from '../maths/random.js';
import { plantHedgerows } from './hedgerows.js';

const KINDS = {
  oak: { trunk: 1.6, blobs: 9, spread: 2.5, crown: 1.55, tall: 0.9, leaf: 0.42, clumps: 70, colour: ['#2f5a1b', '#7fa838'] },
  lime: { trunk: 1.5, blobs: 9, spread: 1.25, crown: 1.6, tall: 3.4, taper: 0.35, leaf: 0.4, clumps: 66, colour: ['#2c5220', '#6f9a3a'] },
  beech: { trunk: 1.2, blobs: 8, spread: 1.8, crown: 1.7, tall: 2.1, taper: 0.25, leaf: 0.4, clumps: 66, colour: ['#4a5a1c', '#a8ac42'] },
  poplar: { trunk: 1.0, blobs: 7, spread: 0.35, crown: 0.95, tall: 5.6, leaf: 0.36, clumps: 66, colour: ['#35601f', '#8fae44'] },
  fir: { trunk: 0.9, blobs: 8, spread: 0.12, crown: 1.55, tall: 5.4, taper: 0.88, leaf: 0.38, clumps: 56, colour: ['#1c3a20', '#4c7440'] },
  bush: { trunk: 0.1, blobs: 5, spread: 0.9, crown: 0.95, tall: 0.35, leaf: 0.32, clumps: 60, colour: ['#2e5a1c', '#74a034'] },
};
// Which trees keep company: a wood is mostly one kind, with a stranger or two.
const WOODS = [['oak', 'oak', 'beech'], ['lime', 'lime', 'oak'], ['fir', 'fir', 'fir', 'beech'], ['beech', 'oak', 'bush'], ['oak', 'lime', 'bush']];

// The four corners of a clump, as shares of its size across and along.
const CLUMP = [[1.2, -0.3], [0.24, 1.2], [-1.2, 0.36], [-0.36, -1.2]];

export function treeGeometry(kindName, seed, thin = 1) {
  const kind = KINDS[kindName];
  const random = makeRandom(seed);
  const position = [];
  const normal = [];
  const color = [];
  const index = [];
  const dark = new THREE.Color(kind.colour[0]);
  const light = new THREE.Color(kind.colour[1]);
  const shade = new THREE.Color();
  const bark = new THREE.Color('#5a4632');
  // Where a point lies on its clump of leaves, and which clump it is: bark and the dark heart are on none.
  const leaf = [];
  const put = (p, n, c, across = 0, along = 0, clump = 0) => {
    position.push(p.x, p.y, p.z);
    normal.push(n.x, n.y, n.z);
    color.push(c.r, c.g, c.b);
    leaf.push(across, along, clump);
    return position.length / 3 - 1;
  };

  const trunkTop = kind.trunk + kind.tall * 0.4 + 0.5;
  for (let ring = 0; ring <= 3; ring++) for (let k = 0; k < 7; k++) {
    const a = (k / 7) * Math.PI * 2;
    const r = 0.27 * (1 - ring * 0.18) * (ring === 0 ? 1.35 : 1);
    const n = new THREE.Vector3(Math.cos(a), 0, Math.sin(a));
    put(new THREE.Vector3(n.x * r, (ring / 3) * trunkTop - 0.2, n.z * r), n, bark);
  }
  for (let ring = 0; ring < 3; ring++) for (let k = 0; k < 7; k++) {
    const a = ring * 7 + k;
    const b = ring * 7 + ((k + 1) % 7);
    index.push(a, a + 7, b, b, a + 7, b + 7);
  }

  const middle = new THREE.Vector3(0, kind.trunk + kind.crown * 0.7 + kind.tall * 0.5, 0);
  const blobs = [];
  for (let i = 0; i < kind.blobs; i++) {
    const a = i * 2.4 + random() * 0.6;
    const t = i / Math.max(1, kind.blobs - 1);
    const out = kind.spread * (i === 0 ? 0 : 0.55 + random() * 0.45) * (kind.tall > 2 ? 1 : 1 - t * 0.35);
    blobs.push({ at: new THREE.Vector3(Math.cos(a) * out, kind.trunk + kind.crown * 0.55 + kind.tall * t + (kind.tall > 2 ? 0 : random() * 0.7), Math.sin(a) * out), r: kind.crown * (kind.tall > 5 ? 0.8 : 0.62 + random() * 0.36) * (kind.tall > 2 ? 1 - t * (kind.taper ?? 0.55) : 1) });
  }
  const p = new THREE.Vector3();
  const n = new THREE.Vector3();
  const whole = new THREE.Vector3();
  const u = new THREE.Vector3();
  const v = new THREE.Vector3();
  const corner = new THREE.Vector3();
  for (const blob of blobs) {
    const clumps = Math.round(kind.clumps * thin);
    for (let i = 0; i < clumps; i++) {
      const y = 1 - (2 * (i + 0.5)) / clumps;
      const ring = Math.sqrt(1 - y * y);
      const a = i * 2.39996 + random() * 0.4;
      n.set(Math.cos(a) * ring, y, Math.sin(a) * ring);
      // Now and then a spray stands well out of the crown, or it would be a ball.
      const deep = 0.84 + random() ** 2.4 * 0.46;
      p.copy(blob.at).addScaledVector(n, blob.r * deep);
      whole.copy(p).sub(middle).normalize().multiplyScalar(0.55).addScaledVector(n, 0.6).normalize();
      u.set(random() - 0.5, random() - 0.5, random() - 0.5).cross(n).normalize();
      v.crossVectors(n, u).addScaledVector(n, (random() - 0.5) * 0.9).normalize();
      const size = kind.leaf * (0.75 + random() * 0.6) / Math.sqrt(thin);
      const high = THREE.MathUtils.clamp((p.y - middle.y) / (kind.crown + kind.tall) + 0.5, 0, 1);
      shade.copy(dark).lerp(light, high * 0.75 + (deep - 0.84) * 1.0 + (random() - 0.5) * 0.24);
      const first = position.length / 3;
      for (const [across, along] of CLUMP) put(corner.copy(p).addScaledVector(u, size * across).addScaledVector(v, size * along), whole, shade, across, along, i + 1);
      index.push(first, first + 1, first + 2, first, first + 2, first + 3);
    }
    // A dark heart so that the sky does not show through the crown.
    const core = new THREE.IcosahedronGeometry(blob.r * 0.84, 1);
    const cp = core.getAttribute('position');
    shade.copy(dark).multiplyScalar(0.7);
    for (let i = 0; i < cp.count; i += 3) {
      const ids = [0, 1, 2].map((k) => {
        corner.fromBufferAttribute(cp, i + k);
        n.copy(corner).normalize();
        return put(corner.add(blob.at), n, shade);
      });
      index.push(...ids);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(position, 3));
  geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normal, 3));
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(color, 3));
  geometry.setAttribute('leaf', new THREE.Float32BufferAttribute(leaf, 3));
  geometry.setIndex(index);
  return geometry;
}

// Each clump is one card, cut into single leaves where it is near enough to tell: a leaf to a cell, each at its own slant.
const LEAVES = /* glsl */ `
if (vLeaf.z > 0.5) {
  vec2 spot = vLeaf.xy * 2.6 + vLeaf.z * 3.7;
  float grain = max(length(dFdx(spot)), length(dFdy(spot)));
  vec2 cell = floor(spot);
  vec2 pick = fract(sin(vec2(dot(cell, vec2(127.1, 311.7)), dot(cell, vec2(269.5, 183.3)))) * 43758.5453);
  float slant = pick.x * 6.283;
  vec2 own = mat2(cos(slant), sin(slant), -sin(slant), cos(slant)) * (fract(spot) - 0.5);
  float outside = length(own * vec2(1.0, 2.0 + pick.y)) + 0.16 * max(own.x, 0.0) - 0.5;
  if (outside > smoothstep(0.18, 0.5, grain)) discard;
  float close = 1.0 - smoothstep(0.12, 0.45, grain);
  diffuseColor.rgb *= 1.0 + close * (0.55 * (pick.y - 0.4) - 0.3 * smoothstep(0.05, 0.0, abs(own.y)));
}`;

/** One material for all foliage; both faces take the light of the crown they belong to. */
export function foliageMaterial() {
  const material = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
  material.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec3 leaf;\nvarying vec3 vLeaf;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvLeaf = leaf;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vLeaf;')
      .replace('#include <color_fragment>', `#include <color_fragment>\n${LEAVES}`)
      .replace('#include <normal_fragment_begin>', 'float faceDirection = 1.0;\nvec3 normal = normalize(vNormal);\nvec3 nonPerturbedNormal = normal;');
  };
  return material;
}

/** Plants the trees of a field: a few near the course and many in the farms beyond. */
export function plantTrees(field, seed) {
  const group = new THREE.Group();
  group.name = 'trees';
  const random = makeRandom(seed * 53 + 9);
  const material = foliageMaterial();
  const { corridor, land, plan } = field;
  const near = Object.fromEntries(Object.keys(KINDS).map((kind) => [kind, []]));
  const far = Object.fromEntries(Object.keys(KINDS).map((kind) => [kind, []]));
  const landmark = plan.landmark?.at ?? [999, 999];
  // Inside the course: a few clumps, each of trees that belong together, with bushes at their feet.
  let want = plan.trees?.near ?? 46;
  for (let i = 0; i < 400 && want > 0; i++) {
    const cx = random.range(-155, 155);
    const cz = random.range(-155, 155);
    const wood = random.pick(WOODS);
    const group = random() < 0.55 ? random.whole(3, 6) : 1;
    for (let k = 0; k < group; k++) {
      const x = cx + (group > 1 ? random.range(-7, 7) : 0);
      const z = cz + (group > 1 ? random.range(-7, 7) : 0);
      if (Math.max(Math.abs(x), Math.abs(z)) > 157 || corridor.distanceToEdge(x, z) < 5.5 || Math.hypot(x - landmark[0], z - landmark[1]) < 15) continue;
      if ((plan.keepClear ?? []).some((c) => Math.hypot(x - c[0], z - c[1]) < c[2])) continue;
      const kind = random() < 0.3 ? 'bush' : random.pick(wood);
      near[kind].push([x, land.heightAt(x, z) - 0.12, z, random.range(0.75, 1.5) * (kind === 'bush' ? 0.9 : 1.1), random() * 6.28]);
      want--;
    }
  }
  const outside = (x, z) => Math.abs(x) > FIELD_SIZE / 2 + 4 || Math.abs(z) > FIELD_SIZE / 2 + 4;
  const grow = (kind, x, z, size) => { if (outside(x, z)) far[kind].push([x, countryHeight(plan.land, x, z) - 0.3, z, size, random() * 6.28]); };
  // Woods and copses on the hills, denser near the field; lone trees and rows of poplars between them.
  const share = (plan.trees?.far ?? 520) / 520;
  for (let i = 0; i < 74 * share; i++) {
    const a = random() * Math.PI * 2;
    const r = 185 + random() ** 1.6 * 1250;
    const wood = random.pick(WOODS);
    const wide = random.range(8, 30) * (1 + r / 1500);
    const slant = random() * Math.PI;
    for (let k = random.whole(4, 15); k > 0; k--) {
      const u = random.range(-1, 1) * wide;
      const v = random.range(-1, 1) * wide * 0.4;
      grow(random.pick(wood), Math.cos(a) * r + u * Math.cos(slant) - v * Math.sin(slant), Math.sin(a) * r + u * Math.sin(slant) + v * Math.cos(slant), random.range(0.95, 1.9) * (1 + r / 2600));
    }
  }
  for (let i = 0; i < 16 * share; i++) {
    const a = random() * Math.PI * 2;
    const r = 180 + random() * 620;
    const slant = random() * Math.PI;
    for (let k = random.whole(4, 9); k > 0; k--) grow('poplar', Math.cos(a) * r + Math.cos(slant) * k * 8, Math.sin(a) * r + Math.sin(slant) * k * 8, random.range(1.2, 1.6));
  }
  // Every so often a hedge has been let grow into a tree.
  const hedges = plantHedgerows(field, seed, material);
  for (const s of hedges.spots) if (random() < 0.055) grow(random.pick(['oak', 'oak', 'lime', 'beech']), s.x, s.z, random.range(0.9, 1.6));
  group.add(hedges.mesh);
  const lay = (spots, geometry, casts) => {
    if (!spots.length) return;
    const mesh = new THREE.InstancedMesh(geometry, material, spots.length);
    const place = new THREE.Object3D();
    const tone = new THREE.Color();
    spots.forEach(([x, y, z, s, turn], i) => {
      place.position.set(x, y, z);
      place.scale.set(s, s * (0.9 + (i % 5) * 0.06), s);
      place.rotation.y = turn;
      place.updateMatrix();
      mesh.setMatrixAt(i, place.matrix);
      mesh.setColorAt(i, tone.setRGB(0.86 + (i % 7) * 0.05, 0.9 + (i % 4) * 0.05, 0.84 + (i % 3) * 0.07));
    });
    mesh.castShadow = casts;
    mesh.receiveShadow = casts;
    mesh.computeBoundingSphere();
    group.add(mesh);
  };
  for (const kind of Object.keys(KINDS)) {
    lay(near[kind], treeGeometry(kind, 5 + kind.length), true);
    lay(far[kind], treeGeometry(kind, 8 + kind.length, 0.34), false);
  }
  return group;
}
