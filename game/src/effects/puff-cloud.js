// Soft round puffs that face the camera: dust, pollen, steam, water spray and rain mist.
import * as THREE from 'three';

export class PuffCloud {
  constructor(limit = 900, sunDirection = new THREE.Vector3(0, 1, 0)) {
    this.limit = limit;
    this.next = 0;
    this.p = new Float32Array(limit * 3);
    this.v = new Float32Array(limit * 3);
    this.life = new Float32Array(limit);
    this.span = new Float32Array(limit);
    this.grow = new Float32Array(limit);
    this.strength = new Float32Array(limit);
    const quad = new THREE.InstancedBufferGeometry();
    quad.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, -1, 1, 0, 1, 1, 0], 3));
    quad.setIndex([0, 1, 2, 1, 3, 2]);
    this.spot = new THREE.InstancedBufferAttribute(new Float32Array(limit * 4), 4).setUsage(THREE.DynamicDrawUsage);
    this.look = new THREE.InstancedBufferAttribute(new Float32Array(limit * 4), 4).setUsage(THREE.DynamicDrawUsage);
    quad.setAttribute('spot', this.spot);
    quad.setAttribute('look', this.look);
    /** 1 for a puff so thick that the sun lights one side of it, like a billow of smoke. */
    this.solid = new THREE.InstancedBufferAttribute(new Float32Array(limit), 1).setUsage(THREE.DynamicDrawUsage);
    quad.setAttribute('solid', this.solid);
    this.mesh = new THREE.Mesh(quad, new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { uSunDir: { value: sunDirection } },
      vertexShader: /* glsl */ `
        attribute vec4 spot; attribute vec4 look; attribute float solid;
        uniform vec3 uSunDir;
        varying vec2 vAt; varying vec4 vLook; varying float vSeed; varying float vSolid; varying vec3 vSunEye;
        void main() {
          vSolid = solid; vSunEye = normalize((viewMatrix * vec4(uSunDir, 0.0)).xyz);
          vAt = position.xy; vLook = look; vSeed = fract(spot.x * 3.1 + spot.z * 1.7);
          vec4 eye = viewMatrix * vec4(spot.xyz, 1.0);
          eye.xy += position.xy * spot.w;
          gl_Position = projectionMatrix * eye;
          if (look.a <= 0.001) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
        }`,
      fragmentShader: /* glsl */ `
        varying vec2 vAt; varying vec4 vLook; varying float vSeed; varying float vSolid; varying vec3 vSunEye;
        void main() {
          float r = length(vAt);
          vec3 billow = vec3(vAt, sqrt(max(0.0, 1.0 - r * r)));
          float lit = mix(0.86 + 0.24 * vAt.y, 0.58 + 1.1 * max(0.0, dot(billow, vSunEye)), vSolid);
          float lump = 0.12 * sin(vAt.x * 5.0 + vSeed * 20.0) * sin(vAt.y * 6.0 + vSeed * 11.0);
          float a = smoothstep(1.0, mix(0.1, 0.55, vSolid), r + lump) * vLook.a;
          gl_FragColor = vec4(vLook.rgb * lit, a);
        }`,
    }));
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 5;
  }

  /** o: {x,y,z, vx,vy,vz, size, grow, colour, alpha, life}. */
  puff(o) {
    const i = this.next;
    this.next = (this.next + 1) % this.limit;
    this.p.set([o.x, o.y, o.z], i * 3);
    this.v.set([o.vx ?? 0, o.vy ?? 0, o.vz ?? 0], i * 3);
    this.life[i] = this.span[i] = o.life;
    this.grow[i] = o.grow ?? 0.6;
    this.strength[i] = o.alpha ?? 0.3;
    this.spot.array.set([o.x, o.y, o.z, o.size], i * 4);
    this.look.array.set([o.colour.r, o.colour.g, o.colour.b, 0.001], i * 4);
    this.solid.array[i] = o.solid ?? 0;
    this.solid.needsUpdate = true;
  }

  step(dt) {
    for (let i = 0; i < this.limit; i++) {
      if (this.life[i] <= 0) continue;
      this.life[i] -= dt;
      const q = i * 4;
      if (this.life[i] <= 0) { this.look.array[q + 3] = 0; continue; }
      const slow = Math.exp(-1.6 * dt);
      for (let k = 0; k < 3; k++) {
        this.v[i * 3 + k] *= slow;
        this.p[i * 3 + k] += this.v[i * 3 + k] * dt;
        this.spot.array[q + k] = this.p[i * 3 + k];
      }
      this.spot.array[q + 3] += this.grow[i] * dt;
      const t = this.life[i] / this.span[i];
      this.look.array[q + 3] = this.strength[i] * Math.min(1, t * 1.6) * Math.min(1, (1 - t) * 9 + 0.1);
    }
    this.spot.needsUpdate = this.look.needsUpdate = true;
  }
}
