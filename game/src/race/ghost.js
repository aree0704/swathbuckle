// Records a time trial, plays it back as a ghost, and mows the ghost's whole swath into the next run's field.

const EVERY = 6;
const FINE = 20;

export class GhostRecorder {
  constructor(mower) {
    this.mower = mower;
    this.marks = [];
    this.ticks = 0;
  }

  step(kart) {
    if (this.ticks++ % EVERY === 0) this.marks.push(Math.round(kart.x * FINE), Math.round(kart.z * FINE), Math.round((kart.heading % (Math.PI * 2)) * 100), kart.drift.side ? 1 : 0);
  }

  finish(time, laps) {
    return { mower: this.mower, time, laps, marks: this.marks };
  }
}

/** Cuts everything the ghost cut, so that your last run is a road in this one. Returns the share of the crop it opened. */
export function mowGhostSwath(ghost, mower, cutMap) {
  const { marks } = ghost;
  const { deck } = mower.handling;
  for (let i = 4; i < marks.length; i += 4) {
    const [x0, z0, x1, z1] = [marks[i - 4], marks[i - 3], marks[i], marks[i + 1]].map((v) => v / FINE);
    if (Math.hypot(x1 - x0, z1 - z0) > 8) continue;
    const pass = 1 + (Math.floor(i / 160) % 254);
    cutMap.mow(x0, z0, x1, z1, (deck * (marks[i + 3] ? 1.3 : 1)) / 2, mower.number, pass, Math.floor(i / 400) % 2);
  }
  return cutMap.shareCutBy(mower.number);
}

/** Where the ghost is `clock` seconds into its run. */
export function ghostAt(ghost, clock, out) {
  const { marks } = ghost;
  const t = Math.max(0, (clock * 60) / EVERY);
  const last = marks.length / 4 - 1;
  const i = Math.min(last - 1, Math.floor(t));
  const f = Math.min(1, t - i);
  const a = i * 4;
  const b = a + 4;
  let turn = (marks[b + 2] - marks[a + 2]) / 100;
  turn -= Math.PI * 2 * Math.round(turn / (Math.PI * 2));
  out.x = (marks[a] + (marks[b] - marks[a]) * f) / FINE;
  out.z = (marks[a + 1] + (marks[b + 1] - marks[a + 1]) * f) / FINE;
  out.heading = marks[a + 2] / 100 + turn * f;
  out.speed = Math.hypot(marks[b] - marks[a], marks[b + 1] - marks[a + 1]) / FINE / (EVERY / 60);
  out.over = t >= last;
  return out;
}
