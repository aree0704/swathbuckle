// Number 2, Twin Duke: a blue estate mower with two decks out in front. Opens a road for everyone behind it.
import { Bench } from './parts/bench.js';
import { makeRotaryDeck } from './parts/cutting-deck.js';
import { addLamp, addSeat, addTailLamps, makeSteering } from './parts/fittings.js';
import { makeGrassBag } from './parts/grass-bag.js';
import { makeWheel } from './parts/wheels.js';

const PAINTS = { main: '#1746c4', trim: '#f0eee4', accent: '#c9ced4', bag: '#c9c2ae' };

export default {
  look: { skin: '#8d5a3a', shirt: '#dfe6ee', overalls: '#20304e', hair: '#17110e', moustache: true, hat: 'cap', hatColour: '#1746c4', scarf: '#f2b90f', bandColour: '#f0eee4' },
  build() {
    const b = new Bench(PAINTS);
    b.box('dark', [0.5, 0.16, 1.9], [0, 0.46, -0.2], [0, 0, 0], 0.04);
    b.box('dark', [0.92, 0.04, 0.6], [0, 0.55, 0.42], [-0.05, 0, 0], 0.014);
    b.slab('paint', [[-1.25, 0.6], [-1.22, 0.92], [-0.9, 1.08], [-0.42, 1.05], [-0.3, 0.78], [-0.3, 0.55], [-0.8, 0.5]], 0.8, { bevel: 0.08 });
    for (let k = 0; k < 5; k++) b.boxes('dark', [0.014, 0.022, 0.42], [0.405, 0.7 + k * 0.05, -0.78], [0, 0, 0], 0.005);
    b.boxes('trim', [0.012, 0.06, 0.66], [0.405, 0.985, -0.76], [0.03, 0, 0], 0.004);
    for (const s of [-1, 1]) {
      const guard = [];
      for (let k = 0; k <= 12; k++) { const a = 0.15 + (k / 12) * 2.6; guard.push([0.34 + Math.cos(a) * 0.55, 0.45 + Math.sin(a) * 0.52]); }
      for (let k = 12; k >= 0; k--) { const a = 0.15 + (k / 12) * 2.6; guard.push([0.34 + Math.cos(a) * 0.515, 0.45 + Math.sin(a) * 0.485]); }
      b.slab('paint', guard, 0.34, { at: [s * 0.62, 0, 0], bevel: 0.014, curved: false });
      b.rod('accent', [s * 0.3, 0.42, 0.55], [s * 0.36, 0.3, 1.1], 0.045, 12);
      b.rod('chrome', [s * 0.3, 0.62, 0.62], [s * 0.36, 0.36, 1.12], 0.024, 10);
      addLamp(b, [s * 0.5, 0.98, 0.76], 0.065);
    }
    // The safety hoop behind the seat.
    b.pipe('dark', [[-0.42, 0.7, -0.42], [-0.44, 1.5, -0.5], [-0.34, 1.92, -0.52], [0, 1.98, -0.52], [0.34, 1.92, -0.52], [0.44, 1.5, -0.5], [0.42, 0.7, -0.42]], 0.036, 12);
    b.box('accent', [0.5, 0.05, 0.05], [0, 1.985, -0.52], [0, 0, 0], 0.02);
    addSeat(b, [0, 0.98, -0.06], { width: 0.52, back: 0.5 });
    b.box('paint', [0.34, 0.5, 0.16], [0, 0.76, 0.66], [0.25, 0, 0], 0.06);
    b.box('dark', [0.26, 0.14, 0.03], [0, 0.99, 0.58], [0.7, 0, 0], 0.02);
    addTailLamps(b, 0.32, 0.72, -1.33);
    b.rods('dark', [0.4, 0.8, -1.0], [0.44, 1.18, -1.1], 0.024);

    const left = makeRotaryDeck(PAINTS, { width: 1.22, depth: 0.62, spindles: 2, chute: 1 });
    const right = makeRotaryDeck(PAINTS, { width: 1.22, depth: 0.62, spindles: 2, chute: -1 });
    left.group.position.x = 0.6;
    right.group.position.x = -0.6;
    left.group.add(right.group);
    right.group.position.x = -1.2;
    return {
      body: b.weld(),
      noseNumber: { at: [0, 0.84, 0.82], size: 0.38, tip: 0.1 },
      paints: PAINTS,
      wheels: [
        { object: makeWheel(PAINTS, { radius: 0.44, width: 0.32 }), at: [0.63, 0.44, 0.34] },
        { object: makeWheel(PAINTS, { radius: 0.44, width: 0.32 }), at: [-0.63, 0.44, 0.34] },
        { object: makeWheel(PAINTS, { radius: 0.28, width: 0.22 }), at: [0.52, 0.28, -0.86], steer: false },
        { object: makeWheel(PAINTS, { radius: 0.28, width: 0.22 }), at: [-0.52, 0.28, -0.86], steer: false },
      ],
      deck: { group: left.group, blades: [...left.blades, ...right.blades], belt: { userData: { run: (metres) => { left.belt.userData.run(metres); right.belt.userData.run(-metres); } } }, at: [0.6, 0.03, 1.28], chuteAt: [-1.35, 0.2, 0] },
      steering: makeSteering(PAINTS, { at: [0, 1.24, 0.42], radius: 0.18, column: 0.36 }),
      bag: { group: makeGrassBag(PAINTS, [1.12, 0.66, 0.6], 2), at: [0, 1.22, -1.5] },
      driverAt: [0, 1.03, -0.02],
      pennantAt: [-0.42, 1.2, -0.95],
      smokeAt: [-0.3, 1.1, -1.2],
      backWheels: [[0.63, 0, 0.34], [-0.63, 0, 0.34]],
    };
  },
};
