// The numbered fields you can play: only those that eight mowers have already raced to the finish.
import { LEFT_OUT, PROVEN_UP_TO } from './proven-numbers.js';
import { makeSeededField } from './seeded-field.js';

export const NUMBERED_COUNT = PROVEN_UP_TO - LEFT_OUT.length;
export const LAST_NUMBER = PROVEN_UP_TO;

/** The field with this number, or the next one up that held together. */
export function fieldByNumber(wanted) {
  let number = 1 + ((Math.max(1, Math.round(wanted) || 1) - 1) % PROVEN_UP_TO);
  while (LEFT_OUT.includes(number)) number++;
  return makeSeededField(number);
}

/** Hidden gaps in all of them together. Every field is laid out for this, so it takes some seconds: not for use in play. */
export function countNumberedGaps() {
  let gaps = 0;
  for (let number = 1; number <= PROVEN_UP_TO; number++) if (!LEFT_OUT.includes(number)) gaps += makeSeededField(number).gaps.length;
  return gaps;
}

/** Everybody gets the same field on the same day. */
export const todaysField = (now = Date.now()) => fieldByNumber(1 + ((Math.floor(now / 86400000) * 37) % PROVEN_UP_TO));
