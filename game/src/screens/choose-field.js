// Pick a field: every card shows its shape, its crop, what the crop changes, and your best.
import { CROPS } from '../grass/crops.js';
import { ordinal } from '../hud/race-news.js';
import { ROSETTES, rosetteDrawing } from '../progress/rosettes.js';
import { drawFieldPicture } from './field-picture.js';
import { button, clockText, showPage } from './page.js';

/** What you have done here: the rosette of a time trial, or your best race and the gaps you have cut open. */
function yourBook(plan, saved, mode) {
  if (mode === 'trial') {
    const trial = saved.trials[plan.id];
    return trial ? `Best ${clockText(trial.time)}` : 'No run yet';
  }
  const all = (plan.gaps ?? []).length;
  const found = (saved.gapsFound[plan.id] ?? []).length;
  const gaps = found ? `${found} of ${all} gaps found` : all === 1 ? '1 hidden gap' : `${all} hidden gaps`;
  const best = saved.best[plan.id];
  return best ? `Best ${ordinal(best.place).toLowerCase()} · ${gaps}` : gaps;
}

export function showFields({ fields, saved, mode, title, onPick, onNumber, lastNumber, back, sound }) {
  const card = (plan, i) => {
    const crop = CROPS[plan.crop];
    const won = ROSETTES.find((r) => r.colour === saved.trials[plan.id]?.colour);
    return `<button class="card" data-do="pick" data-with="${plan.id}" ${i === 0 ? 'data-first' : ''}>
      <canvas width="230" height="150"></canvas>
      <b>${plan.name}</b><span>${crop.label} · cut ${crop.road}, tall ${crop.tall} km/h</span>
      <em>${yourBook(plan, saved, mode)}</em>${mode === 'trial' || won ? rosetteDrawing(won) : ''}</button>`;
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
