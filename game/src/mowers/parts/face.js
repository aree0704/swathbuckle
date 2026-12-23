// The driver's face: eyes you can see from the next lane, brows that move, and a mouth for every mood of a race.
import * as THREE from 'three';
import { Bench } from './bench.js';
import { HATS } from './hats.js';

// How far each brow tips inwards and rises, and which mouth is worn.
const MOODS = {
  drive: { tip: 0.2, lift: 0, mouth: 'smile' },
  grit: { tip: 0.5, lift: -0.012, mouth: 'teeth' },
  shout: { tip: -0.45, lift: 0.024, mouth: 'open' },
  cheer: { tip: -0.2, lift: 0.02, mouth: 'open' },
};

/** Returns {head, setMood}. The centre of the head is the origin, the nose points along +z. */
export function makeFace(look, paints, cloth) {
  const head = new THREE.Group();
  const shape = (build) => {
    const bench = new Bench(paints);
    Object.assign(bench.materials, cloth);
    build(bench);
    return bench.weld();
  };

  head.add(shape((b) => {
    b.ball('skin', 0.138, [0, 0.015, 0], [0.98, 1.08, 1]);
    b.ball('skin', 0.088, [0, -0.062, 0.045], [1.05, 0.72, 0.95]);
    b.ball('nose', 0.034, [0, 0, 0.142], [0.95, 0.9, 1]);
    for (const x of [-1, 1]) {
      b.ball('skin', 0.036, [x * 0.134, 0.005, -0.005], [0.5, 1, 0.8]);
      b.ball('nose', 0.03, [x * 0.082, -0.03, 0.104], [1, 0.75, 0.4], [0, x * 0.6, 0]);
      b.ball('white', 0.036, [x * 0.052, 0.044, 0.108], [0.9, 1.15, 0.55]);
      b.ball('pupil', 0.019, [x * 0.048, 0.041, 0.126], [0.95, 1.15, 0.45]);
      b.ball('white', 0.006, [x * 0.048 + 0.007, 0.052, 0.134]);
    }
    b.ball('hair', 0.142, [0, 0.038, -0.026], [1.02, 1.06, 0.97]);
    if (look.moustache) for (const x of [-1, 1]) b.ball('hair', 0.036, [x * 0.034, -0.034, 0.128], [1.35, 0.55, 0.55], [0, x * 0.35, x * -0.35]);
    HATS[look.hat](b, look);
  }));

  const brows = [-1, 1].map((side) => {
    const brow = shape((b) => b.box('hair', [0.066, 0.018, 0.022], [0, 0, 0], [0, side * 0.35, 0], 0.008));
    brow.position.set(side * 0.054, 0.094, 0.126);
    head.add(brow);
    return { brow, side };
  });

  const mouths = {
    smile: shape((b) => b.pipe('pupil', [[-0.042, -0.062, 0.116], [-0.02, -0.078, 0.127], [0.02, -0.078, 0.127], [0.042, -0.06, 0.116]], 0.0062, 6)),
    teeth: shape((b) => {
      b.ball('pupil', 0.05, [0, -0.068, 0.1], [1.15, 0.62, 0.68]);
      b.ball('white', 0.046, [0, -0.062, 0.104], [1.12, 0.4, 0.7]);
    }),
    open: shape((b) => {
      b.ball('pupil', 0.042, [0, -0.08, 0.106], [1, 1.05, 0.55]);
      b.box('white', [0.056, 0.012, 0.012], [0, -0.052, 0.124], [0.1, 0, 0], 0.004);
      b.ball('nose', 0.022, [0, -0.1, 0.115], [1.1, 0.6, 0.5]);
    }),
  };
  for (const mouth of Object.values(mouths)) head.add(mouth);

  const setMood = (name) => {
    const mood = MOODS[name];
    for (const { brow, side } of brows) {
      brow.rotation.z = side * mood.tip;
      brow.position.y = 0.094 + mood.lift;
    }
    for (const [each, mouth] of Object.entries(mouths)) mouth.visible = each === mood.mouth;
  };
  setMood('drive');
  return { head, setMood };
}
