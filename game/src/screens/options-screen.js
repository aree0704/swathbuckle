// Sound, music, how hard the rivals drive, how much grass is drawn, camera shake.
import { button, showPage } from './page.js';

const CHOICES = {
  level: ['Rivals', { easy: 'Easy', fair: 'Fair', hard: 'Hard' }],
  detail: ['Grass', { auto: 'Auto', high: 'Thick', medium: 'Medium', low: 'Thin' }],
};

export function showOptions({ options, onChange, back, sound }) {
  const slider = (name, label) => `<label>${label}<input type="range" min="0" max="1" step="0.05" value="${options[name]}" data-name="${name}"></label>`;
  const pick = ([name, [label, values]]) => `<div class="choice"><span>${label}</span>${Object.entries(values).map(([value, text]) => `<button data-do="set" data-with="${name}:${value}" class="${options[name] === value ? 'on' : ''}"><b>${text}</b></button>`).join('')}</div>`;
  const page = showPage('pause', `<div class="sheet wide"><h2>Options</h2>
    ${slider('music', 'Music')}${slider('sounds', 'Mowers and hits')}
    ${Object.entries(CHOICES).map(pick).join('')}
    <div class="choice"><span>Camera shake</span><button data-do="set" data-with="shake:yes" class="${options.shake ? 'on' : ''}"><b>On</b></button><button data-do="set" data-with="shake:no" class="${options.shake ? '' : 'on'}"><b>Off</b></button></div>
    <p class="small">Grass and rivals change with the next race.</p>
    ${button('back', 'Done', { first: true })}</div>`, {
    set(pair, chosen) {
      const [name, value] = pair.split(':');
      options[name] = name === 'shake' ? value === 'yes' : value;
      for (const other of chosen.parentElement.querySelectorAll('button')) other.classList.toggle('on', other === chosen);
      onChange();
    },
    back,
  }, { back, sound });
  page.addEventListener('input', (event) => {
    if (!event.target.dataset.name) return;
    options[event.target.dataset.name] = Number(event.target.value);
    onChange();
  });
  return page;
}
