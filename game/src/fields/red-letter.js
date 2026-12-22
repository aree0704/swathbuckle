// Red Letter: a field of poppies and a balloon. The brightest place to be last.
export default {
  id: 'red-letter',
  name: 'Red Letter',
  crop: 'poppies',
  about: 'Poppies from wall to wall, and a balloon tethered in the middle. Long bends, fast lanes, late brakes.',
  seed: 97,
  halfWidth: 12.5,
  points: [
    [40, 90], [38, 44], [18, 4], [30, -40], [72, -68], [84, -110], [40, -130], [-8, -106], [-52, -124], [-96, -104], [-88, -58],
    [-56, -24], [-82, 16], [-126, 38], [-128, 86], [-86, 112], [-40, 96], [-6, 122], [26, 120],
  ],
  land: [
    { kind: 'hillside', foot: [0, -16], toward: [0, -1], length: 140, height: 38, wave: 9, phase: 0.6 },
    { kind: 'roll', height: 1.7, scale: 0.016, seed: 41 },
    { kind: 'mound', at: [90, 20], radius: 70, height: 8 },
  ],
  ramps: [{ at: 0.44, run: 9, height: 1.4, width: 9, side: 3 }],
  gapNames: ['Ballast Cut', 'The Basket', 'Red Tape'],
  edge: 'hedge',
  landmark: { kind: 'balloon', at: [-26, 40], turn: 0.4 },
  carpets: [
    { colour: '#4a63e6', kind: 'cornflower', at: [88, 20], radius: 40 },
    { colour: '#fff6e2', kind: 'daisy', at: [-20, -60], radius: 30 },
    { colour: '#f4d23a', kind: 'buttercup', at: [-20, 60], radius: 30 },
    { colour: '#8d6be0', kind: 'lavender', at: [-130, -20], radius: 30 },
  ],
  sun: { turn: 36, height: 30 },
};
