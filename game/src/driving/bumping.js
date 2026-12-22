// Mowers against walls and against each other: a shove, a scrape, never a dead stop.

const BODY = 0.95;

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

export function shoveApart(karts, race) {
  for (let i = 0; i < karts.length; i++) {
    for (let j = i + 1; j < karts.length; j++) {
      const a = karts[i];
      const b = karts[j];
      const dx = b.x - a.x;
      const dz = b.z - a.z;
      const d = Math.hypot(dx, dz);
      if (d >= BODY * 2 || d < 1e-6 || Math.abs(a.y - b.y) > 1.4) continue;
      const nx = dx / d;
      const nz = dz / d;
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
