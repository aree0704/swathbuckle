// The village show gives a rosette for a good time on any field: red for the best, then blue, then yellow.
// The par of a field is worked out from its length and its crop, so all one thousand fields have one.
// The first run cuts the road and is seldom fast enough; the second, on your own swath, can win the red one
// (tools/rosette-times.mjs measures both with every mower).
import { CROPS } from '../grass/crops.js';

const LAPS = 3;

/** colour: what it is called, paint: how it is drawn, within: the share of par you have to beat. */
export const ROSETTES = [
  { colour: 'red', paint: '#d8261c', within: 0.9 },
  { colour: 'blue', paint: '#2456d8', within: 0.97 },
  { colour: 'yellow', paint: '#f2b90f', within: 1.06 },
];

/** Three laps at the pace of cut road, in seconds; a tenth more where the crop only opens at the second cut. */
export function parTime(plan, length) {
  const { road, cuts } = CROPS[plan.crop];
  return ((LAPS * length) / (road / 3.6)) * (cuts > 1 ? 1.1 : 1);
}

/** A rosette as a small drawing: pleats, a middle and two tails. An empty one is only an outline to fill. */
export function rosetteDrawing(rosette) {
  const pleats = Array.from({ length: 12 }, (_, i) => {
    const a = (i / 12) * Math.PI * 2;
    return `<circle cx="${(20 + Math.cos(a) * 12).toFixed(1)}" cy="${(17 + Math.sin(a) * 12).toFixed(1)}" r="4.4"/>`;
  }).join('');
  const paint = rosette ? `fill="${rosette.paint}" stroke="#1d2a12" stroke-width="1.4"` : 'fill="none" stroke="#1d2a12" stroke-width="1" opacity="0.28"';
  return `<svg class="rosette" viewBox="0 0 40 50" aria-label="${rosette ? `${rosette.colour} rosette` : 'no rosette yet'}"><g ${paint}><path d="M13 26 L8 48 L15 44 L20 49 L20 28 Z M27 26 L32 48 L25 44 L20 49 L20 28 Z"/>${pleats}<circle cx="20" cy="17" r="12"/></g>${rosette ? '<circle cx="20" cy="17" r="7.5" fill="#fff8e6" stroke="#1d2a12" stroke-width="1.2"/>' : ''}</svg>`;
}

/** The best rosette a time is worth on this field, or null. */
export const rosetteFor = (time, par) => ROSETTES.find((r) => time <= par * r.within) ?? null;

/** What to beat next: the time of the rosette above the one you hold, or null when you have the red one. */
export function nextRosette(time, par) {
  const held = rosetteFor(time, par);
  const next = held ? ROSETTES[ROSETTES.indexOf(held) - 1] : ROSETTES.at(-1);
  return next ? { ...next, time: par * next.within } : null;
}
