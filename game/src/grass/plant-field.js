// Plants a whole field with one kind of plant: square tiles that share one tuft and thin out with distance.
import * as THREE from 'three';
import { FIELD_SIZE } from '../fields/land.js';
import { makeRandom } from '../maths/random.js';
import { PLANT_FRAGMENT, PLANT_VERTEX } from './plant-shader.js';
import { turfColour } from './turf-colour.js';

const TILE = 16;

/**
 * options: close, far (tuft geometries), perSquareMetre, where 'course' | 'verge', colours {base, mid, tip, petal, heart},
 * height, flower, carpetPick, reach (metres to the last plant), dense (metres of full density).
 */
export class PlantField {
  constructor(field, shared, options) {
    this.group = new THREE.Group();
    this.group.name = `plants-${options.where}-${options.seed ?? 'crop'}`;
    this.options = options;
    this.reach = options.reach ?? 120;
    this.levels = this.makeLevels(options);
    this.material = this.makeMaterial(field, shared, options);
    this.tiles = [];
    this.layTiles(field, options);
  }

  makeMaterial(field, shared, o) {
    const crop = field.crop;
    const color = (hex) => new THREE.Color(hex);
    // Pasture is grass like the lanes; what is sown on the course keeps the colour of its crop.
    const stem = o.where === 'verge' ? turfColour : color;
    const defines = {};
    if (o.where === 'course') defines.ON_COURSE = 1;
    if (o.flower) defines.FLOWER = 1;
    if (o.carpetPick !== undefined) defines.CARPET = 1;
    const material = new THREE.ShaderMaterial({
      vertexShader: PLANT_VERTEX,
      fragmentShader: PLANT_FRAGMENT,
      defines,
      lights: true,
      side: THREE.DoubleSide,
      uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.lights, {
        uBase: { value: stem(o.colours.base) },
        uMid: { value: stem(o.colours.mid) },
        uTip: { value: stem(o.colours.tip) },
        uPetal: { value: color(o.colours.petal ?? '#ffffff') },
        uHeart: { value: color(o.colours.heart ?? '#5a3a14') },
        uLawnDark: { value: turfColour(crop.lawnDark) },
        uLawnLight: { value: turfColour(crop.lawnLight) },
        uPlantHeight: { value: o.height },
        uTuftWidth: { value: o.tuftWidth ?? 1 },
        uFade: { value: new THREE.Vector2(o.dense ?? 26, this.reach) },
        uCarpetPick: { value: o.carpetPick ?? -1 },
        uCarpet: { value: carpetSpots(field) },
        uCarpetColor: { value: Array.from({ length: 8 }, () => new THREE.Color(1, 1, 1)) },
      }]),
    });
    Object.assign(material.uniforms, shared);
    return material;
  }

  makeLevels(o) {
    const full = Math.round(o.perSquareMetre * TILE * TILE);
    const random = makeRandom(o.seed ?? 9);
    const spots = new Float32Array(full * 4);
    for (let i = 0; i < full; i++) {
      spots[i * 4] = random() * TILE;
      spots[i * 4 + 1] = random() * TILE;
      spots[i * 4 + 2] = random();
      spots[i * 4 + 3] = i / full;
    }
    const attribute = new THREE.InstancedBufferAttribute(spots, 4);
    const level = (shape, share) => {
      const geometry = new THREE.InstancedBufferGeometry();
      geometry.index = shape.index;
      for (const name of ['position', 'normal', 'part']) geometry.setAttribute(name, shape.getAttribute(name));
      geometry.setAttribute('spot', attribute);
      geometry.instanceCount = Math.max(1, Math.ceil(full * share));
      geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(TILE / 2, 1, TILE / 2), TILE * 0.95);
      return geometry;
    };
    const dense = o.dense ?? 26;
    const shareAt = (d) => Math.min(1, (dense / Math.max(dense, d)) ** 2 * 1.13);
    const steps = [0, 30, 46, 64, 90];
    return steps.map((from, i) => ({ from, geometry: level(i === 0 ? o.close : o.far, shareAt(Math.max(0, from - TILE * 0.8))) }));
  }

  layTiles(field, o) {
    const half = FIELD_SIZE / 2;
    const { corridor, land } = field;
    for (let z = -half; z < half; z += TILE) {
      for (let x = -half; x < half; x += TILE) {
        let wanted = false;
        for (let k = 0; k < 25 && !wanted; k++) {
          const edge = corridor.distanceToEdge(x + ((k % 5) + 0.5) * TILE / 5, z + (Math.floor(k / 5) + 0.5) * TILE / 5);
          wanted = o.where === 'course' ? edge < 1.5 : edge > -1.5;
        }
        // A carpet of flowers is one round patch: no tile is laid where it cannot reach.
        if (wanted && o.carpetPick !== undefined) wanted = (field.plan.carpets ?? []).some((c) => carpetPickOf(c.kind) === o.carpetPick && Math.hypot(x + TILE / 2 - c.at[0], z + TILE / 2 - c.at[1]) < c.radius * 1.4 + TILE * 0.72);
        if (!wanted) continue;
        const mesh = new THREE.Mesh(this.levels[0].geometry, this.material);
        mesh.position.set(x, 0, z);
        mesh.updateMatrixWorld();
        mesh.matrixAutoUpdate = false;
        mesh.receiveShadow = true;
        mesh.userData.middle = new THREE.Vector3(x + TILE / 2, land.heightAt(x + TILE / 2, z + TILE / 2), z + TILE / 2);
        mesh.frustumCulled = false;
        this.tiles.push(mesh);
        this.group.add(mesh);
      }
    }
  }

  /** Picks the level of each tile for this camera, and hides the tiles it cannot see. */
  update(camera, frustum, detail = 1) {
    const sphere = PlantField.sphere;
    for (const tile of this.tiles) {
      const middle = tile.userData.middle;
      const away = Math.hypot(middle.x - camera.position.x, middle.z - camera.position.z);
      tile.visible = false;
      if (away - TILE * 0.71 > this.reach) continue;
      sphere.center.copy(middle);
      sphere.radius = TILE * 0.71 + 4;
      if (!frustum.intersectsSphere(sphere)) continue;
      tile.visible = true;
      let pick = 0;
      for (let i = 0; i < this.levels.length; i++) if (away * (2 - detail) >= this.levels[i].from) pick = i;
      tile.geometry = this.levels[pick].geometry;
    }
  }

  dispose() {
    this.material.dispose();
    for (const level of this.levels) level.geometry.dispose();
  }
}
PlantField.sphere = new THREE.Sphere();

const CARPET_KINDS = ['poppy', 'cornflower', 'daisy', 'buttercup', 'lavender', 'clover', 'foxglove', 'iris'];
export const carpetPickOf = (kind) => CARPET_KINDS.indexOf(kind);

function carpetSpots(field) {
  const list = field.plan.carpets ?? [];
  return Array.from({ length: 8 }, (_, i) => {
    const c = list[i];
    return c ? new THREE.Vector4(c.at[0], c.at[1], c.radius, carpetPickOf(c.kind)) : new THREE.Vector4(0, 0, 0, -1);
  });
}
