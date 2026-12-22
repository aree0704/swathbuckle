// A menu page: some HTML, buttons that do things by name, and arrow keys that move between them.

const root = () => document.getElementById('screens');

export function clearPages() {
  root().innerHTML = '';
  root().className = '';
}

/** Shows a page. `acts` maps data-do names to functions; data-with is handed over as the argument. */
export function showPage(name, html, acts, { back, sound } = {}) {
  const box = document.createElement('section');
  box.className = `page ${name}`;
  box.innerHTML = html;
  root().replaceChildren(box);
  root().className = 'open';
  box.addEventListener('click', (event) => {
    const button = event.target.closest('[data-do]');
    if (!button || button.disabled) return;
    sound?.('choose');
    acts[button.dataset.do]?.(button.dataset.with, button);
  });
  box.addEventListener('focusin', () => sound?.('menu'));
  box.addEventListener('pointerover', (event) => {
    const button = event.target.closest('[data-do]');
    if (button && document.activeElement !== button) button.focus({ preventScroll: true });
  });
  box.addEventListener('keydown', (event) => {
    if (event.code === 'Escape' && back) { event.stopPropagation(); sound?.('choose'); back(); return; }
    const step = { ArrowDown: [0, 1], ArrowUp: [0, -1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[event.code];
    if (!step || event.target.type === 'range') return;
    event.preventDefault();
    neighbour(box, step)?.focus();
  });
  (box.querySelector('[data-first]') ?? box.querySelector('[data-do]'))?.focus({ preventScroll: true });
  return box;
}

// The nearest button in the direction pressed.
function neighbour(box, [dx, dy]) {
  const from = document.activeElement.getBoundingClientRect();
  let best = null;
  let bestScore = Infinity;
  for (const button of box.querySelectorAll('[data-do]:not(:disabled), input')) {
    if (button === document.activeElement) continue;
    const to = button.getBoundingClientRect();
    const x = (to.left + to.right - from.left - from.right) / 2;
    const y = (to.top + to.bottom - from.top - from.bottom) / 2;
    const along = x * dx + y * dy;
    if (along < 4) continue;
    const score = along + Math.abs(x * dy + y * dx) * 2.4;
    if (score < bestScore) { bestScore = score; best = button; }
  }
  return best;
}

export const button = (act, text, { with: value = '', first = false, name = '', note = '', off = false } = {}) => `<button class="${name}" data-do="${act}" data-with="${value}" ${first ? 'data-first' : ''} ${off ? 'disabled' : ''}><b>${text}</b>${note ? `<small>${note}</small>` : ''}</button>`;

export function clockText(seconds) {
  if (seconds === null || seconds === undefined || !Number.isFinite(seconds)) return '–';
  const minutes = Math.floor(seconds / 60);
  return `${minutes}:${(seconds - minutes * 60).toFixed(2).padStart(5, '0')}`;
}
