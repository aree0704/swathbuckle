// The thin panels round the edge of the picture: place, lap, speed, bag, item, minimap and the hook line.
import { KMH } from '../grass/crops.js';
import { BagGauge } from './bag-gauge.js';
import { CutMinimap } from './cut-minimap.js';
import { ItemSlot } from './item-slot.js';
import { MessageLine } from './message-line.js';

const tenths = (seconds) => `${Math.floor(seconds / 60)}:${(Math.floor((seconds % 60) * 10) / 10).toFixed(1).padStart(4, '0')}`;

export class RaceHud {
  constructor(root) {
    this.root = root;
    root.className = 'hud';
    root.innerHTML = `
      <div class="place"><b></b><i></i><span></span></div>
      <div class="map-corner"></div>
      <div class="hook"></div>
      <div class="gauges"><div class="speed"><b></b><i>KM/H</i><span></span></div><div class="bag-corner"></div><div class="item-corner"></div></div>
      <div class="footer"></div>`;
    const find = (name) => root.querySelector(name);
    this.place = find('.place b');
    this.runners = find('.place i');
    this.lap = find('.place span');
    this.hook = find('.hook');
    this.footer = find('.footer');
    this.speed = find('.speed b');
    this.ground = find('.speed span');
    this.minimap = new CutMinimap(find('.map-corner'));
    this.bag = new BagGauge(find('.bag-corner'));
    this.item = new ItemSlot(find('.item-corner'));
    this.messages = new MessageLine(root);
    this.written = new Map();
  }

  write(element, text) {
    if (this.written.get(element) === text) return;
    this.written.set(element, text);
    element.textContent = text;
  }

  setHook(first, second = '') {
    this.hook.innerHTML = '';
    for (const [text, name] of [[first, 'first'], [second, 'second']]) {
      if (!text) continue;
      const line = document.createElement('div');
      line.className = name;
      line.textContent = text;
      this.hook.append(line);
    }
  }

  update(race, you, dt) {
    // Alone against the clock there is no place to show and no crate to open: the clock takes that corner.
    const alone = race.karts.length === 1;
    this.root.classList.toggle('alone', alone);
    this.write(this.place, alone ? tenths(you.finished ? you.time : Math.max(0, race.clock)) : String(you.place));
    this.write(this.runners, alone ? '' : `/${race.karts.length}`);
    this.write(this.lap, `LAP ${Math.min(you.lap, race.laps)}/${race.laps}`);
    this.write(this.speed, String(Math.round(Math.max(0, you.speed) / KMH)));
    // The one reason for the speed you are doing right now.
    const [ground, look] = race.phase === 'ready' ? ['ON THE GRID', ''] : you.bursting ? ['BAG BURST', 'burst'] : you.wet > 0 ? ['WET', ''] : you.tall > 0.45 ? ['TALL GRASS', 'tall'] : you.passes >= 2.5 ? ['ROLLED ROAD', 'rolled'] : ['CUT ROAD', ''];
    this.write(this.ground, ground);
    this.ground.className = look;
    this.bag.update(you);
    this.item.update(you);
    this.minimap.update(race, you, dt);
    this.messages.update(dt);
    this.root.classList.toggle('warned', you.warned > 0);
  }
}
