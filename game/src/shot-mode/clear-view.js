// Fells the trees that would stand behind the minimap in one picture, so that the map lies on something plain.
import * as THREE from 'three';

/** `corner` is the part of the picture to keep clear: {left, bottom} in screen units from -1 to 1, up to the top right. */
export function clearUnderMap(trees, camera, corner) {
  const at = new THREE.Matrix4();
  const spot = new THREE.Vector3();
  const gone = new THREE.Matrix4().makeScale(0, 0, 0);
  camera.updateMatrixWorld();
  camera.updateProjectionMatrix();
  for (const wood of trees.children) {
    if (!wood.isInstancedMesh || wood.name === 'hedgerows') continue;
    for (let i = 0; i < wood.count; i++) {
      wood.getMatrixAt(i, at);
      spot.set(0, 5, 0).applyMatrix4(at);
      const away = spot.distanceTo(camera.position);
      spot.project(camera);
      // Only those near enough to be large: a wood on the horizon is a line, and may stay.
      if (away < 190 && spot.z < 1 && spot.x > corner.left && spot.x < 1.25 && spot.y > corner.bottom && spot.y < 1.6) wood.setMatrixAt(i, gone);
    }
    wood.instanceMatrix.needsUpdate = true;
  }
}
