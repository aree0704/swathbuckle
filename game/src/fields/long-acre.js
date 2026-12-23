// Long Acre: the first field. Off the foot of a hillside, round the dewpond, home, and twice across the hill.
export default {
  id: 'long-acre',
  name: 'Long Acre',
  crop: 'meadow',
  about: 'Hay meadow under a windmill. Down off the hill, round the dewpond, and back across a hillside that shows every lane.',
  seed: 11,
  halfWidth: 12,
  points: [
    [-98, -14], [-93, 3], [-101, 19], [-115, 36], [-113, 54], [-100, 70], [-81, 86], [-58, 98], [-33, 96], [-17, 76], [-18, 50], [-24, 28], [-27, -4],
    [-16, -34], [20, -55], [66, -52], [108, -62], [132, -88], [112, -116], [66, -112], [22, -98], [-24, -112], [-70, -126], [-116, -116], [-134, -82], [-118, -48],
  ],
  land: [
    { kind: 'hillside', foot: [0, -14], toward: [0, -1], length: 150, height: 54, wave: 8 },
    { kind: 'roll', height: 1.6, scale: 0.017, seed: 5 },
    { kind: 'mound', at: [66, 34], radius: 60, height: 5 },
    { kind: 'mound', at: [-150, 20], radius: 60, height: 7 },
  ],
  ramps: [{ at: 0.27, run: 9, height: 1.5, width: 9, side: 3 }],
  gaps: [
    { name: 'Dewpond Cut', leave: 0.012, join: 0.152, via: [], halfWidth: 4.6 },
    { name: "Badger's Gap", leave: 0.462, join: 0.579, via: [] },
    { name: 'Top Gate', leave: 0.815, join: 0.948, via: [] },
  ],
  crates: [0.075, 0.22, 0.42, 0.62, 0.86],
  edge: 'wall',
  landmark: { kind: 'windmill', at: [40, 20], turn: 0.5 },
  carpets: [
    { colour: '#e0301a', kind: 'poppy', at: [10, 40], radius: 30 },
    { colour: '#8d6be0', kind: 'lavender', at: [-62, 42], radius: 22 },
    { colour: '#e0301a', kind: 'poppy', at: [60, -84], radius: 24 },
    { colour: '#f4d23a', kind: 'buttercup', at: [-66, -70], radius: 34 },
  ],
  village: [-247, -52],
  sun: { turn: 38, height: 29 },
};
