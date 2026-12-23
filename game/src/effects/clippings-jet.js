// What a deck throws out: a fan of clippings that grows with how much is cut, and a jet when the bag bursts.
import * as THREE from 'three';
import { DRIFT_LEVELS } from '../driving/drift.js';

const at = new THREE.Vector3();
const way = new THREE.Vector3();
// How far to the side, how high and how hard each tongue of a bursting bag is thrown.
const TONGUES = [[-0.92, 0.62, 9], [-0.55, 0.95, 11], [-0.3, 0.45, 13], [0.02, 1.08, 12], [0.3, 0.6, 13], [0.6, 0.98, 10], [0.95, 0.5, 9]];

export class ClippingsJet {
  constructor(leaves, crop, random) {
    this.leaves = leaves;
    this.random = random;
    this.owed = new Map();
    // Mostly the fresh green of the stem, so the fan shows against a ripe crop; some straw among it.
    this.fresh = [crop.lawnLight, crop.lawnLight, crop.lawnDark, crop.lawnDark, crop.tip].map((c, i) => new THREE.Color(c).multiplyScalar([1.7, 1.35, 1.5, 1.05, 1.35][i]));
    // What bursts out of the bag: packed and dark where it leaves, sunlit blades and straw where the jet opens.
    this.packed = ['#356d24', '#437f2a', '#558f33', '#2e5f20'].map((c) => new THREE.Color(c));
    this.sunlit = ['#6da534', '#84b843', '#5c962e', '#9cc857', '#4f8a2b'].map((c) => new THREE.Color(c));
    this.petals = crop.flowers.map((f) => new THREE.Color(f[1]));
    this.charged = DRIFT_LEVELS.map((level) => new THREE.Color(level.colour));
  }

  /** Emits for one mower; `chute` and `bag` are points in the mower's own space. */
  emit(kart, model, dt, thin = 1) {
    const drifting = kart.drift.side !== 0;
    const rate = (Math.min(34, kart.freshRate) * (drifting ? 300 : 60) + (drifting ? 60 : 0)) * thin;
    let owed = (this.owed.get(kart) ?? 0) + rate * dt;
    const { random } = this;
    const kit = model.kit;
    const chute = kit.deck.chuteAt;
    const side = drifting ? -kart.drift.side : Math.sign(chute[0]) || (random() < 0.5 ? -1 : 1);
    for (; owed >= 1; owed--) {
      const throwSide = drifting && random() < 0.1 ? -side : side;
      at.set(throwSide * -Math.abs(chute[0] || 0.7) * (drifting ? 0.95 : 1), 0.16 + random() * 0.14, kit.deck.at[2] + (random() - 0.6) * 0.7);
      if (!drifting) at.x = chute[0] || (random() - 0.5) * 1.2;
      // In a slide it leaves behind the back wheel, so the deck and the wheel stay clean in the picture.
      else at.z = kit.backWheels[0][2] - 0.45 - random() * 0.35;
      model.root.localToWorld(at);
      // A fan, not a cloud: everything leaves along one arc, fast pieces high and far, slow ones low.
      const fan = random();
      const out = (drifting ? 3 + fan * 4.6 : 2.4 + fan * 3.2) * (0.9 + random() * 0.2);
      // In a slide the tail of the mower swings, so the fan trails out behind it like a rooster's.
      const trail = drifting ? -0.7 - fan * 0.5 - random() * 0.3 : (random() - 0.62) * 0.75;
      const carried = drifting ? 0.8 : 0.86;
      way.set(Math.sign(drifting ? -throwSide : chute[0] || random() - 0.5) * (drifting ? 0.42 : 1), 0.35 + fan * (drifting ? 1.5 : 0.75), trail).transformDirection(model.root.matrixWorld).multiplyScalar(out);
      const petal = this.petals.length && random() < 0.05;
      const colour = petal ? this.petals[Math.floor(random() * this.petals.length)] : this.fresh[Math.floor(random() * this.fresh.length)];
      this.leaves.throw({
        x: at.x, y: at.y, z: at.z, vx: way.x + kart.vx * carried, vy: Math.abs(way.y) + 0.8 + random() * 0.9, vz: way.z + kart.vz * carried,
        size: petal ? 0.11 : 0.1 + random() ** 2 * 0.2, slim: petal ? 0.9 : 0.22 + random() * 0.2, colour, life: (drifting ? 0.8 : 0.6) + random() * 0.6, drag: 1.1, floor: kart.y + 0.04,
      });
    }
    this.owed.set(kart, owed);
    if (kart.drift.level > 0) this.sparks(kart, model, dt, thin);
    if (kart.bursting) this.burst(kart, model, dt, thin);
  }

  sparks(kart, model, dt, thin) {
    const { random } = this;
    const colour = this.charged[kart.drift.level - 1];
    const count = Math.round((kart.drift.level === 2 ? 190 : 110) * dt * thin + random());
    for (let i = 0; i < count; i++) {
      const wheel = model.kit.backWheels[i % 2];
      at.set(wheel[0] * 1.1, 0.06, wheel[2] - 0.2);
      model.root.localToWorld(at);
      this.leaves.throw({ x: at.x, y: at.y, z: at.z, vx: kart.vx * 0.5 + (random() - 0.5) * 4.5, vy: 1 + random() * 3.6, vz: kart.vz * 0.5 + (random() - 0.5) * 4.5, size: 0.07 + random() * 0.11, slim: 0.24, colour, glow: 5, life: 0.2 + random() * 0.3, drag: 0.6, floor: kart.y });
    }
  }

  burst(kart, model, dt, thin) {
    const { random } = this;
    const [bx, by, bz] = model.kit.bag.at;
    const count = Math.round(17000 * dt * thin + random());
    // Which flank of the jet the sun is on: that one is bright, the other is in the jet's own shade.
    const sunny = way.set(1, 0, 0).transformDirection(model.root.matrixWorld).dot(this.leaves.sunDirection) >= 0 ? 1 : -1;
    for (let i = 0; i < count; i++) {
      at.set(bx + (random() - 0.5) * 0.55, by - random() * 0.3, bz - 0.3);
      model.root.localToWorld(at);
      // A hard core low behind the bag, and a crest that is flung up and opens like a cock's tail.
      // It leaves the bag in tongues, a few thick ones side by side, with loose bits between them.
      let crest = random() ** 1.25;
      let flank = (random() + random()) - 1;
      let force = 5 + random() * 8;
      if (random() < 0.74) {
        const [side, up, hard] = TONGUES[Math.floor(random() * TONGUES.length)];
        const loose = random() * random();
        flank = side + (random() - 0.5) * 0.34 * (0.25 + loose);
        crest = Math.max(0, up + (random() - 0.5) * 0.3 * (0.25 + loose));
        force = 4 + hard * random() ** 0.7;
      }
      // Nearly all of it is chopped short and tumbles, or the jet would look like a clump of standing reeds.
      // One in thirty is a whole blade, thrown clear of the rest.
      const long = random() < 0.035;
      way.set(flank * (0.3 + crest * (long ? 2.7 : 1.9)), 0.16 + crest * 1.75 + random() * 0.12, -1).transformDirection(model.root.matrixWorld).multiplyScalar(force + (long ? 3 : 0) - crest);
      const light = 0.56 + flank * sunny * 0.5 + (crest - 0.5) * 0.3 + (random() - 0.5) * 0.3 + (long ? 0.2 : 0);
      const colours = light > 0.42 ? this.sunlit : this.packed;
      this.leaves.throw({
        x: at.x, y: at.y, z: at.z, vx: way.x + kart.vx * 0.82, vy: way.y + 0.9, vz: way.z + kart.vz * 0.82,
        size: long ? 0.24 + random() * 0.14 : 0.1 + random() ** 2 * 0.11, slim: long ? 0.13 + random() * 0.05 : random() < 0.5 ? 0.3 + random() * 0.08 : 0.44 + random() * 0.09,
        colour: colours[Math.floor(random() * colours.length)], glow: Math.max(-0.26, Math.min(0.2, light - 0.58)), life: 0.35 + random() * 0.65, drag: 1.5, fall: 1.35, floor: kart.y + 0.04,
      });
    }
  }
}
