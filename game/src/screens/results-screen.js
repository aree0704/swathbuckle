// After the line: the order, the times, how much of the field each racer cut, and the gaps that were opened.
import { ordinal } from '../hud/race-news.js';
import { nextRosette, rosetteDrawing, rosetteFor } from '../progress/rosettes.js';
import { button, clockText, showPage } from './page.js';

/** The table itself, also used on the picture from above. */
export function resultsTable(rows) {
  const lead = rows[0].time;
  return `<table>${rows.map((row, i) => `<tr class="${row.you ? 'you' : ''}" style="--paint:${row.colour}"><td>${i + 1}</td><td><i>${row.number}</i></td><td>${row.name}</td>
    <td>${row.time === null ? 'still out' : i ? `+${(row.time - lead).toFixed(2)}` : clockText(row.time)}</td><td><u style="width:${(row.share * 440).toFixed(1)}%"></u>${(row.share * 100).toFixed(1)}%</td></tr>`).join('')}</table>`;
}

export function gapLines(gaps) {
  return gaps.map((gap) => `<li class="${gap.yours ? 'yours' : ''}"><b>${gap.name}</b> ${gap.by ? `${gap.yours ? 'opened by you' : `opened by ${gap.by}`}, lap ${gap.lap}, driven ${gap.uses} ${gap.uses === 1 ? 'time' : 'times'}` : `still closed: ${gap.saves} m shorter for whoever cuts it`}</li>`).join('');
}

/** The rosette of a time trial and how far away the next one is. */
function rosetteLine(report) {
  const won = rosetteFor(report.time, report.par);
  const next = nextRosette(report.time, report.par);
  const name = (r) => r.colour[0].toUpperCase() + r.colour.slice(1);
  const said = won ? `${name(won)} rosette` : 'No rosette yet';
  const ahead = next ? `${name(next)} is ${clockText(next.time)}: find ${(report.time - next.time).toFixed(2)} s` : 'The best there is at the show';
  return `<div class="prize">${rosetteDrawing(won)}<p><b>${said}</b><br>${ahead}</p></div>`;
}

export function showResults(report, acts, { news, table, last, sound }) {
  const found = news.gaps?.length ? '<mark>New gap found</mark>' : '';
  const best = `${news.time ? '<mark>Best time</mark>' : ''}${news.lap ? '<mark>Best lap</mark>' : ''}${found}`;
  const heading = report.mode === 'trial' ? clockText(report.time) : `FINISH ${ordinal(report.place)}`;
  const drawn = button('drawing', 'See what you drew');
  const buttons = table
    ? `${button('next', last ? 'See the cup' : 'Next field', { first: true })}${drawn}`
    : `${button('again', report.mode === 'trial' ? 'Run it again: your swath stays' : 'Race again', { first: true })}${drawn}${button('home', 'Back to the yard')}`;
  return showPage('results', `<div class="sheet wide">
    <h2>${heading}</h2>
    <p>${report.plan.name} · ${clockText(report.time)} · best lap ${clockText(report.bestLap)} · you cut ${(report.share * 100).toFixed(1)}% of it ${best}</p>
    ${report.mode === 'trial' ? `${rosetteLine(report)}<ol class="laps">${report.lapTimes.map((t, i) => `<li><span>Lap ${i + 1}</span>${clockText(t)}</li>`).join('')}</ol>` : resultsTable(report.rows)}
    <ul class="gaps">${gapLines(report.gaps)}</ul>
    <div class="row">${buttons}</div></div>`, acts, { sound });
}

export function showCupTable({ cup, rows, mowers, yours, over, acts, sound }) {
  const place = rows.findIndex((r) => r.id === yours) + 1;
  return showPage('results', `<div class="sheet wide"><h2>${over ? `${cup.name}: ${ordinal(place)}` : cup.name}</h2>
    <table>${rows.map((row, i) => {
    const mower = mowers.find((m) => m.id === row.id);
    return `<tr class="${row.id === yours ? 'you' : ''}" style="--paint:${mower.colour}"><td>${i + 1}</td><td><i>${mower.number}</i></td><td>${mower.name}</td><td>+${row.earned}</td><td>${row.points}</td></tr>`;
  }).join('')}</table>
    <div class="row">${over ? button('home', 'Back to the yard', { first: true }) : button('next', 'Next field', { first: true })}</div></div>`, acts, { sound });
}
