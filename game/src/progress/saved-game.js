// Remembers your options, best times, cups and ghosts between visits. Works without storage too.

const storageName = 'swathbuckle-save-1';

const FRESH = {
  options: { music: 0.5, sounds: 0.8, detail: 'auto', level: 'fair', shake: true },
  mower: 'nell',
  best: {},
  cups: {},
  ghosts: {},
  trials: {},
  gapsFound: {},
  races: 0,
  wins: 0,
};

export class SavedGame {
  constructor() {
    this.data = structuredClone(FRESH);
    try {
      const kept = JSON.parse(localStorage.getItem(storageName) ?? 'null');
      if (kept) this.data = { ...this.data, ...kept, options: { ...this.data.options, ...kept.options } };
    } catch { /* private window: play on without a memory */ }
  }

  get options() { return this.data.options; }

  keep() {
    try {
      localStorage.setItem(storageName, JSON.stringify(this.data));
    } catch { /* full or blocked: the race still counts today */ }
  }

  /** Files a finished race. Returns what was beaten, for the results screen. */
  recordRace(fieldId, time, bestLap, place) {
    const { data } = this;
    data.races++;
    if (place === 1) data.wins++;
    const old = data.best[fieldId] ?? {};
    const news = { time: !old.time || time < old.time, lap: !old.lap || bestLap < old.lap };
    data.best[fieldId] = { time: news.time ? time : old.time, lap: news.lap ? bestLap : old.lap, place: Math.min(old.place ?? 9, place ?? 9) };
    this.keep();
    return news;
  }

  recordCup(cupId, place) {
    this.data.cups[cupId] = Math.min(this.data.cups[cupId] ?? 9, place);
    this.keep();
  }

  /** The best time trial of a field and the colour of the rosette it won, if any. */
  recordTrial(fieldId, time, colour) {
    const { trials } = this.data;
    if (trials[fieldId] && trials[fieldId].time <= time) return;
    trials[fieldId] = { time, colour };
    this.keep();
  }

  /** Hidden gaps you have cut open yourself stay in your book for good. Returns the names that are new. */
  recordGaps(fieldId, names) {
    const book = (this.data.gapsFound[fieldId] ??= []);
    const fresh = names.filter((name) => !book.includes(name));
    book.push(...fresh);
    if (fresh.length) this.keep();
    return fresh;
  }

  /** How many rosettes hang in your barn, of any colour. */
  get rosettes() {
    return Object.values(this.data.trials).filter((t) => t.colour).length;
  }

  recordGhost(fieldId, ghost) {
    this.data.ghosts[fieldId] = ghost;
    this.keep();
  }
}
