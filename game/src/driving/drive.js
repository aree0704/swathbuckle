// One step of driving: throttle against the grass, steering with weight, grip, slopes, jumps.
import { approach, clamp, ease, wrapAngle } from '../maths/scalars.js';
import { spendBag } from '../bag/clippings-bag.js';
import { stepDrift } from './drift.js';
import { feelGround, groundSpeed, thicketDrag } from './top-speed.js';

const GRAVITY = 17;

export function driveKart(kart, race, dt) {
  const { crop, land } = race.field;
  const h = kart.mower.handling;
  const input = kart.spin > 0 || race.phase === 'ready' ? IDLE : kart.input;
  const sin = Math.sin(kart.heading);
  const cos = Math.cos(kart.heading);
  let forward = kart.vx * sin + kart.vz * cos;
  let across = kart.vx * -cos + kart.vz * sin;

  const felt = kart.grounded ? feelGround(race.cutMap, kart) : { tall: 0, passes: 1 };
  const before = kart.tall;
  kart.tall = ease(kart.tall, felt.tall, 14, dt);
  kart.passes = felt.passes;
  if (before < 0.45 && kart.tall >= 0.45 && forward > 8) race.tell('thud', kart);

  spendBag(kart, input, race, dt);
  const helped = kart.wide > 0 ? 0 : kart.tall * (h.tallHelp ? 0.9 : 1);
  let top = groundSpeed(crop, helped, kart.passes) * h.speed * (kart.pace ?? 1);
  if (kart.tall > 0.05 && race.field.corridor.inGapOnly(kart.x, kart.z)) top *= thicketDrag(helped);
  if (kart.boosting) top *= 1.4 * (h.boost ?? 1);
  if (kart.bump > 0) top *= 0.55;

  if (kart.grounded) {
    const slope = land.slopeAt(kart.x, kart.z, 1);
    const climb = slope.x * sin + slope.z * cos;
    if (input.throttle > 0) {
      const pull = (kart.boosting ? 21 : 12.5) * input.throttle * clamp(1.15 - forward / Math.max(1, top), 0, 1);
      if (forward < top) forward += pull * dt;
    } else forward -= Math.sign(forward) * Math.min(Math.abs(forward), 4.2 * dt);
    if (forward > top) forward -= Math.min(forward - top, (forward - top) * (2.6 + kart.tall * 2.4) * dt + 0.6 * dt);
    if (input.brake > 0) forward = forward > 0.4 ? forward - 19 * dt : Math.max(-4.5, forward - 7 * dt);
    forward -= climb * 2.1 * dt;
  }

  // Steering builds up and lets go; the faster you go the wider you turn.
  kart.steer = approach(kart.steer, input.steer, (Math.abs(input.steer) > Math.abs(kart.steer) ? 5.2 : 8.5) * dt);
  const bite = clamp(forward / 5.5, -1, 1);
  let turn = kart.steer * 1.72 * h.steer * bite / (1 + Math.max(0, forward - 9) * 0.022);
  const drift = stepDrift(kart, input, race, forward, dt);
  if (drift) turn = drift * h.steer;
  if (!kart.grounded) turn *= 0.35;
  kart.heading -= turn * dt;
  freeTheNose(kart, input, race, forward, dt);

  const wet = kart.wet > 0 ? 0.24 : 1;
  const hold = (kart.drift.side ? 2.7 : 8.5) * h.grip * crop.grip * wet * (kart.grounded ? 1 : 0.06);
  across *= Math.exp(-hold * dt);
  if (kart.drift.side) forward += Math.abs(across) * 1.7 * dt;
  if (kart.spin > 0) { forward *= Math.exp(-1.7 * dt); across *= Math.exp(-3 * dt); }
  kart.slip = ease(kart.slip, clamp(across / 7, -1, 1), 12, dt);

  const s2 = Math.sin(kart.heading);
  const c2 = Math.cos(kart.heading);
  // Speed carries round a bend: the old velocity is kept in the world, then the grip above bends it.
  kart.vx = forward * sin + across * -cos;
  kart.vz = forward * cos + across * sin;
  const f2 = kart.vx * s2 + kart.vz * c2;
  kart.speed = f2;
  kart.push = ease(kart.push, input.throttle * (kart.boosting ? 1.6 : 0.6) - input.brake, 6, dt);
  kart.x += kart.vx * dt;
  kart.z += kart.vz * dt;
  ride(kart, race, dt);
}

/**
 * A mower that stands with its nose against a wall cannot steer, because it does not roll. Whoever keeps the
 * throttle down for a moment is swung round towards the open field instead of standing there until they think of
 * reversing. (Rivals back out by themselves a little sooner.)
 */
function freeTheNose(kart, input, race, forward, dt) {
  // Once it has begun to swing, it goes on until the mower really rolls again.
  const pinned = kart.grounded && input.throttle > 0.3 && Math.abs(forward) < (kart.pinned > 1.25 ? 4.5 : 1.2);
  kart.pinned = pinned ? kart.pinned + dt : 0;
  if (kart.pinned < 1.25) return;
  const { corridor } = race.field;
  const gx = corridor.distanceToEdge(kart.x + 1, kart.z) - corridor.distanceToEdge(kart.x - 1, kart.z);
  const gz = corridor.distanceToEdge(kart.x, kart.z + 1) - corridor.distanceToEdge(kart.x, kart.z - 1);
  if (gx * gx + gz * gz < 0.01) return;
  const off = wrapAngle(Math.atan2(-gx, -gz) - kart.heading);
  kart.heading += clamp(off, -1, 1) * 2.4 * dt;
}

const IDLE = { throttle: 0, brake: 0, steer: 0, hop: false, boost: false, item: false };

function ride(kart, race, dt) {
  const ground = race.field.land.heightAt(kart.x, kart.z);
  if (kart.grounded) {
    const fell = kart.y - ground;
    kart.climb = (ground - kart.y) / dt;
    if (fell > 0.05 + Math.abs(kart.speed) * 0.0042) {
      kart.grounded = false;
      kart.rise = Math.max(0, kart.lastClimb ?? 0) * 0.92;
      kart.air = 0;
    } else {
      kart.lastClimb = kart.climb;
      kart.y = ground;
      return;
    }
  }
  kart.rise -= GRAVITY * dt;
  kart.y += kart.rise * dt;
  kart.air = (kart.air ?? 0) + dt;
  if (kart.y <= ground) {
    kart.y = ground;
    kart.grounded = true;
    kart.lastClimb = 0;
    if (kart.air > 0.25) race.tell('land', kart, { hard: Math.min(1, kart.air) });
    kart.rise = 0;
  }
}

export function hop(kart, height = 2.3) {
  if (!kart.grounded) return;
  kart.grounded = false;
  kart.rise = height;
  kart.air = 0;
  kart.y += 0.02;
}
