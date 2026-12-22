// Heron Flats: reeds on wet ground. Everything slides, so a lane is only as good as your line through it.
export default {
  id: 'heron-flats',
  name: 'Heron Flats',
  crop: 'reed',
  about: 'A reed marsh by the mill stream. The ground is wet: every bend is a drift, and wide lanes are worth having.',
  seed: 53,
  halfWidth: 12.5,
  points: [
    [-60, 64], [-62, 22], [-52, -20], [-78, -60], [-60, -104], [-14, -118], [22, -86], [54, -58], [96, -74], [126, -40], [112, 6],
    [68, 20], [44, 52], [72, 88], [60, 126], [10, 132], [-38, 122], [-58, 98],
  ],
  land: [
    { kind: 'hillside', foot: [0, -46], toward: [-0.2, -0.98], length: 120, height: 22, wave: 8 },
    { kind: 'roll', height: 0.9, scale: 0.02, seed: 21 },
    { kind: 'mound', at: [120, 100], radius: 60, height: 9 },
    { kind: 'mound', at: [-130, 20], radius: 60, height: 10 },
  ],
  ramps: [{ at: 0.52, run: 8, height: 1.2, width: 9, side: 0 }],
  gapNames: ["Heron's Step", 'The Sluice', 'Eel Lane'],
  edge: 'fence',
  landmark: { kind: 'watermill', at: [0, 20], turn: 1.2 },
  carpets: [
    { colour: '#f4d23a', kind: 'buttercup', at: [-6, 74], radius: 30 },
    { colour: '#f4d23a', kind: 'buttercup', at: [40, -20], radius: 26 },
    { colour: '#8d6be0', kind: 'lavender', at: [-110, -20], radius: 34 },
    { colour: '#4a63e6', kind: 'cornflower', at: [-20, -70], radius: 24 },
  ],
  sun: { turn: 42, height: 26 },
};
