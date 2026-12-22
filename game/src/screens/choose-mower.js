// Pick a mower: its portrait, its temper, and four bars that say what it does to a field.
import { button, showPage } from './page.js';

const BARS = [
  ['Speed', (h) => (h.speed - 0.93) / 0.12],
  ['Grip', (h) => (h.grip - 0.7) / 0.5],
  ['Deck', (h) => (h.deck - 0.9) / 1.6],
  ['Bag', (h) => (h.bag - 0.45) / 0.95],
];

export function showMowers({ mowers, chosen, portraits, title, onPick, back, sound }) {
  const card = (mower) => `<button class="card mower" style="--paint:${mower.colour}" data-do="pick" data-with="${mower.id}" ${mower.id === chosen ? 'data-first' : ''}>
    <i>${mower.number}</i><div class="portrait"></div><b>${mower.name}</b><span>${mower.kind}</span>
    <dl>${BARS.map(([name, share]) => `<dt>${name}</dt><dd><u style="width:${Math.round(Math.max(0.08, Math.min(1, share(mower.handling))) * 100)}%"></u></dd>`).join('')}</dl></button>`;
  const page = showPage('choose', `
    <h2>${title}</h2>
    <div class="cards mowers">${mowers.map(card).join('')}</div>
    <div class="row">${button('back', 'Back')}<p class="about"></p></div>`, { pick: onPick, back }, { back, sound });
  page.querySelectorAll('.portrait').forEach((frame, i) => frame.append(portraits[i]));
  const about = page.querySelector('.about');
  const tell = () => {
    const mower = mowers.find((m) => m.id === document.activeElement?.dataset?.with);
    if (mower) about.textContent = mower.about;
  };
  page.addEventListener('focusin', tell);
  tell();
  return page;
}
