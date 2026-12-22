// Builds one plant or tuft out of ribbons, ears, discs and petals. Heights run 0 to 1; the shader scales them.
// Each corner carries `part`: how far up the leaf it is, a random number, what it is made of, and its shade.
import * as THREE from 'three';

export const LEAF = 0;
export const EAR = 1;
export const PETAL = 2;
export const HEART = 3;

export class PlantBuilder {
  constructor() {
    this.position = [];
    this.normal = [];
    this.part = [];
    this.index = [];
  }

  corner(x, y, z, nx, ny, nz, up, random, kind, shade = 1) {
    this.position.push(x, y, z);
    this.normal.push(nx, ny, nz);
    this.part.push(up, random, kind, shade);
    return this.position.length / 3 - 1;
  }

  /** A curved, tapering ribbon. `lean` is how far the tip travels outward. */
  ribbon({ x = 0, z = 0, y = 0, turn = 0, lean = 0.2, height = 1, width = 0.012, steps = 3, droop = 0, random = 0, kind = LEAF, taper = 1, bulge = 0, shade = 1 }) {
    const ox = Math.cos(turn);
    const oz = Math.sin(turn);
    let last = null;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const out = lean * t * t + droop * t * t * t * 0.8;
      const py = y + height * (t - droop * t * t * t * 0.7);
      const w = width * (1 - taper * t * t) * (1 + bulge * Math.sin(Math.PI * Math.min(1, t * 1.1)));
      const px = x + ox * out;
      const pz = z + oz * out;
      const up = 0.35 + 0.5 * t;
      if (i === steps && taper >= 1) {
        const tip = this.corner(px, py, pz, -ox * (1 - up), up, -oz * (1 - up), y + t * height, random, kind, shade);
        this.index.push(last[0], last[1], tip);
      } else {
        const a = this.corner(px - oz * w, py, pz + ox * w, -ox * (1 - up) - oz * 0.35, up, -oz * (1 - up) + ox * 0.35, y + t * height, random, kind, shade);
        const b = this.corner(px + oz * w, py, pz - ox * w, -ox * (1 - up) + oz * 0.35, up, -oz * (1 - up) - ox * 0.35, y + t * height, random, kind, shade);
        if (last) this.index.push(last[0], last[1], a, last[1], b, a);
        last = [a, b];
      }
    }
    return this;
  }

  /** A fat grain ear: a four-sided spindle that leans over. */
  ear({ x, y, z, turn = 0, tilt = 0.2, length = 0.16, width = 0.02, random = 0, kind = EAR, rings = 3 }) {
    const dx = Math.cos(turn) * Math.sin(tilt);
    const dz = Math.sin(turn) * Math.sin(tilt);
    const dy = Math.cos(tilt);
    let last = null;
    for (let r = 0; r <= rings; r++) {
      const t = r / rings;
      const w = width * Math.sin(Math.PI * (0.16 + t * 0.8));
      const ring = [];
      for (let k = 0; k < 4; k++) {
        const a = (k / 4) * Math.PI * 2 + turn;
        const cx = Math.cos(a);
        const cz = Math.sin(a);
        ring.push(this.corner(x + dx * length * t + cx * w, y + dy * length * t, z + dz * length * t + cz * w, cx, 0.35, cz, y + t * length, random, kind, r % 2 ? 1 : 0.78));
      }
      if (last) for (let k = 0; k < 4; k++) this.index.push(last[k], ring[k], last[(k + 1) % 4], last[(k + 1) % 4], ring[k], ring[(k + 1) % 4]);
      last = ring;
    }
    return { x: x + dx * length, y: y + dy * length, z: z + dz * length };
  }

  /** A ring of petals facing along (fx, fy, fz) around a round heart. */
  bloom({ x, y, z, facing = [0, 1, 0], petals = 6, reach = 0.05, width = 0.03, heart = 0.018, cup = 0.25, random = 0, petalKind = PETAL, heartKind = HEART }) {
    const f = new THREE.Vector3(...facing).normalize();
    const u = new THREE.Vector3(0.31, 0.2, 0.93).cross(f).normalize();
    const v = new THREE.Vector3().crossVectors(f, u);
    const place = (a, r, lift) => [
      x + (u.x * Math.cos(a) + v.x * Math.sin(a)) * r + f.x * lift,
      y + (u.y * Math.cos(a) + v.y * Math.sin(a)) * r + f.y * lift,
      z + (u.z * Math.cos(a) + v.z * Math.sin(a)) * r + f.z * lift,
    ];
    for (let k = 0; k < petals; k++) {
      const a = (k / petals) * Math.PI * 2;
      const half = width / reach / 1.6;
      const shade = k % 2 ? 1 : 0.86;
      const root = this.corner(...place(a, heart * 0.5, 0), f.x, f.y, f.z, y, random, petalKind, shade * 0.72);
      const left = this.corner(...place(a - half, reach * 0.72, reach * cup * 0.8), f.x, f.y, f.z, y, random, petalKind, shade);
      const tip = this.corner(...place(a, reach, reach * cup), f.x, f.y, f.z, y, random, petalKind, shade * 1.08);
      const right = this.corner(...place(a + half, reach * 0.72, reach * cup * 0.8), f.x, f.y, f.z, y, random, petalKind, shade);
      this.index.push(root, left, tip, root, tip, right);
    }
    if (heart > 0) {
      const centre = this.corner(...place(0, 0, heart * 0.7), f.x, f.y, f.z, y, random, heartKind, 1.15);
      const rim = [];
      for (let k = 0; k < 6; k++) rim.push(this.corner(...place((k / 6) * Math.PI * 2, heart, heart * 0.25), f.x, f.y, f.z, y, random, heartKind, 0.8));
      for (let k = 0; k < 6; k++) this.index.push(centre, rim[k], rim[(k + 1) % 6]);
    }
    return this;
  }

  build() {
    const geometry = new THREE.InstancedBufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(this.position, 3));
    geometry.setAttribute('normal', new THREE.Float32BufferAttribute(this.normal, 3));
    geometry.setAttribute('part', new THREE.Float32BufferAttribute(this.part, 4));
    geometry.setIndex(this.index);
    return geometry;
  }
}
