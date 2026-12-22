// The same workbench as the mowers use, stocked with stone, timber, straw and cloth for buildings and props.
import * as THREE from 'three';
import { Bench } from '../mowers/parts/bench.js';
import { weather } from '../mowers/parts/materials.js';

const stock = {};
const once = (name, make) => (stock[name] ??= make());
const plain = (name, color, roughness = 0.9, more = {}) => once(name, () => weather(new THREE.MeshStandardMaterial({ color, roughness, ...more }), { dust: 0.12, top: 0.4, wear: 0.05 }));

export function fieldBench() {
  const bench = new Bench({ main: '#c81d12', trim: '#f4ead0', accent: '#2b2f2c' });
  Object.assign(bench.materials, {
    stone: plain('stone', '#a49b86'),
    stoneDark: plain('stoneDark', '#7f7868'),
    whitewash: plain('whitewash', '#f1ead8', 0.85),
    timber: plain('timber', '#7a5534', 0.85),
    timberPale: plain('timberPale', '#b48a5a', 0.85),
    timberDark: plain('timberDark', '#3d2c20', 0.85),
    straw: once('straw', () => new THREE.MeshStandardMaterial({ color: '#e0b04c', roughness: 1, map: strawTexture(), bumpMap: strawTexture(), bumpScale: 1.6 })),
    twine: plain('twine', '#9c5a28'),
    redBoard: plain('redBoard', '#b3261b', 0.75),
    slate: plain('slate', '#4b5560', 0.7),
    tile: plain('tile', '#b1532f', 0.8),
    sail: plain('sail', '#fff4dc', 0.9, { side: THREE.DoubleSide }),
    copper: plain('copper', '#5fa58c', 0.6),
    glow: once('glow', () => new THREE.MeshStandardMaterial({ color: '#fff0bf', emissive: '#ffd98a', emissiveIntensity: 0.7 })),
    pane: once('pane', () => new THREE.MeshStandardMaterial({ color: '#7f9fb2', roughness: 0.12, metalness: 0.5 })),
    leaf: plain('leaf', '#4f7f2a'),
    ink: plain('ink', '#23201c', 0.8),
    soil: plain('soil', '#5b3d25', 1),
    fur: plain('fur', '#3b332f', 0.95),
    nose: plain('nose', '#f0a0a0', 0.6),
    blue: plain('blue', '#2a63c4', 0.7),
    yellow: plain('yellow', '#f2b71c', 0.7),
  });
  return bench;
}

let straw = null;
export function strawTexture() {
  if (straw) return straw;
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const pen = canvas.getContext('2d');
  pen.fillStyle = '#c9c2b0';
  pen.fillRect(0, 0, size, size);
  let s = 7;
  const random = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 2600; i++) {
    const g = 130 + random() * 125;
    pen.strokeStyle = `rgba(${g},${g * 0.97},${g * 0.86},0.85)`;
    pen.lineWidth = 0.8 + random() * 1.3;
    const x = random() * size;
    const y = random() * size;
    const a = (random() - 0.5) * 0.9;
    const l = 12 + random() * 34;
    pen.beginPath();
    pen.moveTo(x, y);
    pen.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l);
    pen.stroke();
  }
  straw = new THREE.CanvasTexture(canvas);
  straw.wrapS = straw.wrapT = THREE.RepeatWrapping;
  straw.colorSpace = THREE.SRGBColorSpace;
  straw.anisotropy = 4;
  return straw;
}

/** A square hay bale bound with two bands of twine. */
export function addBale(bench, size, at, turn = 0) {
  bench.box('straw', size, at, [0, turn, 0], 0.07);
  for (const k of [-0.27, 0.27]) {
    const x = at[0] + Math.cos(turn) * size[0] * k;
    const z = at[2] - Math.sin(turn) * size[0] * k;
    bench.box('twine', [0.035, size[1] + 0.012, size[2] + 0.012], [x, at[1], z], [0, turn, 0], 0.004);
  }
}

/** A canvas picture as a texture, drawn once by `paint(pen, width, height)`. */
export function paintedTexture(width, height, paint) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  paint(canvas.getContext('2d'), width, height);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}
