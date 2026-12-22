// Wide deck: for a few seconds you cut double width and tall grass does not slow you at all.

export const WIDE_TIME = 5.5;

export function use(race, kart) {
  kart.wide = WIDE_TIME;
  race.tell('wide', kart);
}

export function step() {
  return false;
}
