// The numbers behind each machine. speed, grip, steer and bag are shares of the average; deck is metres of cut.

export const CARDS = {
  nell: {
    number: 1, name: 'Rusty Nell', colour: '#e02a1a', kind: 'lawn tractor',
    about: 'Farmyard lawn tractor. Even speed, honest grip, a bag that holds its own.',
    handling: { speed: 1, grip: 1, deck: 1.55, bag: 1, steer: 1, weight: 1 },
  },
  duke: {
    number: 2, name: 'Twin Duke', colour: '#2f63ee', kind: 'two-deck estate mower',
    about: 'Two decks out front. The widest road on the field, and the biggest bag to fill.',
    handling: { speed: 0.975, grip: 1.02, deck: 2.35, bag: 1.3, steer: 0.9, weight: 1.35 },
  },
  reel: {
    number: 3, name: 'Rattlereel', colour: '#ffc414', kind: 'reel racer',
    about: 'A sprinter behind a chrome reel. Quickest on a cut lane, fussy in the tall.',
    handling: { speed: 1.03, grip: 1.03, deck: 1.4, bag: 0.8, steer: 1.05, weight: 0.85 },
  },
  unit: {
    number: 4, name: 'Unit Four', colour: '#f6f7f2', kind: 'robot with a rider',
    about: 'A robot mower with a passenger. It follows lanes perfectly and resents every one of them.',
    handling: { speed: 0.995, grip: 1.12, deck: 1.35, bag: 0.75, steer: 1.16, weight: 0.8 },
  },
  puffin: {
    number: 5, name: 'Puffin', colour: '#ff7a1c', kind: 'hover mower',
    about: 'Rides on air with a barn fan behind. Tall grass slows it least, and corners surprise it most.',
    handling: { speed: 1.01, grip: 0.8, deck: 1.6, bag: 0.9, steer: 1, weight: 0.75, tallHelp: true },
  },
  lady: {
    number: 6, name: 'Lady Roller', colour: '#ff4f9e', kind: 'steam roller',
    about: 'Steam and good manners. Her roller presses a lane once and it counts twice.',
    handling: { speed: 0.985, grip: 1.05, deck: 1.6, bag: 1.15, steer: 0.88, weight: 1.6, roller: true },
  },
  quick: {
    number: 7, name: 'Quickstep', colour: '#17c3bd', kind: 'zero-turn',
    about: 'Zero-turn. Two levers, no wheel, and a new line whenever it fancies one.',
    handling: { speed: 1.01, grip: 0.95, deck: 1.65, bag: 0.95, steer: 1.22, weight: 0.9 },
  },
  damson: {
    number: 8, name: 'Big Damson', colour: '#8f4df0', kind: 'vintage tractor',
    about: 'Vintage tractor, very modern engine. The strongest boost here, if you can point it.',
    handling: { speed: 1, grip: 0.97, deck: 1.5, bag: 1.05, steer: 0.92, weight: 1.2, boost: 1.1 },
  },
};
for (const [id, card] of Object.entries(CARDS)) card.id = id;

export const MOWER_CARDS = Object.values(CARDS);
export const RACER_COLOURS = MOWER_CARDS.map((card) => card.colour);
