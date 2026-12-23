// Nobody mows a field and stays clean: wet clippings that stick to decks, bumpers and mudguards.
import * as THREE from 'three';
import { makeRandom } from '../../maths/random.js';

/**
 * Sticks `count` clippings on a flat patch. `at` is its middle, `size` [across, along], `droop` lets some hang
 * over the front edge. They lie in small drifts, not evenly.
 */
export function stickGrass(bench, { at, size, count = 40, seed = 1, droop = 0 }) {
  const random = makeRandom(seed * 7 + 3);
  const drifts = Array.from({ length: Math.max(2, Math.round(count / 11)) }, () => [(random() - 0.5) * size[0], (random() - 0.5) * size[1]]);
  for (let k = 0; k < count; k++) {
    const [mx, mz] = drifts[k % drifts.length];
    const x = THREE.MathUtils.clamp(mx + (random() - 0.5) * 0.17, -size[0] / 2, size[0] / 2);
    const z = THREE.MathUtils.clamp(mz + (random() - 0.5) * 0.12, -size[1] / 2, size[1] / 2);
    const long = 0.05 + random() * 0.075;
    const blade = new THREE.ConeGeometry(0.0085, long, 3).toNonIndexed();
    const hangs = random() < droop;
    bench.add(random() < 0.3 ? 'straw' : 'cutGrass', blade, {
      at: [at[0] + x, at[1] + (hangs ? -0.03 : 0.004 + random() * 0.012), at[2] + (hangs ? size[1] / 2 + 0.012 : z)],
      turn: hangs ? [Math.PI + (random() - 0.5) * 0.7, 0, (random() - 0.5) * 0.9] : [Math.PI / 2 + (random() - 0.3) * 0.25, 0, random() * Math.PI * 2],
      scale: [1.5, 1, 0.7],
    });
  }
}
