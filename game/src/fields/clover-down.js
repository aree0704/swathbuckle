// Clover Down: short, quick clover on a steep down. The tall is almost road, so the shortest line wins.
export default {
  id: 'clover-down',
  name: 'Clover Down',
  crop: 'clover',
  about: 'Red clover on a steep chalk down. It hardly slows you and hardly fills the bag: go where it is shortest.',
  seed: 61,
  halfWidth: 11,
  points: [
    [0, 104], [-4, 62], [10, 22], [54, 4], [104, 8], [126, -26], [98, -56], [48, -50], [4, -62], [-2, -98], [-44, -124], [-90, -108],
    [-82, -66], [-60, -30], [-90, 4], [-124, 36], [-112, 88], [-70, 116], [-28, 128],
  ],
  land: [
    { kind: 'hillside', foot: [0, 60], toward: [0, -1], length: 200, height: 62, wave: 9 },
    { kind: 'roll', height: 1.8, scale: 0.015, seed: 8 },
    { kind: 'mound', at: [-40, 40], radius: 50, height: -5 },
  ],
  ramps: [{ at: 0.3, run: 8, height: 1.4, width: 8, side: -2 }, { at: 0.8, run: 9, height: 1.5, width: 9, side: 2 }],
  gapNames: ['Barrow Gate', 'The Drop', "Shepherd's Short"],
  edge: 'bunting',
  landmark: { kind: 'stones', at: [-42, 44], turn: 0.4 },
  carpets: [
    { colour: '#fff6e2', kind: 'daisy', at: [60, 50], radius: 40 },
    { colour: '#f4d23a', kind: 'buttercup', at: [-30, -70], radius: 26 },
    { colour: '#8d6be0', kind: 'lavender', at: [60, -100], radius: 34 },
    { colour: '#fff6e2', kind: 'daisy', at: [-20, 0], radius: 24 },
  ],
  sun: { turn: 38, height: 34 },
};
