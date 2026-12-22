// Wild flowers that stand in the crop and carpet the land beside the course.
import { makeRandom } from '../maths/random.js';
import { EAR, HEART, PETAL, PlantBuilder } from './plant-builder.js';

const FLOWERS = {
  poppy(plant, random, close) {
    for (let i = 0; i < (close ? 2 : 1); i++) {
      const turn = random.range(0, 6.28);
      const lean = random.range(0.03, 0.1);
      const height = random.range(0.82, 1);
      stem(plant, turn, lean, height, close);
      plant.bloom({ x: Math.cos(turn) * lean, y: height, z: Math.sin(turn) * lean, facing: [Math.cos(turn) * 0.6, 0.85, Math.sin(turn) * 0.6], petals: close ? 5 : 3, reach: 0.078, width: 0.082, heart: close ? 0.02 : 0, cup: 0.55, random: random() });
    }
  },
  cornflower(plant, random, close) {
    for (let i = 0; i < 2; i++) {
      const turn = random.range(0, 6.28);
      const height = random.range(0.8, 1);
      stem(plant, turn, 0.07, height, close);
      plant.bloom({ x: Math.cos(turn) * 0.07, y: height, z: Math.sin(turn) * 0.07, facing: [Math.cos(turn) * 0.4, 0.9, Math.sin(turn) * 0.4], petals: close ? 9 : 4, reach: 0.055, width: close ? 0.022 : 0.05, heart: close ? 0.014 : 0, cup: 0.5, random: random(), heartKind: PETAL });
    }
  },
  daisy(plant, random, close) {
    for (let i = 0; i < 2; i++) {
      const turn = random.range(0, 6.28);
      const height = random.range(0.7, 1);
      stem(plant, turn, 0.06, height, close);
      plant.bloom({ x: Math.cos(turn) * 0.06, y: height, z: Math.sin(turn) * 0.06, facing: [Math.cos(turn) * 0.4, 1, Math.sin(turn) * 0.4], petals: close ? 11 : 5, reach: 0.05, width: close ? 0.016 : 0.036, heart: 0.017, cup: 0.12, random: random() });
    }
  },
  clover(plant, random, close) {
    const turn = random.range(0, 6.28);
    stem(plant, turn, 0.05, 0.94, close);
    plant.ear({ x: Math.cos(turn) * 0.05, y: 0.9, z: Math.sin(turn) * 0.05, tilt: 0.1, length: 0.1, width: 0.052, kind: PETAL, rings: close ? 4 : 2 });
  },
  lavender(plant, random, close) {
    for (let i = 0; i < (close ? 6 : 3); i++) {
      const turn = i * 1.05 + random();
      const lean = random.range(0.04, 0.15);
      stem(plant, turn, lean, 0.66, close);
      plant.ear({ x: Math.cos(turn) * lean, y: 0.6, z: Math.sin(turn) * lean, turn, tilt: 0.2, length: 0.36, width: close ? 0.034 : 0.05, kind: PETAL, rings: close ? 5 : 2 });
    }
  },
  foxglove(plant, random, close) {
    stem(plant, 1, 0.05, 1, close);
    for (let k = 0; k < (close ? 9 : 4); k++) plant.ribbon({ x: 0.03, z: 0.04, y: 0.5 + k * (close ? 0.052 : 0.12), turn: k * 2.2, lean: 0.07, height: 0.03, width: 0.03, steps: 1, taper: 0.2, kind: PETAL });
  },
  iris(plant, random, close) {
    stem(plant, 1, 0.04, 0.95, close);
    plant.bloom({ x: 0.02, y: 0.95, z: 0.03, facing: [0.2, 1, 0.3], petals: 6, reach: 0.09, width: 0.05, heart: 0, cup: 0.5 });
  },
};
FLOWERS.buttercup = FLOWERS.daisy;

function stem(plant, turn, lean, height, close) {
  plant.ribbon({ turn, lean, height, width: close ? 0.0045 : 0.009, steps: close ? 2 : 1, taper: 0.3, shade: 0.8 });
}

export function flowerShape(name, distance) {
  const plant = new PlantBuilder();
  FLOWERS[name](plant, makeRandom(name.length * 31 + 3), distance === 'close');
  return plant.build();
}

export const FLOWER_HEART = { poppy: '#1b1512', cornflower: '#7d2fb0', daisy: '#f2b81c', buttercup: '#e09a10', clover: '#8d2150', lavender: '#5b3fa8', foxglove: '#7c2f72', iris: '#c07b10' };
export const FLOWER_KINDS = { EAR, HEART };
