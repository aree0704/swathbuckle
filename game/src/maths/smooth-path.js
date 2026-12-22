// Turns a few control points into an evenly spaced path: the centre line of a course, or a gap.

function catmullRom(p0, p1, p2, p3, t) {
  const t2 = t * t;
  const t3 = t2 * t;
  return 0.5 * (2 * p1 + (p2 - p0) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (3 * p1 - p0 - 3 * p2 + p3) * t3);
}

/** Even samples of a smooth path through [x, z] points: {count, length, spacing, x, z, dx, dz, bend}. */
export function smoothPath(points, closed, wantedSpacing = 1) {
  const n = points.length;
  const at = (i) => (closed ? points[(i + n * 4) % n] : points[Math.max(0, Math.min(n - 1, i))]);
  const dense = [];
  const spans = closed ? n : n - 1;
  for (let i = 0; i < spans; i++) {
    for (let k = 0; k < 40; k++) {
      const t = k / 40;
      dense.push([
        catmullRom(at(i - 1)[0], at(i)[0], at(i + 1)[0], at(i + 2)[0], t),
        catmullRom(at(i - 1)[1], at(i)[1], at(i + 1)[1], at(i + 2)[1], t),
      ]);
    }
  }
  dense.push(closed ? dense[0] : points[n - 1]);
  const run = [0];
  for (let i = 1; i < dense.length; i++) run.push(run[i - 1] + Math.hypot(dense[i][0] - dense[i - 1][0], dense[i][1] - dense[i - 1][1]));
  const length = run[run.length - 1];
  const count = Math.max(4, Math.round(length / wantedSpacing)) + (closed ? 0 : 1);
  const spacing = length / (closed ? count : count - 1);
  const path = { count, length, spacing, closed, x: new Float64Array(count), z: new Float64Array(count), dx: new Float64Array(count), dz: new Float64Array(count), bend: new Float64Array(count) };
  let j = 0;
  for (let i = 0; i < count; i++) {
    const want = Math.min(length, i * spacing);
    while (j < run.length - 2 && run[j + 1] < want) j++;
    const f = (want - run[j]) / Math.max(1e-9, run[j + 1] - run[j]);
    path.x[i] = dense[j][0] + (dense[j + 1][0] - dense[j][0]) * f;
    path.z[i] = dense[j][1] + (dense[j + 1][1] - dense[j][1]) * f;
  }
  measureHeadings(path);
  return path;
}

function measureHeadings(path) {
  const { count, closed } = path;
  const step = (i, by) => (closed ? (i + by + count) % count : Math.max(0, Math.min(count - 1, i + by)));
  for (let i = 0; i < count; i++) {
    const a = step(i, -1);
    const b = step(i, 1);
    const vx = path.x[b] - path.x[a];
    const vz = path.z[b] - path.z[a];
    const len = Math.hypot(vx, vz) || 1;
    path.dx[i] = vx / len;
    path.dz[i] = vz / len;
  }
  for (let i = 0; i < count; i++) {
    const a = step(i, -4);
    const b = step(i, 4);
    const cross = path.dx[a] * path.dz[b] - path.dz[a] * path.dx[b];
    const dot = path.dx[a] * path.dx[b] + path.dz[a] * path.dz[b];
    path.bend[i] = Math.atan2(cross, dot) / (8 * path.spacing);
  }
}

/** The path sample nearest to a point, and how far to its right the point lies. */
export function nearestOnPath(path, x, z) {
  let best = 0;
  let bestD = Infinity;
  for (let i = 0; i < path.count; i++) {
    const d = (path.x[i] - x) ** 2 + (path.z[i] - z) ** 2;
    if (d < bestD) { bestD = d; best = i; }
  }
  return { index: best, side: sideOfPath(path, best, x, z), distance: Math.sqrt(bestD) };
}

export function sideOfPath(path, i, x, z) {
  return (x - path.x[i]) * -path.dz[i] + (z - path.z[i]) * path.dx[i];
}
