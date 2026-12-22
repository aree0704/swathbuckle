// Looks for places where a hidden gap would pay: two points of the course much nearer across than round.

const STEP = 0.015;
// Metres saved: more than this and the gap would be the course.
const MOST = 46;

/** Returns up to three gaps {name, leave, join, via} that do not overlap, best first in saving. */
export function chooseGaps(path, halfWidth, random, given) {
  const names = given ?? shuffle(['Badger Way', 'The Narrows', 'Old Ditch', "Poacher's Cut", 'Hen Gate', 'Long Stile', 'Wet Foot', 'Crow Lane', 'The Keyhole', 'Sly Corner'], random);
  const found = [];
  for (let leave = 0.07; leave < 0.86; leave += STEP) {
    for (let share = 0.07; share < 0.37 && leave + share < 0.95; share += STEP) {
      const gap = measure(path, halfWidth, leave, leave + share);
      if (gap) found.push(gap);
    }
  }
  found.sort((a, b) => b.worth - a.worth);
  const chosen = [];
  for (const gap of found) {
    if (chosen.length === 3) break;
    if (chosen.some((c) => gap.leave < c.join + 0.05 && gap.join > c.leave - 0.05)) continue;
    chosen.push(gap);
  }
  return chosen.sort((a, b) => a.leave - b.leave).map(({ leave, join }, i) => ({ name: names[i], leave: round(leave), join: round(join), via: [] }));
}

function measure(path, halfWidth, leave, join) {
  const a = Math.round(leave * path.count);
  const b = Math.round(join * path.count) % path.count;
  const dx = path.x[b] - path.x[a];
  const dz = path.z[b] - path.z[a];
  const across = Math.hypot(dx, dz);
  const round = (join - leave) * path.length;
  const saves = round - across;
  if (across < 34 || across > 135 || saves < 12 || saves > MOST) return null;
  // Leave and join without a hairpin: the gap must point roughly the way you are going.
  const leaving = (dx * path.dx[a] + dz * path.dz[a]) / across;
  const joining = (dx * path.dx[b] + dz * path.dz[b]) / across;
  if (leaving < 0.45 || joining < 0.45) return null;
  // Most of it must run through ground that is not already course.
  let hidden = 0;
  for (let t = 0; t <= 1; t += 0.05) {
    const x = path.x[a] + dx * t;
    const z = path.z[a] + dz * t;
    let near = Infinity;
    for (let i = 0; i < path.count; i += 4) near = Math.min(near, Math.hypot(path.x[i] - x, path.z[i] - z));
    if (near > halfWidth + 3) hidden += 0.05;
  }
  if (hidden < 0.22) return null;
  return { leave, join, worth: saves * (0.6 + leaving * 0.2 + joining * 0.2) };
}

const round = (share) => Number(share.toFixed(3));

function shuffle(list, random) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}
