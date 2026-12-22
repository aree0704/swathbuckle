// Every field has one landmark you can steer by.
import { buildBalloon } from './balloon.js';
import { buildBarn } from './barn.js';
import { buildCastle } from './castle.js';
import { buildChurch } from './church.js';
import { buildLighthouse } from './lighthouse.js';
import { buildOak } from './oak.js';
import { buildScarecrow } from './scarecrow.js';
import { buildSilo } from './silo.js';
import { buildStones } from './stones.js';
import { buildViaduct } from './viaduct.js';
import { buildWatermill } from './watermill.js';
import { buildWindmill } from './windmill.js';

const BUILDERS = {
  windmill: buildWindmill, church: buildChurch, barn: buildBarn, silo: buildSilo, watermill: buildWatermill, stones: buildStones,
  viaduct: buildViaduct, castle: buildCastle, balloon: buildBalloon, lighthouse: buildLighthouse, scarecrow: buildScarecrow, oak: buildOak,
};
export const LANDMARK_KINDS = Object.keys(BUILDERS);

export function placeLandmark(field) {
  const { landmark } = field.plan;
  if (!landmark || !BUILDERS[landmark.kind]) return null;
  const group = BUILDERS[landmark.kind]();
  const [x, z] = landmark.at;
  group.position.set(x, field.land.heightAt(x, z) - 0.3, z);
  group.rotation.y = landmark.turn ?? 0;
  group.scale.setScalar(landmark.scale ?? 1);
  return group;
}
