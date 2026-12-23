// Number 3, Rattlereel: a yellow racer behind a chrome reel. Fast on short grass, narrow where it stands tall.
import * as THREE from 'three';
import { Bench } from './parts/bench.js';
import { makeReel } from './parts/cutting-deck.js';
import { addExhaust, addSeat, addTailLamps, makeSteering } from './parts/fittings.js';
import { makeGrassBag } from './parts/grass-bag.js';
import { makeWheel } from './parts/wheels.js';

const PAINTS = { main: '#f2b008', trim: '#23262a', accent: '#23262a', bag: '#e2dcc6' };

export default {
  look: { skin: '#f0c4a0', shirt: '#2a2d31', overalls: '#d79a08', hair: '#33231a', hat: 'helmet', hatColour: '#f2b008', scarf: '#f5f2e6', bandColour: '#1c1e20', gloves: '#23262a' },
  build() {
    const b = new Bench(PAINTS);
    // A slim cigar body.
    b.lathe('paint', [[0.001, -1.0], [0.16, -0.95], [0.27, -0.7], [0.315, -0.25], [0.31, 0.2], [0.24, 0.62], [0.13, 0.86], [0.001, 0.94]], { at: [0, 0.62, 0.0], turn: [Math.PI / 2, 0, 0], scale: [1.05, 1, 0.82] }, 30);
    b.box('trim', [0.12, 0.02, 1.1], [0, 0.872, 0.35], [0.12, 0, 0], 0.008);
    b.lathe('dark', [[0.27, 0.0], [0.285, 0.025], [0.26, 0.05]], { at: [0, 0.84, -0.2], scale: [1, 1, 1.35] }, 26);
    for (const s of [-1, 1]) {
      b.pipe('dark', [[s * 0.28, 0.5, 0.4], [s * 0.42, 0.44, 0.7], [s * 0.6, 0.42, 0.95]], 0.034, 10);
      b.rod('steel', [s * 0.2, 0.56, 0.6], [s * 0.55, 0.52, 1.02], 0.02);
      for (let k = 0; k < 4; k++) b.box('dark', [0.02, 0.1, 0.03], [s * 0.327, 0.68, 0.1 + k * 0.07], [0.3, 0, 0], 0.006);
    }
    addExhaust(b, [[-0.28, 0.62, 0.1], [-0.42, 0.56, -0.05], [-0.45, 0.55, -0.5], [-0.45, 0.62, -0.9]], 0.036);
    b.box('dark', [0.44, 0.1, 0.32], [0, 0.44, -0.75], [0, 0, 0], 0.03);
    b.rod('dark', [-0.46, 0.4, -0.72], [0.46, 0.4, -0.72], 0.06, 12);
    addSeat(b, [0, 0.8, -0.38], { width: 0.42, back: 0.36 });
    addTailLamps(b, 0.2, 0.62, -0.98);
    // The blower hose that carries clippings from the reel to the bag.
    const hose = [];
    for (let i = 0; i <= 30; i++) {
      const t = i / 30;
      hose.push(new THREE.Vector3(0.36 + Math.sin(t * Math.PI) * 0.2, 0.62 + Math.sin(t * Math.PI) * 0.44 + t * 0.36, 0.9 - t * 1.9));
    }
    b.add('rubber', new THREE.TubeGeometry(new THREE.CatmullRomCurve3(hose), 60, 0.085, 14));
    for (let i = 1; i < 30; i++) {
      const way = hose[i].clone().sub(hose[i - 1]).normalize();
      const ring = new THREE.TorusGeometry(0.09, 0.014, 6, 18);
      ring.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), way));
      b.add('dark', ring, { at: hose[i].toArray() });
    }
    b.rods('dark', [0.34, 0.5, -0.8], [0.36, 1.02, -1.0], 0.022);
    b.box('dark', [0.76, 0.05, 0.05], [0, 1.02, -1.0], [0, 0, 0], 0.015);
    const reel = makeReel(PAINTS, { width: 1.36, radius: 0.27 });
    return {
      body: b.weld(),
      noseNumber: { at: [0, 0.88, 0.8], size: 0.34, tip: 0.35 },
      paints: PAINTS,
      wheels: [
        { object: makeWheel(PAINTS, { radius: 0.37, width: 0.26, rim: 'paint' }), at: [0.56, 0.37, -0.72] },
        { object: makeWheel(PAINTS, { radius: 0.37, width: 0.26, rim: 'paint' }), at: [-0.56, 0.37, -0.72] },
        { object: makeWheel(PAINTS, { radius: 0.25, width: 0.16, rim: 'paint', tread: 'ribs' }), at: [0.52, 0.25, 0.5], steer: true },
        { object: makeWheel(PAINTS, { radius: 0.25, width: 0.16, rim: 'paint', tread: 'ribs' }), at: [-0.52, 0.25, 0.5], steer: true },
      ],
      deck: { ...reel, at: [0, 0, 1.12] },
      steering: makeSteering(PAINTS, { at: [0, 1.06, 0.06], radius: 0.16, column: 0.3 }),
      bag: { group: makeGrassBag(PAINTS, [0.84, 0.62, 0.56], 3), at: [0, 1.03, -1.32] },
      driverAt: [0, 0.86, -0.36],
      pennantAt: [-0.36, 0.9, -0.98],
      smokeAt: [-0.45, 0.68, -0.95],
      backWheels: [[0.56, 0, -0.72], [-0.56, 0, -0.72]],
    };
  },
};
