// Turns a number into a field: a course line, land, crop, hidden gaps, edge and landmark. Same number, same field.
import { CROPS } from '../grass/crops.js';
import { makeRandom } from '../maths/random.js';
import { smoothPath } from '../maths/smooth-path.js';
import { chooseGaps } from './find-gaps.js';

const FIRST = ['Lark', 'Fox', 'Mill', 'Cuckoo', 'Nettle', 'Barrow', 'Hazel', 'Plover', 'Quarry', 'Thistle', 'Candle', 'Tinker', 'Harvest', 'Magpie', 'Bramble', 'Saddler', 'Copper', 'Heron', 'Pepper', 'Sexton'];
const LAST = ['Acre', 'Bottom', 'Piece', 'Furlong', 'Ley', 'Hanger', 'Croft', 'Down', 'Pightle', 'Rise', 'Bank', 'Slade', 'Garth', 'Holt'];
const EDGES = ['wall', 'hedge', 'fence', 'bunting', 'chalk'];
const LANDMARKS = ['windmill', 'barn', 'church', 'oak', 'balloon', 'stones', 'silo', 'viaduct', 'watermill', 'lighthouse', 'castle', 'scarecrow'];
const CARPETS = [['poppy', '#e0301a'], ['lavender', '#8d6be0'], ['buttercup', '#f4d23a'], ['daisy', '#fff6e2'], ['cornflower', '#4a63e6']];

export const todaysNumber = (now = new Date()) => now.getUTCFullYear() * 10000 + (now.getUTCMonth() + 1) * 100 + now.getUTCDate();

export function makeSeededField(number) {
  const random = makeRandom(number * 9301 + 77);
  const pick = (list) => list[Math.floor(random() * list.length)];
  const halfWidth = 10.5 + random() * 2;
  const points = startOnTheStraight(drawLoop(random));
  const path = smoothPath(points, true, 1);
  const way = [path.dx[0], path.dz[0]];
  const start = [path.x[0], path.z[0]];
  const spare = findSpare(path, random, 26);
  const [kindA, kindB] = [Math.floor(random() * 5), Math.floor(random() * 4)];
  const carpets = findSpares(path, random, 4, 17).map((at, i) => {
    const [kind, colour] = CARPETS[(kindA + (i % 2 ? kindB + 1 : 0)) % CARPETS.length];
    return { kind, colour, at, radius: 22 + random() * 14 };
  });
  return {
    id: `seed-${number}`,
    name: `${pick(FIRST)} ${pick(LAST)}`,
    number,
    crop: pick(Object.keys(CROPS)),
    about: `Field ${number}. Nobody has drawn a map of it.`,
    seed: number % 1000,
    halfWidth,
    points,
    land: [
      // The far side always climbs, facing the start.
      { kind: 'hillside', foot: [start[0] + way[0] * 45, start[1] + way[1] * 45], toward: way, length: 130 + random() * 40, height: 26 + random() * 30, wave: 5 + random() * 8 },
      { kind: 'roll', height: 1 + random() * 1.4, scale: 0.015, seed: number % 97 },
      { kind: 'mound', at: [random() * 200 - 100, random() * 200 - 100], radius: 45 + random() * 30, height: 3 + random() * 5 },
      { kind: 'mound', at: [random() * 240 - 120, random() * 240 - 120], radius: 50 + random() * 30, height: 3 + random() * 6 },
    ],
    ramps: [{ at: straightest(path, 0.3, 0.55), run: 9, height: 1.4, width: 9, side: random() * 6 - 3 }, { at: straightest(path, 0.6, 0.88), run: 8, height: 1.2, width: 8, side: random() * 6 - 3 }],
    gaps: chooseGaps(path, halfWidth, random),
    edge: pick(EDGES),
    landmark: { kind: pick(LANDMARKS), at: spare, turn: random() * 6 },
    carpets,
    sun: { turn: 28 + random() * 26, height: 25 + random() * 14 },
  };
}

// A loop seen from its middle: a few waves on a circle, never crossing itself.
function drawLoop(random) {
  const count = 16;
  const waves = [2, 3, 4, 5].map((n) => ({ n, size: random() * [0, 0, 0.2, 0.22, 0.13, 0.07][n], turn: random() * 6.283 }));
  const stretch = 0.8 + random() * 0.2;
  const tilt = random() * Math.PI;
  const raw = [];
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2;
    let r = 1;
    for (const wave of waves) r += wave.size * Math.sin(a * wave.n + wave.turn);
    const x = Math.cos(a) * r;
    const z = Math.sin(a) * r * stretch;
    raw.push([x * Math.cos(tilt) - z * Math.sin(tilt), x * Math.sin(tilt) + z * Math.cos(tilt)]);
  }
  const reach = (k) => [Math.min(...raw.map((p) => p[k])), Math.max(...raw.map((p) => p[k]))];
  const [[x0, x1], [z0, z1]] = [reach(0), reach(1)];
  const scale = 266 / Math.max(x1 - x0, z1 - z0);
  return raw.map(([x, z]) => [Math.round((x - (x0 + x1) / 2) * scale), Math.round((z - (z0 + z1) / 2) * scale)]);
}

// Begins the list of points where the line runs straightest, so that the grid has room.
function startOnTheStraight(points) {
  const { length } = points;
  let best = 0;
  let bestTurn = Infinity;
  for (let i = 0; i < length; i++) {
    const p = (k) => points[(i + k + length) % length];
    const angle = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]);
    const turn = Math.abs(Math.atan2(Math.sin(angle(p(0), p(1)) - angle(p(-1), p(0))), Math.cos(angle(p(0), p(1)) - angle(p(-1), p(0))))) - Math.hypot(p(0)[0] - p(-1)[0], p(0)[1] - p(-1)[1]) * 0.004;
    if (turn < bestTurn) { bestTurn = turn; best = i; }
  }
  return [...points.slice(best), ...points.slice(0, best)];
}

function straightest(path, from, to) {
  let best = from;
  let least = Infinity;
  for (let share = from; share < to; share += 0.01) {
    const i = Math.round(share * path.count);
    let bend = 0;
    for (let k = -12; k < 24; k += 3) bend += Math.abs(path.bend[(i + k + path.count) % path.count]);
    if (bend < least) { least = bend; best = share; }
  }
  return Number(best.toFixed(3));
}

const clearOf = (path, x, z) => {
  let least = Infinity;
  for (let i = 0; i < path.count; i += 4) least = Math.min(least, Math.hypot(path.x[i] - x, path.z[i] - z));
  return least;
};

// Somewhere off the course, near its middle if there is room.
function findSpare(path, random, room) {
  let best = [0, 0];
  let bestScore = -Infinity;
  for (let k = 0; k < 60; k++) {
    const x = random() * 250 - 125;
    const z = random() * 250 - 125;
    const clear = clearOf(path, x, z);
    const score = Math.min(clear, room + 8) - Math.hypot(x, z) * 0.06;
    if (score > bestScore) { bestScore = score; best = [Math.round(x), Math.round(z)]; }
  }
  return best;
}

function findSpares(path, random, count, room) {
  const list = [];
  for (let k = 0; k < 80 && list.length < count; k++) {
    const x = Math.round(random() * 280 - 140);
    const z = Math.round(random() * 280 - 140);
    if (clearOf(path, x, z) > room && list.every((p) => Math.hypot(p[0] - x, p[1] - z) > 50)) list.push([x, z]);
  }
  return list;
}
