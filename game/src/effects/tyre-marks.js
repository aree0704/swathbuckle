// Two pressed lines behind the back wheels of every mower: faint on a straight, dark where it slides or is spun round.
// One long belt of strips for the whole field; the oldest ones are written over.
import * as THREE from 'three';

const STRIPS = 2200;
const STEP = 0.45;
const LASTS = 9;

export class TyreMarks {
  constructor(heightAt) {
    this.heightAt = heightAt;
    this.next = 0;
    this.last = new Map();
    this.position = new THREE.BufferAttribute(new Float32Array(STRIPS * 12), 3).setUsage(THREE.DynamicDrawUsage);
    // How dark the strip was pressed, and when: it fades as the grass stands up again.
    this.press = new THREE.BufferAttribute(new Float32Array(STRIPS * 16), 4).setUsage(THREE.DynamicDrawUsage);
    const index = [];
    for (let i = 0; i < STRIPS; i++) index.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4 + 1, i * 4 + 3, i * 4 + 2);
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', this.position);
    geometry.setAttribute('press', this.press);
    geometry.setIndex(index);
    this.now = { value: 0 };
    this.mesh = new THREE.Mesh(geometry, new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3,
      uniforms: { uNow: this.now },
      vertexShader: /* glsl */ `
        attribute vec4 press; uniform float uNow; varying vec3 vMark;
        void main() {
          vMark = vec3(press.x * clamp((press.y + ${LASTS.toFixed(1)} - uNow) / 3.0, 0.0, 1.0), press.z, press.w);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }`,
      fragmentShader: /* glsl */ `
        varying vec3 vMark;
        void main() {
          // Lugs: a row of short bars, open towards both edges.
          float bars = 0.62 + 0.38 * smoothstep(-0.3, 0.5, sin(vMark.z * 26.0 + abs(vMark.y - 0.5) * 5.0));
          float edge = smoothstep(0.0, 0.25, vMark.y) * smoothstep(1.0, 0.75, vMark.y);
          gl_FragColor = vec4(0.035, 0.05, 0.012, vMark.x * bars * edge);
        }`,
    }));
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 1;
  }

  /** Once a frame for every mower near the lens. `axle` is {half, back, wide} of its back wheels. */
  roll(kart, heading, axle, time) {
    this.now.value = time;
    let last = this.last.get(kart);
    if (!kart.grounded || kart.tall > 0.4) { this.last.delete(kart); return; }
    const sin = Math.sin(heading);
    const cos = Math.cos(heading);
    const wheels = [-1, 1].map((s) => {
      const x = kart.x - sin * axle.back + cos * s * axle.half;
      const z = kart.z - cos * axle.back - sin * s * axle.half;
      return { x, z };
    });
    if (!last) { this.last.set(kart, { wheels, run: 0 }); return; }
    const moved = Math.hypot(wheels[0].x - last.wheels[0].x, wheels[0].z - last.wheels[0].z);
    if (moved < STEP) return;
    if (moved < 4) {
      const dark = kart.spin > 0 ? 0.8 : kart.drift.side ? 0.7 : 0.34;
      wheels.forEach((to, i) => this.strip(last.wheels[i], to, axle.wide, dark, time, last.run, moved));
    }
    this.last.set(kart, { wheels, run: last.run + moved });
  }

  strip(from, to, wide, dark, time, run, long) {
    const i = this.next;
    this.next = (this.next + 1) % STRIPS;
    const nx = ((to.z - from.z) / long) * wide * 0.5;
    const nz = (-(to.x - from.x) / long) * wide * 0.5;
    [[from, -1, 0], [from, 1, 0], [to, -1, long], [to, 1, long]].forEach(([p, s, along], k) => {
      const x = p.x + nx * s;
      const z = p.z + nz * s;
      this.position.setXYZ(i * 4 + k, x, this.heightAt(x, z) + 0.06, z);
      this.press.setXYZW(i * 4 + k, dark, time, s * 0.5 + 0.5, run + along);
    });
    this.position.needsUpdate = this.press.needsUpdate = true;
  }

  dispose() {
    this.mesh.geometry.dispose();
    this.mesh.material.dispose();
  }
}
