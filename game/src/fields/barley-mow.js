// Barley Mow: barley and a giant scarecrow who has seen it all before.
export default {
  id: 'barley-mow',
  name: 'Barley Mow',
  crop: 'barley',
  about: 'Barley under the eyes of a very large scarecrow. Quick bags, tight bends, a downhill finish.',
  seed: 109,
  halfWidth: 11.5,
  points: [
    [70, 88], [72, 42], [90, 2], [74, -40], [98, -82], [72, -122], [22, -124], [-16, -98], [-10, -52], [-42, -20], [-88, -36], [-128, -64],
    [-136, -16], [-112, 26], [-66, 38], [-58, 80], [-90, 112], [-50, 134], [4, 122], [46, 118],
  ],
  land: [
    { kind: 'hillside', foot: [0, -6], toward: [0.1, -1], length: 150, height: 46, wave: 8, phase: 3 },
    { kind: 'roll', height: 1.5, scale: 0.017, seed: 57 },
    { kind: 'mound', at: [10, 50], radius: 60, height: 6 },
  ],
  ramps: [{ at: 0.4, run: 8, height: 1.3, width: 8, side: 2 }],
  gapNames: ['Straw Man', 'The Cask', 'Mow Road'],
  edge: 'bunting',
  landmark: { kind: 'scarecrow', at: [16, 30], turn: 0.3 },
  carpets: [
    { colour: '#e0301a', kind: 'poppy', at: [20, 76], radius: 34 },
    { colour: '#4a63e6', kind: 'cornflower', at: [40, -60], radius: 30 },
    { colour: '#e0301a', kind: 'poppy', at: [-60, -90], radius: 34 },
    { colour: '#f4d23a', kind: 'buttercup', at: [-20, 14], radius: 24 },
  ],
  sun: { turn: 35, height: 24 },
};
