// Mowers against walls and against each other: a shove, a scrape, never a dead stop.

const BODY = 0.95;
const HALF_LENGTH = 0.62;
const ENDS = [-1, 1];

export function keepInside(kart, race, dt) {
  const { corridor } = race.field;
  const over = corridor.distanceToEdge(kart.x, kart.z) + BODY;
  kart.wallTouch = Math.max(0, kart.wallTouch - dt);
  if (over <= 0) return;
  const e = 0.6;
  let nx = corridor.distanceToEdge(kart.x + e, kart.z) - corridor.distanceToEdge(kart.x - e, kart.z);
  let nz = corridor.distanceToEdge(kart.x, kart.z + e) - corridor.distanceToEdge(kart.x, kart.z - e);
  const len = Math.hypot(nx, nz) || 1;
  nx /= len;
  nz /= len;
  kart.x -= nx * Math.min(over, 1.2);
  kart.z -= nz * Math.min(over, 1.2);
  const into = kart.vx * nx + kart.vz * nz;
  if (into <= 0) return;
  const total = Math.hypot(kart.vx, kart.vz);
  kart.vx -= nx * into * 1.25;
  kart.vz -= nz * into * 1.25;
  const keep = 1 - Math.min(0.35, (into / Math.max(1, total)) * 0.4);
  kart.vx *= keep;
  kart.vz *= keep;
  if (kart.wallTouch <= 0 && into > 2.5) race.tell('wall', kart, { hard: Math.min(1, into / 10) });
  kart.wallTouch = 0.35;
}

const touch = { nx: 0, nz: 0, d: 0 };

/** A mower is two rounds, bonnet and bag: the pair of rounds that is nearest decides the shove. */
function closest(a, b) {
  touch.d = Infinity;
  const ax = Math.sin(a.heading) * HALF_LENGTH;
  const az = Math.cos(a.heading) * HALF_LENGTH;
  const bx = Math.sin(b.heading) * HALF_LENGTH;
  const bz = Math.cos(b.heading) * HALF_LENGTH;
  for (const p of ENDS) for (const q of ENDS) {
    const dx = b.x + bx * q - a.x - ax * p;
    const dz = b.z + bz * q - a.z - az * p;
    const d = Math.hypot(dx, dz);
    if (d < touch.d) { touch.d = d; touch.nx = dx / (d || 1); touch.nz = dz / (d || 1); }
  }
  return touch;
}

export function shoveApart(karts, race) {
  for (let i = 0; i < karts.length; i++) {
    for (let j = i + 1; j < karts.length; j++) {
      const a = karts[i];
      const b = karts[j];
      if (Math.abs(b.x - a.x) + Math.abs(b.z - a.z) > 6 || Math.abs(a.y - b.y) > 1.4) continue;
      const { nx, nz, d } = closest(a, b);
      if (d >= BODY * 2 || d < 1e-6) continue;
      const wa = a.mower.handling.weight;
      const wb = b.mower.handling.weight;
      const share = wb / (wa + wb);
      const over = BODY * 2 - d;
      a.x -= nx * over * share;
      a.z -= nz * over * share;
      b.x += nx * over * (1 - share);
      b.z += nz * over * (1 - share);
      const closing = (a.vx - b.vx) * nx + (a.vz - b.vz) * nz;
      if (closing <= 0) continue;
      const hit = closing * 0.85;
      a.vx -= nx * hit * share;
      a.vz -= nz * hit * share;
      b.vx += nx * hit * (1 - share);
      b.vz += nz * hit * (1 - share);
      if (closing > 2) race.tell('knock', a, { other: b, hard: Math.min(1, closing / 8) });
    }
  }
}
