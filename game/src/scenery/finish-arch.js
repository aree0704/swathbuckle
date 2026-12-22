// The start and finish: two towers of hay bales, a painted board with the name, chequers, lamps and a marshal.
import * as THREE from 'three';
import { makeDriver, reachFor } from '../mowers/parts/driver.js';
import { addBale, fieldBench, paintedTexture } from './field-bench.js';

export class FinishArch {
  constructor(field) {
    const { path, corridor, land } = field;
    this.group = new THREE.Group();
    const x = path.x[0];
    const z = path.z[0];
    this.group.position.set(x, land.heightAt(x, z), z);
    this.group.rotation.y = Math.atan2(path.dx[0], path.dz[0]);
    const half = corridor.halfWidth - 0.4;
    const floor = (side) => land.heightAt(x - path.dz[0] * -side, z + path.dx[0] * -side) - this.group.position.y;
    const b = fieldBench();
    this.top = 7.1;
    for (const s of [-1, 1]) {
      const foot = floor(s * half) - 0.1;
      const rows = Math.ceil((this.top - 1.5 - foot) / 0.86);
      for (let r = 0; r < rows; r++) {
        const wide = r < 2 ? 1.18 : 1;
        const jog = Math.sin(r * 2.7 + s) * 0.09;
        for (const k of [-0.5, 0.5]) {
          if (r % 2) addBale(b, [1.72 * wide, 0.84, 0.86], [s * half + jog, foot + 0.42 + r * 0.86, k * 0.88], Math.sin(r * 5 + k) * 0.05);
          else addBale(b, [1.72 * wide, 0.84, 0.86], [s * half + k * 0.88 + jog, foot + 0.42 + r * 0.86, 0], Math.PI / 2 + Math.sin(r * 3 + k) * 0.05);
        }
      }
      b.lathe('redBoard', [[0.05, 0], [0.05, 1.5]], { at: [s * half, this.top + 0.5, 0] }, 10);
      b.ball('yellow', 0.12, [s * half, this.top + 2.05, 0]);
      for (const k of [-0.9, 0.9]) {
        b.ball('leaf', 0.34, [s * (half - 1.15), foot + 0.24, k], [1, 0.8, 1]);
        for (let f = 0; f < 6; f++) b.ball(f % 2 ? 'redBoard' : 'yellow', 0.075, [s * (half - 1.15) + Math.cos(f * 1.05) * 0.24, foot + 0.42 + (f % 3) * 0.05, k + Math.sin(f * 1.05) * 0.24]);
      }
    }
    // Timber truss behind the board.
    for (const y of [this.top - 1.15, this.top + 0.45]) for (const k of [-0.2, 0.2]) b.box('timber', [half * 2 + 1.6, 0.17, 0.14], [0, y, k], [0, 0, 0], 0.03);
    for (let k = -8; k <= 8; k++) b.box('timberPale', [0.1, 1.75, 0.09], [(k / 8) * half, this.top - 0.35, 0], [0, 0, k % 2 ? 0.5 : -0.5], 0.02);
    b.rods('timber', [half - 0.8, this.top - 2.7, 0], [half - 3.1, this.top - 1.1, 0], 0.09, 8);
    this.group.add(b.weld());

    const board = new THREE.MeshStandardMaterial({ map: boardTexture(), roughness: 0.72 });
    for (const s of [-1, 1]) {
      const face = new THREE.Mesh(new THREE.PlaneGeometry(half * 2 + 1.3, 1.95), board);
      face.position.set(0, this.top - 0.35, s * 0.3);
      if (s < 0) face.rotation.y = Math.PI;
      face.castShadow = true;
      face.receiveShadow = true;
      this.group.add(face);
    }
    this.pennants = [-1, 1].map((s) => {
      const flag = chequeredFlag(1.5, 0.95);
      flag.position.set(s * half, this.top + 1.5, 0);
      this.group.add(flag);
      return flag;
    });
    this.lights = this.addLights();
    this.marshals = [
      this.addMarshal(half - 2.4, floor(-half + 1.9), { skin: '#d99a70', shirt: '#fffaf0', overalls: '#2c3a4e', hair: '#3a2a1e', hat: 'cap', hatColour: '#d8261c', scarf: '#d8261c', bandColour: '#ffffff' }),
      this.addMarshal(-half + 2.4, floor(half - 1.9), { skin: '#8d5a3a', shirt: '#ffd23a', overalls: '#3a5a2c', hair: '#1e1712', hat: 'straw', hatColour: '#e8c46a', scarf: '#2456d8', bandColour: '#2456d8' }),
    ];
  }

  addLights() {
    const b = fieldBench();
    b.box('ink', [3.1, 0.9, 0.3], [0, 0, 0], [0, 0, 0], 0.1);
    for (const k of [-1, 0, 1]) b.lathe('ink', [[0.36, 0], [0.38, 0.18], [0.35, 0.18]], { at: [k * 0.96, 0, -0.14], turn: [-Math.PI / 2, 0, 0] }, 22);
    const box = b.weld();
    box.position.set(0, this.top - 1.95, 0);
    const lamps = [-1, 0, 1].map((k) => {
      const lamp = new THREE.Mesh(new THREE.CircleGeometry(0.33, 24), new THREE.MeshStandardMaterial({ color: '#300806', roughness: 0.4, emissive: '#000000' }));
      lamp.position.set(k * 0.96, 0, -0.165);
      lamp.rotation.y = Math.PI;
      box.add(lamp);
      return lamp;
    });
    this.group.add(box);
    return { box, lamps };
  }

  /** `lit` lamps are red while waiting; `go` turns them all green, then the box folds away. */
  setLights(lit, go) {
    this.lights.lamps.forEach((lamp, i) => {
      const on = go || i < lit;
      lamp.material.color.set(go ? '#0c4a14' : on ? '#7a0c06' : '#2a0a08');
      lamp.material.emissive.set(on ? (go ? '#28ff4a' : '#ff2412') : '#000000');
      lamp.material.emissiveIntensity = on ? 2.4 : 0;
    });
  }

  addMarshal(side, foot, clothes) {
    const marshal = makeDriver(clothes, { x: 0, y: 0.6, z: 0.3, radius: 0.2, tilt: 0.4 });
    const stand = fieldBench();
    addBale(stand, [1.5, 0.8, 0.9], [0, 0.4, 0]);
    addBale(stand, [1.2, 0.7, 0.8], [0, 1.15, 0]);
    const perch = stand.weld();
    perch.position.set(side, foot, -0.6);
    perch.rotation.y = Math.PI;
    marshal.group.position.set(0, 1.52, 0.1);
    marshal.group.scale.setScalar(1.12);
    perch.add(marshal.group);
    marshal.flag = chequeredFlag(1.35, 0.9);
    marshal.flag.position.set(0.34, 1.98, 0.1);
    marshal.group.add(marshal.flag);
    this.group.add(perch);
    return marshal;
  }

  update(time) {
    for (const flag of this.pennants) flag.userData.wave(time);
    this.marshals.forEach((marshal, i) => {
      const beat = time * 4.2 + i * 1.7;
      marshal.flag.userData.wave(time * 1.3 + i);
      marshal.flag.rotation.z = Math.sin(beat) * 0.5;
      reachFor(marshal, 0, 0.8 + Math.sin(beat) * 0.2);
    });
  }
}

/** A flag that hangs from its left edge and waves. */
export function chequeredFlag(width, height) {
  const geometry = new THREE.PlaneGeometry(width, height, 14, 6);
  geometry.translate(width / 2, 0, 0);
  const map = paintedTexture(256, 160, (pen, w, h) => {
    for (let y = 0; y < 5; y++) for (let x = 0; x < 8; x++) {
      pen.fillStyle = (x + y) % 2 ? '#17161a' : '#fbf7ec';
      pen.fillRect((x * w) / 8, (y * h) / 5, w / 8 + 1, h / 5 + 1);
    }
  });
  const flag = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({ map, side: THREE.DoubleSide, roughness: 0.8 }));
  flag.castShadow = true;
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, height + 1.0, 8), new THREE.MeshStandardMaterial({ color: '#b48a5a', roughness: 0.7 }));
  pole.position.y = -0.5;
  flag.add(pole);
  const rest = geometry.getAttribute('position').array.slice();
  flag.userData.wave = (time) => {
    const p = geometry.getAttribute('position');
    for (let i = 0; i < p.count; i++) {
      const out = rest[i * 3] / width;
      p.setZ(i, Math.sin(out * 6 - time * 6.5) * 0.14 * out * width);
      p.setY(i, rest[i * 3 + 1] - out * out * 0.12 * width + Math.sin(out * 4 - time * 5) * 0.03);
    }
    p.needsUpdate = true;
    geometry.computeVertexNormals();
  };
  return flag;
}

function boardTexture() {
  return paintedTexture(2048, 160, (pen, w, h) => {
    pen.fillStyle = '#fbf6e8';
    pen.fillRect(0, 0, w, h);
    const square = h / 4;
    for (let y = 0; y < 4; y++) for (let x = 0; x * square < w; x++) {
      if ((x + y) % 2) continue;
      pen.fillStyle = '#1b1a1c';
      pen.fillRect(x * square, y * square, square, square);
    }
    pen.fillStyle = '#b81f14';
    pen.fillRect(w * 0.215, 0, w * 0.57, h);
    pen.strokeStyle = '#ffdf8a';
    pen.lineWidth = 7;
    pen.strokeRect(w * 0.215 + 9, 9, w * 0.57 - 18, h - 18);
    pen.fillStyle = '#fff6df';
    pen.font = `${h * 0.79}px Slab, serif`;
    pen.textAlign = 'center';
    pen.textBaseline = 'middle';
    pen.fillText('SWATHBUCKLE', w / 2, h * 0.535, w * 0.535);
  });
}
