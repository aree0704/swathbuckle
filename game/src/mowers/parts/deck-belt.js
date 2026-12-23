// The drive belt on top of a deck: it runs round the blade pulleys, and its ribs really travel.
import * as THREE from 'three';

const RIB = new THREE.BoxGeometry(0.012, 0.03, 0.026);
const BAND = new THREE.MeshStandardMaterial({ color: '#17181a', roughness: 0.8 });
const MARKS = new THREE.MeshStandardMaterial({ color: '#d9b23c', roughness: 0.7 });

/** A belt round two pulleys `half` metres left and right of the middle, `radius` wide, `y` above the ground. */
export function makeDeckBelt(half, radius, y) {
  const straight = half * 2;
  const bend = Math.PI * radius;
  const round = 2 * (straight + bend);
  // Where the belt is `s` metres along its loop, and which way it faces there.
  const at = (s) => {
    s = ((s % round) + round) % round;
    if (s < straight) return [-half + s, radius, 0];
    if (s < straight + bend) { const a = (s - straight) / radius; return [half + Math.sin(a) * radius, Math.cos(a) * radius, a]; }
    if (s < straight * 2 + bend) return [half - (s - straight - bend), -radius, Math.PI];
    const a = (s - straight * 2 - bend) / radius;
    return [-half - Math.sin(a) * radius, -Math.cos(a) * radius, Math.PI + a];
  };

  const group = new THREE.Group();
  const points = Array.from({ length: 40 }, (_, k) => { const [x, z] = at((k / 40) * round); return new THREE.Vector3(x, y, z); });
  const band = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points, true), 80, 0.014, 5, true), BAND);
  const count = Math.round(round / 0.13);
  const ribs = new THREE.InstancedMesh(RIB, MARKS, count);
  group.add(band, ribs);

  const place = new THREE.Object3D();
  let gone = 0;
  group.userData.run = (metres) => {
    gone = (gone + metres) % round;
    for (let k = 0; k < count; k++) {
      const [x, z, a] = at(gone + (k / count) * round);
      place.position.set(x, y, z);
      place.rotation.y = a;
      place.updateMatrix();
      ribs.setMatrixAt(k, place.matrix);
    }
    ribs.instanceMatrix.needsUpdate = true;
  };
  group.userData.run(0);
  return group;
}
