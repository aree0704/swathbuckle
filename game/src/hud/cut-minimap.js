// The live minimap is the cut map itself: gold still stands, colour shows who cut it, dots are the mowers.
import { FIELD_SIZE } from '../fields/land.js';
import { CUT_CELLS } from '../grass/cut-map.js';
import { RACER_COLOURS } from '../mowers/handling-cards.js';

const SIZE = 256;

export class CutMinimap {
  constructor(parent) {
    this.canvas = document.createElement('canvas');
    this.canvas.width = this.canvas.height = SIZE;
    this.canvas.className = 'minimap';
    parent.append(this.canvas);
    this.pen = this.canvas.getContext('2d');
    this.base = document.createElement('canvas');
    this.base.width = this.base.height = SIZE;
    this.basePen = this.base.getContext('2d');
    this.image = this.basePen.createImageData(SIZE, SIZE);
    this.colours = [[232, 240, 214], ...RACER_COLOURS.map(parse)];
    this.wait = 0;
  }

  frame(field) {
    // Fit the course into the panel, whatever its shape.
    const { path } = field;
    let x0 = 999, x1 = -999, z0 = 999, z1 = -999;
    for (let i = 0; i < path.count; i++) {
      x0 = Math.min(x0, path.x[i]); x1 = Math.max(x1, path.x[i]);
      z0 = Math.min(z0, path.z[i]); z1 = Math.max(z1, path.z[i]);
    }
    const span = Math.max(x1 - x0, z1 - z0) + field.corridor.halfWidth * 2 + 14;
    this.view = { x: (x0 + x1) / 2 - span / 2, z: (z0 + z1) / 2 - span / 2, span };
  }

  drawCuts(race) {
    const { data } = race.cutMap;
    const out = this.image.data;
    const { x, z, span } = this.view;
    const crop = parse(race.field.crop.mapColour ?? race.field.crop.tip);
    const step = span / SIZE;
    for (let j = 0; j < SIZE; j++) {
      const cj = Math.floor((z + j * step + FIELD_SIZE / 2) / FIELD_SIZE * CUT_CELLS);
      for (let i = 0; i < SIZE; i++) {
        const ci = Math.floor((x + i * step + FIELD_SIZE / 2) / FIELD_SIZE * CUT_CELLS);
        const o = (j * SIZE + i) * 4;
        const inside = ci >= 0 && cj >= 0 && ci < CUT_CELLS && cj < CUT_CELLS;
        const c = inside ? (cj * CUT_CELLS + ci) * 4 : 0;
        if (!inside || data[c + 1] === 255) { out[o + 3] = 0; continue; }
        const tint = data[c] > 100 ? crop : this.colours[data[c + 1]] ?? this.colours[0];
        out[o] = tint[0];
        out[o + 1] = tint[1];
        out[o + 2] = tint[2];
        out[o + 3] = 255;
      }
    }
    this.basePen.putImageData(this.image, 0, 0);
  }

  update(race, you, dt) {
    if (!this.view) this.frame(race.field);
    this.wait -= dt;
    if (this.wait <= 0) { this.wait = 0.25; this.drawCuts(race); }
    const { pen } = this;
    pen.clearRect(0, 0, SIZE, SIZE);
    pen.save();
    pen.shadowColor = 'rgba(12,20,6,0.95)';
    pen.shadowBlur = 5;
    pen.drawImage(this.base, 0, 0);
    pen.drawImage(this.base, 0, 0);
    pen.restore();
    const at = (p) => [(p.x - this.view.x) / this.view.span * SIZE, (p.z - this.view.z) / this.view.span * SIZE];
    const { path } = race.field;
    const [lx, lz] = at({ x: path.x[0], z: path.z[0] });
    pen.save();
    pen.translate(lx, lz);
    pen.rotate(Math.atan2(path.dz[0], path.dx[0]) + Math.PI / 2);
    pen.fillStyle = '#fff';
    pen.fillRect(-11, -2.5, 22, 5);
    pen.restore();
    for (const kart of [...race.karts].reverse()) {
      const [x, y] = at(kart);
      const me = kart === you;
      pen.beginPath();
      pen.arc(x, y, me ? 9 : 6, 0, Math.PI * 2);
      pen.fillStyle = kart.mower.colour;
      pen.fill();
      pen.lineWidth = me ? 4 : 2.5;
      pen.strokeStyle = me ? '#ffffff' : '#1d2a12';
      pen.stroke();
    }
  }
}

const parse = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
