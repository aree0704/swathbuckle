// Every field has one landmark you can steer by.
import { buildWindmill } from './windmill.js';

const BUILDERS = { windmill: buildWindmill };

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
