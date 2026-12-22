// The eight machines, in number order.
import bigDamson from './big-damson.js';
import { CARDS } from './handling-cards.js';
import ladyRoller from './lady-roller.js';
import nell from './nell.js';
import puffin from './puffin.js';
import quickstep from './quickstep.js';
import rattlereel from './rattlereel.js';
import twinDuke from './twin-duke.js';
import unitFour from './unit-four.js';

const MACHINES = { nell, duke: twinDuke, reel: rattlereel, unit: unitFour, puffin, lady: ladyRoller, quick: quickstep, damson: bigDamson };

/** Each machine with its handling card, its driver's look and a way to build it. */
export const MOWERS = Object.entries(MACHINES).map(([id, machine]) => ({ ...CARDS[id], ...machine }));
export const mowerById = (id) => MOWERS.find((m) => m.id === id) ?? MOWERS[0];
