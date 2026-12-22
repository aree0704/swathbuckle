// Parts that several buildings share: pitched roofs, arched windows, battlements.
import * as THREE from 'three';

/** A pitched roof along z: `foot` is the height of the eaves, `rise` how far the ridge stands above them. */
export function gable(bench, material, { width, length, foot, rise, at = [0, 0, 0], fill = 'stone' }) {
  const slope = Math.hypot(width / 2, rise);
  const angle = Math.atan2(rise, width / 2);
  for (const s of [-1, 1]) bench.box(material, [slope + 0.25, 0.24, length], [at[0] + (s * width) / 4, at[1] + foot + rise / 2 + 0.1, at[2]], [0, 0, -s * angle], 0.04);
  const end = new THREE.BufferGeometry();
  const w = width / 2 - 0.4;
  end.setAttribute('position', new THREE.Float32BufferAttribute([-w, 0, 0, w, 0, 0, 0, rise - 0.35, 0], 3));
  end.setAttribute('normal', new THREE.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 0, 0, 1], 3));
  end.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 0.5, 1], 2));
  for (const s of [-1, 1]) bench.add(fill, end, { at: [at[0], at[1] + foot, at[2] + s * (length / 2 - 0.45)], turn: [0, s > 0 ? 0 : Math.PI, 0] });
}

/** A pointed window set in a wall that faces `turn` (0 looks along +z). */
export function windowIn(bench, [x, y, z], turn, width, height) {
  const out = (d) => [x + Math.sin(turn) * d, y, z + Math.cos(turn) * d];
  bench.box('whitewash', [width + 0.24, height + 0.24, 0.12], out(0), [0, turn, 0], 0.05);
  bench.box('pane', [width, height, 0.16], out(0.03), [0, turn, 0], 0.03);
  bench.box('whitewash', [0.09, height, 0.2], out(0.03), [0, turn, 0], 0.01);
}

/** A ring of merlons on a round tower. */
export function battlements(bench, material, radius, y, count, at = [0, 0]) {
  for (let k = 0; k < count; k++) {
    const a = (k / count) * Math.PI * 2;
    bench.box(material, [0.8, 1, 0.5], [at[0] + Math.sin(a) * radius, y, at[1] + Math.cos(a) * radius], [0, a, 0], 0.04);
  }
}
