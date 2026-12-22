// The race moves sixty times a second; the screen may not. Draws every mower part-way between two steps.

const MOVED = ['x', 'y', 'z', 'heading'];

export function rememberPlaces(karts) {
  for (const kart of karts) kart.before = { x: kart.x, y: kart.y, z: kart.z, heading: kart.heading };
}

/** Runs `draw` with every kart `share` of the way (0 to 1) from its last step to this one. */
export function drawBetween(karts, share, draw) {
  const now = karts.map((kart) => MOVED.map((name) => kart[name]));
  for (const kart of karts) {
    if (!kart.before) continue;
    for (const name of MOVED) kart[name] = kart.before[name] + (kart[name] - kart.before[name]) * share;
  }
  draw();
  karts.forEach((kart, i) => MOVED.forEach((name, n) => { kart[name] = now[i][n]; }));
}
