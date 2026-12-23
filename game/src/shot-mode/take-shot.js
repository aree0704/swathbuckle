// Draws one of the four pictures: a rehearsed race, a second of effects in the air, then a single full frame.
import * as THREE from 'three';
import { RaceHud } from '../hud/race-hud.js';
import { PictureFinish } from '../lighting/picture-finish.js';
import { MOWERS } from '../mowers/all-mowers.js';
import { RaceView } from '../race/race-view.js';
import { STEP } from '../race/race.js';
import { describeStage, rehearse } from './directions.js';
import { frameCost } from './frame-cost.js';
import { SCENES } from './scenes.js';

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
  filmTheMoment({ race, plan, scene, view, camera, query });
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
  const ms = [rehearsed - began, built - rehearsed, stepped - built, performance.now() - stepped].map(Math.round).join('/');
  window.__shotState = { ...describeStage(race), ms, ...(query.has('load') ? { load: frameCost(renderer, view.scene) } : {}) };
  await document.fonts.ready;
  window.__shotReady = true;
}

/** The last second or two of the scene, step by step, so that dust, clippings and springs are where they would be. */
function filmTheMoment({ race, plan, scene, view, camera, query }) {
  for (let i = 0; i < plan.limit; i++) {
    race.step();
    const events = race.takeEvents();
    race.yourHit = events.find((e) => e.kind === 'spin' && e.by === race.you && e.item) ?? race.yourHit;
    scene.during?.(race, view, i);
    scene.frame(camera, race, query);
    camera.updateMatrixWorld();
    view.advance(STEP, camera, race.you, { duck: scene.duck !== false });
    view.hear(events);
    if (plan.stop(race)) return;
  }
}
