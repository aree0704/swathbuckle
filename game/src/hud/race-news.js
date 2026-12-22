// Decides which race events you should read about, and says them in as few words as it can.
import { ITEMS } from '../items/item-list.js';

const GOOD = '#c9f27a';
const BAD = '#ffb199';
const PLAIN = '#fff8e6';

export class RaceNews {
  constructor(hud, word, race) {
    this.hud = hud;
    this.word = word;
    this.race = race;
    this.counted = 4;
    this.taught = new Set();
  }

  hear(events) {
    const { race } = this;
    const { you } = race;
    const say = (text, colour) => this.hud.messages.say(text, colour);
    for (const event of events) {
      const { kind, kart } = event;
      if (kind === 'go') this.word.show('MOW!', 0.9, '#ffc62e');
      if (kind === 'goodStart' && kart === you) say('Clean start', GOOD);
      if (kind === 'lap' && kart === you) {
        if (event.lap === race.laps) this.word.show('LAST LAP', 1.3, '#ffc62e');
        else say(`Lap ${event.lap}: your lanes are still cut`, PLAIN);
      }
      if (kind === 'gap') {
        if (event.opened && kart === you) say(`You opened ${event.gap.name}. It stays open`, GOOD);
        else if (event.opened) say(`${kart.mower.name} opened ${event.gap.name}`, PLAIN);
        else if (kart === you) say(`${event.gap.name}: ${event.gap.saves} m saved`, GOOD);
      }
      if (kind === 'spin') {
        const what = event.item ? ITEMS[event.item]?.name.toLowerCase() : 'bump';
        if (kart === you) say(event.by ? `${event.by.mower.name}'s ${what} got you` : `Spun by a ${what}`, BAD);
        else if (event.by === you) say(`Your ${what} spun ${kart.mower.name}`, GOOD);
      }
      if (kind === 'regrow' && event.by === you) this.once('regrow', 'The grass is tall again behind you');
      if (kind === 'charge' && kart === you) this.once('charge', 'Let go of the drift to use the charge');
      if (kind === 'rain') say('Rain cloud: a lane has grown back', BAD);
      if (kind === 'finish' && kart === you) this.word.show(event.place === 1 ? 'FINISH 1ST' : `FINISH ${ordinal(event.place)}`, 2.6, event.place === 1 ? '#ffc62e' : '#ffffff');
    }
    if (you.bag >= 1) this.once('bag', 'Bag full: hold Shift to burst it');
  }

  once(name, text) {
    if (this.taught.has(name)) return;
    this.taught.add(name);
    this.hud.messages.say(text, PLAIN);
  }

  countDown() {
    const left = Math.ceil(-this.race.clock);
    if (left < this.counted && left > 0) {
      this.counted = left;
      this.word.show(String(left), 0.8);
    }
  }
}

export const ordinal = (n) => `${n}${n === 1 ? 'ST' : n === 2 ? 'ND' : n === 3 ? 'RD' : 'TH'}`;
