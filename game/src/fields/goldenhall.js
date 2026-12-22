// Goldenhall: wheat, thick and slow, and it fills a bag twice as fast as hay.
export default {
  id: 'goldenhall',
  name: 'Goldenhall',
  crop: 'wheat',
  about: 'Wheat below the church. Slow to cut, but a bag fills in half the distance: carve, burst, carve again.',
  seed: 23,
  halfWidth: 12,
  points: [
    [60, 40], [60, 0], [48, -40], [64, -84], [40, -118], [-4, -122], [-30, -92], [-16, -52], [-44, -24], [-92, -36], [-126, -6],
    [-118, 44], [-78, 66], [-62, 102], [-24, 126], [30, 118], [58, 84],
  ],
  land: [
    { kind: 'hillside', foot: [0, -22], toward: [0, -1], length: 140, height: 40, wave: 7, phase: 1 },
    { kind: 'roll', height: 1.8, scale: 0.016, seed: 9 },
    { kind: 'mound', at: [-10, 40], radius: 70, height: 9 },
    { kind: 'mound', at: [-140, 90], radius: 60, height: 8 },
  ],
  ramps: [{ at: 0.46, run: 9, height: 1.5, width: 9, side: -3 }],
  gapNames: ['Tithe Gate', "Parson's Nip", 'The Glean'],
  edge: 'hedge',
  landmark: { kind: 'church', at: [0, 30], turn: 0.9 },
  carpets: [
    { colour: '#e0301a', kind: 'poppy', at: [100, -30], radius: 30 },
    { colour: '#f4d23a', kind: 'buttercup', at: [-70, 14], radius: 28 },
    { colour: '#4a63e6', kind: 'cornflower', at: [14, -60], radius: 30 },
    { colour: '#e0301a', kind: 'poppy', at: [-80, -90], radius: 40 },
  ],
  sun: { turn: 32, height: 27 },
};
