// Opens the game: makes the renderer, loads the two fonts, then starts the title screen or takes a screenshot.
import * as THREE from 'three';
import { Game } from './play/game.js';
import { showTurntable } from './shot-mode/turntable.js';
import { takeShot } from './shot-mode/take-shot.js';

const query = new URLSearchParams(location.search);

function makeRenderer() {
  const renderer = new THREE.WebGLRenderer({ canvas: document.getElementById('field'), antialias: false, powerPreference: 'high-performance' });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  // The picture's own last step does the tone curve and the encoding.
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
  renderer.setSize(innerWidth, innerHeight, false);
  return renderer;
}

async function start() {
  const renderer = makeRenderer();
  await Promise.all(['40px Slab', '500 40px Barlow', '700 40px Barlow'].map((font) => document.fonts.load(font)));
  const shot = query.get('shot');
  if (shot === 'turntable') {
    showTurntable(renderer, query);
    window.__shotReady = true;
  } else if (shot) await takeShot(renderer, query);
  else {
    const game = new Game(renderer);
    window.swathbuckle = game;
    game.still = query.has('still'); // the play-test asks for frames itself
    await game.start();
    window.__playReady = true;
  }
}

start();
