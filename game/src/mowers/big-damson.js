// Number 8, Big Damson: a tiny purple vintage tractor with an engine it should not have. Slow to turn, hard to pass.
import * as THREE from 'three';
import { Bench } from './parts/bench.js';
import { makeRotaryDeck } from './parts/cutting-deck.js';
import { addExhaust, addLamp, addSeat, addTailLamps, makeSteering } from './parts/fittings.js';
import { makeGrassBag } from './parts/grass-bag.js';
import { makeWheel } from './parts/wheels.js';

const PAINTS = { main: '#5a22a8', trim: '#f3d36a', accent: '#2b2733', bag: '#cfc3b0' };

export default {
  look: { skin: '#e2a884', shirt: '#f3d36a', overalls: '#3f1d74', hair: '#e8e2d6', moustache: true, hat: 'keeper', hatColour: '#ead9a8', scarf: '#f3d36a', bandColour: '#5a22a8' },
  build() {
    const b = new Bench(PAINTS);
    b.box('accent', [0.24, 0.18, 1.9], [0, 0.52, 0.12], [0, 0, 0], 0.04);
    // Narrow vintage nose over an exposed engine.
    b.slab('paint', [[0.18, 0.9], [0.18, 1.1], [0.6, 1.13], [1.02, 1.08], [1.1, 0.98], [1.08, 0.86], [0.6, 0.88]], 0.34, { bevel: 0.06 });
    b.box('trim', [0.36, 0.5, 0.05], [0, 0.82, 1.12], [0.03, 0, 0], 0.024);
    for (let k = 0; k < 6; k++) b.box('dark', [0.3, 0.03, 0.03], [0, 0.64 + k * 0.068, 1.142], [0, 0, 0], 0.008);
    b.lathe('brass', [[0.035, 0], [0.045, 0.02], [0.03, 0.05], [0.001, 0.055]], { at: [0, 1.17, 1.02] }, 14);
    b.box('steel', [0.3, 0.3, 0.72], [0, 0.72, 0.58], [0, 0, 0], 0.03);
    for (const s of [-1, 1]) {
      for (let k = 0; k < 4; k++) {
        const z = 0.32 + k * 0.17;
        b.box('steel', [0.13, 0.12, 0.12], [s * 0.19, 0.84, z], [0, 0, s * 0.5], 0.02);
        b.pipe('chrome', [[s * 0.23, 0.8, z], [s * 0.34, 0.78, z - 0.02], [s * 0.38, 0.68, z - 0.1], [s * 0.39, 0.6, z - 0.24]], 0.026, 10);
      }
      b.pipe('chrome', [[s * 0.39, 0.6, 0.74], [s * 0.39, 0.58, 0.2], [s * 0.41, 0.6, 0.0]], 0.042, 12);
      addLamp(b, [s * 0.29, 0.98, 1.0], 0.085, 'brass');
      b.rod('dark', [s * 0.14, 0.94, 0.96], [s * 0.27, 0.96, 0.94], 0.014);
      // Flat vintage mudguards.
      const arc = [];
      for (let k = 0; k <= 12; k++) { const a = 0.35 + (k / 12) * 2.1; arc.push([-0.52 + Math.cos(a) * 0.66, 0.56 + Math.sin(a) * 0.64]); }
      for (let k = 12; k >= 0; k--) { const a = 0.35 + (k / 12) * 2.1; arc.push([-0.52 + Math.cos(a) * 0.625, 0.56 + Math.sin(a) * 0.605]); }
      b.slab('paint', arc, 0.26, { at: [s * 0.52, 0, 0], bevel: 0.012, curved: false });
      b.box('trim', [0.012, 0.03, 0.44], [s * 0.655, 1.17, -0.55], [0, 0, 0], 0.004);
    }
    b.box('chrome', [0.2, 0.12, 0.26], [0, 1.2, 0.5], [0, 0, 0], 0.03);
    b.lathe('chrome', [[0.09, 0], [0.13, 0.05], [0.13, 0.13], [0.08, 0.16], [0.001, 0.165]], { at: [0, 1.25, 0.5] }, 26);
    addExhaust(b, [[0.12, 1.0, 0.86], [0.15, 1.2, 0.86], [0.15, 1.62, 0.86]], 0.032);
    b.lathe('accent', [[0.2, -0.3], [0.24, -0.26], [0.24, 0.26], [0.2, 0.3]], { at: [0, 0.66, -0.46], turn: [Math.PI / 2, 0, 0] }, 24);
    b.box('accent', [0.8, 0.03, 0.3], [0, 0.58, 0.02], [0, 0, 0], 0.01);
    b.box('paint', [0.36, 0.3, 0.09], [0, 0.94, 0.15], [0.1, 0, 0], 0.04);
    addSeat(b, [0, 1.06, -0.5], { width: 0.42, back: 0.3 });
    addTailLamps(b, 0.52, 0.94, -1.05);
    b.rods('dark', [0.3, 0.7, -0.86], [0.38, 1.12, -1.08], 0.024);
    b.add('steel', new THREE.CylinderGeometry(0.04, 0.04, 0.96, 14), { at: [0, 0.54, -0.52], turn: [0, 0, Math.PI / 2] });
    const deck = makeRotaryDeck(PAINTS, { width: 1.28, depth: 0.62, spindles: 2, chute: 1 });
    return {
      body: b.weld(),
      noseNumber: { at: [0, 0.84, 1.18], size: 0.33 },
      paints: PAINTS,
      wheels: [
        { object: makeWheel(PAINTS, { radius: 0.55, width: 0.3 }), at: [0.54, 0.55, -0.52] },
        { object: makeWheel(PAINTS, { radius: 0.55, width: 0.3 }), at: [-0.54, 0.55, -0.52] },
        { object: makeWheel(PAINTS, { radius: 0.25, width: 0.14, tread: 'ribs' }), at: [0.4, 0.25, 0.92], steer: true },
        { object: makeWheel(PAINTS, { radius: 0.25, width: 0.14, tread: 'ribs' }), at: [-0.4, 0.25, 0.92], steer: true },
      ],
      deck: { ...deck, at: [0, 0.03, 0.4] },
      steering: makeSteering(PAINTS, { at: [0, 1.3, -0.06], radius: 0.19, column: 0.34 }),
      bag: { group: makeGrassBag(PAINTS, [0.98, 0.66, 0.56], 8), at: [0, 1.14, -1.42] },
      driverAt: [0, 1.11, -0.48],
      pennantAt: [-0.4, 1.0, -1.02],
      smokeAt: [0.15, 1.75, 0.86],
      backWheels: [[0.54, 0, -0.52], [-0.54, 0, -0.52]],
    };
  },
};
