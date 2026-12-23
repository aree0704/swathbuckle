// Turns what happens in the race into what you see in the air: dust, steam, sparks, straw, spray, confetti.
import * as THREE from 'three';
import { makeRandom } from '../maths/random.js';
import { AirLife } from './air-life.js';
import { ClippingsJet } from './clippings-jet.js';
import { LeafCloud } from './leaf-cloud.js';
import { PuffCloud } from './puff-cloud.js';

const color = (hex) => new THREE.Color(hex);
const DUST = color('#d9c48a');
const POLLEN = color('#c9d873');
const CHAFF = color('#e6e29a');
const JUICE = color('#6f9a34');
const PULP = color('#3f7426');
const STEAM = color('#f4f4f2');
const SMOKE = color('#8d8b88');
const SPRAY = color('#d8efff');
const STRAW = ['#f0c864', '#d9a441', '#fbe2a0'].map(color);
const SOIL = ['#5a3b22', '#7a5330', '#3f2a18'].map(color);
const CONFETTI = ['#d8261c', '#2456d8', '#f2b90f', '#fff6df', '#ee6a12', '#e8408f', '#12a5a0', '#7038c4'].map(color);
const STAR = color('#ffd84a');

export class RaceEffects {
  constructor(view, crop) {
    this.random = makeRandom(4242);
    const sun = view.shared.uSunColor.value.clone().multiplyScalar(0.62);
    const sky = view.shared.uSkyLight.value.clone().multiplyScalar(0.8);
    this.leaves = new LeafCloud(14000, view.day.direction, sun, sky);
    this.puffs = new PuffCloud(900, view.day.direction);
    this.jet = new ClippingsJet(this.leaves, crop, this.random);
    this.air = new AirLife(this.random);
    view.scene.add(this.leaves.mesh, this.puffs.mesh, this.air.group);
    this.heightAt = view.field.land.heightAt;
    this.party = 0;
  }

  /** Per frame, for every mower near enough to matter. */
  follow(kart, model, eye, dt, yours) {
    const away = Math.hypot(kart.x - eye.x, kart.z - eye.z);
    if (away > 130) return;
    // Rivals throw less, so that their colour and number are never lost in their own clippings.
    const thin = yours ? 1 : away < 35 ? 0.45 : 0.25;
    this.jet.emit(kart, model, dt, thin);
    const { random } = this;
    const moving = Math.min(1, Math.abs(kart.speed) / 14);
    if (kart.grounded && random() < dt * 26 * moving * thin * (kart.drift.side ? 2.4 : 0.7)) {
      const [wx, , wz] = model.kit.backWheels[random() < 0.5 ? 0 : 1];
      const p = model.root.localToWorld(new THREE.Vector3(wx, 0.12, wz - 0.2));
      this.puffs.puff({ x: p.x, y: p.y, z: p.z, vx: kart.vx * 0.3 + (random() - 0.5), vy: 0.5 + random() * 0.6, vz: kart.vz * 0.3 + (random() - 0.5), size: 0.16 + random() * 0.16, grow: 0.9, colour: DUST, alpha: 0.13 + (kart.drift.side ? 0.09 : 0), life: 0.6 + random() * 0.5 });
    }
    if (!yours && away < 45 && kart.grounded) this.deckDust(kart, model, moving, dt);
    if (yours) this.leaves.carry.set(kart.vx, 0, kart.vz);
    // The bag bursts: a rolling cloud of chaff with the sun in it, under the flying blades.
    if (kart.bursting) for (let n = 130 * dt * thin + random(); n >= 1; n--) {
      const [bx, by, bz] = model.kit.bag.at;
      const p = model.root.localToWorld(new THREE.Vector3(bx + (random() - 0.5) * 0.6, by - 0.05, bz - 0.5));
      const back = 0.42 + random() * 0.2;
      this.puffs.puff({ x: p.x, y: p.y, z: p.z, vx: kart.vx * back + (random() - 0.5) * 2, vy: 1.4 + random() * 5.6, vz: kart.vz * back + (random() - 0.5) * 3, size: 0.28 + random() * 0.25, grow: 2.1, colour: random() < 0.3 ? CHAFF : JUICE, alpha: 0.055, life: 0.4 + random() * 0.55 });
      // Chopped so fine and packed so close that you cannot see through it: the root of the jet, gone in a moment.
      for (let k = 0; k < 2; k++) this.puffs.puff({ x: p.x, y: p.y, z: p.z, vx: kart.vx * 0.5 + (random() - 0.5) * 4.4, vy: 1.5 + random() * 7.5, vz: kart.vz * 0.5 + (random() - 0.5) * 4.4, size: 0.24 + random() * 0.26, grow: 1.9, colour: random() < 0.5 ? PULP : JUICE, alpha: 0.5, solid: 1, life: 0.3 + random() * 0.45 });
    }
    // Fine green dust hangs in the fan and gives it body.
    if (kart.freshRate > 4 && random() < dt * 46 * thin) {
      const side = kart.drift.side ? kart.drift.side : Math.sign(model.kit.deck.chuteAt[0]) || 1;
      const p = model.root.localToWorld(new THREE.Vector3(side * (0.9 + random() * 1.1), 0.35 + random() * 0.6, -0.2 - random() * 1.4));
      this.puffs.puff({ x: p.x, y: p.y, z: p.z, vx: kart.vx * 0.5, vy: 0.9, vz: kart.vz * 0.5, size: 0.3 + random() * 0.3, grow: 1.1, colour: POLLEN, alpha: 0.09, life: 0.5 + random() * 0.5 });
    }
    if (model.kit.smokeAt && random() < dt * (kart.mower.id === 'lady' ? 38 : 5)) {
      const p = model.root.localToWorld(new THREE.Vector3(...model.kit.smokeAt));
      const steam = kart.mower.id === 'lady';
      this.puffs.puff({ x: p.x, y: p.y, z: p.z, vx: kart.vx * 0.5, vy: 1.3, vz: kart.vz * 0.5, size: steam ? 0.15 : 0.06, grow: steam ? 0.7 : 0.4, colour: steam ? STEAM : SMOKE, alpha: steam ? 0.24 : 0.2, life: steam ? 1.2 : 0.6 });
    }
    if (kart.spin > 0 && random() < dt * 58) this.stars(kart, 1);
  }

  /** A rival's blades never rest: chaff and low dust roll out from under both ends of the deck, below its paint. */
  deckDust(kart, model, moving, dt) {
    const { random } = this;
    const reach = kart.mower.handling.deck * 0.55;
    for (let n = 34 * dt * moving + random(); n >= 1; n--) {
      const side = random() < 0.5 ? -1 : 1;
      const p = model.root.localToWorld(new THREE.Vector3(side * reach * (0.8 + random() * 0.3), 0.12, 0.5 - random() * 1.2));
      const out = side * (1 + random() * 1.8);
      const [vx, vz] = [kart.vx * 0.45 + Math.cos(kart.heading) * out, kart.vz * 0.45 - Math.sin(kart.heading) * out];
      this.puffs.puff({ x: p.x, y: p.y, z: p.z, vx, vy: 0.35 + random() * 0.5, vz, size: 0.16 + random() * 0.16, grow: 0.9, colour: DUST, alpha: 0.15, life: 0.45 + random() * 0.4 });
      for (let k = 0; k < 2; k++) this.leaves.throw({ x: p.x, y: p.y + 0.05, z: p.z, vx: vx * 1.25, vy: 1.1 + random() * 1.7, vz: vz * 1.25, size: 0.09 + random() * 0.1, slim: 0.18, colour: random() < 0.4 ? CHAFF : this.jet.fresh[Math.floor(random() * this.jet.fresh.length)], life: 0.5 + random() * 0.4, floor: kart.y + 0.04 });
    }
  }

  stars(kart, count) {
    const { random } = this;
    for (let i = 0; i < count; i++) this.leaves.throw({ x: kart.x + (random() - 0.5), y: kart.y + 1.9, z: kart.z + (random() - 0.5), vx: kart.vx * 0.6 + (random() - 0.5) * 4, vy: 1.5 + random() * 2.5, vz: kart.vz * 0.6 + (random() - 0.5) * 4, size: 0.17, slim: 0.95, colour: STAR, glow: 1.2, life: 0.7, fall: 0.5 });
  }

  spray(x, y, z, colours, count, power, more = {}) {
    const { random } = this;
    for (let i = 0; i < count; i++) {
      const a = random() * Math.PI * 2;
      const r = random() * power;
      const { carry } = more;
      this.leaves.throw({ x, y: y + 0.3 + random() * 0.6, z, vx: Math.cos(a) * r + (carry?.vx ?? 0) * 0.75, vy: power * (0.4 + random() * 0.7), vz: Math.sin(a) * r + (carry?.vz ?? 0) * 0.75, size: 0.12 + random() * 0.2, slim: 0.2 + random() * 0.2, colour: colours[Math.floor(random() * colours.length)], life: 0.8 + random() * 0.9, floor: y + 0.04, ...more });
    }
  }

  mist(x, y, z, colour, count, spread, alpha = 0.3) {
    const { random } = this;
    for (let i = 0; i < count; i++) this.puffs.puff({ x: x + (random() - 0.5) * spread, y: y + 0.3 + random() * 0.6, z: z + (random() - 0.5) * spread, vx: (random() - 0.5) * 3, vy: 0.6 + random(), vz: (random() - 0.5) * 3, size: 0.3 + random() * 0.3, grow: 1.1, colour, alpha, life: 0.7 + random() * 0.6 });
  }

  /** One burst for each thing the race tells us. */
  hear(event) {
    const { kart } = event;
    const act = {
      land: () => this.mist(kart.x, kart.y, kart.z, DUST, 7, 1.6, 0.22),
      wall: () => { this.mist(kart.x, kart.y, kart.z, DUST, 6, 1.2, 0.3); this.spray(kart.x, kart.y, kart.z, SOIL, 10, 3); },
      thud: () => this.spray(kart.x + Math.sin(kart.heading) * 1.4, kart.y + 0.4, kart.z + Math.cos(kart.heading) * 1.4, this.jet.fresh, 26, 3.6),
      spin: () => this.stars(kart, 14),
      baleBurst: () => { this.spray(event.thing.x, kart.y, event.thing.z, STRAW, 420, 8.5, { carry: kart, drag: 0.8 }); this.mist(event.thing.x, kart.y, event.thing.z, DUST, 12, 2, 0.35); },
      regrow: () => { this.spray(event.x, event.y, event.z, this.jet.fresh, 120, 7); this.mist(event.x, event.y, event.z, color('#9fd06a'), 14, 8, 0.28); },
      molehill: () => this.spray(event.x, event.y, event.z, SOIL, 70, 4.6, { slim: 0.8 }),
      jolt: () => { this.spray(kart.x, kart.y, kart.z, SOIL, 130, 6, { slim: 0.8, carry: kart }); this.mist(kart.x, kart.y, kart.z, DUST, 6, 1.4, 0.3); },
      crate: () => this.spray(event.crate.x, event.crate.y + 1.9, event.crate.z, CONFETTI, 46, 4.2, { slim: 0.7, size: 0.13 }),
      burst: () => this.mist(kart.x - Math.sin(kart.heading) * 1.6, kart.y + 0.6, kart.z - Math.cos(kart.heading) * 1.6, color('#c4dc7c'), 8, 0.9, 0.3),
      wet: () => this.mist(kart.x, kart.y, kart.z, SPRAY, 8, 1.6, 0.4),
      driftBoost: () => this.spray(kart.x, kart.y, kart.z, [color(event.level === 2 ? '#ff5a26' : '#ffd23a')], 24, 4, { glow: 3.5, size: 0.12 }),
    }[event.kind];
    act?.();
  }

  confetti(x, y, z, count, width) {
    const { random } = this;
    for (let i = 0; i < count; i++) {
      const [px, pz] = [x + (random() - 0.5) * width, z + (random() - 0.5) * width * 0.6];
      this.leaves.throw({ x: px, y: y + random() * 5, z: pz, floor: this.heightAt(px, pz) + 0.09, lies: true, vx: (random() - 0.5) * 3, vy: random() * 2, vz: (random() - 0.5) * 3, size: 0.13 + random() * 0.13, slim: 0.62, colour: CONFETTI[Math.floor(random() * CONFETTI.length)], life: 4 + random() * 3, drag: 1.9, fall: 0.22 });
    }
  }

  step(eye, time, dt, screenHeight) {
    this.leaves.step(dt);
    this.puffs.step(dt);
    this.air.update(eye, time, this.heightAt, screenHeight);
  }
}
