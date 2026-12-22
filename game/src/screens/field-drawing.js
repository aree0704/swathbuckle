// The field after the race, seen from above: who cut what, who won, which gaps are open now.
import { ordinal } from '../hud/race-news.js';
import { clockText, showPage } from './page.js';

export function showDrawing(race, you) {
  const rows = race.order.map((kart, i) => `<tr class="${kart === you ? 'you' : ''}" style="--paint:${kart.mower.colour}">
    <td>${i + 1}</td><td><i>${kart.number}</i></td><td>${kart.mower.name}</td><td>${i ? `+${(kart.time - race.order[0].time).toFixed(2)}` : clockText(kart.time)}</td><td>${(race.cutMap.shareCutBy(kart.number) * 100).toFixed(1)}%</td></tr>`).join('');
  const all = race.karts.reduce((sum, kart) => sum + race.cutMap.shareCutBy(kart.number), 0);
  const gaps = race.gapBook.map((page) => (page.openedBy ? `<li><b>${page.gap.name}</b> ${page.openedBy === you ? 'you opened it' : `${page.openedBy.mower.name} opened it`} on lap ${page.openedLap}: ${page.gap.saves}&nbsp;m saved, ${page.uses}&nbsp;times</li>` : `<li><b>${page.gap.name}</b> nobody dared</li>`)).join('');
  return showPage('drawing', `
    <header><h1>YOU DREW THIS ROAD.</h1></header>
    <aside><h2>FINISH ${ordinal(you.place)}</h2>
      <table><tr class="head"><td></td><td></td><td></td><td>TIME</td><td>CUT</td></tr>${rows}</table>
      <ul>${gaps}</ul>
      <p>${(all * 100).toFixed(0)}% of ${race.field.name} is road now</p></aside>`, {});
}
