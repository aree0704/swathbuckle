// Keeps a shape in the scene for every item in play, and the warning ring that says where it will land.
import * as THREE from 'three';
import { ITEM_SHAPES, molehillShape } from './item-shapes.js';

export class ThingsView {
  constructor(effects) {
    this.group = new THREE.Group();
    this.shown = new Map();
    this.effects = effects;
    this.hill = null;
  }

  update(race, time, dt) {
    for (const thing of race.things) if (!this.shown.has(thing)) this.show(thing);
    for (const [thing, look] of this.shown) {
      if (!race.things.includes(thing)) {
        this.group.remove(look.root);
        this.shown.delete(thing);
        continue;
      }
      this.place(thing, look, time, dt, race);
    }
  }

  show(thing) {
    const root = new THREE.Group();
    const body = ITEM_SHAPES[thing.kind]();
    root.add(body);
    const look = { root, body, age: 0, hills: [] };
    if (thing.kind === 'seedBomb' || thing.kind === 'beehive') {
      look.ring = new THREE.Mesh(new THREE.RingGeometry(0.72, 1, 36), new THREE.MeshBasicMaterial({ color: thing.kind === 'seedBomb' ? '#8dff5a' : '#ff3b1e', transparent: true, opacity: 0.85, depthTest: false }));
      look.ring.rotation.x = -Math.PI / 2;
      look.ring.renderOrder = 4;
      root.add(look.ring);
    }
    this.group.add(root);
    this.shown.set(thing, look);
  }

  place(thing, look, time, dt, race) {
    look.age += dt;
    look.root.position.set(thing.x, thing.y, thing.z);
    look.body.position.y = thing.lift;
    look.body.visible = !(thing.kind === 'mole' && thing.dug >= 11);
    const pop = Math.min(1, look.age * 6);
    look.body.scale.setScalar(pop * (thing.kind === 'beehive' ? 1.15 : 1));
    if (thing.kind !== 'seedBomb') look.root.rotation.y = thing.heading;
    look.body.userData.update?.(time);
    if (look.ring) {
      const at = thing.kind === 'seedBomb' ? thing.goal : thing.target;
      look.ring.visible = Boolean(at) && (thing.kind === 'seedBomb' || Math.hypot(at.x - thing.x, at.z - thing.z) < 26);
      if (look.ring.visible) {
        look.root.updateMatrixWorld();
        const p = look.root.worldToLocal(new THREE.Vector3(at.x, race.field.land.heightAt(at.x, at.z) + 0.12, at.z));
        look.ring.position.copy(p);
        look.ring.scale.setScalar((thing.kind === 'seedBomb' ? 5 : 1.7) * (1 + 0.12 * Math.sin(time * 14)));
      }
    }
    if (thing.kind === 'mole') {
      this.growHills(thing, look);
      // While it digs, soil flies from both paws in two high arcs.
      if (look.body.visible) for (const s of [-1, 1]) {
        const side = thing.heading + (s * Math.PI) / 2;
        this.effects.spray(thing.x + Math.sin(side) * 0.45, thing.y + 0.5, thing.z + Math.cos(side) * 0.45, ThingsView.soil, 3, 3.4, { slim: 0.75, size: 0.1 + (look.hills.length % 3) * 0.035, floor: thing.y, carry: { vx: Math.sin(side) * 3, vz: Math.cos(side) * 3 } });
      }
    }
    if (thing.kind === 'sprinkler') this.water(thing, time, dt);
  }

  growHills(thing, look) {
    while (look.hills.length < thing.hills.length) {
      this.hill ??= molehillShape();
      const hill = this.hill.clone();
      this.group.add(hill);
      look.hills.push(hill);
    }
    thing.hills.forEach((spot, i) => {
      look.hills[i].position.set(spot.x, spot.y, spot.z);
      look.hills[i].scale.setScalar(Math.max(0.01, spot.size * Math.min(1, thing.life * 2)));
      if (thing.life < 0.05) this.group.remove(look.hills[i]);
    });
  }

  water(thing, time, dt) {
    const { effects } = this;
    for (let k = 0; k < 5; k++) {
      if (effects.random() > dt * 60) continue;
      const a = time * 2.6 + effects.random() * 0.4 + (k % 2) * Math.PI;
      const far = 5 + effects.random() * 3;
      effects.leaves.throw({ x: thing.x, y: thing.y + 1, z: thing.z, vx: Math.sin(a) * far, vy: 4.2, vz: Math.cos(a) * far, size: 0.15, slim: 0.35, colour: ThingsView.drop, glow: 0.6, life: 1.1, drag: 0.4, floor: thing.y });
    }
  }
}
ThingsView.drop = new THREE.Color('#bfe4ff');
ThingsView.soil = ['#6d4628', '#8a5c36', '#4c3019'].map((c) => new THREE.Color(c));
