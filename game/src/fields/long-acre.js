// Long Acre: the first field. A long straight, then two passes across a hillside that faces you.
export default {
  id: 'long-acre',
  name: 'Long Acre',
  crop: 'meadow',
  about: 'Hay meadow under a windmill. The far half climbs the hill, so you can read every lane from the start.',
  seed: 11,
  halfWidth: 12,
  points: [
    [-34, 30], [-34, -5], [-20, -38], [20, -56], [66, -52], [108, -62], [132, -88], [112, -116], [66, -112], [22, -98], [-24, -112],
    [-70, -126], [-116, -116], [-134, -80], [-118, -44], [-96, -10], [-118, 30], [-124, 76], [-98, 118], [-58, 124], [-36, 96], [-34, 62],
  ],
  land: [
    { kind: 'hillside', foot: [0, -14], toward: [0, -1], length: 150, height: 54, wave: 8 },
    { kind: 'roll', height: 1.6, scale: 0.017, seed: 5 },
    { kind: 'mound', at: [66, 34], radius: 60, height: 5 },
    { kind: 'mound', at: [-150, 20], radius: 60, height: 7 },
  ],
  ramps: [{ at: 0.79, run: 9, height: 1.5, width: 9, side: 3 }],
  gaps: [
    { name: "Badger's Gap", leave: 0.165, join: 0.292, via: [] },
    { name: 'Top Gate', leave: 0.462, join: 0.585, via: [] },
    { name: 'Dewpond Cut', leave: 0.735, join: 0.842, via: [] },
  ],
  crates: [0.12, 0.31, 0.5, 0.69, 0.957],
  edge: 'wall',
  landmark: { kind: 'windmill', at: [58, 26], turn: 0.5 },
  carpets: [
    { colour: '#e0301a', kind: 'poppy', at: [22, 12], radius: 34 },
    { colour: '#8d6be0', kind: 'lavender', at: [-78, 62], radius: 26 },
    { colour: '#e0301a', kind: 'poppy', at: [60, -84], radius: 24 },
    { colour: '#f4d23a', kind: 'buttercup', at: [-60, -70], radius: 34 },
  ],
  sun: { turn: 38, height: 29 },
};
