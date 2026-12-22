// The clippings bag as a gauge: it fills with cut grass, swells, and glows when it is ready to burst.

export class BagGauge {
  constructor(parent) {
    this.box = document.createElement('div');
    this.box.className = 'bag';
    this.box.innerHTML = `
      <svg viewBox="0 0 120 116">
        <defs><clipPath id="bag-shape"><path class="bag-clip"/></clipPath></defs>
        <path class="bag-back"/>
        <g clip-path="url(#bag-shape)"><path class="bag-grass"/><path class="bag-grass-light"/></g>
        <path class="bag-line"/>
        <rect x="24" y="4" width="72" height="13" rx="6" class="bag-hoop"/>
      </svg><b></b><i>BAG</i>`;
    parent.append(this.box);
    this.percent = this.box.querySelector('b');
    this.outline = [...this.box.querySelectorAll('.bag-clip, .bag-back, .bag-line')];
    this.grass = this.box.querySelector('.bag-grass');
    this.light = this.box.querySelector('.bag-grass-light');
    this.shown = -1;
  }

  update(kart) {
    const fill = Math.round(kart.bag * 100) / 100;
    this.box.classList.toggle('bursting', kart.bursting);
    this.box.classList.toggle('ready', fill >= 0.95);
    if (fill === this.shown) return;
    this.shown = fill;
    const swell = 5 + fill * 11;
    const d = `M28 14 C${22 - swell} 44 ${20 - swell} 84 22 104 Q60 ${110 + fill * 5} 98 104 C${100 + swell} 84 ${98 + swell} 44 92 14 Z`;
    for (const path of this.outline) path.setAttribute('d', d);
    const top = 108 - fill * 88;
    this.grass.setAttribute('d', `M0 ${top + 4} Q15 ${top - 5} 30 ${top + 3} T60 ${top} T90 ${top + 3} T120 ${top} V120 H0 Z`);
    this.light.setAttribute('d', `M0 ${top + 14} Q20 ${top + 4} 40 ${top + 13} T80 ${top + 11} T120 ${top + 12} V${top + 20} Q80 ${top + 12} 40 ${top + 22} T0 ${top + 22} Z`);
    this.percent.textContent = `${Math.round(fill * 100)}%`;
  }
}
