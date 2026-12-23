// The view of the whole field from above, and the rise from wherever the camera is now up to it.
import * as THREE from 'three';
import { mix, smoothstep } from '../maths/scalars.js';

// From which side: metres right of, above and behind the point it looks at.
const SIDE = new THREE.Vector3(-64, 124, 254).normalize();
const FOV = 48;
// The part of the picture left for the course: beside the table of results and under the title.
const ROOM = { left: -0.98, right: 0.3, low: -0.95, high: 0.62 };
const RISE_SECONDS = 2.6;

export function standAbove(camera, { x, y, z, tx, ty, tz, fov }) {
  camera.position.set(x, y, z);
  camera.lookAt(tx, ty, tz);
  camera.fov = fov;
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld();
}

/** Finds the place from which the whole course of this field fills the free part of the picture. */
export function viewFromAbove({ path, land, corridor }, aspect) {
  const eye = new THREE.PerspectiveCamera(FOV, aspect, 1, 6500);
  const target = new THREE.Vector3(38, 0, 2);
  const corner = new THREE.Vector3();
  const across = new THREE.Vector3();
  let away = 420; // from far enough that no corner of the course starts behind the lens
  const reach = Math.tan(THREE.MathUtils.degToRad(FOV / 2));
  const place = () => ({ x: target.x + SIDE.x * away, y: SIDE.y * away, z: target.z + SIDE.z * away, tx: target.x, ty: 0, tz: target.z, fov: FOV });
  for (let round = 0; round < 40; round++) {
    standAbove(eye, place());
    const box = { left: 9, right: -9, low: 9, high: -9 };
    for (let i = 0; i < path.count; i += 6) {
      for (const side of [-1, 1]) {
        const x = path.x[i] - path.dz[i] * side * corridor.halfWidth;
        const z = path.z[i] + path.dx[i] * side * corridor.halfWidth;
        corner.set(x, land.heightAt(x, z), z).project(eye);
        box.left = Math.min(box.left, corner.x);
        box.right = Math.max(box.right, corner.x);
        box.low = Math.min(box.low, corner.y);
        box.high = Math.max(box.high, corner.y);
      }
    }
    const right = (box.left + box.right - ROOM.left - ROOM.right) / 2;
    const up = (box.low + box.high - ROOM.low - ROOM.high) / 2;
    across.set(SIDE.z, 0, -SIDE.x).normalize();
    target.addScaledVector(across, right * away * reach * aspect * 0.6);
    target.addScaledVector(across.set(-SIDE.x, 0, -SIDE.z).normalize(), (up * away * reach * 0.45) / SIDE.y);
    const tooBig = Math.max((box.right - box.left) / (ROOM.right - ROOM.left), (box.high - box.low) / (ROOM.high - ROOM.low));
    away = Math.max(200, away * tooBig ** 0.5);
  }
  return place();
}

export class RisingCamera {
  constructor(camera, view) {
    this.from = { position: camera.position.clone(), turn: camera.quaternion.clone(), fov: camera.fov };
    this.goal = new THREE.PerspectiveCamera(view.fov, camera.aspect);
    standAbove(this.goal, view);
    this.seconds = 0;
  }

  follow(camera, dt) {
    this.seconds += dt;
    const t = smoothstep(0, RISE_SECONDS, this.seconds);
    camera.position.lerpVectors(this.from.position, this.goal.position, t);
    // It climbs before it travels, so that it never passes through a tree or the hillside.
    camera.position.y = mix(this.from.position.y, this.goal.position.y, Math.sqrt(t));
    camera.quaternion.slerpQuaternions(this.from.turn, this.goal.quaternion, t);
    camera.fov = mix(this.from.fov, this.goal.fov, t);
    camera.updateProjectionMatrix();
  }
}
