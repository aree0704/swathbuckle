// Where the camera stands in each of the four pictures, and what is dressed into the scene for it.
import { courseHeading, standBeside } from '../camera/show-camera.js';
import { BigWord } from '../hud/big-word.js';
import { secondsBetween } from '../race/places.js';
import { LaneTags } from '../scenery/lane-tags.js';
import { showDrawing } from '../screens/field-drawing.js';

const HOOK = ['TALL GRASS IS SLOW.', 'CUT YOUR OWN ROAD.'];

/** Camera numbers can be tried from the address bar while a picture is being composed. */
const tuned = (query, numbers) => Object.fromEntries(Object.entries(numbers).map(([name, value]) => [name, query.has(name) ? Number(query.get(name)) : value]));

export const SCENES = {
  cover: {
    frame(camera, race, query) {
      standBeside(camera, race.you, race.field.land, courseHeading(race, race.you), tuned(query, { back: 6.2, right: 3.4, up: 2.5, ahead: 20, aside: 0.6, high: 2.7, fov: 47 }));
    },
    dress({ race, you, view, hud, field, camera }) {
      const { crop } = field;
      const tags = new LaneTags();
      const plant = (metres, side, more) => {
        const at = race.pointAhead(you.x, you.z, metres, side);
        tags.stand({ ...at, y: field.land.heightAt(at.x, at.z), ...more });
      };
      plant(12.5, -4.2, { title: 'CUT ON LAP 1', line: `ROAD · ${crop.road} KM/H`, colour: '#3f8f1e', high: 0.9, scale: 1.35 });
      plant(12, 5.9, { title: 'UNCUT', line: `${crop.tall} KM/H · FILLS THE BAG`, colour: '#b67a12', high: 1.5, scale: 1.35 });
      tags.face(camera);
      view.scene.add(tags.group);
      hud.setHook(...HOOK);
    },
  },

  grid: {
    frame(camera, race, query) {
      standBeside(camera, race.you, race.field.land, courseHeading(race, race.you), tuned(query, { back: 8.5, right: -5.6, up: 3.9, ahead: 16, aside: 1.2, high: 1.4, fov: 50 }));
    },
    duck: false,
    dress({ hud }) {
      hud.setHook('NOTHING IS CUT YET.', 'THE FIRST LANE IS YOURS.');
    },
  },

  finish: {
    frame(camera, race, query) {
      standBeside(camera, race.you, race.field.land, courseHeading(race, race.you), tuned(query, { back: -8.4, right: -4.2, up: 1.5, ahead: -6, aside: 1.6, high: 1.7, fov: 50 }));
    },
    duck: false,
    dress({ race, you, view, hud }) {
      const second = race.order[1];
      new BigWord(hud.root).show('FINISH 1ST', 99, '#ffc62e');
      hud.messages.say(`${secondsBetween(you, second).toFixed(2)} s ahead of ${second.mower.name}`, '#fff8e6', 99);
      hud.root.classList.add('at-the-line');
      view.effects.confetti(you.x, you.y + 2.4, you.z, 420, 15);
      for (let i = 0; i < 24; i++) view.effects.step({ x: you.x, y: you.y, z: you.z }, i / 60, 1 / 60, innerHeight);
    },
  },

  above: {
    frame(camera, race, query) {
      const { x, z, y, tx, tz, ty, fov } = tuned(query, { x: 40, z: 236, y: 178, tx: 34, ty: 6, tz: 6, fov: 44 });
      camera.position.set(x, y, z);
      camera.lookAt(tx, ty, tz);
      camera.fov = fov;
      camera.updateProjectionMatrix();
    },
    duck: false,
    dress({ race, you, view, hud }) {
      view.view.shared.uOwnerTint.value = 1;
      hud.root.classList.add('off');
      showDrawing(race, you);
    },
  },
};
