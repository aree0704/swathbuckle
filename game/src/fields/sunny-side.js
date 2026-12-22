// Sunny Side: sunflowers taller than you are. Nobody sees round a bend until somebody has cut it.
export default {
  id: 'sunny-side',
  name: 'Sunny Side',
  crop: 'sunflower',
  about: 'Sunflowers over your head. You race blind on lap 1, and by lap 3 you can see straight through.',
  seed: 31,
  halfWidth: 11.5,
  points: [
    [-90, 50], [-92, 10], [-84, -40], [-104, -86], [-76, -122], [-28, -114], [-8, -76], [24, -54], [58, -82], [98, -106], [130, -74],
    [118, -28], [82, -4], [86, 38], [118, 70], [102, 114], [54, 124], [16, 98], [-24, 112], [-68, 98],
  ],
  land: [
    { kind: 'hillside', foot: [0, -10], toward: [0.2, -0.98], length: 150, height: 34, wave: 9 },
    { kind: 'roll', height: 1.5, scale: 0.018, seed: 14 },
    { kind: 'mound', at: [10, 30], radius: 60, height: 5 },
  ],
  ramps: [{ at: 0.63, run: 8, height: 1.3, width: 9, side: 3 }],
  gapNames: ['Petal Gate', 'The Blind Alley', 'Magpie Cut'],
  edge: 'fence',
  landmark: { kind: 'barn', at: [-38, 20], turn: 0.7 },
  carpets: [
    { colour: '#fff6e2', kind: 'daisy', at: [30, 40], radius: 34 },
    { colour: '#e0301a', kind: 'poppy', at: [-44, -60], radius: 26 },
    { colour: '#4a63e6', kind: 'cornflower', at: [60, -36], radius: 24 },
    { colour: '#fff6e2', kind: 'daisy', at: [-130, 0], radius: 26 },
  ],
  sun: { turn: 40, height: 33 },
};
