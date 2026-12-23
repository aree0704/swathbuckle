// The last step of every frame: antialiased HDR picture, soft bloom, a film curve and a warm grade.
import * as THREE from 'three';

const QUAD_VERTEX = 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';

const BRIGHT = /* glsl */ `
varying vec2 vUv; uniform sampler2D uFrom; uniform vec2 uTexel; uniform float uFloor;
void main() {
  vec3 c = vec3(0.0);
  for (int y = 0; y < 2; y++) for (int x = 0; x < 2; x++) c += min(texture2D(uFrom, vUv + (vec2(x, y) * 2.0 - 1.0) * uTexel).rgb, vec3(6.0)) * 0.25;
  float l = max(c.r, max(c.g, c.b));
  gl_FragColor = vec4(c * smoothstep(uFloor, uFloor + 1.0, l), 1.0);
}`;

const SHRINK = /* glsl */ `
varying vec2 vUv; uniform sampler2D uFrom; uniform vec2 uTexel;
void main() {
  vec3 c = texture2D(uFrom, vUv).rgb * 0.28;
  for (int i = 0; i < 6; i++) { float a = float(i) * 1.0472; c += texture2D(uFrom, vUv + vec2(cos(a), sin(a)) * uTexel * 1.7).rgb * 0.12; }
  gl_FragColor = vec4(c, 1.0);
}`;

const GROW = /* glsl */ `
varying vec2 vUv; uniform sampler2D uFrom; uniform sampler2D uSame; uniform vec2 uTexel;
void main() {
  vec3 c = vec3(0.0);
  for (int i = 0; i < 8; i++) { float a = float(i) * 0.7854; c += texture2D(uFrom, vUv + vec2(cos(a), sin(a)) * uTexel).rgb * 0.125; }
  gl_FragColor = vec4(c * 0.85 + texture2D(uSame, vUv).rgb, 1.0);
}`;

const FINISH = /* glsl */ `
varying vec2 vUv;
uniform sampler2D uFrom; uniform sampler2D uGlow;
uniform float uExposure; uniform float uGlowAmount; uniform float uRush; uniform float uSaturation; uniform vec2 uFocus;
vec3 film(vec3 x) {
  vec3 curve = (x * (2.35 * x + 0.05)) / (x * (2.22 * x + 0.66) + 0.16);
  return clamp(curve, 0.0, 1.0);
}
float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void main() {
  vec3 c = texture2D(uFrom, vUv).rgb;
  if (uRush > 0.001) {
    vec2 way = uFocus - vUv;
    float far = smoothstep(0.22, 0.75, length(way));
    vec3 sum = c;
    for (int i = 1; i < 8; i++) sum += texture2D(uFrom, vUv + way * far * uRush * 0.02 * float(i)).rgb;
    c = sum / 8.0;
  }
  c += texture2D(uGlow, vUv).rgb * uGlowAmount;
  c *= uExposure;
  float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
  vec3 whole = c * (film(vec3(l)) / max(l, 1e-4));
  c = mix(film(c), whole, 0.38);
  float grey = dot(c, vec3(0.2126, 0.7152, 0.0722));
  c = max(mix(vec3(grey), c, uSaturation), 0.0);
  c = mix(c * vec3(0.965, 0.99, 1.045), c * vec3(1.025, 1.0, 0.955), smoothstep(0.08, 0.6, grey));
  // A little more depth between the lit ears and the shade at their feet.
  c = mix(c, c * c * (3.0 - 2.0 * c), 0.22);
  vec2 q = vUv - 0.5;
  c *= 1.0 - dot(q, q) * 0.34;
  c = clamp(c, 0.0, 1.0);
  c = mix(c * 12.92, 1.055 * pow(c, vec3(0.41666)) - 0.055, step(0.0031308, c));
  gl_FragColor = vec4(c + (hash(gl_FragCoord.xy) - 0.5) / 255.0, 1.0);
}`;

export class PictureFinish {
  constructor(renderer, samples = 4) {
    this.renderer = renderer;
    this.samples = samples;
    this.camera = new THREE.Camera();
    this.scene = new THREE.Scene();
    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2));
    this.quad.frustumCulled = false;
    this.scene.add(this.quad);
    const pass = (fragmentShader, uniforms) => new THREE.ShaderMaterial({ vertexShader: QUAD_VERTEX, fragmentShader, uniforms, depthTest: false, depthWrite: false });
    this.bright = pass(BRIGHT, { uFrom: { value: null }, uTexel: { value: new THREE.Vector2() }, uFloor: { value: 1.15 } });
    this.shrink = pass(SHRINK, { uFrom: { value: null }, uTexel: { value: new THREE.Vector2() } });
    this.grow = pass(GROW, { uFrom: { value: null }, uSame: { value: null }, uTexel: { value: new THREE.Vector2() } });
    this.finish = pass(FINISH, {
      uFrom: { value: null }, uGlow: { value: null }, uExposure: { value: 0.92 }, uGlowAmount: { value: 0.045 }, uRush: { value: 0 }, uSaturation: { value: 1.03 }, uFocus: { value: new THREE.Vector2(0.5, 0.5) },
    });
    this.targets = [];
  }

  resize(width, height) {
    for (const t of [this.picture, ...this.targets]) t?.dispose();
    this.picture = new THREE.WebGLRenderTarget(width, height, { type: THREE.HalfFloatType, samples: this.samples });
    this.targets = [];
    let w = width;
    let h = height;
    for (let i = 0; i < 6; i++) {
      w = Math.max(2, w >> 1);
      h = Math.max(2, h >> 1);
      this.targets.push(new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, depthBuffer: false }));
      this.targets.push(new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, depthBuffer: false }));
    }
  }

  run(material, from, to) {
    material.uniforms.uFrom.value = from.texture;
    material.uniforms.uTexel?.value.set(1 / from.width, 1 / from.height);
    this.quad.material = material;
    this.renderer.setRenderTarget(to);
    this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    for (const t of [this.picture, ...this.targets]) t?.dispose();
    this.quad.geometry.dispose();
  }

  /** Draws the scene and finishes it, onto the canvas or into `to`. */
  render(scene, camera, rush = 0, to = null) {
    const { renderer, targets } = this;
    renderer.setRenderTarget(this.picture);
    renderer.render(scene, camera);
    renderer.shadowMap.autoUpdate = false;
    const down = (i) => targets[i * 2];
    const up = (i) => targets[i * 2 + 1];
    this.run(this.bright, this.picture, down(0));
    for (let i = 1; i < 6; i++) this.run(this.shrink, down(i - 1), down(i));
    let last = down(5);
    for (let i = 4; i >= 0; i--) {
      this.grow.uniforms.uSame.value = down(i).texture;
      this.run(this.grow, last, up(i));
      last = up(i);
    }
    this.finish.uniforms.uGlow.value = last.texture;
    this.finish.uniforms.uRush.value = rush;
    this.run(this.finish, this.picture, to);
    renderer.shadowMap.autoUpdate = true;
  }
}
