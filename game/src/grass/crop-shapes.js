// The shape of one tuft of each crop, close up and far away.
import { makeRandom } from '../maths/random.js';
import { EAR, HEART, PETAL, PlantBuilder } from './plant-builder.js';

const TURN = Math.PI * 2;
// How far up the spike each ring of buds sits, and how far its buds stand out.
const LAVENDER_WHORLS = [[0, 0.026], [0.062, 0.031], [0.1, 0.03], [0.137, 0.026], [0.172, 0.021], [0.204, 0.013]];

const CLOSE_SHAPES = {
  grass(plant, random) {
    for (let i = 0; i < 6; i++) {
      const turn = (i / 6) * TURN + random.range(-0.5, 0.5);
      const r = random.range(0.02, 0.13);
      plant.ribbon({ x: Math.cos(turn) * r, z: Math.sin(turn) * r, turn, lean: random.range(0.08, 0.34), height: random.range(0.55, 0.92), width: random.range(0.010, 0.017), steps: 3, droop: random.range(0, 0.28), random: random() });
    }
    for (let i = 0; i < 3; i++) {
      const turn = random.range(0, TURN);
      const x = random.range(-0.1, 0.1);
      const z = random.range(-0.1, 0.1);
      const lean = random.range(0.03, 0.13);
      const seed = random();
      const height = random.range(0.8, 0.98);
      plant.ribbon({ x, z, turn, lean, height, width: 0.0052, steps: 2, taper: 0.3, random: seed });
      const hx = x + Math.cos(turn) * lean;
      const hz = z + Math.sin(turn) * lean;
      for (let k = 0; k < 5; k++) {
        const a = turn + k * 2.4;
        plant.ribbon({ x: hx, z: hz, y: height - 0.17 + k * 0.035, turn: a, lean: 0.035, height: 0.085, width: 0.011, steps: 2, bulge: 0.8, random: seed, kind: EAR, shade: 0.82 + k * 0.05 });
      }
    }
  },
  wheat(plant, random) {
    for (let i = 0; i < 4; i++) {
      const turn = random.range(0, TURN);
      const x = random.range(-0.12, 0.12);
      const z = random.range(-0.12, 0.12);
      const lean = random.range(0.02, 0.1);
      const height = random.range(0.74, 0.88);
      const seed = random();
      plant.ribbon({ x, z, turn, lean, height, width: 0.006, steps: 2, taper: 0.2, random: seed });
      plant.ribbon({ x, z, y: 0.2, turn: turn + 2, lean: 0.17, height: 0.42, width: 0.01, steps: 2, droop: 0.3, random: seed });
      const top = { x: x + Math.cos(turn) * lean, y: height - 0.02, z: z + Math.sin(turn) * lean, turn, tilt: random.range(0.15, 0.5) };
      const tip = plant.ear({ ...top, length: 0.13, width: 0.018, random: seed });
      for (let k = 0; k < 4; k++) plant.ribbon({ x: (top.x + tip.x) / 2, y: (top.y + tip.y) / 2, z: (top.z + tip.z) / 2, turn: turn + k * 1.6, lean: 0.045, height: 0.12, width: 0.0028, steps: 1, random: seed, kind: EAR });
    }
  },
  barley(plant, random) {
    for (let i = 0; i < 4; i++) {
      const turn = random.range(-0.7, 0.9);
      const x = random.range(-0.12, 0.12);
      const z = random.range(-0.12, 0.12);
      const lean = random.range(0.08, 0.17);
      const height = random.range(0.72, 0.86);
      const seed = random();
      plant.ribbon({ x, z, turn, lean, height, width: 0.006, steps: 3, taper: 0.2, random: seed });
      plant.ribbon({ x, z, y: 0.15, turn: turn + 2.4, lean: 0.15, height: 0.4, width: 0.01, steps: 2, droop: 0.3, random: seed });
      const top = { x: x + Math.cos(turn) * lean, y: height - 0.03, z: z + Math.sin(turn) * lean, turn, tilt: random.range(0.6, 1.1) };
      plant.ear({ ...top, length: 0.12, width: 0.013, random: seed });
      for (let k = 0; k < 6; k++) plant.ribbon({ x: top.x, y: top.y + k * 0.012, z: top.z, turn: turn + (k - 2.5) * 0.2, lean: 0.2, height: 0.15, width: 0.0026, steps: 2, droop: 0.4, random: seed, kind: EAR });
    }
  },
  sunflower(plant, random) {
    const turn = random.range(0, TURN);
    plant.ribbon({ turn, lean: 0.05, height: 0.9, width: 0.012, steps: 3, taper: 0.25, random: random() });
    plant.ribbon({ turn: turn + 1.6, lean: 0.05, height: 0.9, width: 0.012, steps: 3, taper: 0.25, random: random() });
    for (let i = 0; i < 6; i++) plant.ribbon({ y: 0.16 + i * 0.105, turn: turn + i * 2.3, lean: 0.24, height: 0.1, width: 0.052, steps: 3, droop: 0.9, bulge: 0.5, random: random() });
    plant.bloom({ x: Math.cos(turn) * 0.05, y: 0.9, z: Math.sin(turn) * 0.05, facing: [0.55, 0.42, 0.75], petals: 14, reach: 0.115, width: 0.034, heart: 0.052, cup: 0.12, random: random() });
  },
  maize(plant, random) {
    const turn = random.range(0, TURN);
    plant.ribbon({ turn, lean: 0.03, height: 0.93, width: 0.013, steps: 3, taper: 0.5, random: random() });
    plant.ribbon({ turn: turn + 1.6, lean: 0.03, height: 0.93, width: 0.013, steps: 3, taper: 0.5, random: random() });
    for (let i = 0; i < 9; i++) plant.ribbon({ y: 0.1 + i * 0.078, turn: turn + i * 2.75 + random.range(-0.3, 0.3), lean: random.range(0.16, 0.25), height: 0.24, width: 0.019, steps: 4, droop: 0.75, bulge: 0.4, random: random() });
    plant.ear({ x: Math.cos(turn) * 0.03, y: 0.44, z: Math.sin(turn) * 0.03, turn, tilt: 0.4, length: 0.14, width: 0.024, kind: PETAL });
    for (let k = 0; k < 6; k++) plant.ribbon({ y: 0.9, turn: k * 1.05, lean: 0.055, height: 0.13, width: 0.005, steps: 2, kind: EAR, random: random() });
  },
  reed(plant, random) {
    for (let i = 0; i < 5; i++) {
      const turn = random.range(0, TURN);
      plant.ribbon({ x: random.range(-0.1, 0.1), z: random.range(-0.1, 0.1), turn, lean: random.range(0.05, 0.26), height: random.range(0.62, 0.96), width: 0.011, steps: 3, droop: random.range(0, 0.25), random: random() });
    }
    for (let i = 0; i < 2; i++) {
      const x = random.range(-0.08, 0.08);
      const z = random.range(-0.08, 0.08);
      const seed = random();
      plant.ribbon({ x, z, turn: 1, lean: 0.03, height: 0.86, width: 0.005, steps: 2, taper: 0.3, random: seed });
      plant.ear({ x: x + 0.016, y: 0.78, z: z + 0.02, tilt: 0.05, length: 0.14, width: 0.018, kind: HEART, random: seed });
    }
  },
  clover(plant, random) {
    for (let i = 0; i < 9; i++) {
      const turn = random.range(0, TURN);
      const r = random.range(0.02, 0.2);
      const x = Math.cos(turn) * r;
      const z = Math.sin(turn) * r;
      const height = random.range(0.4, 0.9);
      plant.ribbon({ x, z, turn, lean: 0.05, height, width: 0.004, steps: 1, taper: 0.4, random: random() });
      plant.bloom({ x: x + Math.cos(turn) * 0.05, y: height, z: z + Math.sin(turn) * 0.05, facing: [Math.cos(turn) * 0.3, 1, Math.sin(turn) * 0.3], petals: 3, reach: 0.085, width: 0.055, heart: 0, cup: 0.15, petalKind: 0, random: random() });
    }
  },
  lavender(plant, random) {
    // Narrow leaves at the foot: they are also what is left as stubble.
    for (let i = 0; i < 4; i++) plant.ribbon({ turn: i * 1.7, lean: random.range(0.08, 0.16), height: random.range(0.34, 0.5), width: 0.011, steps: 2, random: random(), shade: 0.75 });
    for (let i = 0; i < 7; i++) {
      const turn = (i / 7) * TURN + random.range(-0.4, 0.4);
      const lean = random.range(0.05, 0.2);
      const height = random.range(0.6, 0.78);
      const seed = random();
      const r = random.range(0.02, 0.1);
      const [ox, oz] = [Math.cos(turn), Math.sin(turn)];
      plant.ribbon({ x: ox * r, z: oz * r, turn, lean, height: height + 0.1, width: 0.0045, steps: 2, taper: 0.4, random: seed, kind: HEART });
      // Whorls of small blunt buds with air between them, the lowest one set apart, the last a mere point.
      LAVENDER_WHORLS.forEach(([up, wide], k) => {
        const out = r + lean * (1 + up * 0.5);
        for (let b = 0; b < 4; b++) plant.ribbon({ x: ox * out, z: oz * out, y: height - 0.06 + up, turn: turn + b * 1.571 + k * 0.785, lean: wide, height: 0.036, width: wide * 0.52, taper: 0.5, steps: 1, random: seed + k * 0.13, kind: EAR, shade: 0.7 + k * 0.05 + (b % 2) * 0.16 });
      });
    }
  },
  fern(plant, random) {
    for (let i = 0; i < 6; i++) {
      const turn = (i / 6) * TURN + random.range(-0.3, 0.3);
      const seed = random();
      const height = random.range(0.72, 1);
      plant.ribbon({ turn, lean: 0.24, height, width: 0.006, steps: 3, droop: 0.32, random: seed });
      for (let k = 1; k < 8; k++) {
        const t = k / 8;
        const out = 0.24 * t * t + 0.256 * t * t * t;
        const y = height * (t - 0.22 * t * t * t);
        for (const side of [-1, 1]) plant.ribbon({ x: Math.cos(turn) * out, z: Math.sin(turn) * out, y, turn: turn + side * 1.25, lean: 0.17 * (1.05 - t), height: 0.05, width: 0.02 * (1.1 - t), steps: 1, random: seed, shade: 0.9 + t * 0.2 });
      }
    }
  },
};

const FAR_SHAPES = {
  grass: (plant, random) => tallTuft(plant, random, 4, 0.017, 0.2),
  wheat: (plant, random) => tallTuft(plant, random, 3, 0.012, 0.1),
  barley: (plant, random) => tallTuft(plant, random, 3, 0.012, 0.2),
  reed: (plant, random) => tallTuft(plant, random, 4, 0.016, 0.16),
  lavender: (plant, random) => tallTuft(plant, random, 4, 0.022, 0.16, 0.5),
  fern: (plant, random) => tallTuft(plant, random, 4, 0.05, 0.3),
  clover: (plant, random) => tallTuft(plant, random, 4, 0.05, 0.16),
  maize(plant, random) {
    for (let i = 0; i < 4; i++) plant.ribbon({ y: i * 0.2, turn: i * 2.3 + random(), lean: 0.24, height: 0.36, width: 0.03, steps: 2, droop: 0.5, random: random() });
    plant.ribbon({ y: 0.8, turn: 1, lean: 0.04, height: 0.22, width: 0.022, steps: 1, kind: EAR });
  },
  sunflower(plant, random) {
    for (let i = 0; i < 3; i++) plant.ribbon({ y: i * 0.24, turn: i * 2.3 + random(), lean: 0.22, height: 0.3, width: 0.06, steps: 2, droop: 0.6, random: random() });
    plant.bloom({ x: 0, y: 0.92, z: 0, facing: [0.55, 0.42, 0.75], petals: 6, reach: 0.12, width: 0.075, heart: 0.052, cup: 0.12 });
  },
};

function tallTuft(plant, random, blades, width, lean, headShare = 0.28) {
  for (let i = 0; i < blades; i++) {
    const turn = (i / blades) * TURN + random.range(-0.5, 0.5);
    const height = random.range(0.78, 1);
    const seed = random();
    plant.ribbon({ x: Math.cos(turn) * 0.06, z: Math.sin(turn) * 0.06, turn, lean: lean * random.range(0.4, 1), height: height * (1 - headShare * 0.7), width, steps: 2, taper: 0.7, random: seed });
    plant.ribbon({ x: Math.cos(turn) * (0.06 + lean * 0.4), z: Math.sin(turn) * (0.06 + lean * 0.4), y: height * (1 - headShare), turn, lean: 0.05, height: height * headShare, width: width * 1.25, steps: 2, bulge: 0.6, random: seed, kind: EAR });
  }
}

/** The tuft geometry for a crop: `close` within a few dozen metres, `far` beyond. */
export function cropShape(name, distance) {
  const plant = new PlantBuilder();
  const table = distance === 'close' ? CLOSE_SHAPES : FAR_SHAPES;
  table[name](plant, makeRandom(name.length * 97 + 5));
  return plant.build();
}

/** Short pasture outside the course: a low tuft of plain leaves. */
export function pastureShape(distance) {
  const plant = new PlantBuilder();
  const random = makeRandom(77);
  const blades = distance === 'close' ? 7 : 4;
  for (let i = 0; i < blades; i++) {
    const turn = (i / blades) * TURN + random.range(-0.4, 0.4);
    plant.ribbon({ x: Math.cos(turn) * 0.07, z: Math.sin(turn) * 0.07, turn, lean: random.range(0.06, 0.2), height: random.range(0.6, 1), width: distance === 'close' ? 0.011 : 0.022, steps: 2, droop: random.range(0, 0.3), random: random() });
  }
  return plant.build();
}
