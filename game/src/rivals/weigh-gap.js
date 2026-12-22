// Should I take the hidden gap? A gap nobody has cut is slower than the long way; once cut it wins.
import { groundSpeed, thicketDrag } from '../driving/top-speed.js';

/** Seconds a gap would save this driver right now (negative when it would cost time). */
export function gapSaving(gap, race) {
  const { crop, path } = race.field;
  const line = gap.path;
  let through = 0;
  for (let i = 0; i < line.count; i += 3) {
    const tall = race.cutMap.heightAt(line.x[i], line.z[i]);
    through += (3 * line.spacing) / (groundSpeed(crop, tall, race.cutMap.passesAt(line.x[i], line.z[i])) * thicketDrag(tall));
  }
  let round = 0;
  const first = Math.round(gap.leave * path.count);
  const steps = Math.round(gap.longWay / path.spacing);
  for (let k = 0; k < steps; k += 5) {
    const i = (first + k) % path.count;
    let tall = 1;
    for (const side of [-4, -1.5, 1.5, 4]) tall = Math.min(tall, race.cutMap.heightAt(path.x[i] - path.dz[i] * side, path.z[i] + path.dx[i] * side));
    round += (5 * path.spacing) / groundSpeed(crop, tall, 1);
  }
  return round - through - 0.5;
}

export function takesGap(gap, kart, race, mind) {
  const saving = gapSaving(gap, race);
  const left = race.laps - kart.lap;
  // Opening a gap early is an investment: bold drivers pay for it on lap 1.
  return saving > 0.15 || (left > 0 && saving > -9.5 && mind.roll() < mind.bold * 0.34);
}
