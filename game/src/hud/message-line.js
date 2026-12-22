// Short news under the hook line: a lap, a gap opened, who you spun. One at a time, never over the mower.

export class MessageLine {
  constructor(root) {
    this.box = document.createElement('div');
    this.box.className = 'message';
    root.append(this.box);
    this.queue = [];
    this.left = 0;
  }

  say(text, colour = '#fff8e6', seconds = 1.8) {
    if (this.queue.length > 2) this.queue.shift();
    this.queue.push({ text, colour, seconds });
  }

  clear() {
    this.queue = [];
    this.left = 0;
    this.box.classList.remove('on');
  }

  update(dt) {
    this.left -= dt;
    if (this.left > 0) return;
    const next = this.queue.shift();
    if (!next) { this.box.classList.remove('on'); return; }
    this.left = next.seconds;
    this.box.textContent = next.text;
    this.box.style.color = next.colour;
    this.box.classList.add('on');
  }
}
