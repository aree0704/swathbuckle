// Every hand-made field, in cup order.
import longAcre from './long-acre.js';

export const FIELDS = [longAcre];
export const fieldById = (id) => FIELDS.find((f) => f.id === id) ?? FIELDS[0];
