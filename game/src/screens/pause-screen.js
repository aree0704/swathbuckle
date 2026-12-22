// Everything stops; pick up where you were, start again, or go home.
import { button, showPage } from './page.js';

export function showPause(acts, { fieldName, sound }) {
  return showPage('pause', `<div class="sheet"><h2>Paused</h2><p>${fieldName}</p>
    ${button('resume', 'Keep mowing', { first: true })}${button('restart', 'Start again')}${button('options', 'Options')}${button('quit', 'Leave the race')}</div>`, acts, { back: acts.resume, sound });
}
