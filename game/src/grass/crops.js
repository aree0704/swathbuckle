// What grows in each field. The crop changes how the rule plays, not only the colour:
// speeds are in km/h, `bag` is how fast it fills, `cuts` is how many passes open a lane.

export const CROPS = {
  meadow: {
    label: 'meadow hay', shape: 'grass', height: 1.42, road: 64, tall: 39, rolled: 70, bag: 1, cuts: 1, grip: 1, density: 1,
    base: '#4d4f1c', mid: '#a87a2c', tip: '#dfa750', lawnDark: '#5a9a2c', lawnLight: '#a3d04e',
    flowers: [['poppy', '#e02a16', 0.5], ['cornflower', '#3f57e0', 0.35], ['daisy', '#fff6e2', 0.3]],
  },
  wheat: {
    label: 'wheat', shape: 'wheat', height: 1.35, road: 63, tall: 34, rolled: 70, bag: 2, cuts: 1, grip: 1, density: 1.15,
    base: '#7c6420', mid: '#cf9526', tip: '#f3b83c', lawnDark: '#a5873c', lawnLight: '#d6b860',
    flowers: [['poppy', '#e02a16', 0.4]],
  },
  sunflower: {
    label: 'sunflowers', shape: 'sunflower', height: 2.15, road: 62, tall: 36, rolled: 68, bag: 1.4, cuts: 1, grip: 1, density: 0.5,
    base: '#33591c', mid: '#4f7f28', tip: '#6e9a34', lawnDark: '#5e6f2a', lawnLight: '#8c9b43',
    flowers: [],
  },
  maize: {
    label: 'maize', shape: 'maize', height: 2.5, road: 62, tall: 29, rolled: 69, bag: 1.5, cuts: 2, grip: 1, density: 0.62,
    base: '#3d6420', mid: '#5f8f2c', tip: '#c5b356', lawnDark: '#806f34', lawnLight: '#a9954c',
    flowers: [],
  },
  reed: {
    label: 'reeds', shape: 'reed', height: 1.95, road: 60, tall: 35, rolled: 66, bag: 1.1, cuts: 1, grip: 0.72, density: 0.95,
    base: '#4c5f28', mid: '#a4923e', tip: '#d3b268', lawnDark: '#4b7450', lawnLight: '#7da36a',
    flowers: [['iris', '#f2c41e', 0.35]],
  },
  clover: {
    label: 'red clover', shape: 'clover', height: 0.95, road: 66, tall: 45, rolled: 71, bag: 0.8, cuts: 1, grip: 1.06, density: 1.1,
    base: '#2c5a1e', mid: '#3f7d2a', tip: '#5f9c38', lawnDark: '#3f8a28', lawnLight: '#93c948',
    flowers: [['clover', '#d63f7c', 2.6], ['daisy', '#fff6e2', 0.5]],
  },
  rye: {
    label: 'frost rye', shape: 'wheat', height: 1.6, road: 61, tall: 36, rolled: 69, bag: 1.3, cuts: 1, grip: 0.82, density: 1.05,
    base: '#5e6c56', mid: '#a9a67c', tip: '#dcd2a6', lawnDark: '#6f9a86', lawnLight: '#b7d2bd',
    flowers: [],
  },
  lavender: {
    label: 'lavender', shape: 'lavender', height: 1.05, road: 64, tall: 42, rolled: 70, bag: 0.9, cuts: 1, grip: 1, density: 1,
    base: '#48613a', mid: '#6a5aa8', tip: '#9a6fe0', lawnDark: '#4d8330', lawnLight: '#8fbb4a',
    flowers: [['daisy', '#fff6e2', 0.12]],
  },
  poppies: {
    label: 'poppies', shape: 'grass', height: 1.18, road: 65, tall: 41, rolled: 70, bag: 0.9, cuts: 1, grip: 1, density: 0.75,
    base: '#3c5f24', mid: '#6d8f34', tip: '#9db24a', lawnDark: '#3f8428', lawnLight: '#8cc244',
    flowers: [['poppy', '#ea2a12', 6.2], ['cornflower', '#3f57e0', 0.4]],
  },
  flax: {
    label: 'blue flax', shape: 'grass', height: 1.12, road: 65, tall: 42, rolled: 71, bag: 0.9, cuts: 1, grip: 1, density: 0.85,
    base: '#3a5f34', mid: '#5f8a4a', tip: '#8fae62', lawnDark: '#478a34', lawnLight: '#96c552',
    flowers: [['cornflower', '#4f7df0', 5.4], ['daisy', '#fff6e2', 0.3]],
  },
  barley: {
    label: 'barley', shape: 'barley', height: 1.2, road: 64, tall: 37, rolled: 71, bag: 1.6, cuts: 1, grip: 1, density: 1.15,
    base: '#6e7030', mid: '#c3a23c', tip: '#eec452', lawnDark: '#8d8a3c', lawnLight: '#c6b75a',
    flowers: [['cornflower', '#3f57e0', 0.5]],
  },
  fern: {
    label: 'bracken', shape: 'fern', height: 1.5, road: 62, tall: 33, rolled: 68, bag: 1.2, cuts: 2, grip: 0.95, density: 0.8,
    base: '#3a4d1a', mid: '#8a7426', tip: '#cf7f2a', lawnDark: '#4c7a2a', lawnLight: '#86ac44',
    flowers: [['foxglove', '#c65bb8', 0.5]],
  },
};

export const KMH = 1 / 3.6;
