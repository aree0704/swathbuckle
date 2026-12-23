// Two meshes: a fine one for the field you race in and a wide one for the country around it.
import * as THREE from 'three';
import { carpetPickOf } from '../grass/plant-field.js';
import { turfColour } from '../grass/turf-colour.js';
import { GROUND_FRAGMENT, GROUND_VERTEX } from './ground-shader.js';
import { FIELD_SIZE, countryHeight } from './land.js';

const FINE = 400;
const FARMS = ['#7f9a3a', '#b9a04a', '#5f8a34', '#8c7a48', '#6f9440', '#c2ad5c'];

export function makeGround(field, shared) {
  const group = new THREE.Group();
  const material = (inField) => makeGroundMaterial(field, shared, inField);
  const near = new THREE.Mesh(fineGeometry(field), material(true));
  const wide = new THREE.Mesh(wideGeometry(field), material(false));
  for (const mesh of [near, wide]) {
    mesh.receiveShadow = true;
    mesh.frustumCulled = false;
    mesh.matrixAutoUpdate = false;
    group.add(mesh);
  }
  return group;
}

function makeGroundMaterial(field, shared, inField) {
  const { crop, path, plan } = field;
  const color = (hex) => new THREE.Color(hex);
  const flower = crop.flowers.reduce((best, f) => (f[2] > (best?.[2] ?? 0) ? f : best), null);
  const carpets = plan.carpets ?? [];
  const material = new THREE.ShaderMaterial({
    vertexShader: GROUND_VERTEX,
    fragmentShader: GROUND_FRAGMENT,
    defines: inField ? { IN_FIELD: 1 } : {},
    lights: true,
    uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.lights, {
      uBase: { value: color(crop.base) },
      uMid: { value: color(crop.mid) },
      uTip: { value: color(crop.tip) },
      uFlowerTint: { value: color(flower?.[1] ?? crop.tip) },
      uFlowerShare: { value: Math.min(0.92, (flower?.[2] ?? 0) * 0.32) },
      uLawnDark: { value: turfColour(crop.lawnDark) },
      uLawnLight: { value: turfColour(crop.lawnLight) },
      uPasture: { value: turfColour(plan.pasture?.[0] ?? '#5d8f2f') },
      uPastureDry: { value: turfColour(plan.pasture?.[1] ?? '#a2a245') },
      uFarms: { value: (plan.farms ?? FARMS).map(turfColour) },
      uStartLine: { value: new THREE.Vector4(path.x[0], path.z[0], 0, 0) },
      uStartWay: { value: new THREE.Vector2(path.dx[0], path.dz[0]) },
      uCanopy: { value: new THREE.Vector2(22, 60) },
      uCarpet: { value: Array.from({ length: 8 }, (_, i) => (carpets[i] ? new THREE.Vector4(carpets[i].at[0], carpets[i].at[1], carpets[i].radius, carpetPickOf(carpets[i].kind)) : new THREE.Vector4(0, 0, 0, -1))) },
      uCarpetColor: { value: Array.from({ length: 8 }, (_, i) => color(carpets[i]?.colour ?? '#ffffff')) },
    }]),
  });
  Object.assign(material.uniforms, shared);
  return material;
}

function fineGeometry(field) {
  const lines = Array.from({ length: FINE + 1 }, (_, i) => (i / FINE - 0.5) * FIELD_SIZE);
  return gridGeometry(lines, (x, z) => field.land.heightAt(Math.min(159.99, x), Math.min(159.99, z)), () => true);
}

function wideGeometry(field) {
  const half = FIELD_SIZE / 2;
  const lines = [];
  for (let v = half; v < 3400; v += Math.max(4, (v - half) * 0.09)) lines.push(v);
  const all = [...lines.slice().reverse().map((v) => -v)];
  for (let v = -half + 5; v < half; v += 5) all.push(v);
  all.push(...lines);
  return gridGeometry(all, (x, z) => countryHeight(field.plan.land, x, z) - 0.03, (x, z) => Math.abs(x) > half - 0.01 || Math.abs(z) > half - 0.01, half);
}

function gridGeometry(lines, height, keep, hole = 0) {
  const n = lines.length;
  const position = new Float32Array(n * n * 3);
  const normal = new Float32Array(n * n * 3);
  for (let j = 0; j < n; j++) {
    for (let i = 0; i < n; i++) {
      const o = (j * n + i) * 3;
      const x = lines[i];
      const z = lines[j];
      const e = Math.max(0.7, (lines[Math.min(n - 1, i + 1)] - x) * 0.5);
      position[o] = x;
      position[o + 1] = height(x, z);
      position[o + 2] = z;
      const sx = (height(x + e, z) - height(x - e, z)) / (2 * e);
      const sz = (height(x, z + e) - height(x, z - e)) / (2 * e);
      const len = Math.hypot(sx, 1, sz);
      normal[o] = -sx / len;
      normal[o + 1] = 1 / len;
      normal[o + 2] = -sz / len;
    }
  }
  const index = [];
  for (let j = 0; j < n - 1; j++) {
    for (let i = 0; i < n - 1; i++) {
      const midX = (lines[i] + lines[i + 1]) / 2;
      const midZ = (lines[j] + lines[j + 1]) / 2;
      if (hole && Math.abs(midX) < hole && Math.abs(midZ) < hole) continue;
      if (!keep(midX, midZ)) continue;
      const a = j * n + i;
      index.push(a, a + n, a + 1, a + 1, a + n, a + n + 1);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(position, 3));
  geometry.setAttribute('normal', new THREE.BufferAttribute(normal, 3));
  geometry.setIndex(index);
  return geometry;
}
