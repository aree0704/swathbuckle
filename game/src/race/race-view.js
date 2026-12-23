// Shows a race: puts models, items, crates and effects where the race says they are, and draws the frame.
import * as THREE from 'three';
import { spinTurn } from '../driving/kart-state.js';
import { RaceEffects } from '../effects/race-effects.js';
import { TyreMarks } from '../effects/tyre-marks.js';
import { FieldScene } from '../fields/field-scene.js';
import { ThingsView } from '../items/looks/things-view.js';
import { RACER_COLOURS } from '../mowers/handling-cards.js';
import { MowerModel } from '../mowers/mower-model.js';
import { CourseEdge, buntingRun } from '../scenery/course-edge.js';
import { FinishArch } from '../scenery/finish-arch.js';
import { placeLandmark } from '../scenery/landmarks/all-landmarks.js';
import { GapPosts } from '../scenery/gap-posts.js';
import { chalkGridBays } from '../scenery/grid-bays.js';
import { layRoundBales } from '../scenery/round-bales.js';
import { SeedCrates } from '../scenery/seed-crates.js';
import { Spectators } from '../scenery/spectators.js';
import { speedBoard } from '../scenery/speed-board.js';
import { plantTrees } from '../scenery/trees.js';
import { buildVillage } from '../scenery/village.js';
import { clamp } from '../maths/scalars.js';

export class RaceView {
  constructor(renderer, race, detail = 'high') {
    this.race = race;
    const { field } = race;
    this.view = new FieldScene(renderer, field, race.cutMap, RACER_COLOURS, detail);
    const { scene } = this.view;
    this.models = race.karts.map((kart) => {
      const model = new MowerModel(kart.mower);
      scene.add(model.root);
      return model;
    });
    this.edge = new CourseEdge(field);
    this.arch = new FinishArch(field);
    this.crates = new SeedCrates(race.crates);
    this.landmark = placeLandmark(field);
    this.trees = plantTrees(field, field.plan.seed ?? 1);
    this.crowd = new Spectators(field, field.plan.seed ?? 1);
    scene.add(this.edge.group, this.arch.group, this.crates.group, this.trees, layRoundBales(field), this.crowd.group, buildVillage(field, field.plan.seed ?? 1));
    this.gapPosts = new GapPosts(field);
    scene.add(this.gapPosts.group, speedBoard(field), chalkGridBays(field, race.karts.length));
    if (this.landmark) scene.add(this.landmark);
    for (const mesh of startBunting(field)) scene.add(mesh);
    this.effects = new RaceEffects(this.view, field.crop);
    this.things = new ThingsView(this.effects);
    this.tyreMarks = new TyreMarks(field.land.heightAt);
    scene.add(this.things.group, this.tyreMarks.mesh);
    this.time = 0;
  }

  get scene() { return this.view.scene; }

  /** Moves everything on by `dt` seconds. `lead` is the kart the camera follows. */
  advance(dt, camera, lead, { duck = true } = {}) {
    this.time += dt;
    const { race, view } = this;
    race.karts.forEach((kart, i) => this.poseKart(kart, this.models[i], i, camera, dt, lead));
    if (duck && lead) view.shared.uDuck.value.set(camera.position.x, camera.position.z, lead.x, lead.z);
    else view.shared.uDuck.value.set(0, 0, 0, 0);
    this.crates.update(this.time, dt);
    this.things.update(race, this.time, dt);
    this.arch.update(this.time);
    this.crowd.update(this.time, camera.position);
    this.gapPosts.update(race.gapBook);
    const until = -race.clock;
    this.arch.setLights(until > 2.4 ? 1 : until > 1.6 ? 2 : until > 0 ? 3 : 0, race.clock >= 0 && race.clock < 3);
    this.landmark?.userData.update?.(this.time);
    this.effects.step(camera.position, this.time, dt, innerHeight);
  }

  poseKart(kart, model, i, camera, dt, lead) {
    const { land } = this.race.field;
    const { root } = model;
    root.position.set(kart.x, kart.y, kart.z);
    const slope = land.slopeAt(kart.x, kart.z, 0.9);
    const visual = kart.heading - spinTurn(kart) * (i % 2 ? 1 : -1) - kart.drift.side * 0.3 * Math.min(1, kart.drift.charge * 4 + 0.2);
    kart.shownHeading ??= visual;
    root.rotation.set(0, 0, 0);
    TILT.set(-slope.x, 1, -slope.z).normalize();
    if (!kart.grounded) TILT.lerp(UP, 0.5).normalize();
    root.quaternion.setFromUnitVectors(UP, TILT);
    root.rotateY(visual);
    // A hit throws it up on two wheels: it leans hardest half way round and is down again when it can drive.
    if (kart.spin > 0) {
      const lean = Math.sin((spinTurn(kart) / 2) % Math.PI) * 0.34;
      root.rotateZ(i % 2 ? -lean : lean);
      root.position.y += Math.sin(lean) * 0.62;
    }
    root.updateMatrixWorld();
    // Too far to see, or so near the lens that it would hide the mower you drive.
    const away = Math.hypot(kart.x - camera.position.x, kart.z - camera.position.z);
    root.visible = away < 260 && (kart === lead || away > 2.5);
    const casts = away < 58;
    if (model.casts !== casts) {
      model.casts = casts;
      root.traverse((part) => { if (part.isMesh && part.parent !== model.patches) part.castShadow = casts; });
    }
    model.patches.visible = kart.grounded && casts && !(kart.spin > 0);
    const passed = lead && kart !== lead ? justPassed(kart, lead) : 0;
    const shower = this.showered(kart);
    const cheer = kart.finished ? clamp((this.race.clock - kart.time) * 7, 0, 1) : 0;
    model.pose({
      steer: kart.drift.side ? kart.steer * 0.4 - kart.drift.side * 0.5 : kart.steer, speed: kart.speed, side: kart.drift.side, fill: kart.bag, time: this.time + i * 3.7,
      rough: Math.min(1, Math.abs(kart.speed) / 12) * (0.35 + kart.tall * 0.65), push: kart.push, cheer: kart.place === 1 || kart.finished ? cheer : 0, idle: this.race.phase === 'ready',
      look: shower ? shower * 0.25 : passed || this.glance(kart), shock: kart.spin > 0 || model.startled > this.time || !kart.grounded ? 1 : passed || shower ? 0.62 : 0, rush: kart.boosting ? 1 : 0, shield: kart.spin > 0 ? 0 : shower,
    }, dt);
    const wide = kart.wide > 0 ? 1.75 : 1;
    const { group } = model.kit.deck;
    model.deckWide = (model.deckWide ?? 1) + (wide - (model.deckWide ?? 1)) * Math.min(1, dt * 7);
    model.deckRest ??= group.scale.x;
    group.scale.x = model.deckRest * model.deckWide;
    this.view.shared.uMowers.value[i].set(kart.x + Math.sin(kart.heading) * 0.5, kart.z + Math.cos(kart.heading) * 0.5, kart.mower.handling.deck / 2, kart.grounded ? 1 : 0.3);
    const [wheel] = model.kit.backWheels;
    if (away < 70) this.tyreMarks.roll(kart, visual, { half: Math.abs(wheel[0]), back: -wheel[2], wide: 0.3 }, this.time);
    this.effects.follow(kart, model, camera.position, dt, kart === lead);
  }

  /** Close behind a bag that bursts you get it in the face: 1 when it comes from your left, -1 from your right, else 0. */
  showered(kart) {
    for (const other of this.race.karts) {
      if (other === kart || !other.bursting) continue;
      const dx = other.x - kart.x;
      const dz = other.z - kart.z;
      if (dx * dx + dz * dz > 81) continue;
      const ahead = dx * Math.sin(kart.heading) + dz * Math.cos(kart.heading);
      const left = dx * Math.cos(kart.heading) - dz * Math.sin(kart.heading);
      if (ahead > 1.5 && Math.abs(left) < 0.5 + ahead * 0.55) return left > 0 ? 1 : -1;
    }
    return 0;
  }

  /** Nobody passes without a look: the angle to a mower close beside, or 0 when the road is all yours. */
  glance(kart) {
    let least = 49;
    let turn = 0;
    for (const other of this.race.karts) {
      if (other === kart) continue;
      const dx = other.x - kart.x;
      const dz = other.z - kart.z;
      const near = dx * dx + dz * dz;
      if (near >= least) continue;
      const ahead = dx * Math.sin(kart.heading) + dz * Math.cos(kart.heading);
      const left = dx * Math.cos(kart.heading) - dz * Math.sin(kart.heading);
      if (ahead < -2.5) continue;
      least = near;
      turn = Math.atan2(left, Math.max(0.6, ahead)) * 0.7;
    }
    return turn;
  }

  hear(events) {
    for (const event of events) {
      this.effects.hear(event);
      if (event.kind === 'jolt') this.models[this.race.karts.indexOf(event.kart)].startled = this.time + 0.8;
    }
  }

  prepare(camera, focus) {
    this.edge.update(camera);
    this.view.update(camera, focus, this.time);
  }

  dispose() {
    this.view.dispose();
    this.tyreMarks.dispose();
    for (const model of this.models) model.dispose();
  }
}

/** Whoever is overtaken by a bag boost turns to stare and shouts after it: the angle to the one in front, or 0. */
function justPassed(kart, lead) {
  if (!lead.boosting || lead.travel < kart.travel) return 0;
  const dx = lead.x - kart.x;
  const dz = lead.z - kart.z;
  if (dx * dx + dz * dz > 15 * 15) return 0;
  const ahead = dx * Math.sin(kart.heading) + dz * Math.cos(kart.heading);
  const left = dx * Math.cos(kart.heading) - dz * Math.sin(kart.heading);
  return clamp(Math.atan2(left, ahead), -1.2, 1.2) || 0.01;
}

const UP = new THREE.Vector3(0, 1, 0);
const TILT = new THREE.Vector3();

// Bunting along both sides of the starting straight, high enough to show over the crop.
function startBunting(field) {
  const { path, land, corridor } = field;
  const meshes = [];
  for (const side of [-1, 1]) {
    const run = [];
    for (let m = -52; m <= 26; m++) {
      const i = (m + path.count) % path.count;
      const x = path.x[i] - path.dz[i] * side * (corridor.halfWidth + 0.1);
      const z = path.z[i] + path.dx[i] * side * (corridor.halfWidth + 0.1);
      if (corridor.distanceToEdge(x, z) < -0.6) continue;
      run.push({ x, z, y: land.heightAt(x, z) });
    }
    if (run.length > 6) meshes.push(...buntingRun(run, 2.7, 6));
  }
  return meshes;
}
