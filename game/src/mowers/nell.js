// Number 1, Rusty Nell: a red farmyard lawn tractor. Good at everything, best at nothing.
import { Bench } from './parts/bench.js';
import { makeRotaryDeck } from './parts/cutting-deck.js';
import { addExhaust, addLamp, addSeat, addTailLamps, addVents, makeSteering } from './parts/fittings.js';
import { makeGrassBag } from './parts/grass-bag.js';
import { stickGrass } from './parts/stuck-grass.js';
import { makeWheel } from './parts/wheels.js';

const PAINTS = { main: '#c81d12', trim: '#f4ead0', accent: '#2b2f2c', bag: '#d8c79c' };

export default {
  look: { skin: '#e8b088', shirt: '#f2ead6', overalls: '#35568e', hair: '#8a3b16', hat: 'straw', hatColour: '#dfb35a', scarf: '#c81d12', bandColour: '#a01a12' },
  build() {
    const b = new Bench(PAINTS);
    // Frame, floor plates and a stubby gearbox.
    b.box('dark', [0.34, 0.14, 2.0], [0, 0.42, 0.05], [0, 0, 0], 0.03);
    b.box('dark', [1.0, 0.035, 0.62], [0, 0.5, 0.12], [0, 0, 0], 0.012);
    for (let k = 0; k < 6; k++) b.boxes('steel', [0.24, 0.01, 0.022], [0.36, 0.523, -0.08 + k * 0.08], [0, 0.3, 0], 0.004);
    b.rod('dark', [-0.5, 0.42, -0.55], [0.5, 0.42, -0.55], 0.085, 16);
    // Hood: a long nose with a cream band, side vents and a slatted grille.
    b.slab('paint', [[0.2, 0.56], [0.2, 0.96], [0.42, 1.03], [0.8, 1.0], [1.06, 0.92], [1.12, 0.78], [1.1, 0.56], [0.65, 0.53]], 0.54, { bevel: 0.07 });
    b.box('trim', [0.09, 0.012, 0.74], [0, 1.093, 0.6], [0.05, 0, 0], 0.005);
    b.boxes('trim', [0.008, 0.045, 0.78], [0.274, 0.88, 0.62], [0.03, 0, 0], 0.003);
    for (const side of [-1, 1]) addVents(b, { side, count: 6, at: [0.272, 0.71, 0.62], size: [0.17, 0.026], gap: 0.055, turn: 0.25 });
    b.box('chrome', [0.4, 0.31, 0.06], [0, 0.71, 1.18], [0.02, 0, 0], 0.028);
    for (let k = 0; k < 7; k++) b.box('dark', [0.034, 0.25, 0.03], [-0.15 + k * 0.05, 0.71, 1.202], [0.02, 0, 0], 0.01);
    for (const x of [-0.2, 0.2]) addLamp(b, [x, 0.95, 1.17], 0.07);
    b.ball('brass', 0.032, [0, 1.09, 1.0], [1, 1.3, 1]);
    // Where the hood opens: a gap all round, two catches and the bolts that hold the nose on.
    b.boxes('dark', [0.006, 0.36, 0.007], [0.271, 0.76, 0.98], [0.06, 0, 0], 0.002);
    b.box('dark', [0.53, 0.006, 0.008], [0, 1.056, 0.955], [0.3, 0, 0], 0.002);
    b.boxes('dark', [0.006, 0.007, 0.86], [0.271, 0.575, 0.6], [0, 0, 0], 0.002);
    for (const z of [0.34, 0.86]) {
      b.boxes('rubber', [0.014, 0.1, 0.034], [0.277, 0.585, z], [0, 0, 0], 0.006);
      b.boxes('chrome', [0.018, 0.022, 0.05], [0.279, 0.622, z], [0, 0, 0], 0.006);
    }
    for (const y of [0.62, 0.92]) b.boxes('steel', [0.012, 0.026, 0.026], [0.276, y, 1.05], [0.6, 0, 0], 0.005);
    stickGrass(b, { at: [0, 0.488, 1.2], size: [0.96, 0.08], count: 44, seed: 5, droop: 0.4 });
    for (const s of [-1, 1]) stickGrass(b, { at: [s * 0.56, 0.94, -0.42], size: [0.32, 0.34], count: 22, seed: 8 + s });
    b.box('dark', [1.02, 0.09, 0.1], [0, 0.44, 1.2], [0, 0, 0], 0.035);
    b.boxes('steel', [0.06, 0.05, 0.2], [0.14, 0.44, 1.12]);
    addExhaust(b, [[0.24, 0.78, 0.86], [0.37, 0.8, 0.86], [0.4, 0.98, 0.86], [0.4, 1.36, 0.85]], 0.034);
    b.lathe('chrome', [[0.05, 0], [0.052, 0.24], [0.044, 0.26]], { at: [0.4, 0.98, 0.857] }, 16);
    // Dashboard and body round the seat.
    b.box('paint', [0.5, 0.42, 0.13], [0, 0.74, 0.19], [0.16, 0, 0], 0.05);
    b.box('dark', [0.36, 0.13, 0.03], [0, 0.93, 0.115], [0.55, 0, 0], 0.02);
    for (const x of [-0.09, 0.09]) b.lathe('chrome', [[0.045, 0], [0.047, 0.02], [0.037, 0.024], [0.001, 0.02]], { at: [x, 0.935, 0.095], turn: [-1.05, 0, 0] }, 18);
    b.slab('paint', [[-1.0, 0.5], [-0.98, 0.72], [-0.6, 0.76], [-0.16, 0.7], [-0.1, 0.52], [-0.5, 0.46]], 0.62, { bevel: 0.05 });
    // Wide mudguards that sweep over the back wheels.
    for (const s of [-1, 1]) {
      const fender = [];
      for (let k = 0; k <= 14; k++) { const a = -0.25 + (k / 14) * 2.75; fender.push([-0.55 + Math.cos(a) * 0.5, 0.42 + Math.sin(a) * 0.5]); }
      for (let k = 14; k >= 0; k--) { const a = -0.25 + (k / 14) * 2.75; fender.push([-0.55 + Math.cos(a) * 0.465, 0.42 + Math.sin(a) * 0.465]); }
      b.slab('paint', fender, 0.4, { at: [s * 0.55, 0, 0], bevel: 0.014, curved: false });
      b.box('trim', [0.3, 0.008, 0.2], [s * 0.56, 0.932, -0.56], [0, 0, 0], 0.003);
      b.box('trim', [0.012, 0.03, 0.5], [s * 0.76, 0.92, -0.55], [0, 0, 0], 0.005);
      b.rod('chrome', [s * 0.68, 0.94, -0.35], [s * 0.68, 1.06, -0.4], 0.013);
      b.rod('chrome', [s * 0.68, 0.94, -0.72], [s * 0.68, 1.06, -0.67], 0.013);
      b.rod('chrome', [s * 0.68, 1.06, -0.41], [s * 0.68, 1.06, -0.66], 0.016);
    }
    addSeat(b, [0, 0.98, -0.45]);
    addTailLamps(b, 0.68, 0.72, -1.05);
    b.rod('dark', [0.27, 0.6, -0.06], [0.33, 0.96, -0.12], 0.012);
    b.ball('paint', 0.034, [0.33, 0.98, -0.123]);
    b.rods('dark', [0.44, 0.6, -0.95], [0.44, 1.05, -1.02], 0.022);
    b.box('dark', [0.94, 0.05, 0.05], [0, 1.04, -1.02], [0, 0, 0], 0.015);

    const deck = makeRotaryDeck(PAINTS, { width: 1.36, depth: 0.7, spindles: 2, chute: -1 });
    return {
      body: b.weld(),
      sideNumber: { at: [0.281, 0.735, 0.41], size: 0.3 },
      noseNumber: { at: [0, 0.72, 1.245], size: 0.31 },
      paints: PAINTS,
      wheels: [
        { object: makeWheel(PAINTS, { radius: 0.42, width: 0.32 }), at: [0.57, 0.42, -0.55] },
        { object: makeWheel(PAINTS, { radius: 0.42, width: 0.32 }), at: [-0.57, 0.42, -0.55] },
        { object: makeWheel(PAINTS, { radius: 0.27, width: 0.18, tread: 'ribs' }), at: [0.48, 0.27, 0.84], steer: true },
        { object: makeWheel(PAINTS, { radius: 0.27, width: 0.18, tread: 'ribs' }), at: [-0.48, 0.27, 0.84], steer: true },
      ],
      deck: { ...deck, at: [0, 0.03, 0.2] },
      steering: makeSteering(PAINTS, { at: [0, 1.2, 0.02], radius: 0.18, column: 0.34 }),
      bag: { group: makeGrassBag(PAINTS, [1.02, 0.7, 0.62], 1), at: [0, 1.04, -1.4] },
      driverAt: [0, 1.03, -0.42],
      pennantAt: [-0.62, 0.9, -0.98],
      smokeAt: [0.4, 1.45, 0.85],
      backWheels: [[0.57, 0, -0.55], [-0.57, 0, -0.55]],
    };
  },
};
