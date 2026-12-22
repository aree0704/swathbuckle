// The eight items: name, colour, what they do, and who they come to. `back` favours the tail of the field.
import * as beehive from './rules/beehive.js';
import * as hayBale from './rules/hay-bale.js';
import * as mole from './rules/mole.js';
import * as rainCloud from './rules/rain-cloud.js';
import * as scarecrow from './rules/scarecrow.js';
import * as seedBomb from './rules/seed-bomb.js';
import * as sprinkler from './rules/sprinkler.js';
import * as wideDeck from './rules/wide-deck.js';

export const ITEMS = {
  beehive: { ...beehive, name: 'Beehive', colour: '#f5b21a', tip: 'Chases the mower ahead and spins it once', back: 1.1, share: 1.2 },
  hayBale: { ...hayBale, name: 'Hay bale', colour: '#d9a441', tip: 'Drops behind you: hit it and spin', back: 0.5, share: 1.2 },
  seedBomb: { ...seedBomb, name: 'Seed bomb', colour: '#4fae3a', tip: 'Tall grass springs back across the lane ahead', back: 1.0, share: 1.1 },
  mole: { ...mole, name: 'Mole', colour: '#7a4b2a', tip: 'Digs a run of hills up the lane', back: 0.9, share: 0.9 },
  sprinkler: { ...sprinkler, name: 'Sprinkler', colour: '#2f9fe0', tip: 'A wet stretch behind you that slides', back: 0.5, share: 0.9 },
  scarecrow: { ...scarecrow, name: 'Scarecrow', colour: '#c8462c', tip: 'Stands in for you when the bees come', back: 0.4, share: 0.7 },
  wideDeck: { ...wideDeck, name: 'Wide deck', colour: '#ff7a1c', tip: 'Cut double width at full speed', back: 1.6, share: 1 },
  rainCloud: { ...rainCloud, name: 'Rain cloud', colour: '#7c93b8', tip: "Regrows the leader's lane", back: 2.4, share: 0.6 },
};

/** Draws an item: the further back you are, the stronger it tends to be. */
export function drawItem(random, place, runners) {
  const behind = (place - 1) / Math.max(1, runners - 1);
  const names = Object.keys(ITEMS);
  const weight = (name) => ITEMS[name].share * (1 + (ITEMS[name].back - 1) * behind * 1.6 + (place === 1 && ITEMS[name].back > 1.5 ? -0.9 : 0));
  let pick = random() * names.reduce((sum, name) => sum + Math.max(0.02, weight(name)), 0);
  for (const name of names) {
    pick -= Math.max(0.02, weight(name));
    if (pick <= 0) return name;
  }
  return names[0];
}
