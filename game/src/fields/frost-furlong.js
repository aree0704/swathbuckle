// Frost Furlong: rye with the morning still on it. Pale, tall, and slippery where it is cut.
export default {
  id: 'frost-furlong',
  name: 'Frost Furlong',
  crop: 'rye',
  about: 'An early start. The rye is white with frost, and a fresh lane is slick until it has been driven twice.',
  seed: 71,
  halfWidth: 12,
  points: [
    [100, 70], [102, 20], [92, -36], [110, -88], [78, -124], [30, -108], [14, -64], [-22, -38], [-66, -58], [-104, -92], [-134, -58],
    [-116, -8], [-76, 20], [-84, 64], [-116, 96], [-88, 128], [-32, 118], [14, 96], [58, 118], [92, 104],
  ],
  land: [
    { kind: 'hillside', foot: [0, -16], toward: [-0.25, -0.97], length: 140, height: 44, wave: 8, phase: 2 },
    { kind: 'roll', height: 1.6, scale: 0.016, seed: 27 },
    { kind: 'mound', at: [20, 30], radius: 70, height: 7 },
  ],
  ramps: [{ at: 0.58, run: 9, height: 1.4, width: 9, side: 2 }],
  gapNames: ['Cold Gate', 'The Icebox', 'Early Door'],
  edge: 'wall',
  landmark: { kind: 'viaduct', at: [30, 34], turn: 0.35 },
  carpets: [
    { colour: '#8d6be0', kind: 'lavender', at: [-24, 60], radius: 36 },
    { colour: '#fff6e2', kind: 'daisy', at: [56, -40], radius: 28 },
    { colour: '#4a63e6', kind: 'cornflower', at: [-40, -100], radius: 34 },
  ],
  sun: { turn: 44, height: 21, sun: '#ffe2bd', haze: '#cfdde6', density: 0.0019 },
};
