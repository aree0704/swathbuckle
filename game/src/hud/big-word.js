// One huge word in the middle of the picture for the moments that need it: three, two, one, MOW, FINISH.

export class BigWord {
  constructor(root) {
    this.box = document.createElement('div');
    this.box.className = 'big-word';
    root.append(this.box);
    this.left = 0;
  }

  show(text, seconds = 0.8, colour = '#ffffff') {
    this.box.textContent = text;
    this.box.style.color = colour;
    this.box.classList.remove('on');
    void this.box.offsetWidth;
    this.box.classList.add('on');
    this.left = seconds;
  }

  update(dt) {
    if (this.left <= 0) return;
    this.left -= dt;
    if (this.left <= 0) this.box.classList.remove('on');
  }
}
