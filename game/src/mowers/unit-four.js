// Number 4, Unit Four: a white robot mower that did not ask for a rider. Turns on a coin, small bag.
import * as THREE from 'three';
import { Bench } from './parts/bench.js';
import { makeRotaryDeck } from './parts/cutting-deck.js';
import { spring } from './parts/fittings.js';
import { makeGrassBag } from './parts/grass-bag.js';
import { makeWheel } from './parts/wheels.js';

const PAINTS = { main: '#eef0ec', trim: '#2c3136', accent: '#38b6d8', bag: '#b9c2c4' };

export default {
  look: { skin: '#c98d62', shirt: '#38b6d8', overalls: '#3b4148', hair: '#c8641e', hat: 'beanie', hatColour: '#e2582a', scarf: '#f5f2e6', bandColour: '#f5f2e6' },
  build() {
    const b = new Bench(PAINTS);
    const flat = { scale: [0.86, 1, 1.18] };
    b.lathe('paint', [[0.001, 0.63], [0.3, 0.62], [0.56, 0.55], [0.76, 0.42], [0.83, 0.28], [0.82, 0.22]].reverse(), { at: [0, 0, 0.08], ...flat }, 44);
    b.lathe('dark', [[0.7, 0.12], [0.84, 0.16], [0.86, 0.22], [0.84, 0.26]], { at: [0, 0, 0.08], ...flat }, 44);
    b.lathe('accent', [[0.795, 0.33], [0.803, 0.345], [0.79, 0.362]], { at: [0, 0, 0.08], ...flat }, 44);
    b.lathe('trim', [[0.001, 0.655], [0.24, 0.65], [0.3, 0.62]].reverse(), { at: [0, 0, 0.08], ...flat }, 36);
    // A face at the front: two round eyes behind a dark visor, and two feelers.
    b.ball('dark', 0.3, [0, 0.44, 0.86], [1.25, 0.42, 0.5], [-0.35, 0, 0]);
    for (const x of [-0.16, 0.16]) {
      b.ball('lamp', 0.055, [x, 0.47, 0.995], [1, 1.1, 0.5], [-0.35, 0, 0]);
      b.pipe('steel', [[x * 1.7, 0.56, 0.74], [x * 2.2, 0.82, 0.82], [x * 2.6, 0.98, 0.98]], 0.01, 6);
      b.ball('redLamp', 0.03, [x * 2.6, 0.99, 0.985]);
    }
    b.box('redLamp', [0.17, 0.05, 0.05], [0, 0.64, 0.46], [0.2, 0, 0], 0.02);
    for (let k = 0; k < 4; k++) b.box('dark', [0.3, 0.012, 0.03], [0, 0.61 - k * 0.02, -0.42 - k * 0.07], [0.35, 0, 0], 0.005);
    // A saddle strapped on, with handlebars instead of a wheel.
    b.box('seat', [0.42, 0.14, 0.56], [0, 0.86, -0.2], [-0.05, 0, 0], 0.065);
    b.box('seat', [0.4, 0.28, 0.1], [0, 1.0, -0.47], [-0.25, 0, 0], 0.045);
    for (const sx of [-0.12, 0.12]) for (const sz of [-0.34, -0.06]) spring(b, [sx, 0.64, sz], 0.15);
    for (const z of [-0.3, 0]) b.pipe('wood', [[-0.42, 0.52, z], [-0.24, 0.9, z], [0, 0.94, z], [0.24, 0.9, z], [0.42, 0.52, z]], 0.014, 6);
    b.rod('dark', [0, 0.64, 0.3], [0, 1.12, 0.14], 0.026);
    b.pipe('chrome', [[-0.3, 1.16, 0.0], [-0.2, 1.17, 0.1], [0, 1.12, 0.14], [0.2, 1.17, 0.1], [0.3, 1.16, 0.0]], 0.018, 10);
    b.rods('rubber', [0.2, 1.168, 0.095], [0.3, 1.16, 0.0], 0.026);
    b.rods('steel', [0.3, 0.55, -0.7], [0.36, 0.98, -0.94], 0.02);
    b.box('steel', [0.76, 0.04, 0.04], [0, 0.98, -0.95], [0, 0, 0], 0.012);
    const deck = makeRotaryDeck(PAINTS, { width: 1.1, depth: 0.7, spindles: 1, chute: 0, colour: 'dark' });
    deck.group.scale.set(1, 0.5, 1);
    return {
      body: b.weld(),
      noseNumber: { at: [0, 0.69, 0.68], size: 0.3, tip: 0.5 },
      paints: PAINTS,
      wheels: [
        { object: makeWheel(PAINTS, { radius: 0.39, width: 0.2, rim: 'accent' }), at: [0.78, 0.39, -0.32] },
        { object: makeWheel(PAINTS, { radius: 0.39, width: 0.2, rim: 'accent' }), at: [-0.78, 0.39, -0.32] },
        { object: makeWheel(PAINTS, { radius: 0.15, width: 0.1, rim: 'accent', tread: 'plain' }), at: [0.42, 0.15, 0.82], steer: true },
        { object: makeWheel(PAINTS, { radius: 0.15, width: 0.1, rim: 'accent', tread: 'plain' }), at: [-0.42, 0.15, 0.82], steer: true },
      ],
      deck: { ...deck, at: [0, 0, 0.15], chuteAt: [0.8, 0.2, 0] },
      hands: { x: 0, y: 1.19, z: 0.02, radius: 0.27, tilt: 0.1 },
      bag: { group: makeGrassBag(PAINTS, [0.84, 0.54, 0.5], 4), at: [0, 0.99, -1.24] },
      driverAt: [0, 0.94, -0.18],
      pennantAt: [0.36, 0.8, -0.92],
      smokeAt: null,
      backWheels: [[0.78, 0, -0.32], [-0.78, 0, -0.32]],
      spinners: [spinningBeacon(PAINTS)],
    };
  },
};

function spinningBeacon(paints) {
  const b = new Bench(paints);
  b.box('chrome', [0.1, 0.012, 0.02], [0, 0, 0], [0, 0, 0], 0.004);
  const object = b.weld();
  object.position.copy(new THREE.Vector3(0, 0.69, 0.46));
  return { object, axis: 'y', rate: 5 };
}
