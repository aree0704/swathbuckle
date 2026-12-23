// The numbers the game says about itself, counted from the lists it really uses.
import { FIELDS } from '../fields/all-fields.js';
import { CUPS } from '../fields/cups.js';
import { NUMBERED_COUNT, countNumberedGaps } from '../fields/numbered-fields.js';
import { ITEMS } from '../items/item-list.js';
import { MOWER_CARDS } from '../mowers/handling-cards.js';

export const FIELD_COUNT = (FIELDS.length + NUMBERED_COUNT).toLocaleString('en');

/** What is in the box, as [number, what of] pairs. The shortcuts are the hidden gaps of every field you can pick. */
export function countContents() {
  const shortcuts = FIELDS.reduce((sum, field) => sum + field.gaps.length, 0) + countNumberedGaps();
  return [
    [FIELD_COUNT, 'fields'],
    [shortcuts.toLocaleString('en'), 'shortcuts to cut'],
    [MOWER_CARDS.length, 'mowers'],
    [Object.keys(ITEMS).length, 'items'],
    [CUPS.length, 'cups'],
  ];
}

export const COUNTS_LINE = `${FIELD_COUNT} fields, every one raced to the finish · ${MOWER_CARDS.length} mowers · ${Object.keys(ITEMS).length} items`;
