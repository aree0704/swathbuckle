// The ground: striped cut lanes, straw under the standing crop, pasture outside, a patchwork of farms beyond.
// Far from the camera the same mesh lifts to the height of the crop, so lanes stay dug in across the whole valley.
import { CROP_UNIFORMS_GLSL } from '../grass/crop-glsl.js';

export const GROUND_VERTEX = /* glsl */ `
#include <common>
#include <shadowmap_pars_vertex>
${CROP_UNIFORMS_GLSL}
uniform vec2 uCanopy;
varying vec3 vWorld;
varying vec3 vNormalW;
varying float vLift;
void main() {
  vec3 world = position;
  float lift = 0.0;
#ifdef IN_FIELD
  float away = distance(cameraPosition.xz, world.xz);
  // Beyond the blades the crop is drawn a little taller than it is, or a lane on the hill would be a flat stripe.
  lift = smoothstep(uCanopy.x, uCanopy.y, away) * uCropHeight * (0.86 + 0.6 * smoothstep(60.0, 120.0, away)) * standing(world.xz);
#endif
  world.y += lift;
  vLift = lift;
  vWorld = world;
  vNormalW = normal;
  vec4 worldPosition = vec4(world, 1.0);
  vec3 transformedNormal = normalize((viewMatrix * vec4(normal, 0.0)).xyz);
  #include <shadowmap_vertex>
  gl_Position = projectionMatrix * viewMatrix * worldPosition;
}
`;

export const GROUND_FRAGMENT = /* glsl */ `
#include <common>
#include <packing>
#include <bsdfs>
#include <lights_pars_begin>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
${CROP_UNIFORMS_GLSL}
uniform vec3 uBase;
uniform vec3 uMid;
uniform vec3 uTip;
uniform vec3 uFlowerTint;
uniform float uFlowerShare;
uniform vec3 uLawnDark;
uniform vec3 uLawnLight;
uniform vec3 uPasture;
uniform vec3 uPastureDry;
uniform vec3 uFarms[6];
uniform vec4 uCarpet[8];
uniform vec3 uCarpetColor[8];
uniform vec4 uStartLine;
uniform vec2 uStartWay;
uniform vec2 uCanopy;
varying vec3 vWorld;
varying vec3 vNormalW;
varying float vLift;

// Mown turf close to the lens: three layers of short blades, each cell of the grid holding one at its own slant.
// Returns how light the topmost blade is, from 0 (soil between the blades) to 1 (a tip in the sun).
float turfAt(vec2 xz, float roll) {
  float top = 0.12;
  for (int i = 0; i < 3; i++) {
    float layer = float(i);
    // No two patches lie the same way, or three layers would weave a carpet.
    float turn = roll * 0.5 + layer * 1.05 - 0.8;
    vec2 combed = xz + (vec2(valueNoise(xz * 2.1 + layer * 9.0), valueNoise(xz * 2.1 + layer * 9.0 + 40.0)) - 0.5) * 0.45;
    vec2 p = mat2(cos(turn), sin(turn), -sin(turn), cos(turn)) * combed * vec2(27.0, 7.0) + layer * 17.3;
    p.y += hash21(vec2(floor(p.x), layer)) * 5.0;
    vec2 id = floor(p);
    vec2 f = fract(p);
    float pick = hash21(id + layer * 31.0);
    float middle = 0.5 + (pick - 0.5) * 0.4 + (f.y - 0.5) * (fract(pick * 7.0) - 0.5) * 0.7;
    float wide = 0.4 * (1.0 - f.y * 0.75);
    float blade = smoothstep(wide, wide * 0.5, abs(f.x - middle));
    top = mix(top, (0.3 + 0.7 * f.y) * (0.6 + 0.4 * fract(pick * 13.0)), blade * step(0.12, pick));
  }
  return top;
}

vec3 pastureAt(vec2 xz, float away) {
  float broad = fbm(xz * 0.035);
  float fine = valueNoise(xz * 1.7) * 0.6 + valueNoise(xz * 5.3) * 0.4;
  vec3 c = mix(uPasture, uPastureDry, smoothstep(0.42, 0.85, broad) * 0.7);
  // Hay was made here: pale and dark rows as the tractor turned, with a thin line of leavings between them.
  float row = (xz.x * 0.949 + xz.y * 0.315 + (valueNoise(xz * 0.03) - 0.5) * 5.0) / 5.25;
  float swath = smoothstep(0.38, 0.62, abs(fract(row * 0.5) * 2.0 - 1.0));
  float leavings = smoothstep(0.1, 0.02, abs(fract(row) - 0.5)) * smoothstep(0.35, 0.6, valueNoise(xz * 0.7));
  c *= 0.86 + 0.26 * swath;
  c = mix(c, uPastureDry * 1.15, leavings * 0.4);
  return c * (0.8 + 0.36 * mix(fine, 0.5, smoothstep(40.0, 160.0, away)));
}

// Hay raked into rows and not yet baled: x is how high the row is here (0 to 1), y how much of the sun it takes from
// the grass beside it, z which way its side leans. Only the drier half of the pasture has been cut.
vec3 windrowAt(vec2 xz) {
  float cutHay = smoothstep(0.42, 0.52, fbm(xz * 0.014 + 5.0));
  if (cutHay <= 0.0) return vec3(0.0);
  vec2 across = vec2(0.949, 0.315);
  float row = (dot(xz, across) + (valueNoise(xz * 0.03) - 0.5) * 5.0) / 10.5;
  float off = (fract(row) - 0.5) * 10.5 + (valueNoise(xz * 0.9) - 0.5) * 0.7;
  float broken = cutHay * smoothstep(0.16, 0.3, valueNoise(xz * vec2(0.11, 0.17) + 60.0));
  float toSun = dot(normalize(uSunDir.xz), across);
  float reach = 0.8 + 0.7 * length(uSunDir.xz) / max(uSunDir.y, 0.15);
  float behind = -off * sign(toSun);
  float shade = smoothstep(0.2, 0.8, behind) * (1.0 - smoothstep(reach * abs(toSun), reach * abs(toSun) + 0.7, behind));
  return vec3(1.0 - smoothstep(0.55, 1.05, abs(off)), shade, clamp(off, -1.0, 1.0)) * vec3(broken, broken, 1.0);
}

// Metres to the nearest farm border, and which farm this is.
vec3 farmAt(vec2 xz) {
  vec2 warped = xz + vec2(valueNoise(xz * 0.006), valueNoise(xz * 0.006 + 40.0)) * 70.0;
  vec2 cell = warped / vec2(118.0, 92.0);
  vec2 id = floor(cell);
  vec2 f = fract(cell);
  float wide = 118.0;
  if (hash21(id + 3.0) > 0.55) { f.x = fract(f.x * 2.0); wide = 59.0; id += vec2(0.37, 0.0) * step(0.5, fract(cell.x)); }
  return vec3(min(min(f.x, 1.0 - f.x) * wide, min(f.y, 1.0 - f.y) * 92.0), id);
}

// Farms beyond the wall: cells of crop, plough and pasture with dark hedges between them.
vec3 farmsAt(vec2 xz, float away) {
  vec3 farm = farmAt(xz);
  vec2 id = farm.yz;
  float pick = hash21(id * 1.7 + 11.0) * 6.0;
  vec3 c = uFarms[int(pick)];
  float turn = hash21(id + 70.0) * 3.14;
  vec2 drill = vec2(cos(turn), sin(turn));
  float along = dot(xz, drill);
  float fades = 1.0 - smoothstep(260.0, 700.0, away);
  // Each farm at another point of its year: drilled rows, hay in swaths, or a standing crop with the wind in it.
  float kind = fract(pick * 5.3);
  float rows = sin(along * (kind < 0.4 ? 1.1 : 0.62) + valueNoise(xz * 0.05) * 1.5);
  c *= 0.93 + (kind < 0.4 ? 0.13 : 0.2 * smoothstep(-0.2, 0.9, rows) - 0.1) * fades * (kind < 0.4 ? rows : 1.0);
  c *= 1.0 + 0.34 * (valueNoise(xz * vec2(0.55, 0.4)) - 0.5) * (1.0 - smoothstep(180.0, 420.0, away));
  // The sprayer's wheels, two and two.
  float tram = abs(abs(fract(along / 24.0) - 0.5) * 24.0 - 0.95);
  c *= 1.0 - 0.3 * (1.0 - smoothstep(0.25, 0.75, tram)) * step(0.4, kind) * fades;
  c *= 0.85 + 0.3 * fbm(xz * 0.03);
  float rough = (valueNoise(xz * 0.4) - 0.5) * 2.4;
  float hedge = 1.0 - smoothstep(1.3, 3.4, farm.x + rough);
  // A hedge three metres high lays its shadow over the field on the far side of it from the sun.
  float reach = min(3.0 * length(uSunDir.xz) / max(uSunDir.y, 0.15), 11.0);
  vec2 sunward = normalize(uSunDir.xz) * reach;
  float shade = 0.0;
  for (int i = 1; i <= 3; i++) shade = max(shade, 1.0 - smoothstep(1.4, 2.8, farmAt(xz + sunward * float(i) / 3.0).x + rough * 0.6));
  c *= mix(vec3(1.0), vec3(0.4, 0.47, 0.56), shade * (1.0 - hedge));
  return mix(c, vec3(0.022, 0.05, 0.014), hedge * 0.9);
}

void main() {
  vec2 xz = vWorld.xz;
  float away = distance(cameraPosition, vWorld);
  vec3 n = normalize(vNormalW);
  float shadow = 1.0;
  float occlude = 1.0;
  vec3 color;
#ifdef IN_FIELD
  vec2 uv = fieldUV(xz);
  vec4 soft = textureLod(uCut, uv, 0.0);
  // The border between two swaths is ragged by a blade's length, never a ruled line.
  vec2 ragged = (vec2(valueNoise(xz * 13.0), valueNoise(xz * 13.0 + 50.0)) - 0.5) * 0.42;
  vec4 cell = texelFetch(uCut, ivec2(fieldUV(xz + ragged) * 1024.0), 0);
  float edge = textureLod(uLand, uv, 0.0).a;
  float h = soft.r;
  float grain = hash21(floor(xz * 38.0)) * 0.5 + valueNoise(xz * 11.0) * 0.5;
  float grainAmount = 1.0 - smoothstep(12.0, 70.0, away);
  if (edge < -0.05) {
    // A roller leaves an edge as wide as a blade is long: read between the cells, and frayed by single blades.
    float fray = (hash21(floor(xz * vec2(31.0, 23.0))) - 0.5) * 0.2 * (1.0 - smoothstep(10.0, 30.0, away));
    float stripe = textureLod(uCut, fieldUV(xz + ragged * 0.35), 0.0).a + fray;
    float passes = min(cell.b * 255.0, 4.0);
    float strength = 0.55 + passes * 0.15;
    float light = 0.5 + (smoothstep(0.22, 0.7, stripe) - 0.5) * strength * 0.85;
    vec3 lawn = mix(uLawnDark, uLawnLight, light);
    lawn *= 0.86 + 0.3 * mix(0.5, grain, grainAmount * 0.5) + 0.2 * (valueNoise(xz * 0.8) - 0.5);
    float closeUp = 1.0 - smoothstep(9.0, 26.0, away);
    if (closeUp > 0.0) lawn *= mix(1.0, 0.42 + 1.12 * turfAt(xz, stripe), closeUp);
    // The rows it was sown in, still there after the first cut: straw on the row, shade between two of them.
    float sown = 1.0 - smoothstep(0.28, 0.6, abs(fract(dot(xz, vec2(0.83, 0.56)) / 0.42) - 0.5) * 2.0);
    float fresh = step(0.5, passes) * (1.0 - 0.75 * smoothstep(1.5, 4.0, passes)) * (1.0 - smoothstep(16.0, 48.0, away));
    lawn = mix(lawn, mix(uMid, uTip, 0.5) * (0.5 + 0.7 * grain), sown * fresh * 0.22) * (1.0 - 0.2 * (1.0 - sown) * fresh);
    int who = int(cell.g * 255.0 + 0.5);
    if (who > 0 && who < 9) {
      float l = dot(lawn, vec3(0.3, 0.6, 0.1));
      // Faint underfoot, clearer across the valley, where the lanes are read as a drawing.
      lawn = mix(lawn, uOwnerColor[who] * (0.35 + l * 1.6), uOwnerTint * mix(0.22 * uOwnerNear, 1.3, smoothstep(25.0, 120.0, away)));
    }
    float tuft = fbm(xz * vec2(0.9, 1.3));
    float fine = valueNoise(xz * 3.1) * 0.55 + valueNoise(xz * 7.7) * 0.45;
    vec3 crop = mix(uMid, uTip, 0.25 + 0.75 * fine);
    crop *= 0.62 + 0.62 * tuft;
    crop = mix(crop, uFlowerTint, uFlowerShare * smoothstep(0.52, 0.7, valueNoise(xz * 1.9 + 7.0) * 0.6 + valueNoise(xz * 0.21) * 0.4));
    vec3 under = mix(uBase, uMid, 0.3) * 0.42;
    crop = mix(under, crop, smoothstep(uCanopy.x, uCanopy.y, away));
    float stands = smoothstep(0.35, 0.65, h);
    color = mix(lawn, crop, stands);
    if (stands > 0.5) n = normalize(n + vec3(fine - 0.5, 0.0, tuft - 0.5) * 0.8);
    shadow = sunOverCrop(xz, vLift + 0.02);
    vec4 around = vec4(standing(xz + vec2(0.9, 0.0)), standing(xz - vec2(0.9, 0.0)), standing(xz + vec2(0.0, 0.9)), standing(xz - vec2(0.0, 0.9)));
    float walls = dot(around, vec4(1.0));
    occlude = 1.0 - 0.14 * walls * (1.0 - stands);
    // Across the valley no blade is drawn, so the edge of the crop is modelled by light alone:
    // a bright lip on the side of the sun, a dark face on the other, drill rows and ears on top.
    float valley = smoothstep(38.0, 85.0, away);
    vec2 downhill = vec2(around.y - around.x, around.w - around.z);
    n = normalize(n + vec3(downhill.x, 0.0, downhill.y) * 1.5 * valley * stands);
    float lip = stands * (1.0 - walls * 0.25);
    color *= 1.0 - valley * (0.5 * lip * (1.0 - smoothstep(-0.2, 0.35, dot(downhill, normalize(uSunDir.xz)))) + 0.34 * (1.0 - stands) * smoothstep(0.2, 1.6, walls));
    vec2 rows = vec2(dot(xz, vec2(0.83, 0.56)), dot(xz, vec2(-0.56, 0.83)));
    color *= 1.0 + valley * stands * (0.3 * (valueNoise(rows * vec2(2.4, 0.35)) - 0.5) + 0.34 * (valueNoise(xz * 1.35 + 21.0) - 0.5)) * (1.0 - smoothstep(170.0, 330.0, away));
    // Chequered start line, painted on the short grass.
    vec2 rel = xz - uStartLine.xy;
    float along = dot(rel, uStartWay);
    float side = dot(rel, vec2(-uStartWay.y, uStartWay.x));
    if (abs(along) < 1.5 && h < 0.3) {
      float check = mod(floor((along + 1.5) / 0.75) + floor(side / 0.75), 2.0);
      color = mix(color, mix(vec3(0.03), vec3(0.82, 0.8, 0.74), check), 0.86 * smoothstep(0.1, 0.45, 0.35 + grain));
    }
  } else {
    color = pastureAt(xz, away);
    for (int i = 0; i < 8; i++) {
      if (uCarpet[i].z <= 0.0) continue;
      float reach = distance(xz, uCarpet[i].xy) / uCarpet[i].z + (valueNoise(xz * 0.11) - 0.5) * 0.7;
      float bloom = (1.0 - smoothstep(0.72, 1.0, reach)) * smoothstep(0.25, 0.6, valueNoise(xz * 1.4) * 0.6 + valueNoise(xz * 4.7) * 0.4);
      color = mix(color, uCarpetColor[i] * (0.75 + 0.4 * grain), bloom * mix(0.45, 0.92, smoothstep(20.0, 60.0, away)));
    }
    float rut = smoothstep(0.9, 0.2, edge);
    color = mix(color, uPastureDry * 0.6, rut * 0.45);
    shadow = sunOverCrop(xz, 0.05);
    vec3 hay = windrowAt(xz) * smoothstep(1.5, 4.0, edge);
    color = mix(color, vec3(0.5, 0.36, 0.13) * (0.7 + 0.6 * valueNoise(xz * vec2(5.0, 7.0))), hay.x * 0.85);
    n = normalize(n + vec3(0.949, 0.0, 0.315) * hay.z * hay.x * 0.8);
    shadow *= 1.0 - 0.75 * hay.y * (1.0 - hay.x);
  }
  float join = smoothstep(156.0, 160.0, max(abs(xz.x), abs(xz.y)));
  if (join > 0.0) color = mix(color, farmsAt(xz, away), join);
#else
  color = farmsAt(xz, away);
#endif
  float facing = clamp(dot(n, uSunDir) * 1.15 + 0.12, 0.0, 1.2);
  vec3 lit = color * (uSkyLight * occlude * (0.72 + 0.28 * n.y) + uBounce * 0.3 + uSunColor * facing * shadow * getShadowMask());
  gl_FragColor = vec4(hazed(lit, vWorld, cameraPosition), 1.0);
}
`;
