// The one item you hold, as a seed packet with its name and the key that uses it.
import { ITEMS } from '../items/item-list.js';
import { itemIcon } from './item-icons.js';

export class ItemSlot {
  constructor(parent) {
    this.box = document.createElement('div');
    this.box.className = 'item-slot';
    this.box.innerHTML = '<span></span><div></div>';
    parent.append(this.box);
    this.label = this.box.querySelector('span');
    this.picture = this.box.querySelector('div');
    this.shown = undefined;
  }

  update(kart) {
    if (kart.item === this.shown) return;
    this.shown = kart.item;
    this.box.classList.toggle('empty', !kart.item);
    this.label.textContent = kart.item ? ITEMS[kart.item].name : 'No item';
    this.box.style.setProperty('--item', kart.item ? ITEMS[kart.item].colour : '#5d6b4c');
    this.picture.innerHTML = kart.item ? itemIcon(kart.item) : '';
  }
}
