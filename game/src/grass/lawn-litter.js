// What lies and grows on mown ground near the lens: short tufts, daisies that ducked under the blades, clippings, petals.
// A fixed handful of each, laid on a square that repeats: as the camera moves on, what falls behind comes up in front.
import * as THREE from 'three';
import { makeRandom } from '../maths/random.js';
import { CROP_UNIFORMS_GLSL } from './crop-glsl.js';
import { HEART, LEAF, PETAL, PlantBuilder } from './plant-builder.js';
import { PLANT_FRAGMENT } from './plant-shader.js';
import { turfColour } from './turf-colour.js';

const SQUARE = 30;
const AHEAD = 10;

const LITTER_VERTEX = /* glsl */ `
#include <common>
#include <shadowmap_pars_vertex>
${CROP_UNIFORMS_GLSL}
attribute vec4 part;
attribute vec4 spot;
uniform vec2 uMiddle;
uniform vec3 uDark;
uniform vec3 uLight;
uniform vec3 uStraw;
uniform vec3 uPetal;
centroid varying vec3 vColor;
centroid varying vec3 vGlow;
centroid varying vec3 vWorld;
centroid varying float vSun;
void main() {
  vec2 lap = floor((uMiddle - spot.xy) / ${SQUARE.toFixed(1)} + 0.5);
  vec2 xz = spot.xy + lap * ${SQUARE.toFixed(1)};
  vec4 land = textureLod(uLand, fieldUV(xz), 0.0);
  vec4 cut = textureLod(uCut, fieldUV(xz), 0.0);
  float seed = fract(spot.z + hash21(lap + spot.xy));
  // Only where a lane has been cut, and thinner towards the rim of the square.
  float alive = step(land.a, -0.3) * step(cut.r, 0.12) * (1.0 - smoothstep(${(SQUARE * 0.36).toFixed(1)}, ${(SQUARE * 0.49).toFixed(1)}, distance(xz, uMiddle)));
  if (!inField(xz)) alive = 0.0;
  // Tufts and daisies keep company; between their patches the lawn is even.
  float patchy = smoothstep(0.42, 0.72, valueNoise(xz * 0.55 + PATCH));
  alive *= mix(BARE, 1.0, patchy);
  // Lawn that is rolled again and again is kept short.
  float size = spot.w * alive * (0.7 + 0.6 * seed) * (1.0 - 0.3 * smoothstep(2.0, 6.0, cut.b * 255.0) * TALL);
  float turn = seed * 43.7;
  mat2 spin = mat2(cos(turn), sin(turn), -sin(turn), cos(turn));
  vec3 shape = position * size;
  shape.xz = spin * shape.xz;
  shape.xz += windLean(xz) * shape.y * 0.5;
  for (int i = 0; i < 8; i++) shape.y *= 1.0 - 0.7 * TALL * uMowers[i].w * (1.0 - smoothstep(0.5, uMowers[i].z + 0.3, distance(xz, uMowers[i].xy)));
  vec3 world = vec3(xz.x, land.r + 0.012, xz.y) + shape;
  world.y += dot(shape.xz, -land.gb);
  vec3 ground = normalize(vec3(land.g, 1.0, land.b));
  vec3 n = normalize(mix(vec3(spin * normal.xz, normal.y).xzy, ground, 0.55));
  vec3 lawn = mix(uDark, uLight, clamp(cut.a * 1.1 - 0.05 + (seed - 0.5) * 0.4, 0.0, 1.0));
  vec3 stem = mix(lawn * (0.55 + 0.75 * part.x), uStraw * (0.8 + 0.4 * part.x), step(seed, DRY));
  if (part.z > 1.5) stem = uPetal;
  if (part.z > 2.5) stem = vec3(0.86, 0.52, 0.05);
  stem *= part.w;
  float up = smoothstep(0.0, 0.7, part.x);
  vColor = stem * (uSkyLight * (0.5 + 0.5 * up) + uBounce * 0.4);
  vGlow = stem * uSunColor * (0.45 + 0.5 * clamp(dot(n, uSunDir), 0.0, 1.0));
  vSun = sunOverCrop(xz, max(shape.y, 0.03));
  vWorld = world;
  vec4 worldPosition = vec4(world, 1.0);
  vec3 transformedNormal = normalize((viewMatrix * vec4(ground, 0.0)).xyz);
  #include <shadowmap_vertex>
  gl_Position = projectionMatrix * viewMatrix * worldPosition;
  if (size < 0.004) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
}
`;

export class LawnLitter {
  constructor(crop, shared, thin = 1) {
    this.group = new THREE.Group();
    this.group.name = 'lawn-litter';
    this.middle = { value: new THREE.Vector2() };
    const petal = crop.flowers[0]?.[1] ?? crop.tip;
    const lay = (options) => this.group.add(this.scatter(crop, shared, { ...options, count: Math.round(options.count * thin) }));
    lay({ shape: tuft(), count: 2600, size: [0.14, 0.27], tall: 1, dry: 0.12, bare: 0.4, petal, seed: 3 });
    lay({ shape: daisy(), count: 620, size: [0.16, 0.26], tall: 1, dry: 0, bare: 0.12, petal: '#fffaf0', seed: 5 });
    lay({ shape: clipping(), count: 1900, size: [0.12, 0.26], tall: 0, dry: 0.4, bare: 0.7, petal, seed: 7 });
    lay({ shape: fallenPetal(), count: 260, size: [0.06, 0.1], tall: 0, dry: 0, bare: 0.4, petal, seed: 11 });
  }

  scatter(crop, shared, { shape, count, size, tall, dry, bare, petal, seed }) {
    const random = makeRandom(seed * 101);
    const spots = new Float32Array(count * 4);
    for (let i = 0; i < count; i++) spots.set([random() * SQUARE, random() * SQUARE, random(), random.range(...size)], i * 4);
    shape.setAttribute('spot', new THREE.InstancedBufferAttribute(spots, 4));
    shape.instanceCount = count;
    const material = new THREE.ShaderMaterial({
      vertexShader: LITTER_VERTEX,
      fragmentShader: PLANT_FRAGMENT,
      lights: true,
      side: THREE.DoubleSide,
      defines: { TALL: tall.toFixed(1), DRY: dry.toFixed(3), BARE: bare.toFixed(2), PATCH: seed.toFixed(1) },
      uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.lights, {
        uDark: { value: turfColour(crop.lawnDark) },
        uLight: { value: turfColour(crop.lawnLight) },
        uStraw: { value: new THREE.Color(crop.mid).lerp(new THREE.Color('#d9b45c'), 0.6) },
        uPetal: { value: new THREE.Color(petal) },
      }]),
    });
    Object.assign(material.uniforms, shared, { uMiddle: this.middle });
    const mesh = new THREE.Mesh(shape, material);
    mesh.frustumCulled = false;
    mesh.receiveShadow = true;
    return mesh;
  }

  /** Lays the square where the camera looks. */
  update(camera) {
    const m = camera.matrixWorld.elements;
    const flat = Math.hypot(m[8], m[10]) || 1;
    this.middle.value.set(camera.position.x - (m[8] / flat) * AHEAD, camera.position.z - (m[10] / flat) * AHEAD);
  }

  dispose() {
    for (const mesh of this.group.children) { mesh.geometry.dispose(); mesh.material.dispose(); }
  }
}

// All of them are drawn in units of their own size, standing on the ground at the origin.
function tuft() {
  const b = new PlantBuilder();
  for (let k = 0; k < 7; k++) {
    const turn = k * 2.4;
    b.ribbon({ x: Math.cos(turn) * 0.1, z: Math.sin(turn) * 0.1, turn, lean: 0.25 + (k % 3) * 0.16, height: 0.62 + (k % 4) * 0.13, width: 0.085, steps: 2, kind: LEAF, shade: 0.86 + (k % 3) * 0.12 });
  }
  return b.build();
}

function daisy() {
  const b = new PlantBuilder();
  b.ribbon({ height: 0.62, width: 0.03, steps: 1, lean: 0.05, taper: 0.4 });
  b.bloom({ x: 0.05, y: 0.62, z: 0, facing: [0.25, 1, 0.1], petals: 9, reach: 0.3, width: 0.11, heart: 0.1, cup: 0.12, petalKind: PETAL, heartKind: HEART });
  return b.build();
}

function clipping() {
  const b = new PlantBuilder();
  const side = 0.055;
  const row = [-0.5, 0, 0.5].map((z, i) => [-1, 1].map((s) => b.corner(s * side * (i === 1 ? 1 : 0.35) + (i === 1 ? 0.08 : 0), 0.05 + (i === 1 ? 0.07 : 0), z, 0, 1, 0, 0.8, 0, LEAF)));
  for (let i = 0; i < 2; i++) b.index.push(row[i][0], row[i][1], row[i + 1][0], row[i][1], row[i + 1][1], row[i + 1][0]);
  return b.build();
}

function fallenPetal() {
  const b = new PlantBuilder();
  const corners = [[-0.5, 0.04, 0], [0, 0.16, 0.42], [0.55, 0.05, 0.05], [0.05, 0.12, -0.4]].map(([x, y, z]) => b.corner(x, y, z, 0, 1, 0, 0.8, 0, PETAL));
  b.index.push(corners[0], corners[1], corners[2], corners[0], corners[2], corners[3]);
  return b.build();
}
