// The first board you pass on every field: its name, and what its crop does to your speed standing and cut.
import { LaneTags } from './lane-tags.js';

const PAST_THE_LINE = 30;
const OFF_THE_EDGE = 1.5;

export function speedBoard({ plan, path, corridor, land, crop }) {
  const tags = new LaneTags();
  const i = PAST_THE_LINE % path.count;
  // On whichever side has open pasture there, never in the way.
  const spots = [1, -1].map((side) => {
    const off = side * (corridor.halfWidth + OFF_THE_EDGE);
    return { x: path.x[i] - path.dz[i] * off, z: path.z[i] + path.dx[i] * off };
  });
  const spot = spots.find((s) => corridor.distanceToEdge(s.x, s.z) > 0.5) ?? spots[0];
  tags.stand({
    ...spot, y: land.heightAt(spot.x, spot.z), high: 1.3, scale: 1.9, colour: '#2f5c18',
    title: plan.name.toUpperCase(), line: `UNCUT ${crop.tall} · CUT ${crop.road} KM/H`,
  });
  tags.tags[0].rotation.y = Math.atan2(-path.dx[i], -path.dz[i]);
  return tags.group;
}
