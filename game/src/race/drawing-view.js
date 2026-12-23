// Dresses the field for the view from above: every lane in its owner's colour, a board on each hidden gap,
// shadows over the whole course and clear air. close() puts everything back as it was for the race.
import * as THREE from 'three';
import { standAbove } from '../camera/above-camera.js';
import { LaneTags } from '../scenery/lane-tags.js';

const COURSE_SPAN = 185;
const CLEAR_AIR = 0.25;
const EVENING = new THREE.Vector3(-0.6, 0.4, 0.58).normalize();
// Flat ground takes less of a low sun; what it does take is warmer.
const LOW_LIGHT = new THREE.Vector3(1.42, 1.24, 0.98);

/** The middle of the course, for the shadows: the whole field has to lie inside their reach. */
export const DRAWING_FOCUS = { x: 0, y: 14, z: -10 };

export class DrawingView {
  constructor(raceView, race, you, from, { tint = 0.8, board = 0.07, relief = 2.2 } = {}) {
    this.view = raceView.view;
    this.scene = raceView.scene;
    const { shared, lamp } = this.view;
    this.before = { tint: shared.uOwnerTint.value, haze: shared.uHazeDensity.value, fog: this.scene.fog.density, span: lamp.span, crop: shared.uCropHeight.value, sun: shared.uSunDir.value.clone() };
    lamp.setSpan(COURSE_SPAN);
    // The race is over and evening comes: a low sun from the side, and crop tall enough to be seen from a kite.
    shared.uSunDir.value.copy(EVENING);
    this.before.light = shared.uSunColor.value.clone();
    shared.uSunColor.value.multiply(LOW_LIGHT);
    shared.uCropHeight.value *= relief;
    shared.uOwnerTint.value = tint;
    shared.uHazeDensity.value *= CLEAR_AIR;
    this.scene.fog.density *= CLEAR_AIR;
    this.boards = gapBoards(race, you, from, board);
    this.scene.add(this.boards.group);
  }

  close() {
    const { shared, lamp } = this.view;
    lamp.setSpan(this.before.span);
    shared.uSunDir.value.copy(this.before.sun);
    shared.uSunColor.value.copy(this.before.light);
    shared.uCropHeight.value = this.before.crop;
    shared.uOwnerTint.value = this.before.tint;
    shared.uHazeDensity.value = this.before.haze;
    this.scene.fog.density = this.before.fog;
    this.scene.remove(this.boards.group);
    this.boards.dispose();
  }
}

/** A board as big as a barn on every hidden gap: its name, what it saves and who opened it. */
function gapBoards(race, you, from, part) {
  const eye = new THREE.PerspectiveCamera();
  standAbove(eye, from);
  const tags = new LaneTags();
  for (const { gap, openedBy } of race.gapBook) {
    const middle = Math.floor(gap.path.count / 2);
    const x = gap.path.x[middle];
    const z = gap.path.z[middle];
    const who = openedBy === you ? 'CUT BY YOU' : openedBy ? openedBy.mower.name.toUpperCase() : 'STILL UNCUT';
    const scale = Math.hypot(eye.position.x - x, eye.position.y, eye.position.z - z) * part;
    tags.stand({ x, z, y: race.field.land.heightAt(x, z), title: gap.name.toUpperCase(), line: `−${gap.saves} M · ${who}`, colour: openedBy?.mower.colour ?? '#5b6650', high: 0.9, scale });
  }
  tags.face(eye);
  // They are labels on the drawing: a shadow the size of a barn would be read as something cut into the field.
  tags.group.traverse((part) => { part.castShadow = false; });
  return tags;
}
