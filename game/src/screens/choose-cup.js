// Pick a cup of four fields.
import { drawFieldPicture } from './field-picture.js';
import { button, showPage } from './page.js';
import { ordinal } from '../hud/race-news.js';

export function showCups({ cups, fieldById, done, onPick, back, sound }) {
  const card = (cup, i) => `<button class="card cup" data-do="pick" data-with="${cup.id}" ${i === 0 ? 'data-first' : ''}>
    <b>${cup.name}</b><span>${cup.about}</span>
    <div class="four">${cup.fields.map((id) => `<figure><canvas width="150" height="100" data-field="${id}"></canvas><figcaption>${fieldById(id).name}</figcaption></figure>`).join('')}</div>
    <em>${done[cup.id] ? `Best: ${ordinal(done[cup.id]).toLowerCase()}` : 'Not raced yet'}</em></button>`;
  const page = showPage('choose', `<h2>Choose a cup</h2><div class="cards cups">${cups.map(card).join('')}</div><div class="row">${button('back', 'Back')}</div>`, { pick: (id) => onPick(cups.find((c) => c.id === id)), back }, { back, sound });
  page.querySelectorAll('canvas').forEach((canvas) => drawFieldPicture(canvas, fieldById(canvas.dataset.field)));
  return page;
}
