// Everything you see of a field: ground, crop, flowers, sky and sun, tied to one live cut map.
import * as THREE from 'three';
import { cropShape, pastureShape } from '../grass/crop-shapes.js';
import { FieldTextures } from '../grass/field-textures.js';
import { FLOWER_HEART, flowerShape } from '../grass/flower-shapes.js';
import { LawnLitter } from '../grass/lawn-litter.js';
import { PlantField, carpetPickOf } from '../grass/plant-field.js';
import { SunLamp, describeDaylight, makeSharedUniforms } from '../lighting/daylight.js';
import { SummerSky } from '../lighting/summer-sky.js';
import { makeGround } from './ground-mesh.js';
import { FIELD_SIZE } from './land.js';

export class FieldScene {
  constructor(renderer, field, cutMap, racerColours, detail = 'high') {
    this.renderer = renderer;
    this.field = field;
    this.scene = new THREE.Scene();
    this.day = describeDaylight(field.plan);
    this.textures = new FieldTextures(field, cutMap);
    this.shared = makeSharedUniforms(this.day, this.textures, field.crop, FIELD_SIZE, [new THREE.Color('#5e9e2e'), ...racerColours.map((c) => new THREE.Color(c))]);
    this.sky = new SummerSky(renderer, this.day, field.plan.sky);
    this.lamp = new SunLamp(this.day, detail);
    this.scene.add(this.sky.dome, this.lamp.group, makeGround(field, this.shared));
    this.scene.environment = this.sky.makeReflection(renderer);
    this.scene.environmentIntensity = 0.88;
    this.scene.fog = new THREE.FogExp2(new THREE.Color(this.day.haze), this.day.density * 0.85);
    this.plants = this.plantEverything(field, detail);
    for (const plants of this.plants) this.scene.add(plants.group);
    this.litter = new LawnLitter(field.crop, this.shared, detail === 'high' ? 1 : detail === 'medium' ? 0.55 : 0.25);
    this.scene.add(this.litter.group);
    this.ease = 1; // below 1 the crop thins out nearer to you, for machines that fall behind
    this.frustum = new THREE.Frustum();
    this.matrix = new THREE.Matrix4();
  }

  plantEverything(field, detail) {
    const { crop, plan } = field;
    const thin = detail === 'high' ? 1 : detail === 'medium' ? 0.6 : 0.35;
    const reach = detail === 'high' ? 130 : 95;
    const list = [new PlantField(field, this.shared, {
      where: 'course', close: cropShape(crop.shape, 'close'), far: cropShape(crop.shape, 'far'), perSquareMetre: 17 * crop.density * thin, height: crop.height, dense: 24, reach,
      colours: { base: crop.base, mid: crop.mid, tip: crop.tip, petal: crop.petal ?? '#ffc21a', heart: crop.heart ?? (crop.shape === 'lavender' ? '#5f7a48' : '#5a3212') },
    })];
    for (const [kind, colour, share] of crop.flowers) {
      list.push(new PlantField(field, this.shared, {
        where: 'course', flower: true, close: flowerShape(kind, 'close'), far: flowerShape(kind, 'far'), perSquareMetre: 1.5 * share * thin, height: crop.height * 1.03, dense: 30, reach, seed: 20 + carpetPickOf(kind),
        colours: { base: '#3c5a1e', mid: '#56792c', tip: '#6d8f36', petal: colour, heart: FLOWER_HEART[kind] },
      }));
    }
    list.push(new PlantField(field, this.shared, {
      where: 'verge', close: pastureShape('close'), far: pastureShape('far'), perSquareMetre: 7 * thin, height: 0.3, dense: 20, reach: 85, seed: 40, tuftWidth: 2.2,
      colours: { base: '#33591a', mid: '#5c8c2c', tip: '#a3b04a' },
    }));
    const kinds = new Map((plan.carpets ?? []).map((c) => [c.kind, c.colour]));
    for (const [kind, colour] of kinds) {
      list.push(new PlantField(field, this.shared, {
        where: 'verge', carpetPick: carpetPickOf(kind), close: flowerShape(kind, 'close'), far: flowerShape(kind, 'far'), perSquareMetre: (kind === 'lavender' ? 5 : 9) * thin, height: kind === 'lavender' ? 0.8 : 0.62, dense: 22, reach, seed: 60 + carpetPickOf(kind),
        colours: { base: '#35561c', mid: '#4f7a2a', tip: '#6d8f36', petal: colour, heart: FLOWER_HEART[kind] },
      }));
    }
    return list;
  }

  /** Call once a frame before drawing: `focus` is where the shadows should be sharpest. */
  update(camera, focus, time) {
    this.textures.sendDirty(this.renderer);
    this.shared.uTime.value = time;
    this.sky.drift(time);
    this.lamp.follow(focus);
    camera.updateMatrixWorld();
    this.matrix.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    this.frustum.setFromProjectionMatrix(this.matrix);
    for (const plants of this.plants) plants.update(camera, this.frustum, this.ease);
    this.litter.update(camera);
  }

  dispose() {
    for (const plants of this.plants) plants.dispose();
    this.litter.dispose();
    this.textures.dispose();
    this.sky.dispose();
    this.lamp.sun.shadow.map?.dispose();
    // Shared pictures such as straw and canvas are simply sent to the card again when the next race needs them.
    this.scene.traverse((o) => {
      if (!o.isMesh) return;
      o.geometry.dispose();
      for (const material of [o.material].flat()) for (const name of ['map', 'bumpMap', 'emissiveMap']) material[name]?.dispose();
    });
  }
}
