// The rule, the controls and the eight items on one page.
import { itemIcon } from '../hud/item-icons.js';
import { ITEMS } from '../items/item-list.js';
import { button, showPage } from './page.js';

const CONTROLS = [
  ['W A S D or arrows', 'Drive and steer'],
  ['Space', 'Hop; hold it in a bend to drift, let go to use the charge'],
  ['Shift', 'Burst the clippings bag: your boost'],
  ['E', 'Use your item'],
  ['C', 'Look back'],
  ['Esc · R', 'Pause · start again'],
];

export function showHowToPlay({ back, sound }) {
  return showPage('how', `
    <h2>How to play</h2>
    <div class="columns">
      <ol>
        <li><b>Tall grass is slow, cut grass is road.</b> Wherever anyone drives, a lane is cut, and it stays cut for the whole race.</li>
        <li><b>Cutting fills your bag.</b> A full bag is three seconds of boost. Follow a rival's lane and you are fast, but the bag stays empty.</li>
        <li><b>Hidden gaps are closed until somebody cuts them.</b> Open one on lap 1, and it is your shortcut on lap 3.</li>
        <li><b>Drifting cuts wider</b> and charges: gold sparks, then red. A lane driven twice is rolled, and a little faster still.</li>
      </ol>
      <dl>${CONTROLS.map(([press, does]) => `<dt>${press}</dt><dd>${does}</dd>`).join('')}</dl>
    </div>
    <div class="items">${Object.entries(ITEMS).map(([id, item]) => `<div style="--item:${item.colour}">${itemIcon(id)}<b>${item.name}</b><span>${item.tip}</span></div>`).join('')}</div>
    <div class="row">${button('back', 'Back', { first: true })}</div>`, { back }, { back, sound });
}
