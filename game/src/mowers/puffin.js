// Number 5, Puffin: an orange hover mower with a barn fan on its back. Quick everywhere, holds nothing in a bend.
import * as THREE from 'three';
import { Bench } from './parts/bench.js';
import { makeRotaryDeck } from './parts/cutting-deck.js';
import { addLamp, addSeat, makeSteering } from './parts/fittings.js';
import { makeGrassBag } from './parts/grass-bag.js';

const PAINTS = { main: '#ec5e0c', trim: '#fff1d8', accent: '#2a2d2b', bag: '#e8d7ae' };

export default {
  look: { skin: '#f1c7a4', shirt: '#fff1d8', overalls: '#6b3a1c', hair: '#d8a13a', hat: 'aviator', hatColour: '#7a4a26', scarf: '#fff1d8', bandColour: '#3a2414' },
  build() {
    const b = new Bench(PAINTS);
    const long = { scale: [0.84, 1, 1.2] };
    // The rubber skirt in fat folds, and the hull that floats on it.
    b.lathe('rubber', [[0.62, 0.03], [0.86, 0.05], [0.93, 0.13], [0.9, 0.2], [0.86, 0.22], [0.92, 0.27], [0.9, 0.35], [0.8, 0.39]], long, 48);
    for (let k = 0; k < 22; k++) {
      const a = (k / 22) * Math.PI * 2;
      b.box('dark', [0.02, 0.3, 0.05], [Math.cos(a) * 0.915 * 0.84, 0.2, Math.sin(a) * 0.915 * 1.2], [0, -a, 0.08], 0.008);
    }
    b.lathe('paint', [[0.86, 0.37], [0.88, 0.42], [0.83, 0.5], [0.66, 0.57], [0.3, 0.6], [0.001, 0.61]], long, 48);
    b.lathe('trim', [[0.884, 0.405], [0.892, 0.425], [0.878, 0.448]], long, 48);
    b.slab('paint', [[0.18, 0.56], [0.2, 0.9], [0.36, 0.94], [0.7, 0.78], [0.94, 0.58], [0.6, 0.53]], 0.5, { bevel: 0.07 });
    b.box('trim', [0.1, 0.012, 0.52], [0, 0.915, 0.56], [0.48, 0, 0], 0.005);
    for (const x of [-0.19, 0.19]) addLamp(b, [x, 0.72, 0.94], 0.065);
    addSeat(b, [0, 0.86, -0.26], { width: 0.46 });
    b.box('paint', [0.5, 0.2, 0.5], [0, 0.66, -0.24], [0, 0, 0], 0.06);
    // The fan in its cage.
    b.add('paint', new THREE.TorusGeometry(0.55, 0.062, 14, 48), { at: [0, 1.18, -0.86], scale: [1, 1, 1.9] });
    b.add('trim', new THREE.TorusGeometry(0.56, 0.02, 8, 48), { at: [0, 1.18, -0.75] });
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2;
      b.rod('steel', [Math.cos(a) * 0.09, 1.18 + Math.sin(a) * 0.09, -0.97], [Math.cos(a) * 0.55, 1.18 + Math.sin(a) * 0.55, -0.97], 0.009, 6);
    }
    for (const r of [0.2, 0.36]) b.add('steel', new THREE.TorusGeometry(r, 0.008, 6, 40), { at: [0, 1.18, -0.975] });
    b.lathe('dark', [[0.11, 0], [0.1, 0.16], [0.05, 0.22], [0.001, 0.23]], { at: [0, 1.18, -0.78], turn: [Math.PI / 2, 0, 0] }, 20);
    b.rods('dark', [0.32, 0.5, -0.8], [0.34, 0.74, -0.84], 0.035);
    for (const x of [-0.2, 0.2]) b.box('trim', [0.024, 0.5, 0.2], [x, 1.18, -1.1], [0, 0, 0], 0.01);
    b.rods('dark', [0.4, 0.5, -0.9], [0.42, 0.72, -1.05], 0.022);

    const fan = new Bench(PAINTS);
    for (let k = 0; k < 5; k++) {
      const a = (k / 5) * Math.PI * 2;
      const blade = new THREE.BoxGeometry(0.14, 0.42, 0.016, 2, 3, 1);
      blade.translate(0, 0.28, 0);
      blade.rotateY(0.6);
      blade.rotateZ(a);
      fan.add('trim', blade);
    }
    const spinner = fan.weld();
    spinner.position.set(0, 1.18, -0.86);
    const deck = makeRotaryDeck(PAINTS, { width: 1.1, depth: 0.7, spindles: 1, chute: 0, colour: 'dark' });
    deck.group.scale.set(1, 0.3, 1);
    return {
      body: b.weld(),
      noseNumber: { at: [0, 0.81, 0.94], size: 0.3, tip: 0.65 },
      paints: PAINTS,
      hover: true,
      wheels: [],
      deck: { ...deck, at: [0, 0, 0.1], chuteAt: [0.9, 0.2, 0] },
      spinners: [{ object: spinner, axis: 'z', rate: 26 }],
      steering: makeSteering(PAINTS, { at: [0, 1.1, 0.16], radius: 0.17, column: 0.3 }),
      bag: { group: makeGrassBag(PAINTS, [0.9, 0.46, 0.46], 5), at: [0, 0.78, -1.36] },
      driverAt: [0, 0.91, -0.24],
      pennantAt: [0.5, 0.5, -0.95],
      pennantHeight: 1.55,
      smokeAt: null,
      backWheels: [[0.5, 0, -0.6], [-0.5, 0, -0.6]],
    };
  },
};
