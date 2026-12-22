// Photographs each mower once, with the game's own model and light, for the cards.
import * as THREE from 'three';
import { describeDaylight } from '../lighting/daylight.js';
import { SummerSky } from '../lighting/summer-sky.js';
import { PictureFinish } from '../lighting/picture-finish.js';
import { MowerModel } from '../mowers/mower-model.js';

const WIDTH = 300;
const HEIGHT = 200;

export function takePortraits(renderer, mowers) {
  const day = describeDaylight({});
  const scene = new THREE.Scene();
  const sky = new SummerSky(renderer, day);
  scene.background = new THREE.Color('#b9d58a');
  scene.environment = sky.makeReflection(renderer);
  scene.environmentIntensity = 0.7;
  const sun = new THREE.DirectionalLight(day.sun, day.power * 2.6);
  sun.position.set(5, 7, 5);
  scene.add(sun, new THREE.HemisphereLight(day.sky, '#8a7d4a', 1));
  const camera = new THREE.PerspectiveCamera(24, WIDTH / HEIGHT, 0.5, 60);
  camera.position.set(5.6, 2.9, 6.6);
  camera.lookAt(0, 0.82, 0);
  const finish = new PictureFinish(renderer);
  finish.resize(WIDTH, HEIGHT);
  const target = new THREE.WebGLRenderTarget(WIDTH, HEIGHT);
  const bytes = new Uint8Array(WIDTH * HEIGHT * 4);
  const pictures = mowers.map((mower) => {
    const model = new MowerModel(mower);
    for (let i = 0; i < 20; i++) model.pose({ steer: 0.35, speed: 0, side: 0, fill: 0.7, time: i / 60 }, 1 / 60);
    scene.add(model.root);
    finish.render(scene, camera, 0, target);
    renderer.readRenderTargetPixels(target, 0, 0, WIDTH, HEIGHT, bytes);
    scene.remove(model.root);
    model.dispose();
    return toCanvas(bytes);
  });
  finish.dispose();
  target.dispose();
  renderer.setRenderTarget(null);
  return pictures;
}

function toCanvas(bytes) {
  const canvas = document.createElement('canvas');
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const pen = canvas.getContext('2d');
  const image = pen.createImageData(WIDTH, HEIGHT);
  for (let y = 0; y < HEIGHT; y++) image.data.set(bytes.subarray((HEIGHT - 1 - y) * WIDTH * 4, (HEIGHT - y) * WIDTH * 4), y * WIDTH * 4);
  pen.putImageData(image, 0, 0);
  return canvas;
}
