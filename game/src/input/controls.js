// What the keys and the gamepad are asking for right now, as plain driving wishes.
import { readGamepad } from './gamepad.js';

/** Which physical keys do what. Two or three choices for everything, so either hand can lead. */
export const BINDINGS = {
  throttle: ['KeyW', 'ArrowUp'],
  brake: ['KeyS', 'ArrowDown'],
  left: ['KeyA', 'ArrowLeft'],
  right: ['KeyD', 'ArrowRight'],
  hop: ['Space', 'KeyJ'],
  boost: ['ShiftLeft', 'ShiftRight', 'KeyK'],
  item: ['KeyE', 'KeyL', 'Enter'],
  lookBack: ['KeyC', 'KeyQ'],
};
const COMMANDS = { Escape: 'pause', KeyP: 'pause', KeyR: 'restart' };

export class Controls {
  constructor() {
    this.down = new Set();
    this.heard = new Set();
    this.onCommand = () => {};
    addEventListener('keydown', (event) => {
      if (event.repeat) { if (this.driving) event.preventDefault(); return; }
      this.down.add(event.code);
      this.heard.add(event.code);
      if (this.driving && (event.code.startsWith('Arrow') || event.code === 'Space')) event.preventDefault();
      if (COMMANDS[event.code]) this.onCommand(COMMANDS[event.code], event);
    });
    addEventListener('keyup', (event) => this.down.delete(event.code));
    addEventListener('blur', () => { this.down.clear(); this.onCommand('blur'); });
    this.driving = false;
  }

  held(wish) {
    return BINDINGS[wish].some((code) => this.down.has(code) || this.heard.has(code));
  }

  /** One reading per simulation step; a tap shorter than a frame still counts once. */
  read(out) {
    const pad = readGamepad();
    out.throttle = Math.max(this.held('throttle') ? 1 : 0, pad?.throttle ?? 0);
    out.brake = Math.max(this.held('brake') ? 1 : 0, pad?.brake ?? 0);
    out.steer = (this.held('right') ? 1 : 0) - (this.held('left') ? 1 : 0) || pad?.steer || 0;
    out.hop = this.held('hop') || Boolean(pad?.hop);
    out.boost = this.held('boost') || Boolean(pad?.boost);
    out.item = this.held('item') || Boolean(pad?.item);
    this.lookBack = this.held('lookBack') || Boolean(pad?.lookBack);
    this.heard.clear();
    return out;
  }
}
