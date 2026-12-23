// Small solid bits that fly and tumble: grass clippings, petals, straw, confetti, sparks. One draw call for all.
import * as THREE from 'three';

const GRAVITY = 9.5;

export class LeafCloud {
  constructor(limit = 5000, sunDirection, sunColour, skyColour) {
    this.limit = limit;
    this.sunDirection = sunDirection;
    this.next = 0;
    this.alive = 0;
    this.p = new Float32Array(limit * 3);
    this.v = new Float32Array(limit * 3);
    this.life = new Float32Array(limit);
    this.span = new Float32Array(limit);
    this.drag = new Float32Array(limit);
    this.fall = new Float32Array(limit);
    this.floor = new Float32Array(limit);
    this.lies = new Uint8Array(limit);
    const quad = new THREE.InstancedBufferGeometry();
    quad.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, 0, 0, 0.5, 0, 0, -0.42, 0.5, 0.12, 0.42, 0.5, 0.12, -0.1, 1, 0, 0.1, 1, 0], 3));
    quad.setIndex([0, 1, 2, 1, 3, 2, 2, 3, 4, 3, 5, 4]);
    this.spot = new THREE.InstancedBufferAttribute(new Float32Array(limit * 4), 4).setUsage(THREE.DynamicDrawUsage);
    this.look = new THREE.InstancedBufferAttribute(new Float32Array(limit * 4), 4).setUsage(THREE.DynamicDrawUsage);
    this.shape = new THREE.InstancedBufferAttribute(new Float32Array(limit * 4), 4).setUsage(THREE.DynamicDrawUsage);
    quad.setAttribute('spot', this.spot);
    quad.setAttribute('look', this.look);
    quad.setAttribute('shape', this.shape);
    this.move = new THREE.InstancedBufferAttribute(this.v, 3).setUsage(THREE.DynamicDrawUsage);
    quad.setAttribute('move', this.move);
    /** How fast the mower in the picture travels: whatever flies along with it is seen sharp, the rest is drawn out. */
    this.carry = new THREE.Vector3();
    this.mesh = new THREE.Mesh(quad, new THREE.ShaderMaterial({
      side: THREE.DoubleSide,
      uniforms: { uSunDir: { value: sunDirection }, uSun: { value: sunColour }, uSky: { value: skyColour }, uCarry: { value: this.carry } },
      vertexShader: /* glsl */ `
        attribute vec4 spot; attribute vec4 look; attribute vec4 shape; attribute vec3 move;
        uniform vec3 uCarry;
        varying vec3 vColor; varying vec3 vNormalW; varying float vAlong;
        mat3 turn(vec3 a) {
          vec3 c = cos(a); vec3 s = sin(a);
          return mat3(c.y*c.z, c.y*s.z, -s.y, s.x*s.y*c.z - c.x*s.z, s.x*s.y*s.z + c.x*c.z, s.x*c.y, c.x*s.y*c.z + s.x*s.z, c.x*s.y*s.z - s.x*c.z, c.x*c.y);
        }
        void main() {
          mat3 m = turn(shape.xyz * vec3(1.0, 1.3, 0.8));
          // A leaf against the lens would hide the race: it shrinks as it comes close.
          float size = spot.w * smoothstep(0.9, 4.2, distance(cameraPosition, spot.xyz));
          // Slim pieces are blades of grass, pointed at both ends and bent in the middle; wide ones are paper and petals.
          float blade = 1.0 - smoothstep(0.42, 0.55, look.w);
          float end = abs(position.y - 0.5) * 2.0;
          vec3 local = (position - vec3(0.0, 0.5, 0.0)) * vec3(look.w * size, size, size * (1.0 + 1.2 * blade));
          local.x *= mix(1.0, mix(1.15, 0.12, end), blade);
          vNormalW = m * vec3(0.0, 0.15, 1.0);
          // Blades fly point first, and a fast one leaves a streak as long as its way in a short exposure.
          vec3 rush = move - uCarry;
          float fast = length(rush);
          vec3 tip = normalize(m[1] * 1.6 + rush * 0.26 * blade);
          float streak = 1.0 + blade * min(fast * 0.085, 1.9);
          local.x *= 1.0 / sqrt(streak);
          // Turned half towards the eye, so that a cloud of blades is never a cloud of thin edges.
          vec3 across = normalize(cross(tip, m[2]) + cross(tip, normalize(cameraPosition - spot.xyz)) * 1.4 * blade);
          mat3 flying = mat3(across, tip, cross(across, tip));
          vec3 out3 = flying * (local * vec3(1.0, streak, 1.0));
          vAlong = position.y;
          vColor = look.rgb * (1.0 + shape.w);
          gl_Position = projectionMatrix * viewMatrix * vec4(spot.xyz + out3, 1.0);
          if (spot.w <= 0.0) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
        }`,
      fragmentShader: /* glsl */ `
        varying vec3 vColor; varying vec3 vNormalW; varying float vAlong;
        uniform vec3 uSunDir; uniform vec3 uSun; uniform vec3 uSky;
        void main() {
          float f = abs(dot(normalize(vNormalW), uSunDir));
          // A cut blade is pale at the stem end and lets the sun through.
          gl_FragColor = vec4(vColor * mix(1.12, 0.88, vAlong) * (uSky + uSun * (0.42 + 0.58 * f)), 1.0);
        }`,
    }));
    this.mesh.frustumCulled = false;
  }

  /** o: {x,y,z, vx,vy,vz, size, colour (THREE.Color), slim, life, drag, fall, floor, lies, glow}. A glow below 0 is shade. */
  throw(o) {
    // A bursting bag goes through all the places in a second: it may not take those of paper that is still about.
    for (let k = 0; k < 1200 && this.lies[this.next] && this.life[this.next] > 0; k++) this.next = (this.next + 1) % this.limit;
    const i = this.next;
    this.next = (this.next + 1) % this.limit;
    this.p.set([o.x, o.y, o.z], i * 3);
    this.v.set([o.vx, o.vy, o.vz], i * 3);
    this.life[i] = this.span[i] = o.life;
    this.drag[i] = o.drag ?? 1.4;
    this.fall[i] = o.fall ?? 1;
    this.floor[i] = o.floor ?? -999;
    this.lies[i] = o.lies ? 1 : 0;
    this.spot.array.set([o.x, o.y, o.z, o.size], i * 4);
    this.look.array.set([o.colour.r, o.colour.g, o.colour.b, o.slim ?? 0.16], i * 4);
    this.shape.array.set([o.x * 9.1 + i, o.z * 7.7, i * 1.7, o.glow ?? 0], i * 4);
  }

  step(dt) {
    const { p, v, life, spot, shape } = this;
    for (let i = 0; i < this.limit; i++) {
      if (life[i] <= 0) continue;
      life[i] -= dt;
      const o = i * 3;
      const q = i * 4;
      if (life[i] <= 0) { spot.array[q + 3] = 0; continue; }
      const slow = Math.exp(-this.drag[i] * dt);
      v[o] *= slow;
      v[o + 1] = v[o + 1] * slow - GRAVITY * this.fall[i] * dt;
      v[o + 2] *= slow;
      p[o] += v[o] * dt;
      p[o + 1] += v[o + 1] * dt;
      p[o + 2] += v[o + 2] * dt;
      if (p[o + 1] < this.floor[i]) {
        p[o + 1] = this.floor[i];
        v[o] = v[o + 1] = v[o + 2] = 0;
        // Clippings vanish among the blades they fall on; paper lies on top of them for a while.
        if (!this.lies[i]) life[i] = Math.min(life[i], 0.6);
        else if (this.lies[i] === 1) { this.lies[i] = 2; life[i] = 14; }
      } else {
        shape.array[q] += dt * 9;
        shape.array[q + 1] += dt * 7;
        shape.array[q + 2] += dt * 5;
      }
      spot.array[q] = p[o];
      spot.array[q + 1] = p[o + 1];
      spot.array[q + 2] = p[o + 2];
      if (life[i] < 0.25) spot.array[q + 3] *= Math.exp(-7 * dt);
    }
    spot.needsUpdate = this.look.needsUpdate = shape.needsUpdate = this.move.needsUpdate = true;
  }
}
