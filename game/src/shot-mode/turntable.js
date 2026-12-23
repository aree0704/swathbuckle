// A workshop view: chosen mowers from four sides at once, to catch missing faces and floating parts.
import * as THREE from 'three';
import { describeDaylight } from '../lighting/daylight.js';
import { PictureFinish } from '../lighting/picture-finish.js';
import { SummerSky } from '../lighting/summer-sky.js';
import { MowerModel } from '../mowers/mower-model.js';
import { MOWERS } from '../mowers/all-mowers.js';

export function showTurntable(renderer, query) {
  const ids = (query.get('ids') ?? MOWERS.map((m) => m.id).join(',')).split(',');
  const day = describeDaylight({});
  const scene = new THREE.Scene();
  const sky = new SummerSky(renderer, day);
  scene.background = new THREE.Color('#9fb39a');
  scene.environment = sky.makeReflection(renderer);
  scene.environmentIntensity = 0.62;
  const sun = new THREE.DirectionalLight(day.sun, day.power * 2.9);
  sun.position.copy(day.direction).multiplyScalar(60);
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(4096);
  Object.assign(sun.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, far: 160 });
  sun.shadow.normalBias = 0.02;
  scene.add(sun, new THREE.HemisphereLight(day.sky, '#8a7d4a', 0.8));
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(300, 300), new THREE.MeshStandardMaterial({ color: '#7f9a55', roughness: 1 }));
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);
  const turns = (query.get('turns') ?? '-0.5,1.1,2.64,3.9').split(',').map(Number);
  const columns = Number(query.get('columns') ?? (ids.length === 1 ? 2 : turns.length));
  const spots = ids.flatMap((id) => turns.map((turn) => ({ id, turn })));
  const rows = Math.ceil(spots.length / columns);
  const stepX = turns.length === 1 ? 2.9 : 4.1;
  const stepZ = 4.4;
  const wave = Number(query.get('pose') ?? 0);
  spots.forEach(({ id, turn }, i) => {
    const model = new MowerModel(MOWERS.find((m) => m.id === id));
    for (let k = 0; k < 40; k++) model.pose({ steer: wave, speed: wave ? 14 : 0, side: wave, fill: Number(query.get('fill') ?? 0.6), time: k / 60 }, 1 / 60);
    model.root.rotation.y = turn;
    model.root.position.set(((i % columns) - (columns - 1) / 2) * stepX, 0, (Math.floor(i / columns) - (rows - 1) / 2) * stepZ);
    scene.add(model.root);
  });
  const aspect = innerWidth / innerHeight;
  const camera = new THREE.PerspectiveCamera(18, aspect, 1, 400);
  const need = Math.max((columns * stepX) / aspect, rows * stepZ * 0.78 + 1.4);
  const away = (need / 2 / Math.tan((9 * Math.PI) / 180)) * Number(query.get('near') ?? (ids.length === 1 ? 0.62 : 0.9));
  camera.position.set(0, away * 0.42, away * 0.91);
  camera.lookAt(0, 0.7, 0);
  const finish = new PictureFinish(renderer);
  finish.resize(innerWidth, innerHeight);
  finish.render(scene, camera);
}
