// The item crates: giant seed packets on striped posts, turning slowly above the crop so they read from far off.
import * as THREE from 'three';
import { fieldBench, paintedTexture } from './field-bench.js';

export class SeedCrates {
  constructor(crates) {
    this.group = new THREE.Group();
    this.crates = crates;
    const post = fieldBench();
    for (let k = 0; k < 5; k++) post.lathe(k % 2 ? 'whitewash' : 'redBoard', [[0.055, k * 0.36], [0.055, (k + 1) * 0.36]], {}, 10);
    const packet = packetMesh();
    this.items = crates.map((crate) => {
      const group = new THREE.Group();
      group.position.set(crate.x, crate.y, crate.z);
      group.rotation.y = crate.heading;
      const stick = this.stick ? this.stick.clone() : (this.stick = post.weld());
      const card = packet.clone();
      group.add(stick, card);
      this.group.add(group);
      return { crate, group, card, shown: 1 };
    });
  }

  update(time, dt) {
    this.items.forEach((item, i) => {
      const want = item.crate.away > 0 ? 0 : 1;
      item.shown += (want - item.shown) * Math.min(1, dt * 9);
      item.card.visible = item.shown > 0.02;
      item.card.scale.setScalar(Math.max(0.01, item.shown));
      item.card.position.y = 2.42 + Math.sin(time * 1.7 + i) * 0.07;
      item.card.rotation.y = Math.PI + Math.sin(time * 0.9 + i * 1.3) * 0.55;
    });
  }
}

function packetMesh() {
  const face = new THREE.MeshStandardMaterial({ map: packetTexture(), roughness: 0.55, emissive: '#ffffff', emissiveMap: packetTexture(), emissiveIntensity: 0.16 });
  const side = new THREE.MeshStandardMaterial({ color: '#f7ecd0', roughness: 0.6 });
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(1.12, 1.45, 0.2), [side, side, side, side, face, face]);
  mesh.castShadow = true;
  const lip = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.13, 0.24), new THREE.MeshStandardMaterial({ color: '#2c7a2a', roughness: 0.6 }));
  lip.position.y = 0.72;
  mesh.add(lip);
  return mesh;
}

let texture = null;
function packetTexture() {
  texture ??= paintedTexture(256, 332, (pen, w, h) => {
    pen.fillStyle = '#fff3d2';
    pen.fillRect(0, 0, w, h);
    pen.fillStyle = '#2f8a2c';
    pen.fillRect(0, 0, w, h * 0.24);
    pen.fillStyle = '#fff8e2';
    pen.font = `${h * 0.17}px Slab, serif`;
    pen.textAlign = 'center';
    pen.textBaseline = 'middle';
    pen.fillText('SEEDS', w / 2, h * 0.135);
    const cx = w / 2;
    const cy = h * 0.61;
    for (let k = 0; k < 14; k++) {
      const a = (k / 14) * Math.PI * 2;
      pen.fillStyle = k % 2 ? '#ffb514' : '#ff8a12';
      pen.beginPath();
      pen.ellipse(cx + Math.cos(a) * w * 0.29, cy + Math.sin(a) * w * 0.29, w * 0.15, w * 0.07, a, 0, Math.PI * 2);
      pen.fill();
    }
    pen.fillStyle = '#c81d12';
    pen.beginPath();
    pen.arc(cx, cy, w * 0.26, 0, Math.PI * 2);
    pen.fill();
    pen.fillStyle = '#fff8e2';
    pen.font = `${h * 0.36}px Slab, serif`;
    pen.fillText('?', cx, cy + h * 0.018);
    pen.strokeStyle = '#2f8a2c';
    pen.lineWidth = 10;
    pen.strokeRect(5, 5, w - 10, h - 10);
  });
  return texture;
}
