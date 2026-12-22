// Fern Hollow: bracken gone to copper round a great oak. It takes two passes and gives nothing away.
export default {
  id: 'fern-hollow',
  name: 'Fern Hollow',
  crop: 'fern',
  about: 'The last cut of the year: copper bracken round a great oak. Two passes to open a lane, and no kind bends.',
  seed: 127,
  halfWidth: 11.5,
  points: [
    [-40, 84], [-44, 40], [-76, 6], [-118, -16], [-126, -64], [-88, -96], [-46, -72], [-10, -44], [26, -70], [30, -114], [76, -132],
    [116, -104], [110, -56], [78, -22], [94, 22], [130, 58], [110, 104], [62, 114], [20, 92], [-14, 112],
  ],
  land: [
    { kind: 'hillside', foot: [0, -20], toward: [0.1, -1], length: 140, height: 42, wave: 10, phase: 1.4 },
    { kind: 'roll', height: 2, scale: 0.017, seed: 63 },
    { kind: 'mound', at: [20, 30], radius: 50, height: 5 },
    { kind: 'mound', at: [-120, 90], radius: 70, height: 12 },
  ],
  ramps: [{ at: 0.36, run: 8, height: 1.3, width: 8, side: -2 }, { at: 0.7, run: 9, height: 1.4, width: 9, side: 2 }],
  gapNames: ['Root and Branch', 'The Hollow', 'Acorn Dash'],
  edge: 'hedge',
  landmark: { kind: 'oak', at: [18, 28], turn: 0.2 },
  carpets: [
    { colour: '#8d6be0', kind: 'lavender', at: [-90, 60], radius: 40 },
    { colour: '#f4d23a', kind: 'buttercup', at: [40, 60], radius: 26 },
    { colour: '#8d6be0', kind: 'lavender', at: [-14, -110], radius: 34 },
    { colour: '#e0301a', kind: 'poppy', at: [50, -40], radius: 22 },
  ],
  sun: { turn: 43, height: 24, sun: '#ffd08a' },
};
