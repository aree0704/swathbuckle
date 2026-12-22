// The one rule of the game lives here: a grid of how tall the crop stands, who cut it and how often.
// The physics, the blades, the ground and the minimap all read this same grid.
import { FIELD_SIZE } from '../fields/land.js';

export const CUT_CELLS = 1024;
export const CELL = FIELD_SIZE / CUT_CELLS;
const HEIGHT = 0;
const OWNER = 1;
const PASSES = 2;
const STRIPE = 3;
const PASTURE = 255;

export class CutMap {
  constructor(corridor, cutsNeeded = 1) {
    this.data = new Uint8Array(CUT_CELLS * CUT_CELLS * 4);
    this.lastPass = new Uint8Array(CUT_CELLS * CUT_CELLS);
    this.cutsNeeded = cutsNeeded;
    this.owned = new Uint32Array(9);
    this.total = 0;
    this.dirty = [];
    this.standUp(corridor);
  }

  standUp(corridor) {
    for (let j = 0; j < CUT_CELLS; j++) {
      for (let i = 0; i < CUT_CELLS; i++) {
        const o = (j * CUT_CELLS + i) * 4;
        const inside = corridor.distanceToEdge((i + 0.5) * CELL - FIELD_SIZE / 2, (j + 0.5) * CELL - FIELD_SIZE / 2) < -0.15;
        this.data[o + HEIGHT] = inside ? 255 : 0;
        this.data[o + OWNER] = inside ? 0 : PASTURE;
        if (inside) this.total++;
      }
    }
  }

  offset(x, z) {
    const i = Math.floor((x + FIELD_SIZE / 2) / CELL);
    const j = Math.floor((z + FIELD_SIZE / 2) / CELL);
    if (i < 0 || j < 0 || i >= CUT_CELLS || j >= CUT_CELLS) return -1;
    return (j * CUT_CELLS + i) * 4;
  }

  /** 0 for a cut lane, 1 for a full standing crop. */
  heightAt(x, z) {
    const o = this.offset(x, z);
    return o < 0 ? 0 : this.data[o + HEIGHT] / 255;
  }

  ownerAt(x, z) {
    const o = this.offset(x, z);
    return o < 0 || this.data[o + OWNER] === PASTURE ? 0 : this.data[o + OWNER];
  }

  passesAt(x, z) {
    const o = this.offset(x, z);
    return o < 0 ? 0 : this.data[o + PASSES];
  }

  shareCutBy(owner) {
    return this.owned[owner] / this.total;
  }

  /** Mows a strip from one point to the next. Returns the square metres newly cut. */
  mow(x0, z0, x1, z1, halfWidth, owner, passNumber, stripe) {
    let fresh = 0;
    this.eachCell(x0, z0, x1, z1, halfWidth, (o, across) => {
      const data = this.data;
      if (data[o + OWNER] === PASTURE) return;
      const cell = o >> 2;
      if (this.lastPass[cell] === passNumber) return;
      this.lastPass[cell] = passNumber;
      if (data[o + HEIGHT] > 40) {
        const left = data[o + HEIGHT] - Math.ceil(255 / this.cutsNeeded);
        fresh += Math.min(1, (data[o + HEIGHT] - Math.max(0, left)) / 255);
        data[o + HEIGHT] = left > 40 ? left : 0;
        if (left > 40) return;
        const before = data[o + OWNER];
        if (before) this.owned[before]--;
        data[o + OWNER] = owner;
        this.owned[owner]++;
        data[o + PASSES] = 1;
      } else if (data[o + PASSES] < 9) data[o + PASSES]++;
      data[o + STRIPE] = stripe > 0 ? 200 + across * 40 : 40 + across * 40;
    });
    return fresh * CELL * CELL;
  }

  /** The crop springs back inside a strip: seed bombs and rain do this. */
  regrow(x0, z0, x1, z1, halfWidth) {
    this.eachCell(x0, z0, x1, z1, halfWidth, (o) => {
      const data = this.data;
      if (data[o + OWNER] === PASTURE) return;
      if (data[o + OWNER]) this.owned[data[o + OWNER]]--;
      data[o + OWNER] = 0;
      data[o + HEIGHT] = 255;
      data[o + PASSES] = 0;
      this.lastPass[o >> 2] = 0;
    });
  }

  /** Flattens the starting grid before the race: mown, but by nobody. */
  mowGrid(x0, z0, x1, z1, halfWidth) {
    this.eachCell(x0, z0, x1, z1, halfWidth, (o, across) => {
      if (this.data[o + OWNER] === PASTURE) return;
      this.data[o + HEIGHT] = 0;
      this.data[o + PASSES] = 2;
      this.data[o + STRIPE] = Math.floor((across + 1) * halfWidth / 2.6) % 2 ? 220 : 40;
    });
  }

  eachCell(x0, z0, x1, z1, halfWidth, visit) {
    const toCell = (v) => (v + FIELD_SIZE / 2) / CELL;
    const iFirst = Math.max(0, Math.floor(toCell(Math.min(x0, x1) - halfWidth)));
    const iLast = Math.min(CUT_CELLS - 1, Math.ceil(toCell(Math.max(x0, x1) + halfWidth)));
    const jFirst = Math.max(0, Math.floor(toCell(Math.min(z0, z1) - halfWidth)));
    const jLast = Math.min(CUT_CELLS - 1, Math.ceil(toCell(Math.max(z0, z1) + halfWidth)));
    const vx = x1 - x0;
    const vz = z1 - z0;
    const len2 = vx * vx + vz * vz || 1e-9;
    const len = Math.sqrt(len2);
    for (let j = jFirst; j <= jLast; j++) {
      const pz = (j + 0.5) * CELL - FIELD_SIZE / 2 - z0;
      for (let i = iFirst; i <= iLast; i++) {
        const px = (i + 0.5) * CELL - FIELD_SIZE / 2 - x0;
        const t = Math.max(0, Math.min(1, (px * vx + pz * vz) / len2));
        const ex = px - vx * t;
        const ez = pz - vz * t;
        if (ex * ex + ez * ez > halfWidth * halfWidth) continue;
        visit((j * CUT_CELLS + i) * 4, (px * -vz + pz * vx) / (len * halfWidth));
      }
    }
    if (iLast >= iFirst && jLast >= jFirst) this.dirty.push([iFirst, jFirst, iLast - iFirst + 1, jLast - jFirst + 1]);
  }

  takeDirty() {
    const list = this.dirty;
    this.dirty = [];
    return list;
  }
}
