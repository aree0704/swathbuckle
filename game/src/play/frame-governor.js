// Keeps the picture moving: when frames run late it draws fewer pixels, and says so when that is not enough.

const LATE = 1 / 48;
const EARLY = 1 / 57;

export class FrameGovernor {
  constructor(onScale) {
    this.scale = 1;
    this.average = 1 / 60;
    this.wait = 2;
    this.onScale = onScale;
    this.struggling = false;
  }

  frame(dt) {
    if (dt > 0.4) return;
    this.average += (dt - this.average) * 0.06;
    this.wait -= dt;
    if (this.wait > 0) return;
    this.wait = 1.2;
    if (this.average > LATE && this.scale > 0.5) this.change(Math.max(0.5, this.scale * 0.86));
    else if (this.average > LATE * 1.3) this.struggling = true;
    else if (this.average < EARLY && this.scale < 1) this.change(Math.min(1, this.scale * 1.06));
  }

  change(scale) {
    this.scale = scale;
    this.onScale(scale);
  }
}
