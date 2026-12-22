// Notices who drives through a hidden gap from end to end, who opened it first, and how much it is worth now.

export const makeGapBook = (field) => field.gaps.map((gap) => ({ gap, openedBy: null, openedLap: 0, uses: 0 }));

export function watchGaps(race) {
  const { corridor } = race.field;
  for (const kart of race.karts) {
    const inside = corridor.inGapOnly(kart.x, kart.z);
    if (inside) {
      if (kart.inGap === undefined || kart.inGap < 0) {
        kart.inGap = nearestGap(race.field.gaps, kart);
        kart.gapFrom = alongOf(race.field.gaps[kart.inGap], kart);
      }
      continue;
    }
    if (!(kart.inGap >= 0)) continue;
    const page = race.gapBook[kart.inGap];
    const { count } = page.gap.path;
    const now = alongOf(page.gap, kart);
    kart.inGap = -1;
    if (kart.gapFrom > count * 0.45 || now < count * 0.6) continue;
    page.uses++;
    kart.gapsUsed.add(page.gap.name);
    const opened = !page.openedBy;
    if (opened) {
      page.openedBy = kart;
      page.openedLap = kart.lap;
    }
    race.tell('gap', kart, { gap: page.gap, opened });
  }
}

function nearestGap(gaps, kart) {
  let best = 0;
  let bestD = Infinity;
  gaps.forEach((gap, g) => {
    const { x, z, count } = gap.path;
    for (let i = 0; i < count; i += 3) {
      const d = (x[i] - kart.x) ** 2 + (z[i] - kart.z) ** 2;
      if (d < bestD) { bestD = d; best = g; }
    }
  });
  return best;
}

function alongOf(gap, kart) {
  const { x, z, count } = gap.path;
  let best = 0;
  let bestD = Infinity;
  for (let i = 0; i < count; i += 2) {
    const d = (x[i] - kart.x) ** 2 + (z[i] - kart.z) ** 2;
    if (d < bestD) { bestD = d; best = i; }
  }
  return best;
}
