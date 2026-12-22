// A high-summer sky: a blue dome with tall soft clouds, marched once into a texture when the field loads.
import * as THREE from 'three';

const SKY_GLSL = /* glsl */ `
uniform vec3 uSunDir;
uniform vec3 uZenith;
uniform vec3 uMiddle;
uniform vec3 uHorizon;
uniform vec3 uSunTint;
vec3 clearSky(vec3 d) {
  float h = max(d.y, 0.0);
  vec3 c = mix(uHorizon, uMiddle, 1.0 - exp(-h * 7.0));
  c = mix(c, uZenith, 1.0 - exp(-h * 1.9));
  float s = max(dot(d, uSunDir), 0.0);
  c += uSunTint * (pow(s, 5.0) * 0.12 + pow(s, 40.0) * 0.22);
  return c;
}
`;

const BAKE_FRAGMENT = /* glsl */ `
varying vec2 vUv;
uniform float uSeed;
uniform float uCover;
${SKY_GLSL}
float hash31(vec3 p) {
  p = fract(p * 0.1031);
  p += dot(p, p.zyx + 31.32);
  return fract((p.x + p.y) * p.z);
}
float noise3(vec3 p) {
  vec3 i = floor(p);
  vec3 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(mix(hash31(i), hash31(i + vec3(1,0,0)), f.x), mix(hash31(i + vec3(0,1,0)), hash31(i + vec3(1,1,0)), f.x), f.y),
    mix(mix(hash31(i + vec3(0,0,1)), hash31(i + vec3(1,0,1)), f.x), mix(hash31(i + vec3(0,1,1)), hash31(i + vec3(1,1,1)), f.x), f.y), f.z);
}
const float LOW = 620.0;
const float HIGH = 1500.0;
float density(vec3 p, int layers) {
  float h = (p.y - LOW) / (HIGH - LOW);
  if (h < 0.0 || h > 1.0) return 0.0;
  vec3 q = p * 0.00125 + uSeed;
  float shape = noise3(q * vec3(0.62, 0.9, 0.62));
  float top = 0.25 + 0.75 * noise3(vec3(q.x * 0.5, 3.0, q.z * 0.5));
  float profile = smoothstep(0.0, 0.07, h) * (1.0 - smoothstep(top * 0.35, top, h));
  float d = shape * profile - uCover;
  if (d < -0.24) return 0.0;
  float detail = 0.0;
  float w = 0.27;
  vec3 r = q * 2.7;
  for (int i = 0; i < 5; i++) {
    if (i >= layers) break;
    detail += (noise3(r) - 0.5) * w;
    r = r * 2.17 + 5.1;
    w *= 0.54;
  }
  return clamp((d + detail) * 5.5, 0.0, 1.0);
}
void main() {
  float az = vUv.x * 6.2831853;
  float el = vUv.y * vUv.y * 1.35 + 0.004;
  vec3 d = vec3(cos(el) * sin(az), sin(el), cos(el) * cos(az));
  float from = LOW / d.y;
  float to = min(HIGH / d.y, from + 5200.0);
  float fade = exp(-from / 15000.0);
  float left = 1.0;
  vec3 light = vec3(0.0);
  if (fade > 0.02) {
    float stepLength = (to - from) / 36.0;
    float s = from + stepLength * hash31(vec3(vUv * 900.0, 1.0));
    for (int i = 0; i < 36; i++) {
      vec3 p = d * s;
      float here = density(p, 5);
      if (here > 0.01) {
        float toward = density(p + uSunDir * 70.0, 3) + density(p + uSunDir * 190.0, 2) * 1.3 + density(p + uSunDir * 380.0, 2) * 1.2;
        float sun = exp(-toward * 1.25);
        float h = (p.y - LOW) / (HIGH - LOW);
        vec3 shade = mix(vec3(0.50, 0.60, 0.76), vec3(0.78, 0.86, 0.97), smoothstep(0.0, 0.5, h));
        vec3 glow = shade * 0.72 + uSunTint * sun * 0.95;
        float take = 1.0 - exp(-here * stepLength * 0.016);
        light += left * take * glow;
        left *= 1.0 - take;
        if (left < 0.02) break;
      }
      s += stepLength;
    }
  }
  float cover = (1.0 - left) * fade;
  vec3 cloud = light / max(1.0 - left, 0.001);
  gl_FragColor = vec4(cloud * cover, cover);
}
`;

const DOME_FRAGMENT = /* glsl */ `
varying vec3 vWay;
uniform sampler2D uClouds;
uniform float uDrift;
${SKY_GLSL}
void main() {
  vec3 d = normalize(vWay);
  vec3 c = clearSky(d);
  if (d.y > 0.0) {
    float el = asin(clamp(d.y, 0.0, 1.0));
    float v = sqrt(max(el - 0.004, 0.0) / 1.35);
    float u = atan(d.x, d.z) / 6.2831853 + uDrift;
    vec4 cloud = textureLod(uClouds, vec2(fract(u), min(v, 0.998)), 0.0);
    c = c * (1.0 - cloud.a) + cloud.rgb;
  }
  float s = max(dot(d, uSunDir), 0.0);
  c += uSunTint * smoothstep(0.99955, 0.9998, s) * 5.0;
  gl_FragColor = vec4(c, 1.0);
}
`;

export class SummerSky {
  constructor(renderer, day, plan = {}) {
    const color = (hex) => new THREE.Color(hex);
    this.uniforms = {
      uSunDir: { value: day.direction },
      uZenith: { value: color(plan.zenith ?? '#2f7fd6') },
      uMiddle: { value: color(plan.middle ?? '#7fb8ea') },
      uHorizon: { value: color(day.haze) },
      uSunTint: { value: color(day.sun) },
      uSeed: { value: plan.seed ?? 3.7 },
      uCover: { value: plan.cover ?? 0.46 },
    };
    this.clouds = this.bakeClouds(renderer);
    this.dome = new THREE.Mesh(
      new THREE.SphereGeometry(4200, 48, 24),
      new THREE.ShaderMaterial({
        vertexShader: 'varying vec3 vWay; void main() { vWay = position; vec4 p = projectionMatrix * mat4(mat3(viewMatrix)) * vec4(position, 1.0); gl_Position = p.xyww; }',
        fragmentShader: DOME_FRAGMENT,
        uniforms: { ...this.uniforms, uClouds: { value: this.clouds.texture }, uDrift: { value: 0 } },
        side: THREE.BackSide,
        depthWrite: false,
      }),
    );
    this.dome.frustumCulled = false;
    this.dome.renderOrder = -10;
  }

  bakeClouds(renderer) {
    const target = new THREE.WebGLRenderTarget(1536, 512, { type: THREE.HalfFloatType, depthBuffer: false });
    target.texture.wrapS = THREE.RepeatWrapping;
    const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
      vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
      fragmentShader: BAKE_FRAGMENT,
      uniforms: this.uniforms,
      depthTest: false,
      blending: THREE.NoBlending,
    }));
    quad.frustumCulled = false;
    const scene = new THREE.Scene();
    scene.add(quad);
    renderer.setRenderTarget(target);
    renderer.render(scene, new THREE.Camera());
    renderer.setRenderTarget(null);
    quad.geometry.dispose();
    quad.material.dispose();
    return target;
  }

  drift(time) {
    this.dome.material.uniforms.uDrift.value = time * 0.00018;
  }

  /** A calm surround for paint and chrome: real sky above, a muted straw ground below, never neon grass. */
  makeReflection(renderer) {
    const scene = new THREE.Scene();
    const dome = this.dome.clone();
    dome.geometry = new THREE.SphereGeometry(60, 32, 16);
    scene.add(dome);
    const ground = new THREE.Mesh(new THREE.CircleGeometry(58, 40), new THREE.MeshBasicMaterial({ color: new THREE.Color('#7d7650') }));
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -1.2;
    scene.add(ground);
    const pmrem = new THREE.PMREMGenerator(renderer);
    this.reflection = pmrem.fromScene(scene, 0.02, 0.1, 200);
    pmrem.dispose();
    for (const mesh of [dome, ground]) mesh.geometry.dispose();
    return this.reflection.texture;
  }

  dispose() {
    this.clouds.dispose();
    this.reflection?.dispose();
  }
}
