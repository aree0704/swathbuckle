// Drives one rival by the same rules and controls as you: it only ever fills in kart.input.
import { clamp, ease, wrapAngle } from '../maths/scalars.js';
import { makeRandom } from '../maths/random.js';
import { chooseLine } from './choose-line.js';
import { TEMPERAMENTS } from './temperaments.js';
import { takesGap } from './weigh-gap.js';

const PACE = { easy: 0.9, fair: 0.955, hard: 1.02 };
const WAIT = { easy: 0.36, fair: 0.3, hard: 0.06 };
const HURRY = { easy: 0, fair: 0.03, hard: 0.05 };
// Metres ahead of you at which the most and the least patient rival are content to stay, while you keep up.
const STATION = { easy: [-44, 22], fair: [-46, 24], hard: [10, 60] };

export function makeRivalDriver(mower, seed, level = 'fair') {
  const mind = { ...TEMPERAMENTS[mower.id], side: 0, aim: 0, think: 0, gap: null, gapSeen: -1, itemHold: 0, stuck: 0, back: 0, roll: makeRandom(seed * 131 + mower.number * 17) };
  mind.side = mind.line;
  mind.aim = null;
  mind.patience = ((seed * 5 + mower.number * 3) % 8) / 7;
  const driver = (kart, race, dt) => driveRival(kart, race, dt, mind, level);
  driver.mind = mind;
  return driver;
}

function driveRival(kart, race, dt, mind, level) {
  const { input } = kart;
  const { path } = race.field;
  kart.pace = (PACE[level] ?? 1) * (0.985 + mind.skill * 0.02) * catchUp(kart, race, mind, level);
  mind.aim ??= race.sideOf(kart);
  mind.think -= dt;
  if (mind.think <= 0) {
    mind.think = 0.16 + mind.roll() * 0.08;
    mind.side = kart.travel < 14 ? kart.gridPlace % 2 ? -3.4 : 3.4 : chooseLine(kart, race, mind);
  }
  mind.aim = ease(mind.aim, mind.side, 2.6, dt);
  lookForGap(kart, race, mind);

  const reach = 5.5 + kart.speed * 0.52;
  let goal;
  if (mind.gap) goal = alongGap(kart, mind, reach);
  if (!goal) goal = race.pointAhead(kart.x, kart.z, reach, mind.aim);
  const off = wrapAngle(Math.atan2(goal.x - kart.x, goal.z - kart.z) - kart.heading);
  input.steer = clamp(-off * 2.7, -1, 1);
  input.throttle = 1;
  input.brake = 0;
  if (Math.abs(off) > 0.62 && kart.speed > 11) input.throttle = 0.3;
  if (Math.abs(off) > 1.0 && kart.speed > 7) input.brake = 0.6;

  const bend = bendAhead(path, kart.step, 9, 24);
  if (kart.drift.side) input.hop = Math.sign(-off) === kart.drift.side && (Math.abs(bend) > 0.012 || kart.drift.charge < 0.8) && Math.abs(off) < 0.9;
  else input.hop = !mind.gap && kart.speed > 11 && Math.abs(bend) > 0.021 && Math.abs(off) > 0.11 && Math.sign(-off) === Math.sign(bend) && kart.tall < 0.75;

  spendOrSave(kart, race, mind, bend, off);
  useWhatYouHold(kart, race, mind, dt);
  backOut(kart, race, mind, dt);
}

// A hand on the reins: every rival has a station of its own, some up the road from you, some behind. Whoever is
// further ahead than that eases off, whoever is short of it finds a little. So a steady driver has a mower to chase
// and a mower to hold off all race long, and it takes a cut of your own, or a full bag, to get past the front ones.
function catchUp(kart, race, mind, level) {
  const you = race.you;
  if (!you || you === kart || you.finished) return 1;
  const [last, first] = STATION[level] ?? STATION.fair;
  const over = kart.travel - you.travel - (first + (last - first) * mind.patience);
  if (over < 0) return 1 + clamp(-over / 900, 0, HURRY[level] ?? 0.03);
  return 1 - (WAIT[level] ?? 0.1) * clamp(over / 45, 0, 1);
}

function bendAhead(path, step, from, to) {
  let sum = 0;
  for (let m = from; m <= to; m += 3) sum += path.bend[(step + m) % path.count];
  return sum / (Math.floor((to - from) / 3) + 1);
}

function lookForGap(kart, race, mind) {
  const { path, gaps } = race.field;
  if (mind.gap) {
    const end = mind.gap.path.count - 1;
    if (mind.along >= end - 4) mind.gap = null;
    return;
  }
  // Knocked into a gap it never meant to take: then drive it to its end.
  if (race.field.corridor.inGapOnly(kart.x, kart.z)) { joinGap(gaps, kart, mind); return; }
  if (mind.keepToCourse) return;
  for (let g = 0; g < gaps.length; g++) {
    const gap = gaps[g];
    const until = Math.round(gap.leave * path.count) - kart.step;
    if (until < 2 || until > 22) continue;
    const seen = kart.lap * 100 + g;
    if (mind.gapSeen === seen) continue;
    mind.gapSeen = seen;
    if (takesGap(gap, kart, race, mind)) {
      mind.gap = gap;
      mind.along = 0;
    }
  }
}

function joinGap(gaps, kart, mind) {
  let least = Infinity;
  for (const gap of gaps) {
    for (let i = 0; i < gap.path.count; i += 2) {
      const d = (gap.path.x[i] - kart.x) ** 2 + (gap.path.z[i] - kart.z) ** 2;
      if (d < least) { least = d; mind.gap = gap; mind.along = i; }
    }
  }
}

function alongGap(kart, mind, reach) {
  const line = mind.gap.path;
  let best = mind.along;
  let bestD = Infinity;
  for (let i = mind.along; i < Math.min(line.count, mind.along + 14); i++) {
    const d = (line.x[i] - kart.x) ** 2 + (line.z[i] - kart.z) ** 2;
    if (d < bestD) { bestD = d; best = i; }
  }
  if (bestD > 28 * 28) { mind.gap = null; return null; }
  mind.along = best;
  const j = Math.min(line.count - 1, best + Math.round(reach * 0.8 / line.spacing));
  return { x: line.x[j], z: line.z[j] };
}

function spendOrSave(kart, race, mind, bend, off) {
  const last = kart.lap >= race.laps;
  const straight = Math.abs(bend) < 0.014 && Math.abs(off) < 0.16;
  const wants = last ? 0.12 : 0.3 + mind.saver * 0.62;
  if (kart.bursting) kart.input.boost = straight && kart.bag > (last ? 0 : mind.saver * 0.35) && Math.abs(off) < 0.3;
  else kart.input.boost = straight && kart.bag > wants && kart.tall < 0.5 && kart.travel > 30;
}

function useWhatYouHold(kart, race, mind, dt) {
  kart.input.item = false;
  if (!kart.item) { mind.itemHold = 0.8 + mind.roll() * 2.5; return; }
  mind.itemHold -= dt;
  if (mind.itemHold > 0) return;
  const behind = race.karts.some((k) => k !== kart && kart.travel - k.travel > 4 && kart.travel - k.travel < 26);
  const ahead = race.kartAhead(kart);
  const close = ahead && ahead.travel - kart.travel < 70;
  const fits = { hayBale: behind, sprinkler: behind, scarecrow: behind || kart.warned > 0, beehive: close, seedBomb: close, mole: close, wideDeck: kart.tall > 0.3 || kart.lap === race.laps, rainCloud: kart.place > 2 }[kart.item];
  if (fits || mind.itemHold < -9) kart.input.item = true;
}

// Reverse for a moment when a wall has stopped it.
function backOut(kart, race, mind, dt) {
  if (race.phase === 'ready' || kart.spin > 0) return;
  if (mind.back > 0) {
    mind.back -= dt;
    kart.input.throttle = 0;
    kart.input.brake = 1;
    kart.input.steer = -kart.input.steer;
    return;
  }
  mind.stuck = Math.abs(kart.speed) < 1.2 ? mind.stuck + dt : 0;
  if (mind.stuck > 1.1) {
    mind.stuck = 0;
    mind.back = 0.9;
    mind.gap = null;
  }
}
