// The field after the race, seen from above: who cut what, who won, which gaps are open now.
import { ordinal } from '../hud/race-news.js';
import { button, clockText, showPage } from './page.js';

/** `back` leads to the results again; the picture of this page is taken without a button. */
export function showDrawing(race, you, { back, sound } = {}) {
  const lead = race.order[0].time;
  const time = (kart, i) => (!kart.finished ? 'still out' : i ? `+${(kart.time - lead).toFixed(2)}` : clockText(kart.time));
  const share = (kart) => `${(race.cutMap.shareCutBy(kart.number) * 100).toFixed(1)}%`;
  const rows = race.order.map((kart, i) => `<tr class="${kart === you ? 'you' : ''}" style="--paint:${kart.mower.colour}">
    <td>${i + 1}</td><td><i>${kart.number}</i></td><td>${kart.mower.name}</td><td>${time(kart, i)}</td><td>${share(kart)}</td></tr>`).join('');
  const all = race.karts.reduce((sum, kart) => sum + race.cutMap.shareCutBy(kart.number), 0);
  const heading = race.karts.length > 1 ? `FINISH ${ordinal(you.place)}` : clockText(you.time);
  return showPage('drawing', `
    <header><h1>YOU DREW THIS ROAD.</h1></header>
    <aside><h2>${heading}</h2>
      <table><tr class="head"><td></td><td></td><td></td><td>TIME</td><td>CUT</td></tr>${rows}</table>
      <p>${(all * 100).toFixed(0)}% of ${race.field.name} is road now</p>
      ${back ? `<div class="row">${button('back', 'Back to the results', { first: true })}</div>` : ''}</aside>`, { back }, { back, sound });
}
