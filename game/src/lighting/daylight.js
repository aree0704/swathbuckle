// One place for the light of the day: the sun, the sky's fill, the haze, and the uniforms that share them.
import * as THREE from 'three';

const DEFAULT = { turn: 36, height: 29, sun: '#ffd9a0', power: 2.1, sky: '#9fc3ee', fill: 0.56, haze: '#c3d3dc', hazeSun: '#f3dfb4', density: 0.00125 };

export function describeDaylight(plan) {
  const day = { ...DEFAULT, ...(plan.sun ?? {}) };
  const az = THREE.MathUtils.degToRad(day.turn);
  const el = THREE.MathUtils.degToRad(day.height);
  day.direction = new THREE.Vector3(Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az));
  return day;
}

/** The sun as a shadow-casting lamp that follows the camera, plus a soft sky lamp for the machines. */
export class SunLamp {
  constructor(day, detail = 'high') {
    this.day = day;
    this.sun = new THREE.DirectionalLight(new THREE.Color(day.sun), day.power * Math.PI * 0.92);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.setScalar(detail === 'high' ? 4096 : 2048);
    this.sun.shadow.bias = -0.0006;
    this.sun.shadow.normalBias = 0.03;
    this.sun.shadow.radius = 2.2;
    this.setSpan(46);
    this.sky = new THREE.HemisphereLight(new THREE.Color(day.sky), new THREE.Color('#b8b070'), day.fill * Math.PI * 0.68);
    this.group = new THREE.Group();
    this.group.add(this.sun, this.sun.target, this.sky);
  }

  setSpan(span) {
    this.span = span;
    const eye = this.sun.shadow.camera;
    eye.left = -span;
    eye.right = span;
    eye.top = span;
    eye.bottom = -span;
    eye.near = 1;
    eye.far = 420;
    eye.updateProjectionMatrix();
  }

  /** Moves in whole texels so the shadow edges do not crawl. */
  follow(point) {
    const texel = (this.span * 2) / this.sun.shadow.mapSize.x;
    const snap = (v) => Math.round(v / (texel * 8)) * texel * 8;
    this.sun.target.position.set(snap(point.x), point.y, snap(point.z));
    this.sun.position.copy(this.sun.target.position).addScaledVector(this.day.direction, 200);
    this.sun.target.updateMatrixWorld();
    this.sun.updateMatrixWorld();
  }
}

/** Uniforms used by every plant and by the ground. The same objects are shared, so one change reaches all. */
export function makeSharedUniforms(day, textures, crop, fieldSize, ownerColors) {
  const sunColor = new THREE.Color(day.sun).multiplyScalar(day.power);
  const skyLight = new THREE.Color(day.sky).multiplyScalar(day.fill);
  return {
    uCut: { value: textures.cut },
    uLand: { value: textures.land },
    uFieldSize: { value: fieldSize },
    uCropHeight: { value: crop.height },
    uSunDir: { value: day.direction },
    uSunColor: { value: new THREE.Vector3(sunColor.r, sunColor.g, sunColor.b) },
    uSkyLight: { value: new THREE.Vector3(skyLight.r, skyLight.g, skyLight.b) },
    uBounce: { value: new THREE.Vector3(0.16, 0.13, 0.05) },
    uHaze: { value: new THREE.Color(day.haze) },
    uHazeSun: { value: new THREE.Color(day.hazeSun) },
    uHazeDensity: { value: day.density },
    uTime: { value: 0 },
    uMowers: { value: Array.from({ length: 8 }, () => new THREE.Vector4(9999, 9999, 1, 0)) },
    uOwnerColor: { value: ownerColors },
    // How much of a racer's colour their lane carries across the valley, and what share of that underfoot.
    uOwnerTint: { value: 0.26 },
    uOwnerNear: { value: 1 },
    uDuck: { value: new THREE.Vector4(0, 0, 0, 0) },
  };
}
