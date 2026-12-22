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
      standBeside(camera, race.you, race.field.land, courseHeading(race, race.you), tuned(query, { back: 12.5, right: -5.2, up: 3.9, ahead: 14, aside: 0, high: 0.9, fov: 46 }));
    },
    duck: false,
    dress({ hud }) {
      hud.setHook('', 'NOT ONE BLADE IS CUT.');
    },
  },

  finish: {
    frame(camera, race, query) {
      standBeside(camera, race.you, race.field.land, courseHeading(race, race.you), tuned(query, { back: 8.6, right: -5.2, up: 1.6, ahead: -2.6, aside: 1.1, high: 1.75, fov: 48 }));
    },
    duck: false,
    dress({ race, you, hud }) {
      const second = race.order[1];
      new BigWord(hud.root).show('FINISH 1ST', 99, '#ffc62e');
      hud.messages.say(`${secondsBetween(you, second).toFixed(2)} s ahead of ${second.mower.name}`, '#fff8e6', 99);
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

  above: {
    frame(camera, race, query) {
      const { x, z, y, tx, tz, ty, fov } = tuned(query, { x: 52, z: 236, y: 156, tx: 46, ty: 2, tz: 4, fov: 50 });
      camera.position.set(x, y, z);
      camera.lookAt(tx, ty, tz);
      camera.fov = fov;
      camera.updateProjectionMatrix();
    },
    duck: false,
    dress({ race, you, view, hud }) {
      view.view.shared.uOwnerTint.value = 1;
      view.view.shared.uHazeDensity.value *= 0.25;
      view.scene.fog.density *= 0.25;
      hud.root.classList.add('off');
      showDrawing(race, you);
    },
  },
};
