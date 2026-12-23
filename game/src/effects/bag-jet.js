// The bag bursts: chopped grass shot out backwards along the lane, a bright cone that opens, arcs and comes down.
import * as THREE from 'three';

const at = new THREE.Vector3();
const paint = (list) => list.map((c) => new THREE.Color(c));

const FRESH = paint(['#a6d84a', '#c2e65a', '#6fb032', '#dcef78', '#b2de50', '#4f8f2a']);
const GOLD = paint(['#f0ca5e', '#e4b544', '#f7dd8c']);
const PALE_DUST = new THREE.Color('#e9e2b4');

// Pieces a second; metres a second backwards and up; how wide the cone opens; length of a piece (least, more); share of chaff.
// More up than this, or longer pieces, and it looks like a hedge growing behind the mower; more pieces, and like fog.
const JET = { rate: 4200, force: [5, 14], side: 0.27, up: [1.6, 5.4], size: [0.22, 0.24], gold: 0.18 };

export class BagJet {
  constructor(leaves, puffs, heightAt, random) {
    Object.assign(this, { leaves, puffs, heightAt, random });
  }

  /** One frame of the burst, from the mouth of this mower's bag. */
  blow(kart, model, dt, thin) {
    const { random } = this;
    const road = this.wayBack(kart);
    const [bx, by, bz] = model.kit.bag.at;
    for (let n = JET.rate * dt * thin + random(); n >= 1; n--) {
      at.set(bx + (random() - 0.5) * 0.5, by - 0.05 - random() * 0.25, bz - 0.45);
      this.shoot(kart, model.root.localToWorld(at), road, dt);
    }
    if (random() < 30 * dt * thin) {
      at.set(bx + (random() - 0.5) * 0.7, by, bz - 0.2);
      this.stray(kart, model.root.localToWorld(at), road);
    }
    if (random() < 44 * dt * thin) {
      at.set(bx + (random() - 0.5) * 0.4, by - 0.15, bz - 0.5);
      const p = model.root.localToWorld(at);
      this.puffs.puff({ x: p.x, y: p.y, z: p.z, vx: kart.vx * 0.7, vy: 0.5, vz: kart.vz * 0.7, size: 0.14 + random() * 0.12, grow: 1.3, colour: PALE_DUST, alpha: 0.17, life: 0.16 + random() * 0.16 });
    }
  }

  /** The way it came, on the ground: mostly along the road behind it, a little along its own tail when it slides. */
  wayBack(kart) {
    const speed = Math.max(1, Math.hypot(kart.vx, kart.vz));
    const x = -kart.vx / speed - Math.sin(kart.heading) * 0.35;
    const z = -kart.vz / speed - Math.cos(kart.heading) * 0.35;
    const long = Math.hypot(x, z) || 1;
    return { x: x / long, z: z / long };
  }

  shoot(kart, p, road, dt) {
    const { random } = this;
    const force = JET.force[0] + random() * (JET.force[1] - JET.force[0]);
    // Two throws of the dice: most of it near the middle of the cone, a few pieces far out at its edge.
    const aside = (random() + random() - 1) * 2 * JET.side * force;
    const vx = kart.vx * 0.9 + road.x * force - road.z * aside;
    const vz = kart.vz * 0.9 + road.z * force + road.x * aside;
    const vy = JET.up[0] + random() * (JET.up[1] - JET.up[0]);
    // Spread over the frame it was thrown in, or the jet would come in slices.
    const late = random() * dt;
    const colours = random() < JET.gold ? GOLD : FRESH;
    this.leaves.throw({
      x: p.x + (vx - kart.vx) * late, y: p.y + vy * late, z: p.z + (vz - kart.vz) * late, vx, vy, vz,
      size: JET.size[0] + random() ** 2 * JET.size[1], slim: 0.3 + random() * 0.14, colour: colours[Math.floor(random() * colours.length)],
      glow: 0.02 + random() * 0.5, dart: 0.5 + random() * 0.5, opens: true, life: 0.26 + random() ** 1.5 * 0.95, drag: 1.2, floor: this.heightAt(p.x + vx * 0.6, p.z + vz * 0.6) + 0.05, lies: 0.8 + random() * 1.6,
    });
  }

  /** Now and then a whole blade is flung wide and sails past the mower. */
  stray(kart, p, road) {
    const { random } = this;
    const aside = (random() < 0.5 ? -1 : 1) * (2 + random() * 4);
    const on = -1 + random() * 5;
    this.leaves.throw({
      x: p.x, y: p.y, z: p.z, vx: kart.vx - road.x * on - road.z * aside, vy: 1.6 + random() * 2.4, vz: kart.vz - road.z * on + road.x * aside,
      size: 0.15 + random() * 0.12, slim: 0.34, colour: FRESH[Math.floor(random() * FRESH.length)], glow: 0.25, dart: 0.6, life: 0.5 + random() * 0.4, drag: 0.5, floor: kart.y + 0.05,
    });
  }
}
