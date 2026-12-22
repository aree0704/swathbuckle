// The numbered fields you can play: only those that eight mowers have already raced to the finish.
import { PROVEN_NUMBERS } from './proven-numbers.js';
import { makeSeededField } from './seeded-field.js';

export const NUMBERED_COUNT = PROVEN_NUMBERS.length;
export const LAST_NUMBER = PROVEN_NUMBERS[NUMBERED_COUNT - 1];

/** The field with this number, or the next one up that held together. */
export const fieldByNumber = (number) => makeSeededField(PROVEN_NUMBERS.find((n) => n >= number) ?? PROVEN_NUMBERS[0]);

/** Everybody gets the same field on the same day. */
export function todaysField(now = Date.now()) {
  const day = Math.floor(now / 86400000);
  return makeSeededField(PROVEN_NUMBERS[(day * 37) % NUMBERED_COUNT]);
}
