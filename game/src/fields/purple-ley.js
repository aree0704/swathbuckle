// Purple Ley: lavender under a ruined castle. Four lobes, four chances to go straight on instead.
export default {
  id: 'purple-ley',
  name: 'Purple Ley',
  crop: 'lavender',
  about: 'Lavender round an old castle. The course goes round everything; the gaps go through.',
  seed: 83,
  halfWidth: 11.5,
  points: [
    [-20, 70], [-20, 26], [-34, -14], [-82, -24], [-120, -54], [-104, -100], [-56, -112], [-22, -80], [22, -74], [52, -108], [100, -112],
    [126, -72], [98, -34], [62, -6], [84, 34], [120, 66], [100, 110], [52, 112], [22, 132], [-12, 108],
  ],
  land: [
    { kind: 'hillside', foot: [0, -20], toward: [0, -1], length: 130, height: 36, wave: 8 },
    { kind: 'roll', height: 1.4, scale: 0.018, seed: 33 },
    { kind: 'mound', at: [30, 40], radius: 46, height: 9 },
    { kind: 'mound', at: [-110, 60], radius: 70, height: 8 },
  ],
  ramps: [{ at: 0.4, run: 8, height: 1.3, width: 8, side: -2 }],
  gapNames: ['The Postern', 'Drawbridge', 'Knight Move'],
  edge: 'wall',
  landmark: { kind: 'castle', at: [28, 36], turn: 0.5 },
  carpets: [
    { colour: '#f4d23a', kind: 'buttercup', at: [-70, 30], radius: 36 },
    { colour: '#e0301a', kind: 'poppy', at: [-66, -66], radius: 22 },
    { colour: '#fff6e2', kind: 'daisy', at: [50, -56], radius: 26 },
    { colour: '#f4d23a', kind: 'buttercup', at: [130, 0], radius: 26 },
  ],
  sun: { turn: 33, height: 28 },
};
