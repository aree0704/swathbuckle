// The two textures every plant and the ground read: the live cut map, and the land with its course edge.
import * as THREE from 'three';
import { FIELD_SIZE } from '../fields/land.js';
import { CUT_CELLS } from './cut-map.js';

const LAND_CELLS = 512;

export class FieldTextures {
  constructor(field, cutMap) {
    this.cutMap = cutMap;
    this.cut = new THREE.DataTexture(cutMap.data, CUT_CELLS, CUT_CELLS, THREE.RGBAFormat, THREE.UnsignedByteType);
    this.cut.magFilter = THREE.LinearFilter;
    this.cut.minFilter = THREE.LinearFilter;
    this.cut.needsUpdate = true;
    this.land = makeLandTexture(field);
  }

  /** Sends only the rectangles that were mown since the last frame. */
  sendDirty(renderer) {
    const dirty = this.cutMap.takeDirty();
    if (!dirty.length) return;
    const handle = renderer.properties.get(this.cut).__webglTexture;
    if (!handle || dirty.length > 160) {
      this.cut.needsUpdate = true;
      return;
    }
    const gl = renderer.getContext();
    renderer.state.activeTexture(gl.TEXTURE0);
    renderer.state.bindTexture(gl.TEXTURE_2D, handle);
    // Through the renderer, which remembers these switches: behind its back, the next painted board comes out upside down.
    const { state } = renderer;
    state.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    state.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    state.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
    state.pixelStorei(gl.UNPACK_ROW_LENGTH, CUT_CELLS);
    for (const [x, y, w, h] of dirty) {
      state.pixelStorei(gl.UNPACK_SKIP_PIXELS, x);
      state.pixelStorei(gl.UNPACK_SKIP_ROWS, y);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, x, y, w, h, gl.RGBA, gl.UNSIGNED_BYTE, this.cutMap.data);
    }
    state.pixelStorei(gl.UNPACK_ROW_LENGTH, 0);
    state.pixelStorei(gl.UNPACK_SKIP_PIXELS, 0);
    state.pixelStorei(gl.UNPACK_SKIP_ROWS, 0);
    renderer.state.unbindTexture();
  }

  dispose() {
    this.cut.dispose();
    this.land.dispose();
  }
}

function makeLandTexture(field) {
  const data = new Uint16Array(LAND_CELLS * LAND_CELLS * 4);
  const half = THREE.DataUtils.toHalfFloat;
  const cell = FIELD_SIZE / LAND_CELLS;
  for (let j = 0; j < LAND_CELLS; j++) {
    for (let i = 0; i < LAND_CELLS; i++) {
      const x = (i + 0.5) * cell - FIELD_SIZE / 2;
      const z = (j + 0.5) * cell - FIELD_SIZE / 2;
      const slope = field.land.slopeAt(x, z);
      const o = (j * LAND_CELLS + i) * 4;
      data[o] = half(field.land.heightAt(x, z));
      data[o + 1] = half(-slope.x);
      data[o + 2] = half(-slope.z);
      data[o + 3] = half(field.corridor.distanceToEdge(x, z));
    }
  }
  const texture = new THREE.DataTexture(data, LAND_CELLS, LAND_CELLS, THREE.RGBAFormat, THREE.HalfFloatType);
  texture.magFilter = THREE.LinearFilter;
  texture.minFilter = THREE.LinearFilter;
  texture.needsUpdate = true;
  return texture;
}
