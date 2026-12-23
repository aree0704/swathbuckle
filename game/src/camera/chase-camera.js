// Follows your mower low and close, swings wide in a drift, falls back when the bag bursts.
import * as THREE from 'three';
import { clamp, ease, wrapAngle } from '../maths/scalars.js';
import { spinTurn } from '../driving/kart-state.js';

export class ChaseCamera {
  constructor(aspect) {
    this.eye = new THREE.PerspectiveCamera(56, aspect, 0.12, 6500);
    this.heading = null;
    this.back = 5.4;
    this.side = 0;
    this.lift = 0;
    this.rise = 0;
    this.shake = 0;
    this.look = new THREE.Vector3();
  }

  jolt(amount) {
    this.shake = Math.max(this.shake, amount);
  }

  follow(kart, land, dt, { lookBack = false, near = 1, karts = [] } = {}) {
    const { eye } = this;
    this.heading ??= kart.heading;
    const moving = Math.abs(kart.speed) > 2 ? Math.atan2(kart.vx, kart.vz) : kart.heading;
    const goal = kart.speed < -1 ? kart.heading : kart.heading + wrapAngle(moving - kart.heading) * 0.42;
    this.heading += wrapAngle(goal - this.heading) * (1 - Math.exp(-(kart.spin > 0 ? 1.5 : 6.5) * dt));
    this.back = ease(this.back, (5.1 + kart.speed * 0.045 + (kart.boosting ? 1.5 : 0)) * near, 3.6, dt);
    this.side = ease(this.side, kart.drift.side * 0.75, 3.5, dt);
    this.lift = ease(this.lift, kart.y, kart.grounded ? 14 : 5, dt);
    const h = this.heading + (lookBack ? Math.PI : 0);
    const sin = Math.sin(h);
    const cos = Math.cos(h);
    const x = kart.x - sin * this.back - cos * this.side;
    const z = kart.z - cos * this.back + sin * this.side;
    const floor = land.heightAt(x, z);
    this.rise = ease(this.rise, somebodyOnYourTail(kart, karts, sin, cos, this.back) ? 1.75 : 0, 3.2, dt);
    const y = Math.max(this.lift + 2.75 + this.rise, floor + 1.7);
    this.shake = Math.max(0, this.shake - dt * 2.4);
    const s = this.shake * this.shake * 0.25 + (kart.tall > 0.5 ? 0.008 : 0) * Math.min(1, kart.speed / 10);
    const t = performance.now() * 0.05;
    eye.position.set(x + Math.sin(t * 1.3) * s, y + Math.sin(t * 1.9) * s, z + Math.cos(t * 1.1) * s);
    // Raised over a rival, it also looks further down, so your mower stays clear of the bottom edge.
    const ahead = 7.5 - this.rise * 0.9;
    this.look.set(kart.x + sin * ahead, land.heightAt(kart.x + sin * ahead, kart.z + cos * ahead) * 0.5 + this.lift * 0.5 + 1.15 - this.rise * 0.35, kart.z + cos * ahead);
    eye.lookAt(this.look);
    eye.rotateZ(clamp(-kart.drift.side * 0.022, -0.05, 0.05));
    const fov = 56 + clamp(kart.speed - 12, 0, 14) * 0.55 + (kart.boosting ? 7 : 0);
    eye.fov = ease(eye.fov, fov, 5, dt);
    eye.updateProjectionMatrix();
  }

  /** Where tall plants must duck: from the camera to the mower. */
  duckLine(kart, out) {
    out.set(this.eye.position.x, this.eye.position.z, kart.x, kart.z);
  }
}

/** A rival between the lens and your mower: the camera looks over their head. */
function somebodyOnYourTail(kart, karts, sin, cos, back) {
  return karts.some((other) => {
    if (other === kart) return false;
    const dx = other.x - kart.x;
    const dz = other.z - kart.z;
    const behind = -(dx * sin + dz * cos);
    return behind > 1.2 && behind < back + 1.2 && Math.abs(dx * cos - dz * sin) < 1.9;
  });
}

export { spinTurn };
