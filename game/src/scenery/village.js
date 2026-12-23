// A village on the hill beyond the wall: cottages along a lane, a farm with its silo, and a church above them all.
import * as THREE from 'three';
import { countryHeight } from '../fields/land.js';
import { makeRandom } from '../maths/random.js';
import { fieldBench } from './field-bench.js';
import { buildChurch } from './landmarks/church.js';
import { gable, windowIn } from './landmarks/walls.js';

const WALLS = ['whitewash', 'whitewash', 'stone', 'twine', 'sail'];
const ROOFS = ['tile', 'tile', 'slate', 'straw'];

export function buildVillage(field, seed) {
  const random = makeRandom(seed * 71 + 13);
  const group = new THREE.Group();
  group.name = 'village';
  const [vx, vz] = field.plan.village ?? chooseSite(field, random);
  const height = (x, z) => countryHeight(field.plan.land, x, z);
  // Everything faces the field, because that is where the race is.
  const facing = Math.atan2(-vx, -vz);
  const across = [Math.cos(facing), -Math.sin(facing)];
  const back = [-Math.sin(facing), -Math.cos(facing)];
  const put = (object, side, deep, turn, scale) => {
    const x = vx + across[0] * side + back[0] * deep;
    const z = vz + across[1] * side + back[1] * deep;
    object.position.set(x, height(x, z) - 0.5, z);
    object.rotation.y = facing + turn;
    object.scale.setScalar(scale);
    group.add(object);
  };
  const cottages = Array.from({ length: 5 }, (_, i) => cottage(WALLS[i], ROOFS[i % ROOFS.length], i));
  for (let row = 0; row < 3; row++) {
    for (let k = -3; k <= 3; k++) {
      if (random() < 0.2) continue;
      put(cottages[random.whole(0, 4)].clone(), k * 14 + random.range(-3, 3), row * 17 + Math.abs(k) * 2 + random.range(-2, 2), random.range(-0.5, 0.5) + (random() < 0.3 ? Math.PI / 2 : 0), random.range(0.95, 1.25));
    }
  }
  put(buildChurch(), random.range(-12, 12), 58, 0.5, 1);
  put(silo(), 58, 8, 0, 1.1);
  group.traverse((part) => { if (part.isMesh) part.castShadow = false; });
  return group;
}

/** Among a dozen places round the field, the one most plainly in sight from it. */
function chooseSite({ plan }, random) {
  let best = [-215, -60];
  let most = -Infinity;
  const turn = random() * 6.283;
  for (let k = 0; k < 12; k++) {
    const a = turn + (k / 12) * Math.PI * 2;
    const x = Math.cos(a) * 262;
    const z = Math.sin(a) * 262;
    const rise = countryHeight(plan.land, x, z) - countryHeight(plan.land, x * 0.66, z * 0.66);
    const worth = -Math.abs(rise - 14) + random() * 4;
    if (worth > most) { most = worth; best = [x, z]; }
  }
  return best;
}

function cottage(wall, roof, seed) {
  const b = fieldBench();
  const long = 8 + (seed % 3) * 2;
  b.box(wall, [6, 5.4, long], [0, 2.2, 0], undefined, 0.05);
  gable(b, roof, { width: 7, length: long + 0.9, foot: 4.7, rise: 3.6, at: [0, 0, 0], fill: wall });
  for (const s of [-1, 1]) {
    for (let z = -long / 2 + 1.7; z < long / 2 - 1; z += 2.7) {
      windowIn(b, [s * 3.02, 1.9, z], (s * Math.PI) / 2, 1, 1.1);
      windowIn(b, [s * 3.02, 3.9, z], (s * Math.PI) / 2, 0.9, 0.8);
    }
    windowIn(b, [s * 1.4, 3.6, (s * long) / 2 + 0.02], s > 0 ? 0 : Math.PI, 1, 1);
  }
  b.box(seed % 2 ? 'blue' : 'redBoard', [1.1, 2.1, 0.16], [-0.9, 1.3, long / 2 + 0.03], undefined, 0.03);
  b.box('tile', [1, 3.2, 1], [0.4, 8, -long / 2 + 1], undefined, 0.04);
  b.lathe('tile', [[0.24, 0], [0.2, 0.6], [0.001, 0.61]], { at: [0.4, 9.6, -long / 2 + 1] }, 8);
  return b.weld();
}

function silo() {
  const b = fieldBench();
  b.lathe('whitewash', [[2.6, 0], [2.6, 13], [2.2, 14.6], [1.2, 15.8], [0.001, 16.2]], {}, 20);
  for (const y of [3, 6, 9, 12]) b.lathe('stoneDark', [[2.66, y], [2.66, y + 0.2]], {}, 20);
  b.box('redBoard', [9, 6, 15], [-8, 2.6, 0], undefined, 0.05);
  gable(b, 'slate', { width: 10, length: 16, foot: 5.4, rise: 4, at: [-8, 0, 0], fill: 'redBoard' });
  b.box('whitewash', [4, 4, 0.2], [-8, 2, 7.55], undefined, 0.03);
  return b.weld();
}
