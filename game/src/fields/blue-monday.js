// Blue Monday: flax in flower above the sea light. The longest lap of the summer.
export default {
  id: 'blue-monday',
  name: 'Blue Monday',
  crop: 'flax',
  about: 'Flax the colour of the sky, and the longest lap of the year. Save the bag for the last straight.',
  seed: 101,
  halfWidth: 12,
  points: [
    [-110, 80], [-112, 32], [-98, -12], [-122, -58], [-100, -104], [-52, -118], [-8, -92], [36, -112], [84, -124], [122, -92], [104, -48],
    [58, -34], [34, 4], [66, 38], [112, 50], [130, 92], [94, 124], [44, 108], [4, 80], [-30, 106], [-76, 124],
  ],
  land: [
    { kind: 'hillside', foot: [0, -12], toward: [0.15, -0.99], length: 150, height: 32, wave: 9 },
    { kind: 'roll', height: 1.6, scale: 0.016, seed: 49 },
    { kind: 'mound', at: [-30, 20], radius: 70, height: 10 },
  ],
  ramps: [{ at: 0.24, run: 9, height: 1.4, width: 9, side: 2 }, { at: 0.72, run: 8, height: 1.2, width: 8, side: -2 }],
  gapNames: ["Keeper's Path", 'The Fog Gap', 'Gull Run'],
  edge: 'fence',
  landmark: { kind: 'lighthouse', at: [-34, 18], turn: 0.4 },
  carpets: [
    { colour: '#fff6e2', kind: 'daisy', at: [-60, 40], radius: 34 },
    { colour: '#f4d23a', kind: 'buttercup', at: [20, -60], radius: 34 },
    { colour: '#e0301a', kind: 'poppy', at: [90, 4], radius: 28 },
    { colour: '#fff6e2', kind: 'daisy', at: [-60, -70], radius: 26 },
  ],
  sun: { turn: 37, height: 32 },
};
