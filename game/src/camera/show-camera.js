// The camera behind the menus, before the start and after the finish: slow, close to the mowers, never dizzy.
import { ease, mix, smoothstep } from '../maths/scalars.js';

const SHOTS = [
  { back: 6.5, right: 3.6, up: 1.9, ahead: 12, aside: -1, high: 1.6, fov: 46, seconds: 9 },
  { back: -9, right: -4.5, up: 1.6, ahead: 0, aside: 0, high: 1.1, fov: 38, seconds: 7 },
  { back: 14, right: -9, up: 8, ahead: 24, aside: 4, high: 2, fov: 48, seconds: 9 },
  { back: 1, right: 6.5, up: 1.3, ahead: 1.5, aside: 0, high: 1, fov: 42, seconds: 7 },
];

/** Stands beside a kart, given in metres behind, right and above it, looking at a point ahead of it. */
export function standBeside(camera, kart, land, heading, { back, right, up, ahead, aside, high, fov }) {
  const sin = Math.sin(heading);
  const cos = Math.cos(heading);
  const at = (forward, side) => [kart.x + sin * forward - cos * side, kart.z + cos * forward + sin * side];
  const [x, z] = at(-back, right);
  camera.position.set(x, Math.max(kart.y, land.heightAt(x, z)) + up, z);
  const [lx, lz] = at(ahead, aside);
  camera.lookAt(lx, kart.y + high, lz);
  camera.fov = fov;
  camera.updateProjectionMatrix();
}

export const courseHeading = (race, kart) => Math.atan2(race.field.path.dx[kart.step], race.field.path.dz[kart.step]);

/** Cuts from one mower to the next while a race runs behind the menus. */
export class ShowCamera {
  constructor() {
    this.shot = 0;
    this.left = SHOTS[0].seconds;
    this.pick = 2;
    this.heading = null;
  }

  follow(camera, race, dt) {
    this.left -= dt;
    if (this.left <= 0) {
      this.shot = (this.shot + 1) % SHOTS.length;
      this.left = SHOTS[this.shot].seconds;
      this.pick = (this.pick + 3) % race.karts.length;
      this.heading = null;
    }
    const kart = race.order[this.pick % race.order.length];
    const goal = courseHeading(race, kart);
    this.heading = this.heading === null ? goal : ease(this.heading, this.heading + Math.atan2(Math.sin(goal - this.heading), Math.cos(goal - this.heading)), 1.6, dt);
    standBeside(camera, kart, race.field.land, this.heading, SHOTS[this.shot]);
  }
}

/** Before the lights: a sweep along the grid that settles behind your mower. Returns false once it is over. */
export function sweepTheGrid(camera, race, chase) {
  const t = smoothstep(-3.4, -1.1, race.clock);
  if (t >= 1) return false;
  const { you } = race;
  const heading = courseHeading(race, you);
  standBeside(camera, you, race.field.land, heading, { back: mix(-22, 7, t), right: mix(8, 0.4, t), up: mix(1.6, 3, t), ahead: mix(-4, 12, t), aside: 0, high: mix(1.2, 1.2, t), fov: mix(40, 56, t) });
  camera.position.lerp(chase.eye.position, t * t);
  camera.quaternion.slerp(chase.eye.quaternion, t * t);
  return true;
}

/** After your finish: a slow circle round the winner's cheer. */
export function circleYou(camera, race, seconds) {
  const angle = 2.5 + seconds * 0.22;
  standBeside(camera, race.you, race.field.land, courseHeading(race, race.you) + angle, { back: 6.4, right: 1.4, up: 1.9, ahead: 0.4, aside: 0, high: 1.2, fov: 44 });
}
