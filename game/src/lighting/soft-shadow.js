// The dark patch where something heavy meets the grass. The sun's own shadow falls away to one side; this one
// stays underneath, and it is what makes a wheel stand on the ground instead of hanging over it.
import * as THREE from 'three';

let patch = null;

function softPatch() {
  if (patch) return patch;
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const pen = canvas.getContext('2d');
  const fade = pen.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  fade.addColorStop(0, 'rgba(255,255,255,1)');
  fade.addColorStop(0.45, 'rgba(255,255,255,0.72)');
  fade.addColorStop(1, 'rgba(255,255,255,0)');
  pen.fillStyle = fade;
  pen.fillRect(0, 0, size, size);
  patch = new THREE.CanvasTexture(canvas);
  return patch;
}

const shadowMaterial = (strength) => new THREE.MeshBasicMaterial({ color: '#10180a', map: softPatch(), transparent: true, opacity: strength, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });

/** One flat patch, `wide` across and `long` along +z, lying at the origin. */
export function softShadow(wide, long, strength = 0.5) {
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(wide, long).rotateX(-Math.PI / 2), shadowMaterial(strength));
  mesh.renderOrder = 1;
  return mesh;
}

/** Many of them in one draw call: `places` is a list of {x, y, z, turn, size, slope: {x, z}}. */
export function softShadows(places, wide, long, strength = 0.5) {
  const mesh = new THREE.InstancedMesh(new THREE.PlaneGeometry(wide, long).rotateX(-Math.PI / 2), shadowMaterial(strength), Math.max(1, places.length));
  mesh.count = places.length;
  mesh.renderOrder = 1;
  const place = new THREE.Object3D();
  const up = new THREE.Vector3(0, 1, 0);
  const lie = new THREE.Vector3();
  places.forEach(({ x, y, z, turn, size, slope }, i) => {
    place.position.set(x, y + 0.03, z);
    place.quaternion.setFromUnitVectors(up, lie.set(-slope.x, 1, -slope.z).normalize());
    place.rotateY(turn);
    place.scale.setScalar(size);
    place.updateMatrix();
    mesh.setMatrixAt(i, place.matrix);
  });
  mesh.computeBoundingSphere();
  return mesh;
}
