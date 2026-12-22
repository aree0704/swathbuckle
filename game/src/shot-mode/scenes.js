// Where the camera stands in each of the four pictures, and what is dressed into the scene for it.
import { LaneTags } from '../scenery/lane-tags.js';

const HOOK = ['TALL GRASS IS SLOW.', 'CUT YOUR OWN ROAD.'];

/** Camera numbers can be tried from the address bar while a picture is being composed. */
const tuned = (query, numbers) => Object.fromEntries(Object.entries(numbers).map(([name, value]) => [name, query.has(name) ? Number(query.get(name)) : value]));

/** Stands `back` metres behind and `right` metres beside a kart, looking at a point ahead of it. */
function standBeside(camera, kart, land, heading, { back, right, up, ahead, aside, high, fov }) {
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

const courseHeading = (race, kart) => Math.atan2(race.field.path.dx[kart.step], race.field.path.dz[kart.step]);

export const SCENES = {
  cover: {
    frame(camera, race, query) {
      standBeside(camera, race.you, race.field.land, courseHeading(race, race.you), tuned(query, { back: 6.2, right: 3.4, up: 2.5, ahead: 20, aside: 1.6, high: 2.7, fov: 47 }));
    },
    dress({ race, you, view, hud, field, camera }) {
      const { crop } = field;
      const tags = new LaneTags();
      const plant = (metres, side, more) => {
        const at = race.pointAhead(you.x, you.z, metres, side);
        tags.stand({ ...at, y: field.land.heightAt(at.x, at.z), ...more });
      };
      plant(12, -2.7, { title: 'CUT ON LAP 1', line: `ROAD · ${crop.road} KM/H`, colour: '#3f8f1e', high: 1.75, scale: 0.8 });
      plant(7, 9.2, { title: 'UNCUT', line: `${crop.tall} KM/H · FILLS THE BAG`, colour: '#b67a12', high: 2.2, scale: 0.8 });
      tags.face(camera);
      view.scene.add(tags.group);
      hud.setHook(...HOOK);
    },
  },
};
