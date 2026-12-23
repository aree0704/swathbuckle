// Where the camera stands in each of the four pictures, and what is dressed into the scene for it.
import { standAbove, viewFromAbove } from '../camera/above-camera.js';
import { ChaseCamera } from '../camera/chase-camera.js';
import { courseHeading, standBeside } from '../camera/show-camera.js';
import { BigWord } from '../hud/big-word.js';
import { showContents } from '../hud/contents-strip.js';
import { ordinal } from '../hud/race-news.js';
import { ITEMS } from '../items/item-list.js';
import { FIELD_COUNT, countContents } from '../play/true-counts.js';
import { DRAWING_FOCUS, DrawingView } from '../race/drawing-view.js';
import { secondsBetween } from '../race/places.js';
import { LaneTags } from '../scenery/lane-tags.js';
import { showDrawing } from '../screens/field-drawing.js';
import { clearUnderMap } from './clear-view.js';

const HOOK = ['TALL GRASS IS SLOW.', 'CUT YOUR OWN ROAD.'];

/** Camera numbers can be tried from the address bar while a picture is being composed. */
const tuned = (query, numbers) => Object.fromEntries(Object.entries(numbers).map(([name, value]) => [name, query.has(name) ? Number(query.get(name)) : value]));

/** A camera that looks along a compass heading, wherever the mower points: `back` is towards the lens, `right` is right in the picture. */
function standFree(camera, race, numbers) {
  standBeside(camera, race.you, race.field.land, (numbers.head * Math.PI) / 180, numbers);
}

/** The camera you race with. */
function driveBehind(camera, race) {
  const settled = race.chaseRig !== undefined;
  const rig = (race.chaseRig ??= new ChaseCamera(1));
  rig.eye.aspect = camera.aspect;
  // In play the camera has followed for a minute already; here it gets three seconds to find its place.
  for (let i = settled ? 1 : 180; i > 0; i--) rig.follow(race.you, race.field.land, 1 / 60, { karts: race.karts });
  camera.position.copy(rig.eye.position);
  camera.quaternion.copy(rig.eye.quaternion);
  camera.fov = rig.eye.fov;
  camera.updateProjectionMatrix();
}

export const SCENES = {
  cover: {
    frame(camera, race, query) {
      standFree(camera, race, tuned(query, { head: 216, back: 5, right: -0.4, up: 3.5, ahead: 20, aside: -5.4, high: -2.6, fov: 61 }));
    },
    duck: false,
    rush: () => 0.05,
    dress({ race, view, hud, field, camera, query }) {
      const tags = new LaneTags();
      const [cut] = field.gaps;
      const { tagAt, tagOff, tagHigh, tagSize, tint, haze } = tuned(query, { tagAt: 9.5, tagOff: -3, tagHigh: 1.85, tagSize: 1.12, tint: 0.6, haze: 0.5 });
      // Beside your cut, a few metres before it comes out: which lap it is from, and what it saves or that others use it.
      const i = cut.path.count - 1 - Math.round(tagAt);
      const at = { x: cut.path.x[i] - cut.path.dz[i] * tagOff, z: cut.path.z[i] + cut.path.dx[i] * tagOff };
      const opened = race.gapBook[0];
      const followed = race.karts.some((kart) => kart !== race.you && (kart.inGap === 0 || kart.gapsUsed.has(cut.name)));
      const line = followed ? 'OPEN TO ALL NOW' : `SAVES ${cut.saves} M`;
      if (opened.openedBy === race.you) tags.stand({ ...at, y: field.land.heightAt(at.x, at.z), title: `CUT ON LAP ${opened.openedLap}`, line, colour: race.you.mower.colour, high: tagHigh, scale: tagSize, shadow: false });
      // Colours on the hill, where the lanes are a drawing; plain green under the wheels, where they are a road.
      view.view.shared.uOwnerTint.value = tint;
      view.view.shared.uOwnerNear.value = 0.2;
      view.view.shared.uHazeDensity.value *= haze;
      tags.face(camera);
      view.scene.add(tags.group);
      hud.setHook(...HOOK);
      showContents(hud, countContents());
    },
  },

  grid: {
    frame(camera, race, query) {
      // From inside the crop that nobody has cut yet, over the ears and the start line, into eight faces.
      standFree(camera, race, tuned(query, { head: 191, back: 25, right: 0.3, up: 2.5, ahead: 10, aside: 0.15, high: 0.72, fov: 16.8 }));
    },
    duck: false,
    dress({ hud, view, camera }) {
      clearUnderMap(view.trees, camera, { left: 0.52, bottom: 0.3 });
      hud.setHook(`${FIELD_COUNT} FIELDS.`, 'NOT ONE LANE IS CUT.');
    },
  },

  finish: {
    frame(camera, race, query) {
      standBeside(camera, race.you, race.field.land, courseHeading(race, race.you), tuned(query, { back: -2.6, right: -4.4, up: 1.5, ahead: -3.4, aside: 0.4, high: 1.2, fov: 58 }));
    },
    duck: false,
    dress({ race, you, hud }) {
      const second = race.order.find((kart) => kart !== you);
      new BigWord(hud.root).show(`FINISH ${ordinal(you.place)}`, 99, '#ffc62e');
      const gap = `${secondsBetween(you, second).toFixed(2)} s`;
      const hit = race.yourHit;
      hud.messages.say(hit ? `+${gap}: your ${ITEMS[hit.item].name.toLowerCase()} spun ${hit.kart.mower.name}` : `${gap} ahead of ${second.mower.name}`, '#fff8e6', 99);
      hud.root.classList.add('at-the-line');
    },
    // The marshals throw their paper as the winner comes to the line.
    during(race, view) {
      const { you, field } = race;
      const left = field.path.count * 3 - you.travel;
      // The first handfuls go up too early, as they always do, and are down on the grass by now.
      if (left < 56 && !race.paperEarly) {
        race.paperEarly = true;
        view.effects.confetti(field.path.x[0], you.y - 1.5, field.path.z[0], 420, 22);
      }
      if (left > 9 || race.paperThrown) return;
      race.paperThrown = true;
      view.effects.confetti(field.path.x[0], you.y + 2.6, field.path.z[0], 460, 17);
    },
  },

  view: {
    // From behind the grid, between the way ahead and the landmark.
    frame(camera, race, query) {
      const { path, land, plan } = race.field;
      const { back, up, fov } = tuned(query, { back: 24, up: 6, fov: 58 });
      const i = path.count - back;
      const [lx, lz] = plan.landmark?.at ?? [path.x[60], path.z[60]];
      camera.position.set(path.x[i], land.heightAt(path.x[i], path.z[i]) + up, path.z[i]);
      camera.lookAt((lx + path.x[70]) / 2, land.heightAt(lx, lz) + 5, (lz + path.z[70]) / 2);
      camera.fov = fov;
      camera.updateProjectionMatrix();
    },
    duck: false,
  },

  chase: { frame: driveBehind },
  boosting: { frame: driveBehind, rush: () => 1.15 },
  items: { frame: driveBehind },
  drifting: { frame: driveBehind },
  spinning: { frame: driveBehind },

  above: {
    // The page behind "See what you drew" on the results.
    frame: (camera, race) => standAbove(camera, viewFromAbove(race.field, camera.aspect)),
    duck: false,
    focus: () => DRAWING_FOCUS,
    dress({ race, you, view, hud, camera, query }) {
      new DrawingView(view, race, you, viewFromAbove(race.field, camera.aspect), tuned(query, { tint: 0.8, board: 0.07, relief: 2.2 }));
      hud.root.classList.add('off');
      showDrawing(race, you);
    },
  },
};
