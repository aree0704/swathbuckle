// Painted boards on posts that say what the ground is worth: a cut lane and its speed, standing grass and its speed.
import * as THREE from 'three';
import { fieldBench, paintedTexture } from './field-bench.js';

export class LaneTags {
  constructor() {
    this.group = new THREE.Group();
    this.tags = [];
  }

  /** tag: {x, y, z, title, line, colour, high, scale, shadow}. */
  stand(tag) {
    const post = fieldBench();
    const high = tag.high ?? 2.4;
    post.rod('whitewash', [0, 0, 0], [0, high, 0], 0.045, 10);
    const root = post.weld();
    const board = tagBoard(tag);
    board.position.y = high + 0.34;
    // Across a narrow lane the shadow of a board is only a dark smear.
    if (tag.shadow === false) board.castShadow = false;
    root.add(board);
    root.position.set(tag.x, tag.y, tag.z);
    root.scale.setScalar(tag.scale ?? 1);
    this.group.add(root);
    this.tags.push(root);
  }

  dispose() {
    this.group.traverse((part) => {
      if (!part.isMesh) return;
      part.geometry.dispose();
      for (const material of [part.material].flat()) material.map?.dispose();
    });
    this.group.clear();
    this.tags = [];
  }

  /** Turns every board square to the picture, so that no line of text runs uphill. */
  face(camera) {
    const ahead = camera.getWorldDirection(new THREE.Vector3());
    for (const root of this.tags) root.rotation.y = Math.atan2(-ahead.x, -ahead.z);
  }
}

function tagBoard({ title, line, colour }) {
  const width = 620;
  const height = 196;
  const map = paintedTexture(width, height, (pen, w, h) => {
    pen.fillStyle = '#fffaf0';
    pen.fillRect(0, 0, w, h);
    pen.fillStyle = colour;
    pen.fillRect(0, 0, w, h * 0.5);
    pen.textAlign = 'center';
    pen.textBaseline = 'middle';
    pen.font = `${h * 0.4}px Slab, serif`;
    // One of the racers is white and so is their board: that one is lettered in ink, the others in white with an edge.
    const { r, g, b } = new THREE.Color(colour).convertLinearToSRGB();
    const pale = r * 0.3 + g * 0.59 + b * 0.11 > 0.8;
    pen.strokeStyle = '#1d2a12';
    pen.lineWidth = h * 0.055;
    pen.lineJoin = 'round';
    if (!pale) pen.strokeText(title, w / 2, h * 0.27, w * 0.93);
    pen.fillStyle = pale ? '#1d2a12' : '#ffffff';
    pen.fillText(title, w / 2, h * 0.27, w * 0.93);
    pen.fillStyle = '#1d2a12';
    pen.font = `700 ${h * 0.4}px Barlow, sans-serif`;
    pen.fillText(line, w / 2, h * 0.765, w * 0.93);
    pen.strokeStyle = '#1d2a12';
    pen.lineWidth = 8;
    pen.strokeRect(4, 4, w - 8, h - 8);
  });
  const face = new THREE.MeshStandardMaterial({ map, roughness: 0.7, emissive: '#ffffff', emissiveMap: map, emissiveIntensity: 0.4 });
  const wood = new THREE.MeshStandardMaterial({ color: '#7a5534', roughness: 0.9 });
  const board = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.6 * (height / width), 0.07), [wood, wood, wood, wood, face, wood]);
  board.castShadow = true;
  return board;
}
