// Number 6, Lady Roller: a pink steam roller with a striped awning. Heavy, unhurried, and lanes behind it are polished.
import * as THREE from 'three';
import { Bench } from './parts/bench.js';
import { makeRotaryDeck } from './parts/cutting-deck.js';
import { addSeat, addTailLamps, makeSteering } from './parts/fittings.js';
import { makeGrassBag } from './parts/grass-bag.js';
import { makeWheel } from './parts/wheels.js';

const PAINTS = { main: '#d8327e', trim: '#fff0dc', accent: '#38242c', bag: '#e6cfc0' };

export default {
  look: { skin: '#f3cdb4', shirt: '#fff0dc', overalls: '#5a2140', hair: '#b9b4ae', hat: 'topper', hatColour: '#38242c', scarf: '#d8327e', bandColour: '#ff4f9e' },
  build() {
    const b = new Bench(PAINTS);
    b.box('accent', [0.36, 0.14, 1.9], [0, 0.46, 0], [0, 0, 0], 0.03);
    // Boiler with brass bands, smokebox door and a tall chimney.
    b.lathe('paint', [[0.24, -0.46], [0.25, -0.44], [0.25, 0.4], [0.24, 0.42]], { at: [0, 0.86, 0.5], turn: [Math.PI / 2, 0, 0] }, 32);
    for (const z of [0.12, 0.42, 0.7]) b.add('brass', new THREE.TorusGeometry(0.253, 0.013, 8, 36), { at: [0, 0.86, z] });
    b.lathe('accent', [[0.25, 0], [0.262, 0.02], [0.262, 0.14], [0.23, 0.17], [0.06, 0.2], [0.001, 0.2]], { at: [0, 0.86, 0.9], turn: [Math.PI / 2, 0, 0] }, 32);
    b.add('brass', new THREE.TorusGeometry(0.17, 0.012, 8, 30), { at: [0, 0.86, 1.09] });
    b.rod('brass', [-0.09, 0.86, 1.12], [0.09, 0.86, 1.12], 0.012);
    b.lathe('accent', [[0.12, 0], [0.085, 0.06], [0.078, 0.62], [0.09, 0.64]], { at: [0, 1.08, 0.94] }, 22);
    b.lathe('brass', [[0.09, 0], [0.13, 0.05], [0.135, 0.09], [0.11, 0.1], [0.075, 0.06]], { at: [0, 1.7, 0.94] }, 24);
    b.lathe('brass', [[0.1, 0], [0.095, 0.1], [0.06, 0.17], [0.001, 0.19]], { at: [0, 1.08, 0.46] }, 22);
    b.rods('chrome', [0.28, 0.72, 0.1], [0.28, 0.72, 0.95], 0.018);
    b.boxes('accent', [0.09, 0.14, 0.26], [0.29, 0.72, 0.26], [0, 0, 0], 0.03);
    // Cab, seat and awning on four turned posts.
    b.box('paint', [0.86, 0.36, 0.12], [0, 0.78, 0.06], [0, 0, 0], 0.04);
    b.box('paint', [0.86, 0.34, 0.08], [0, 0.78, -0.86], [0, 0, 0], 0.03);
    b.boxes('paint', [0.07, 0.3, 0.9], [0.42, 0.7, -0.4], [0, 0, 0], 0.03);
    b.box('wood', [0.84, 0.04, 0.9], [0, 0.55, -0.4], [0, 0, 0], 0.01);
    addSeat(b, [0, 0.96, -0.5], { width: 0.5, back: 0.34 });
    for (const x of [-0.4, 0.4]) for (const z of [0.06, -0.86]) b.lathe('brass', [[0.026, 0], [0.018, 0.1], [0.018, 1.1], [0.026, 1.18]], { at: [x, 0.92, z] }, 10);
    for (let k = 0; k < 9; k++) {
      const x = -0.52 + k * 0.13;
      const sag = 0.05 * (1 - (x / 0.52) ** 2);
      b.box(k % 2 ? 'trim' : 'paint', [0.132, 0.024, 1.26], [x, 2.1 + sag, -0.4], [0, 0, -x * 0.19], 0.006);
      for (const z of [0.235, -1.035]) b.add(k % 2 ? 'trim' : 'paint', new THREE.CylinderGeometry(0.066, 0.066, 0.016, 16), { at: [x, 2.06 + sag, z], turn: [Math.PI / 2, 0, 0] });
    }
    addTailLamps(b, 0.34, 0.8, -0.91);
    b.rods('accent', [0.34, 0.6, -0.86], [0.42, 0.98, -1.02], 0.022);
    // The fork that carries the front roller.
    b.boxes('accent', [0.05, 0.44, 0.12], [0.6, 0.44, 0.96], [0, 0, 0], 0.02);
    b.box('accent', [1.24, 0.07, 0.14], [0, 0.66, 0.96], [0, 0, 0], 0.025);

    const roll = new Bench(PAINTS);
    const sideways = { turn: [0, 0, Math.PI / 2] };
    roll.lathe('steel', [[0.001, -0.54], [0.3, -0.54], [0.335, -0.52], [0.34, -0.48], [0.34, 0.48], [0.335, 0.52], [0.3, 0.54], [0.001, 0.54]], sideways, 44);
    for (const s of [-1, 1]) for (let k = 0; k < 6; k++) roll.add('paint', new THREE.BoxGeometry(0.02, 0.24, 0.045).translate(0, 0.16, 0).rotateX((k / 6) * Math.PI * 2), { at: [s * 0.545, 0, 0] });
    const drum = roll.weld();
    drum.userData.radius = 0.34;
    const deck = makeRotaryDeck(PAINTS, { width: 1.42, depth: 0.6, spindles: 2, chute: 1 });
    return {
      body: b.weld(),
      noseNumber: { at: [0, 0.86, 1.14], size: 0.33 },
      paints: PAINTS,
      wheels: [
        { object: makeWheel(PAINTS, { radius: 0.48, width: 0.24, rim: 'paint', hub: 'brass' }), at: [0.62, 0.48, -0.48] },
        { object: makeWheel(PAINTS, { radius: 0.48, width: 0.24, rim: 'paint', hub: 'brass' }), at: [-0.62, 0.48, -0.48] },
        { object: drum, at: [0, 0.34, 0.96] },
      ],
      deck: { ...deck, at: [0, 0.02, 0.26] },
      steering: makeSteering(PAINTS, { at: [0, 1.2, -0.06], radius: 0.18, column: 0.32 }),
      bag: { group: makeGrassBag(PAINTS, [0.96, 0.62, 0.54], 6), at: [0, 1.0, -1.34] },
      driverAt: [0, 1.01, -0.48],
      pennantAt: [-0.46, 0.95, -0.95],
      pennantHeight: 1.5,
      smokeAt: [0, 1.85, 0.94],
      backWheels: [[0.62, 0, -0.48], [-0.62, 0, -0.48]],
    };
  },
};
