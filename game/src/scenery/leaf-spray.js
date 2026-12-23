// A spray of leaves on a clear ground, for the cards that make up every tree crown. Its smaller copies are made here
// by hand: each keeps as much leaf as the full size has, so a tree neither thins to a lattice nor hardens to squares.
import * as THREE from 'three';
import { makeRandom } from '../maths/random.js';

const SIZE = 256;
const EDGE = 0.5;

let spray = null;

export function leafSpray() {
  if (spray) return spray;
  let level = paintSpray();
  const wanted = coverage(level, 1);
  const mipmaps = [toBytes(level, 1)];
  while (level.size > 1) {
    level = halve(level);
    mipmaps.push(toBytes(level, strengthFor(level, wanted)));
  }
  spray = new THREE.DataTexture(mipmaps[0].data, SIZE, SIZE);
  spray.mipmaps = mipmaps;
  spray.generateMipmaps = false;
  spray.minFilter = THREE.LinearMipmapLinearFilter;
  spray.magFilter = THREE.LinearFilter;
  spray.anisotropy = 4;
  spray.needsUpdate = true;
  return spray;
}

// Leaves from the back of the spray to the front, pointing outwards, each lighter than the one it lies on.
function paintSpray() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = SIZE;
  const pen = canvas.getContext('2d', { willReadFrequently: true });
  const random = makeRandom(77);
  const count = 74;
  for (let i = 0; i < count; i++) {
    const front = i / count;
    const around = i * 2.39996 + random() * 0.8;
    const out = Math.sqrt(1 - front * 0.92) * SIZE * 0.36 * (0.72 + random() * 0.34);
    const long = SIZE * (0.12 + random() * 0.07);
    const wide = long * (0.42 + random() * 0.16);
    const light = Math.round(120 + front * 95 + random() * 40);
    pen.save();
    pen.translate(SIZE / 2 + Math.cos(around) * out, SIZE / 2 + Math.sin(around) * out);
    pen.rotate(around + (random() - 0.5) * 1.5);
    const fill = pen.createLinearGradient(-long * 0.5, 0, long * 0.6, 0);
    fill.addColorStop(0, `rgb(${light - 46},${light - 46},${light - 46})`);
    fill.addColorStop(1, `rgb(${light},${light},${light})`);
    pen.fillStyle = fill;
    pen.beginPath();
    pen.moveTo(-long * 0.5, 0);
    pen.quadraticCurveTo(0, -wide, long * 0.6, 0);
    pen.quadraticCurveTo(0, wide, -long * 0.5, 0);
    pen.fill();
    pen.restore();
  }
  const { data } = pen.getImageData(0, 0, SIZE, SIZE);
  const light = new Float32Array(SIZE * SIZE);
  const alpha = new Float32Array(SIZE * SIZE);
  for (let i = 0; i < light.length; i++) {
    alpha[i] = data[i * 4 + 3] / 255;
    light[i] = alpha[i] > 0 ? data[i * 4] / 255 : 0.66;
  }
  return { size: SIZE, light, alpha };
}

function halve({ size, light, alpha }) {
  const half = size / 2;
  const next = { size: half, light: new Float32Array(half * half), alpha: new Float32Array(half * half) };
  for (let y = 0; y < half; y++) for (let x = 0; x < half; x++) {
    let sum = 0;
    let lit = 0;
    let weight = 0;
    for (const at of [0, 1, size, size + 1]) {
      const i = (y * size + x) * 2 + at;
      sum += alpha[i];
      lit += light[i] * (alpha[i] + 0.01);
      weight += alpha[i] + 0.01;
    }
    next.alpha[y * half + x] = sum / 4;
    next.light[y * half + x] = lit / weight;
  }
  return next;
}

const coverage = ({ alpha }, strength) => alpha.reduce((n, a) => n + (a * strength > EDGE ? 1 : 0), 0) / alpha.length;

/** How much the alpha of a small copy has to be raised for the same share of it to count as leaf. */
function strengthFor(level, wanted) {
  let low = 0.5;
  let high = 4;
  for (let i = 0; i < 12; i++) {
    const middle = (low + high) / 2;
    if (coverage(level, middle) < wanted) low = middle;
    else high = middle;
  }
  return high;
}

function toBytes({ size, light, alpha }, strength) {
  const data = new Uint8Array(size * size * 4);
  for (let i = 0; i < light.length; i++) {
    data.fill(Math.round(light[i] * 255), i * 4, i * 4 + 3);
    data[i * 4 + 3] = Math.round(Math.min(1, alpha[i] * strength) * 255);
  }
  return { data, width: size, height: size };
}
