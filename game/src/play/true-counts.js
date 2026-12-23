// The numbers the game says about itself, counted from the lists it really uses.
import { FIELDS } from '../fields/all-fields.js';
import { NUMBERED_COUNT } from '../fields/numbered-fields.js';
import { ITEMS } from '../items/item-list.js';
import { MOWER_CARDS } from '../mowers/handling-cards.js';

export const FIELD_COUNT = (FIELDS.length + NUMBERED_COUNT).toLocaleString('en');

export const COUNTS_LINE = `${FIELD_COUNT} fields, every one raced to the finish · ${MOWER_CARDS.length} mowers · ${Object.keys(ITEMS).length} items`;
