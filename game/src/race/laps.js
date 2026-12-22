// Counts laps by how far each mower has travelled round the course, so that a shortcut counts and a U-turn does not.

export function countLaps(kart, race) {
  const { path, corridor } = race.field;
  const step = corridor.nearestStep(kart.x, kart.z);
  if (step < 0) return;
  let moved = step - kart.step;
  if (moved > path.count / 2) moved -= path.count;
  if (moved < -path.count / 2) moved += path.count;
  kart.step = step;
  if (Math.abs(moved) > path.count * 0.3) return;
  kart.travel += moved;
  if (kart.finished) return;
  const done = Math.floor(kart.travel / path.count);
  if (done < kart.lap) return;
  kart.lapTimes.push(race.clock - kart.lapStart);
  kart.lapStart = race.clock;
  if (kart.lap >= race.laps) finish(kart, race);
  else {
    kart.lap++;
    race.tell('lap', kart, { lap: kart.lap });
  }
}

function finish(kart, race) {
  kart.finished = true;
  kart.time = race.clock;
  kart.place = 1 + race.karts.filter((k) => k !== kart && k.finished).length;
  kart.bagAtLine = kart.bag;
  race.tell('finish', kart, { place: kart.place });
}
