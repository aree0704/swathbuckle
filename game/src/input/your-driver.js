// Puts your hands on a mower: fills kart.input from the controls, and hands over to a relief driver at the finish.
import { makeRivalDriver } from '../rivals/rival-driver.js';

const GOOD_START = [-0.75, -0.05];

export function makeYourDriver(mower, controls, seed) {
  const relief = makeRivalDriver(mower, seed, 'easy');
  let pressedAt = null;
  return (kart, race, dt) => {
    if (kart.finished) {
      relief(kart, race, dt);
      kart.pace = 0.7;
      kart.input.boost = kart.input.item = false;
      return;
    }
    kart.pace = 1;
    controls.read(kart.input);
    // Open the throttle just before the flag drops and you start with a shove.
    if (race.phase === 'ready') {
      if (kart.input.throttle > 0.5) pressedAt ??= race.clock;
      else pressedAt = null;
    } else if (pressedAt !== null) {
      if (pressedAt > GOOD_START[0] && pressedAt < GOOD_START[1]) {
        kart.boost = 0.9;
        race.tell('goodStart', kart);
      }
      pressedAt = null;
    }
  };
}
