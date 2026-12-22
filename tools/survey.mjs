// Prints the shape of a field and the gaps the finder would dig there, to help lay out new fields by hand.
//   node tools/survey.mjs [field id or number ...]
import { FIELDS } from '../game/src/fields/all-fields.js';
import { buildField } from '../game/src/fields/build-field.js';
import { chooseGaps } from '../game/src/fields/find-gaps.js';
import { makeSeededField } from '../game/src/fields/seeded-field.js';
import { makeRandom } from '../game/src/maths/random.js';

const wanted = process.argv.slice(2);
const plans = wanted.length ? wanted.map((w) => (/^\d+$/.test(w) ? makeSeededField(Number(w)) : FIELDS.find((f) => f.id === w))) : FIELDS;
for (const plan of plans) {
  const field = buildField(plan);
  const { path, halfWidth = plan.halfWidth } = field;
  // The tightest bend, and the nearest the course comes to itself.
  let sharpest = 0;
  let nearest = Infinity;
  let where = 0;
  for (let i = 0; i < path.count; i += 2) {
    sharpest = Math.max(sharpest, Math.abs(path.bend[i]));
    for (let j = i + 60; j < Math.min(path.count, i + path.count - 60); j += 3) {
      const d = Math.hypot(path.x[i] - path.x[j], path.z[i] - path.z[j]);
      if (d < nearest) { nearest = d; where = i / path.count; }
    }
  }
  const height = (i) => field.land.heightAt(path.x[i], path.z[i]);
  const heights = Array.from({ length: path.count }, (_, i) => height(i));
  console.log(`${plan.id} "${plan.name}" ${plan.crop} ${Math.round(field.length)} m, tightest radius ${(1 / sharpest).toFixed(0)} m, comes within ${nearest.toFixed(0)} m of itself at ${where.toFixed(2)} (width ${(halfWidth * 2).toFixed(0)}), climbs ${(Math.max(...heights) - Math.min(...heights)).toFixed(0)} m`);
  console.log('  now ', field.gaps.map((g) => `${g.name} ${g.leave}>${g.join} -${g.saves} m of ${Math.round(g.longWay)}`).join('; ') || 'no gaps');
  console.log('  dig ', chooseGaps(path, halfWidth, makeRandom(3)).map((g) => `${g.leave}>${g.join}`).join('; '));
}
