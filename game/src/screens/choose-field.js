// Pick a field: every card shows its shape, its crop, what the crop changes, and your best.
import { CROPS } from '../grass/crops.js';
import { drawFieldPicture } from './field-picture.js';
import { button, clockText, showPage } from './page.js';

export function showFields({ fields, best, title, onPick, onNumber, lastNumber, back, sound }) {
  const card = (plan, i) => {
    const crop = CROPS[plan.crop];
    const mine = best[plan.id];
    return `<button class="card" data-do="pick" data-with="${plan.id}" ${i === 0 ? 'data-first' : ''}>
      <canvas width="230" height="150"></canvas>
      <b>${plan.name}</b><span>${crop.label} · cut ${crop.road}, tall ${crop.tall} km/h</span>
      <em>${mine ? `Best ${clockText(mine.time)}` : (plan.gaps ?? []).length === 1 ? '1 hidden gap' : `${(plan.gaps ?? []).length} hidden gaps`}</em></button>`;
  };
  const page = showPage('choose', `
    <h2>${title}</h2>
    <div class="cards fields">${fields.map(card).join('')}</div>
    <div class="row">${button('back', 'Back')}
      <p class="about"></p>
      ${onNumber ? `<label>Or field number <input type="number" min="1" max="${lastNumber}" value="${1 + Math.floor(Math.random() * lastNumber)}"> of ${lastNumber}</label>${button('number', 'Mow it')}` : ''}
    </div>`, {
    pick: (id) => onPick(fields.find((f) => f.id === id)),
    number: () => onNumber(Math.max(1, Math.floor(Number(page.querySelector('input').value) || 1))),
    back,
  }, { back, sound });
  page.querySelectorAll('canvas').forEach((canvas, i) => drawFieldPicture(canvas, fields[i]));
  const about = page.querySelector('.about');
  const tell = () => {
    const id = document.activeElement?.dataset?.with;
    const plan = fields.find((f) => f.id === id);
    if (plan) about.textContent = plan.about;
  };
  page.addEventListener('focusin', tell);
  tell();
  return page;
}
