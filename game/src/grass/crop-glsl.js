// Shader code shared by the blades, the ground and the flowers: reading the cut map, sun through the crop, wind, haze.

export const CROP_UNIFORMS_GLSL = /* glsl */ `
uniform sampler2D uCut;
uniform sampler2D uLand;
uniform float uFieldSize;
uniform float uCropHeight;
uniform vec3 uSunDir;
uniform vec3 uSunColor;
uniform vec3 uSkyLight;
uniform vec3 uBounce;
uniform vec3 uHaze;
uniform vec3 uHazeSun;
uniform float uHazeDensity;
uniform float uTime;
uniform vec4 uMowers[8];
uniform vec3 uOwnerColor[9];
uniform float uOwnerTint;
uniform float uOwnerNear;
uniform vec4 uDuck;

vec2 fieldUV(vec2 xz) { return xz / uFieldSize + 0.5; }
bool inField(vec2 xz) { return all(lessThan(abs(xz), vec2(uFieldSize * 0.5 - 0.6))); }
float standing(vec2 xz) { return inField(xz) ? textureLod(uCut, fieldUV(xz), 0.0).r : 0.0; }

float hash21(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}
float valueNoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash21(i), hash21(i + vec2(1, 0)), f.x), mix(hash21(i + vec2(0, 1)), hash21(i + vec2(1, 1)), f.x), f.y);
}
float fbm(vec2 p) {
  return valueNoise(p) * 0.5 + valueNoise(p * 2.03 + 9.1) * 0.28 + valueNoise(p * 4.1 - 3.7) * 0.15 + valueNoise(p * 8.3 + 1.3) * 0.07;
}

// Marches toward the low sun over the cut map: standing crop throws real shadows into the lanes.
float sunOverCrop(vec2 xz, float above) {
  vec2 toward = normalize(uSunDir.xz);
  float climb = uSunDir.y / length(uSunDir.xz);
  float shade = 0.0;
  float d = 0.12;
  for (int i = 0; i < 7; i++) {
    float crop = standing(xz + toward * d) * uCropHeight * 0.94;
    shade = max(shade, smoothstep(0.0, 0.34, crop - (above + d * climb)));
    d += 0.38 + float(i) * 0.05;
  }
  return 1.0 - shade;
}

vec2 windLean(vec2 xz) {
  float gust = valueNoise(xz * 0.045 - vec2(uTime * 0.42, uTime * 0.16));
  float ripple = sin(dot(xz, vec2(0.62, 0.31)) - uTime * 2.1 + gust * 5.0);
  return vec2(0.86, 0.5) * (gust * 0.34 - 0.04 + ripple * 0.055);
}

vec3 hazed(vec3 color, vec3 world, vec3 eye) {
  vec3 ray = world - eye;
  float d = length(ray);
  // Air near the lens is clear: a trench a stone's throw away keeps its shade.
  float amount = 1.0 - exp(-pow(max(d - 12.0, 0.0) * uHazeDensity, 1.25));
  float towardSun = pow(max(dot(ray / max(d, 0.001), uSunDir), 0.0), 6.0);
  return mix(color, mix(uHaze, uHazeSun, towardSun), amount);
}
`;
