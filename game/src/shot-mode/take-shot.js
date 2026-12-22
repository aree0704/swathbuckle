// Draws one of the four pictures: a rehearsed race, a second of effects in the air, then a single full frame.
import * as THREE from 'three';
import { RaceHud } from '../hud/race-hud.js';
import { PictureFinish } from '../lighting/picture-finish.js';
import { MOWERS } from '../mowers/all-mowers.js';
import { RaceView } from '../race/race-view.js';
import { STEP } from '../race/race.js';
import { describeStage, rehearse } from './directions.js';
import { SCENES } from './scenes.js';

/** How many clippings are in the air, and how many of them fall inside each quarter of the picture's width. */
function whereLeavesAre(view, camera) {
  const { leaves } = view.effects;
  const seen = [0, 0, 0, 0];
  let alive = 0;
  let near = 0;
  const p = new THREE.Vector3();
  for (let i = 0; i < leaves.limit; i++) {
    if (leaves.life[i] <= 0) continue;
    alive++;
    p.fromArray(leaves.p, i * 3);
    if (p.distanceTo(camera.position) < 14) near++;
    p.project(camera);
    if (Math.abs(p.x) < 1 && Math.abs(p.y) < 1 && p.z < 1) seen[Math.floor((p.x + 1) * 2)]++;
  }
  const { you } = view.race;
  const rows = [];
  for (let i = 0; i < leaves.limit; i++) {
    if (leaves.life[i] <= 0) continue;
    const dx = leaves.p[i * 3] - you.x;
    const dz = leaves.p[i * 3 + 2] - you.z;
    if (Math.hypot(dx, dz) < 6) rows.push([dx * Math.sin(you.heading) + dz * Math.cos(you.heading), -dx * Math.cos(you.heading) + dz * Math.sin(you.heading), leaves.p[i * 3 + 1] - you.y].map((n) => n.toFixed(1)).join('/'));
  }
  return { alive, near, seen, mine: rows.length, some: rows.filter((r, i) => i % 40 === 0) };
}

/** What a frame costs, and which branch of the scene costs most: thousands of triangles (cast twice when it has a shadow) / meshes. */
function weigh(renderer, scene) {
  const { render, memory } = renderer.info;
  const parts = scene.children.map((branch, i) => {
    let triangles = 0;
    let meshes = 0;
    branch.traverseVisible((o) => {
      if (!o.isMesh) return;
      const { index, attributes } = o.geometry;
      const each = (index ? index.count : attributes.position.count) / 3;
      const copies = o.isInstancedMesh ? o.count : o.geometry.isInstancedBufferGeometry ? Math.min(o.geometry.instanceCount, 1e7) : 1;
      triangles += each * copies * (o.castShadow ? 2 : 1);
      meshes += o.castShadow ? 2 : 1;
    });
    return [triangles, `${i}:${branch.name || branch.type} ${Math.round(triangles / 1000)}k/${meshes}`];
  }).sort((a, b) => b[0] - a[0]).slice(0, 14).map((p) => p[1]);
  return { calls: render.calls, triangles: render.triangles, geometries: memory.geometries, textures: memory.textures, parts };
}

export async function takeShot(renderer, query) {
  const began = performance.now();
  const name = query.get('shot');
  const scene = SCENES[name];
  const { race, plan, field } = rehearse(name, Number(query.get('seed') ?? 1), MOWERS, query.get('field'));
  const { you } = race;
  const rehearsed = performance.now();
  const view = new RaceView(renderer, race, 'high');
  const camera = new THREE.PerspectiveCamera(50, innerWidth / innerHeight, 0.1, 6500);
  const hud = new RaceHud(document.getElementById('race-panels'));
  const built = performance.now();
  for (let i = 0; i < plan.limit; i++) {
    race.step();
    const events = race.takeEvents();
    scene.during?.(race, view, i);
    scene.frame(camera, race, query);
    camera.updateMatrixWorld();
    view.advance(STEP, camera, you, { duck: scene.duck !== false });
    view.hear(events);
    if (plan.stop(race)) break;
  }
  scene.dress?.({ race, you, view, hud, field, camera, query });
  hud.update(race, you, 1);
  if (query.has('nohud')) hud.root.classList.add('off');
  const stepped = performance.now();

  const finish = new PictureFinish(renderer);
  finish.resize(innerWidth, innerHeight);
  view.prepare(camera, scene.focus?.(race) ?? you);
  renderer.info.autoReset = false; // count the shadows, the picture and its finish as one frame
  renderer.info.reset();
  finish.render(view.scene, camera, scene.rush?.(you) ?? 0);
  renderer.getContext().finish();
  window.__shotState = { ...describeStage(race), ms: [rehearsed - began, built - rehearsed, stepped - built, performance.now() - stepped].map(Math.round).join('/') };
  if (query.has('load')) window.__shotState.load = weigh(renderer, view.scene);
  if (query.has('leaves')) window.__shotState.leaves = whereLeavesAre(view, camera);
  await document.fonts.ready;
  window.__shotReady = true;
}
