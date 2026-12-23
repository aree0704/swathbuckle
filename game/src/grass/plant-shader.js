// How a plant is drawn: placed on the land, cut down by the cut map, leaning from wind and mowers, lit by a low sun.
import { CROP_UNIFORMS_GLSL } from './crop-glsl.js';

export const PLANT_VERTEX = /* glsl */ `
#include <common>
#include <shadowmap_pars_vertex>
${CROP_UNIFORMS_GLSL}
attribute vec4 part;
attribute vec4 spot;
uniform vec3 uBase;
uniform vec3 uMid;
uniform vec3 uTip;
uniform vec3 uLawnDark;
uniform vec3 uLawnLight;
uniform vec3 uPetal;
uniform vec3 uHeart;
uniform float uPlantHeight;
uniform float uTuftWidth;
uniform vec2 uFade;
uniform vec4 uCarpet[8];
uniform vec3 uCarpetColor[8];
uniform float uCarpetPick;
// Centroid, because stubble is often thinner than a pixel: colours read outside such a sliver come out as black specks.
centroid varying vec3 vColor;
centroid varying vec3 vGlow;
centroid varying vec3 vWorld;
centroid varying float vSun;

void main() {
  vec2 xz = modelMatrix[3].xz + spot.xy;
  vec4 land = textureLod(uLand, fieldUV(xz), 0.0);
  vec4 cutHere = texelFetch(uCut, ivec2(fieldUV(xz) * 1024.0), 0);
  float h = textureLod(uCut, fieldUV(xz), 0.0).r;
  float seed = spot.z;
  float rank = spot.w;
  float away = distance(cameraPosition.xz, xz);
  float edge = land.a;

  // Fewer, wider plants with distance: each one shrinks away as its turn comes.
  float keep = uFade.x / max(uFade.x, away);
  keep *= keep;
  float alive = smoothstep(0.0, 0.12, keep * 1.12 - rank) * (1.0 - smoothstep(uFade.y * 0.82, uFade.y, away));
  float widen = clamp(1.0 / sqrt(max(keep, 0.03)), 1.0, 4.2);
  float size = uPlantHeight * (0.76 + 0.34 * seed);
  size *= 0.9 + 0.22 * valueNoise(xz * 0.16);
  vec3 tint = vec3(1.0);

#ifdef ON_COURSE
  alive *= step(edge, -0.25 - seed * 0.5);
  float tall = h;
#else
  alive *= step(0.35, edge);
  float tall = 1.0;
#endif

#ifdef CARPET
  float near = 0.0;
  for (int i = 0; i < 8; i++) {
    if (uCarpet[i].z <= 0.0 || uCarpet[i].w != uCarpetPick) continue;
    float reach = distance(xz, uCarpet[i].xy) / uCarpet[i].z + (valueNoise(xz * 0.11) - 0.5) * 0.7;
    near = max(near, (1.0 - smoothstep(0.72, 1.0, reach)));
  }
  float drift = smoothstep(0.62, 0.8, valueNoise(xz * 0.055 + uCarpetPick * 13.0)) * 0.24;
  alive *= step(seed, max(near, drift));
#endif

  // Tall plants duck when they stand between the camera and your mower.
  vec2 line = uDuck.zw - uDuck.xy;
  float t = clamp(dot(xz - uDuck.xy, line) / max(dot(line, line), 0.01), 0.0, 1.0);
  float duck = 1.0 - smoothstep(0.9, 2.3, distance(xz, uDuck.xy + line * t));
  tall *= 1.0 - 0.72 * duck * step(0.01, dot(line, line));

  float up = part.x;
  bool head = part.z > 0.5;
#ifdef ON_COURSE
  // The crop was sown in rows. After the first cut the stalks still stand in them, stiff and pale;
  // every further pass rolls them flatter, until the lane is a lawn.
  float sown = 1.0 - smoothstep(0.28, 0.6, abs(fract(dot(xz, vec2(0.83, 0.56)) / 0.42) - 0.5) * 2.0);
  float stalks = sown * (1.0 - 0.75 * smoothstep(1.5, 4.5, cutHere.b * 255.0)) * step(0.5, cutHere.b * 255.0);
  float stubble = clamp((0.06 + 0.045 * seed + 0.12 * stalks) / uPlantHeight, 0.0, 0.26);
  float yScale = mix(stubble, 1.0, tall);
  float gone = head && h < 0.45 ? 0.0 : 1.0;
  #ifdef FLOWER
  gone = h < 0.45 ? 0.0 : 1.0;
  #endif
#else
  float yScale = tall;
  float gone = 1.0;
  float stalks = 0.0;
#endif
  float turn = seed * 43.7;
  mat2 spin = mat2(cos(turn), sin(turn), -sin(turn), cos(turn));
  vec3 local = position;
  // A cut plant loses its long bent tips too: what is left is a short upright tuft, not a blade lying flat.
  float spread = 1.0;
#ifdef ON_COURSE
  spread = mix(0.5, 1.0, smoothstep(0.0, 0.6, tall));
#endif
  local.xz *= widen * spread * uTuftWidth;
  local.xz = spin * local.xz;
  vec3 shape = local * vec3(1.0, yScale, 1.0) * size * alive * gone;

  // Wind, then the shove of every mower's deck.
  float bendy = up * up * tall * size;
  vec2 lean = windLean(xz) * bendy;
  for (int i = 0; i < 8; i++) {
    vec2 off = xz - uMowers[i].xy;
    float d = length(off);
    float shove = (1.0 - smoothstep(0.7, uMowers[i].z + 1.1, d)) * uMowers[i].w;
    lean += off / max(d, 0.15) * shove * up * size * 0.62;
    shape.y *= 1.0 - shove * 0.35 * up;
  }
  shape.xz += lean * alive * gone;

  vec3 world = vec3(xz.x, land.r - 0.02, xz.y) + shape;
  vec3 n = normal;
  n.xz = spin * n.xz;
  vec3 ground = normalize(vec3(land.g, 1.0, land.b));
  n = normalize(mix(n, ground, 0.45));
  vec3 view = normalize(cameraPosition - world);

  // Colour from root to tip, with a brown, a green and a gold plant here and there.
  float patchy = valueNoise(xz * 0.09 + 4.0);
  vec3 stem = up < 0.45 ? mix(uBase, uMid, up / 0.45) : mix(uMid, uTip, (up - 0.45) / 0.55);
  stem = mix(stem, mix(uBase, uMid, 0.6) * 1.05, step(0.72, fract(part.y * 7.1 + seed * 3.0)) * 0.55 * (1.0 - up * 0.5));
  stem *= 0.8 + 0.38 * fract(part.y * 3.3 + seed * 9.0);
  stem *= 0.86 + 0.3 * patchy;
  if (part.z > 0.5 && part.z < 1.5) stem = uTip * (0.86 + 0.3 * fract(part.y * 5.0 + seed));
  if (part.z > 1.5 && part.z < 2.5) stem = uPetal * (0.86 + 0.26 * fract(part.y * 5.0 + seed * 3.0));
  if (part.z > 2.5) stem = uHeart;
  stem *= part.w;
  float deep = mix(0.26, 1.0, smoothstep(0.0, 0.8, up));
#ifdef ON_COURSE
  vec3 lawn = mix(uLawnDark, uLawnLight, clamp(textureLod(uCut, fieldUV(xz), 0.0).a * 1.1 - 0.05 + (seed - 0.5) * 0.3, 0.0, 1.0));
  int who = int(cutHere.g * 255.0 + 0.5);
  if (who > 0 && who < 9) lawn = mix(lawn, uOwnerColor[who] * (0.35 + dot(lawn, vec3(0.4))), uOwnerTint * 0.4 * uOwnerNear);
  lawn *= 0.72 + 0.5 * up;
  lawn = mix(lawn, mix(uMid, uTip, 0.6) * (0.6 + 0.62 * up), stalks * 0.3);
  #ifndef FLOWER
  stem = mix(lawn, stem, smoothstep(0.08, 0.5, tall));
  #endif
  deep = mix(1.0, deep, tall);
#else
  deep = mix(0.55, 1.0, up);
#endif
#ifdef CARPET
  if (part.z > 1.5) {
    stem = uPetal * part.w * (0.84 + 0.3 * fract(part.y * 5.0 + seed * 3.0));
  }
#endif

  float lit = sunOverCrop(xz, max(shape.y, 0.03));
#ifndef ON_COURSE
  lit = max(lit, 0.0);
#endif
  float facing = dot(n, uSunDir);
  float wrap = clamp(abs(facing) * 0.45 + 0.4 + facing * 0.25, 0.0, 1.1);
  float through = pow(max(dot(-view, uSunDir), 0.0), 3.0) * smoothstep(0.25, 1.0, up);
  vColor = stem * (uSkyLight * deep + uBounce * 0.5 * deep);
  vGlow = stem * uSunColor * (wrap + through * 1.1) * mix(0.35, 1.0, smoothstep(0.05, 0.6, up + (1.0 - tall)));
  vSun = lit;
  vWorld = world;

  vec4 worldPosition = vec4(world, 1.0);
  vec3 transformedNormal = normalize((viewMatrix * vec4(ground, 0.0)).xyz);
  #include <shadowmap_vertex>
  gl_Position = projectionMatrix * viewMatrix * worldPosition;
  if (alive * gone < 0.01) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
}
`;

export const PLANT_FRAGMENT = /* glsl */ `
#include <common>
#include <packing>
#include <bsdfs>
#include <lights_pars_begin>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
${CROP_UNIFORMS_GLSL}
centroid varying vec3 vColor;
centroid varying vec3 vGlow;
centroid varying vec3 vWorld;
centroid varying float vSun;

void main() {
  vec3 color = vColor + vGlow * vSun * getShadowMask();
  gl_FragColor = vec4(hazed(color, vWorld, cameraPosition), 1.0);
}
`;
