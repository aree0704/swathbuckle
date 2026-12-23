// The first thing you see: the name, the one rule, and what you can play.
import { button, showPage } from './page.js';

export function showTitle(acts, { counts, rosettes = 0, sound }) {
  const trialNote = rosettes ? `${rosettes} ${rosettes === 1 ? 'rosette' : 'rosettes'} won` : 'Your last run is still cut';
  return showPage('title', `
    <header>
      <h1>SWATHBUCKLE</h1>
      <p class="rule"><b>TALL GRASS IS SLOW.</b> <b>CUT YOUR OWN ROAD.</b></p>
    </header>
    <nav>
      ${button('race', 'Race', { first: true, note: 'Seven rivals, three laps' })}
      ${button('cup', 'Cup', { note: 'Four fields, one table' })}
      ${button('trial', 'Time trial', { note: trialNote })}
      ${button('daily', "Today's field", { note: 'A new one every day' })}
      <div class="pair">${button('how', 'How to play')}${button('options', 'Options')}</div>
    </nav>
    <footer>${counts}</footer>`, acts, { sound });
}
