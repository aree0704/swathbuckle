// Puts a machine together and moves its parts: wheels, tie rods, blades, bag, springs and driver.
import * as THREE from 'three';
import { softShadow } from '../lighting/soft-shadow.js';
import { clamp, ease } from '../maths/scalars.js';
import { makeDriver, reachFor } from './parts/driver.js';
import { makePennant } from './parts/fittings.js';
import { numberPlate } from './parts/grass-bag.js';

export class MowerModel {
  constructor(mower) {
    this.mower = mower;
    this.root = new THREE.Group();
    this.sprung = new THREE.Group();
    this.root.add(this.sprung);
    const kit = mower.build();
    this.kit = kit;
    this.sprung.add(kit.body);
    if (kit.sideNumber) this.paintSides(kit.sideNumber);
    if (kit.noseNumber) this.paintNose(kit.noseNumber);
    this.wheels = kit.wheels.map((spec) => this.fitWheel(spec));
    if (kit.deck) {
      kit.deck.group.position.set(...kit.deck.at);
      if (kit.deck.scale) kit.deck.group.scale.setScalar(kit.deck.scale);
      this.root.add(kit.deck.group);
    }
    for (const extra of kit.spinners ?? []) this.sprung.add(extra.object);
    if (kit.steering) this.sprung.add(kit.steering.group);
    kit.bag.group.position.set(...kit.bag.at);
    if (kit.bag.turn) kit.bag.group.rotation.y = kit.bag.turn;
    this.sprung.add(kit.bag.group);
    const seat = kit.driverAt;
    const grip = kit.steering ? kit.steering.hands : kit.hands;
    this.driver = makeDriver(mower.look, { ...grip, x: grip.x - seat[0], y: grip.y - seat[1], z: grip.z - seat[2] });
    this.driver.group.position.set(...seat);
    this.sprung.add(this.driver.group);
    this.pennant = makePennant(mower.colour, kit.pennantHeight ?? 1.2);
    this.pennant.position.set(...kit.pennantAt);
    this.sprung.add(this.pennant);
    // One patch under the machine and a darker one where each wheel stands.
    this.patches = new THREE.Group();
    const under = softShadow(2, 3, 0.5);
    under.position.y = 0.035;
    this.patches.add(under);
    for (const { at: [x, , z], radius } of this.wheels) {
      const patch = softShadow(radius * 1.5, radius * 2.3, 0.7);
      patch.position.set(x, 0.045, z);
      this.patches.add(patch);
    }
    this.root.add(this.patches);
    this.lean = 0;
    this.pitch = 0;
    this.spin = 0;
    this.shock = 0;
    this.rush = 0;
    this.gaze = 0;
    this.shield = 0;
  }

  /** The racing number on both flanks, where the hood has room for it. */
  paintSides({ at: [x, y, z], size }) {
    for (const s of [-1, 1]) {
      const plate = numberPlate(this.mower.number, this.mower.colour);
      plate.position.set(s * x, y, z);
      plate.rotation.y = (s * Math.PI) / 2;
      plate.scale.setScalar(size);
      this.sprung.add(plate);
    }
  }

  /** And once on the nose, for whoever is about to be passed. `tip` leans the plate back. */
  paintNose({ at, size, tip = 0 }) {
    const plate = numberPlate(this.mower.number, this.mower.colour);
    plate.position.set(...at);
    plate.rotation.x = -tip;
    plate.scale.setScalar(size);
    plate.material.side = THREE.DoubleSide;
    this.sprung.add(plate);
  }

  fitWheel(spec) {
    const holder = new THREE.Group();
    holder.position.set(...spec.at);
    holder.add(spec.object);
    this.root.add(holder);
    return { ...spec, holder, radius: spec.object.userData.radius };
  }

  /**
   * state: {steer, speed, side (drift slip, -1..1), fill, time, rough, cheer, look (radians the head is turned),
   * shock (0..1, just hit or in the air), rush (0..1, on the bag boost),
   * shield (-1..1, a hand up before the face: the right one below 0, the left one above)}.
   */
  pose(state, dt) {
    const { kit } = this;
    const turn = clamp(state.steer, -1, 1);
    for (const wheel of this.wheels) {
      wheel.object.rotation.x += (state.speed / wheel.radius) * dt * (wheel.still ? 0 : 1);
      if (wheel.steer) wheel.holder.rotation.y = -turn * 0.48;
    }
    this.spin += dt * (state.idle ? 6 : 42);
    for (const blade of kit.deck?.blades ?? []) blade.rotation.y = this.spin;
    if (kit.deck?.drum) kit.deck.drum.rotation.x += dt * (4 + state.speed * 1.9);
    for (const extra of kit.spinners ?? []) extra.object.rotation[extra.axis ?? 'z'] += dt * extra.rate * (extra.withSpeed ? state.speed : 1);
    if (kit.steering) kit.steering.wheel.rotation.y = -turn * 1.5;
    kit.bag.group.userData.setFill(state.fill);

    // The body rolls out of the bend; the driver leans into it.
    this.lean = ease(this.lean, -(state.side * 0.085 + turn * Math.min(1, state.speed / 14) * 0.05), 9, dt);
    this.pitch = ease(this.pitch, -(state.push ?? 0) * 0.05, 7, dt);
    const jitter = state.rough ?? 0;
    this.sprung.rotation.z = this.lean + Math.sin(state.time * 31) * 0.008 * jitter;
    this.sprung.rotation.x = this.pitch + Math.sin(state.time * 37 + 1) * 0.007 * jitter;
    this.sprung.position.y = Math.abs(Math.sin(state.time * 27)) * 0.018 * jitter + Math.sin(state.time * 60) * 0.0016;
    kit.bag.group.rotation.x = Math.sin(state.time * 13) * 0.02 * (0.3 + jitter);

    const { driver } = this;
    this.shock = ease(this.shock, state.shock ?? 0, 14, dt);
    this.rush = ease(this.rush, state.rush ?? 0, 6, dt);
    this.gaze = ease(this.gaze, clamp(-turn * 0.42 + (state.look ?? 0), -1.25, 1.25), 7, dt);
    driver.torso.rotation.z = -this.lean * 3.4 + turn * 0.16 + Math.sin(state.time * 19) * 0.16 * this.shock;
    driver.torso.rotation.x = 0.1 + this.pitch * 1.5 - (state.push ?? 0) * 0.12 + this.rush * 0.2 - this.shock * 0.34;
    driver.hips.position.y = this.shock * 0.09;
    driver.head.rotation.y = this.gaze;
    driver.head.rotation.x = -this.rush * 0.16 + this.shock * 0.14;
    driver.head.rotation.z = this.lean * 1.2;
    driver.setMood(state.cheer > 0.3 ? 'cheer' : this.shock > 0.35 ? 'shout' : this.rush > 0.4 || Math.abs(state.side) > 0.4 ? 'grit' : 'drive');
    this.shield = ease(this.shield, state.shield ?? 0, 10, dt);
    reachFor(driver, -turn * 0.75, state.cheer ?? 0, this.shock * (this.mower.number % 2 ? 1 : -1) * (1 - Math.abs(this.shield)), this.shield);
    kit.deck?.belt?.userData.run(dt * (state.idle ? 0.5 : 2.4));
    this.pennant.userData.flutter(state.time, state.speed);
  }

  dispose() {
    this.root.traverse((o) => { if (o.isMesh) o.geometry.dispose(); });
  }
}
