// Who is ahead of whom, and by how many seconds.

export function sortPlaces(race) {
  race.order.sort((a, b) => {
    if (a.finished && b.finished) return a.place - b.place;
    if (a.finished !== b.finished) return a.finished ? -1 : 1;
    return b.travel - a.travel || a.gridPlace - b.gridPlace;
  });
  race.order.forEach((kart, i) => { if (!kart.finished) kart.place = i + 1; });
}

/** Seconds from one mower to another, from their distance and speed, or from the clock once both are home. */
export function secondsBetween(ahead, behind) {
  if (ahead.finished && behind.finished) return behind.time - ahead.time;
  return Math.max(0, (ahead.travel - behind.travel) / Math.max(8, behind.speed));
}
