// The green of mown grass as it is painted: the crop list names it as the minimap shows it, bright and flat;
// out in the sun the same colour would be lime, so it is made a little bluer, duller and deeper. Straw stays straw.
import * as THREE from 'three';

const hsl = {};

export function turfColour(hex) {
  const colour = new THREE.Color(hex);
  colour.getHSL(hsl, THREE.SRGBColorSpace);
  // 0 for stubble the colour of straw, 1 for anything a cow would eat.
  const green = THREE.MathUtils.smoothstep(hsl.h, 0.145, 0.2) * (1 - THREE.MathUtils.smoothstep(hsl.h, 0.38, 0.45));
  return colour.setHSL(hsl.h + 0.022 * green, hsl.s * (1 - 0.13 * green), hsl.l * (1 - 0.07 * green), THREE.SRGBColorSpace);
}
