// Number 7, Quickstep: a teal zero-turn with a wedge nose. Changes line faster than anyone, tips its rider about.
import { Bench } from './parts/bench.js';
import { makeRotaryDeck } from './parts/cutting-deck.js';
import { addExhaust, addSeat, addTailLamps } from './parts/fittings.js';
import { makeGrassBag } from './parts/grass-bag.js';
import { makeWheel } from './parts/wheels.js';

const PAINTS = { main: '#0a8f8c', trim: '#ffe9bd', accent: '#252b2e', bag: '#c7d0bd' };

export default {
  look: { skin: '#a56a44', shirt: '#ffe9bd', overalls: '#0c5f66', hair: '#20140e', hat: 'bonnet', hatColour: '#fff1d8', scarf: '#e2582a', bandColour: '#0a8f8c' },
  build() {
    const b = new Bench(PAINTS);
    b.boxes('accent', [0.08, 0.09, 1.9], [0.32, 0.4, 0.1], [0, 0, 0], 0.02);
    b.box('accent', [0.72, 0.08, 0.1], [0, 0.42, 1.02], [0, 0, 0], 0.03);
    // A flat wedge of a nose between the arms, and high hips round the seat.
    b.slab('paint', [[0.2, 0.44], [0.26, 0.6], [0.7, 0.56], [1.12, 0.46], [1.16, 0.4], [0.6, 0.39]], 0.54, { bevel: 0.05 });
    b.box('trim', [0.12, 0.012, 0.74], [0, 0.638, 0.68], [0.12, 0, 0], 0.005);
    b.rods('dark', [0.08, 0.5, 1.02], [0.08, 0.72, 0.98], 0.012);
    for (const s of [-1, 1]) {
      b.slab('paint', [[-1.0, 0.56], [-0.98, 0.86], [-0.7, 0.98], [-0.2, 0.92], [0.14, 0.7], [0.18, 0.5], [-0.4, 0.46]], 0.3, { at: [s * 0.36, 0, 0], bevel: 0.06 });
      b.box('trim', [0.012, 0.045, 0.66], [s * 0.577, 0.8, -0.46], [0.12, 0, 0], 0.004);
      b.pipe('dark', [[s * 0.3, 0.66, 0.14], [s * 0.33, 0.98, 0.24], [s * 0.3, 1.14, 0.2], [s * 0.12, 1.17, 0.16]], 0.019, 10);
      b.rod('rubber', [s * 0.3, 1.14, 0.2], [s * 0.12, 1.17, 0.16], 0.028, 10);
      b.box('accent', [0.07, 0.2, 0.07], [s * 0.42, 0.36, 1.06], [0, 0, 0], 0.02);
      addExhaust(b, [[s * 0.18, 0.62, -0.96], [s * 0.2, 0.64, -1.08], [s * 0.24, 0.78, -1.14], [s * 0.26, 1.0, -1.16]], 0.036);
    }
    b.box('dark', [0.52, 0.34, 0.36], [0, 0.66, -0.92], [0, 0, 0], 0.05);
    for (let k = 0; k < 6; k++) b.box('steel', [0.5, 0.012, 0.38], [0, 0.54 + k * 0.045, -0.92], [0, 0, 0], 0.004);
    b.lathe('chrome', [[0.16, 0], [0.165, 0.05], [0.12, 0.08], [0.001, 0.085]], { at: [0, 0.83, -0.92] }, 24);
    addSeat(b, [0, 0.9, -0.36], { width: 0.44, back: 0.5 });
    addTailLamps(b, 0.44, 0.72, -1.06);
    b.rods('dark', [0.4, 0.8, -0.95], [0.4, 1.06, -1.1], 0.022);
    const deck = makeRotaryDeck(PAINTS, { width: 1.5, depth: 0.7, spindles: 3, chute: -1 });
    return {
      body: b.weld(),
      noseNumber: { at: [0, 0.74, 1.0], size: 0.34, tip: 0.35 },
      paints: PAINTS,
      wheels: [
        { object: makeWheel(PAINTS, { radius: 0.4, width: 0.34 }), at: [0.68, 0.4, -0.58] },
        { object: makeWheel(PAINTS, { radius: 0.4, width: 0.34 }), at: [-0.68, 0.4, -0.58] },
        { object: makeWheel(PAINTS, { radius: 0.17, width: 0.12, tread: 'plain' }), at: [0.42, 0.17, 1.06], steer: true },
        { object: makeWheel(PAINTS, { radius: 0.17, width: 0.12, tread: 'plain' }), at: [-0.42, 0.17, 1.06], steer: true },
      ],
      deck: { ...deck, at: [0, 0.02, 0.3] },
      hands: { x: 0, y: 1.19, z: 0.16, radius: 0.2, tilt: 0.1 },
      bag: { group: makeGrassBag(PAINTS, [1.0, 0.64, 0.54], 7), at: [0, 1.08, -1.46] },
      driverAt: [0, 0.95, -0.34],
      pennantAt: [0.44, 0.95, -0.98],
      smokeAt: [0.26, 1.1, -1.16],
      backWheels: [[0.68, 0, -0.58], [-0.68, 0, -0.58]],
    };
  },
};
