// A board at the mouth of every hidden gap: what it saves while it stands uncut, and whose it is once it is open.
import * as THREE from 'three';
import { LaneTags } from './lane-tags.js';

const CLOSED = '#6b5a3a';

export class GapPosts {
  constructor(field) {
    this.field = field;
    this.group = new THREE.Group();
    this.posts = field.gaps.map((gap) => ({ gap, spot: mouthOf(gap, field), shownFor: null, tags: new LaneTags() }));
    for (const post of this.posts) {
      this.group.add(post.tags.group);
      paint(post, null);
    }
  }

  /** Repaints a board on the step its gap is opened. */
  update(gapBook) {
    this.posts.forEach((post, i) => {
      const { openedBy } = gapBook[i];
      if (openedBy && post.shownFor !== openedBy) paint(post, openedBy);
    });
  }
}

function paint(post, openedBy) {
  const { gap, spot, tags } = post;
  post.shownFor = openedBy;
  tags.dispose(); // the old board and its paint
  tags.stand({
    ...spot, title: gap.name.toUpperCase(), line: openedBy ? `OPEN · −${gap.saves} M` : `UNCUT · −${gap.saves} M`,
    colour: openedBy?.mower.colour ?? CLOSED, high: 1.5, scale: 1.8,
  });
  tags.tags[0].rotation.y = spot.turn;
}

// Beside the first step off the course, square to whoever drives up to it.
function mouthOf(gap, { corridor, land, path }) {
  const line = gap.path;
  let i = 0;
  while (i < line.count - 2 && !corridor.inGapOnly(line.x[i], line.z[i])) i++;
  const from = Math.round(gap.leave * path.count) % path.count;
  // On the side away from the course, so that the board never stands in anybody's way.
  const out = Math.sign(line.dx[i] * path.dz[from] - line.dz[i] * path.dx[from]) || 1;
  const off = gap.halfWidth + 1.1;
  const spots = [out, -out].map((side) => ({ x: line.x[i + 2] - line.dz[i] * side * off, z: line.z[i + 2] + line.dx[i] * side * off }));
  const spot = spots.find((s) => corridor.distanceToEdge(s.x, s.z) > 0.3) ?? spots[0];
  return { ...spot, y: land.heightAt(spot.x, spot.z), turn: Math.atan2(-path.dx[from] - line.dx[i], -path.dz[from] - line.dz[i]) };
}
