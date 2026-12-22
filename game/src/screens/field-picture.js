// A small drawing of a field for its card: crop colour, course line, gaps as dashes, start line.
import { CROPS } from '../grass/crops.js';
import { smoothPath } from '../maths/smooth-path.js';

export function drawFieldPicture(canvas, plan) {
  const pen = canvas.getContext('2d');
  const { width, height } = canvas;
  const crop = CROPS[plan.crop];
  const path = smoothPath(plan.points, true, 3);
  let [x0, x1, z0, z1] = [999, -999, 999, -999];
  for (let i = 0; i < path.count; i++) {
    x0 = Math.min(x0, path.x[i]); x1 = Math.max(x1, path.x[i]);
    z0 = Math.min(z0, path.z[i]); z1 = Math.max(z1, path.z[i]);
  }
  const scale = Math.min(width / (x1 - x0 + 34), height / (z1 - z0 + 34));
  const at = (x, z) => [width / 2 + (x - (x0 + x1) / 2) * scale, height / 2 + (z - (z0 + z1) / 2) * scale];
  pen.lineJoin = pen.lineCap = 'round';
  const trace = (line, closed) => {
    pen.beginPath();
    for (let i = 0; i < line.count; i++) pen.lineTo(...at(line.x[i], line.z[i]));
    if (closed) pen.closePath();
    pen.stroke();
  };
  const share = (s) => { const i = Math.round(s * path.count) % path.count; return [path.x[i], path.z[i]]; };
  pen.strokeStyle = '#1d2a12';
  pen.lineWidth = plan.halfWidth * 2 * scale + 5;
  trace(path, true);
  pen.strokeStyle = crop.mapColour ?? crop.tip;
  pen.lineWidth = plan.halfWidth * 2 * scale;
  trace(path, true);
  pen.strokeStyle = crop.lawnLight;
  pen.lineWidth = Math.max(2, 5 * scale);
  trace(path, true);
  pen.setLineDash([4, 6]);
  pen.strokeStyle = '#fffaf0';
  pen.lineWidth = 3;
  for (const gap of plan.gaps ?? []) trace(smoothPath([share(gap.leave), ...(gap.via ?? []), share(gap.join)], false, 3), false);
  pen.setLineDash([]);
  pen.fillStyle = '#fff';
  pen.strokeStyle = '#1d2a12';
  pen.beginPath();
  pen.arc(...at(path.x[0], path.z[0]), 5, 0, 7);
  pen.fill();
  pen.stroke();
}
