// Stalk Street: maize in blocks. One pass only bends it; a lane opens on the second.
export default {
  id: 'stalk-street',
  name: 'Stalk Street',
  crop: 'maize',
  about: 'A maize maze with square corners. The stalks need two passes, so follow somebody and finish the job.',
  seed: 47,
  halfWidth: 11.5,
  points: [
    [0, 60], [0, 14], [-6, -34], [-44, -48], [-88, -42], [-118, -70], [-104, -116], [-52, -122], [0, -112], [48, -124], [102, -116],
    [122, -72], [88, -44], [56, -18], [84, 16], [122, 42], [118, 94], [74, 118], [26, 112], [6, 92],
  ],
  land: [
    { kind: 'hillside', foot: [0, -20], toward: [0, -1], length: 130, height: 26, wave: 5 },
    { kind: 'roll', height: 1.2, scale: 0.02, seed: 3 },
    { kind: 'mound', at: [-90, 60], radius: 80, height: 8 },
  ],
  ramps: [{ at: 0.33, run: 8, height: 1.3, width: 8, side: 2 }],
  gapNames: ['Cob Alley', 'Dead End', 'Popcorn Pass'],
  edge: 'chalk',
  landmark: { kind: 'silo', at: [44, 62], turn: 2.6 },
  carpets: [
    { colour: '#f4d23a', kind: 'buttercup', at: [-50, 20], radius: 34 },
    { colour: '#8d6be0', kind: 'lavender', at: [-100, 40], radius: 36 },
    { colour: '#e0301a', kind: 'poppy', at: [30, -76], radius: 30 },
    { colour: '#fff6e2', kind: 'daisy', at: [40, 20], radius: 20 },
  ],
  sun: { turn: 34, height: 31 },
};
