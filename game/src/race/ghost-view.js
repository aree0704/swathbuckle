// Shows the ghost of your last time trial: your own mower, half there.
import { MowerModel } from '../mowers/mower-model.js';
import { ghostAt } from './ghost.js';

export class GhostView {
  constructor(ghost, mower, scene, land) {
    this.ghost = ghost;
    this.land = land;
    this.model = new MowerModel(mower);
    this.spot = {};
    this.time = 0;
    this.model.root.traverse((part) => {
      if (!part.isMesh) return;
      const thin = (material) => Object.assign(material.clone(), { transparent: true, opacity: 0.36, depthWrite: false });
      part.material = Array.isArray(part.material) ? part.material.map(thin) : thin(part.material);
      part.castShadow = false;
    });
    scene.add(this.model.root);
  }

  update(clock, dt) {
    this.time += dt;
    const { x, z, heading, speed, over } = ghostAt(this.ghost, clock, this.spot);
    const { root } = this.model;
    root.visible = !over;
    root.position.set(x, this.land.heightAt(x, z), z);
    root.rotation.y = heading;
    this.model.pose({ steer: 0, speed, side: 0, fill: 0.5, time: this.time, rough: 0.3, push: 0.5, cheer: 0, idle: false }, dt);
  }
}
