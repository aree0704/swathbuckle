// Where the camera stands in each of the four pictures, and what is dressed into the scene for it.
import { ChaseCamera } from '../camera/chase-camera.js';
import { courseHeading, standBeside } from '../camera/show-camera.js';
import { BigWord } from '../hud/big-word.js';
import { ordinal } from '../hud/race-news.js';
import { ITEMS } from '../items/item-list.js';
import { FIELD_COUNT } from '../play/true-counts.js';
import { secondsBetween } from '../race/places.js';
import { LaneTags } from '../scenery/lane-tags.js';
import { showDrawing } from '../screens/field-drawing.js';

const HOOK = ['TALL GRASS IS SLOW.', 'CUT YOUR OWN ROAD.'];

/** Camera numbers can be tried from the address bar while a picture is being composed. */
const tuned = (query, numbers) => Object.fromEntries(Object.entries(numbers).map(([name, value]) => [name, query.has(name) ? Number(query.get(name)) : value]));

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

/** A board as big as a barn on every hidden gap: its name, what it saves and who opened it. */
function gapBoards(race, you, camera, part) {
  const tags = new LaneTags();
  for (const { gap, openedBy } of race.gapBook) {
    const middle = Math.floor(gap.path.count / 2);
    const x = gap.path.x[middle];
    const z = gap.path.z[middle];
    const who = openedBy === you ? 'YOU OPENED IT' : openedBy ? openedBy.mower.name.toUpperCase() : 'STILL CLOSED';
    const scale = Math.hypot(camera.position.x - x, camera.position.y, camera.position.z - z) * part;
    tags.stand({ x, z, y: race.field.land.heightAt(x, z), title: gap.name.toUpperCase(), line: `−${gap.saves} M · ${who}`, colour: openedBy?.mower.colour ?? '#5b6650', high: 0.9, scale });
  }
  return tags;
}

export const SCENES = {
  cover: {
    frame(camera, race, query) {
      standBeside(camera, race.you, race.field.land, courseHeading(race, race.you), tuned(query, { back: 6.2, right: 1.6, up: 3.05, ahead: 20, aside: 2.7, high: 0.85, fov: 52 }));
    },
    dress({ race, you, view, hud, field, camera, query }) {
      const { crop } = field;
      const tags = new LaneTags();
      const plant = (metres, side, more) => {
        const at = race.pointAhead(you.x, you.z, metres, side);
        tags.stand({ ...at, y: field.land.heightAt(at.x, at.z), ...more });
      };
      const { tagAt, tagSide, tagHigh, tint } = tuned(query, { tagAt: 14.5, tagSide: 0.9, tagHigh: 1.7, tint: 0.62 });
      plant(tagAt, tagSide, { title: 'CUT ON LAP 1', line: `ROAD · ${crop.road} KM/H`, colour: '#3f8f1e', high: tagHigh, scale: 1.5 });
      plant(10.5, 7.3, { title: 'UNCUT', line: `${crop.tall} KM/H · FILLS THE BAG`, colour: '#d98a0b', high: 1.95, scale: 1.5 });
      view.view.shared.uOwnerTint.value = tint;
      tags.face(camera);
      view.scene.add(tags.group);
      hud.setHook(...HOOK);
    },
  },

  grid: {
    frame(camera, race, query) {
      standBeside(camera, race.you, race.field.land, courseHeading(race, race.you), tuned(query, { back: 7.6, right: 1.7, up: 3.5, ahead: 18, aside: 6.2, high: 0.9, fov: 48 }));
    },
    duck: false,
    dress({ hud }) {
      hud.setHook(`${FIELD_COUNT} FIELDS.`, 'NOT ONE LANE IS CUT.');
    },
  },

  finish: {
    frame(camera, race, query) {
      standBeside(camera, race.you, race.field.land, courseHeading(race, race.you), tuned(query, { back: -2.6, right: -5.1, up: 1.3, ahead: -2.9, aside: -0.1, high: 1.6, fov: 55 }));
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
    frame(camera, race, query) {
      const { x, z, y, tx, tz, ty, fov } = tuned(query, { x: -26, z: 256, y: 124, tx: 38, ty: 0, tz: 2, fov: 48 });
      camera.position.set(x, y, z);
      camera.lookAt(tx, ty, tz);
      camera.fov = fov;
      camera.updateProjectionMatrix();
    },
    duck: false,
    focus: () => ({ x: 0, y: 14, z: -10 }),
    dress({ race, you, view, hud, camera, query }) {
      view.view.lamp.setSpan(185);
      view.view.shared.uOwnerTint.value = tuned(query, { tint: 0.8 }).tint;
      const boards = gapBoards(race, you, camera, tuned(query, { board: 0.056 }).board);
      boards.face(camera);
      view.scene.add(boards.group);
      view.view.shared.uHazeDensity.value *= 0.25;
      view.scene.fog.density *= 0.25;
      hud.root.classList.add('off');
      showDrawing(race, you);
    },
  },
};
