// Paint with clear coat, chrome, rubber, stitched canvas. Everything low on a mower gathers grass dust.
import * as THREE from 'three';

const DUST_GLSL = /* glsl */ `
float dustHash(vec3 p) { p = fract(p * 0.3183 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float dustNoise(vec3 x) {
  vec3 i = floor(x); vec3 f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(dustHash(i), dustHash(i + vec3(1,0,0)), f.x), mix(dustHash(i + vec3(0,1,0)), dustHash(i + vec3(1,1,0)), f.x), f.y),
    mix(mix(dustHash(i + vec3(0,0,1)), dustHash(i + vec3(1,0,1)), f.x), mix(dustHash(i + vec3(0,1,1)), dustHash(i + vec3(1,1,1)), f.x), f.y), f.z);
}`;

/** Adds grass dust near the ground and fine wear to a standard material, in the mower's own space. */
export function weather(material, { dust = 0.6, top = 0.62, wear = 0.12 } = {}) {
  material.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vOwn;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvOwn = position;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\nvarying vec3 vOwn;\n${DUST_GLSL}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        float dustGrain = dustNoise(vOwn * 9.0) * 0.6 + dustNoise(vOwn * 31.0) * 0.4;
        float dustLow = smoothstep(${top.toFixed(2)}, 0.05, vOwn.y + (dustGrain - 0.5) * 0.45) * ${dust.toFixed(2)};
        diffuseColor.rgb = mix(diffuseColor.rgb, mix(vec3(0.12, 0.13, 0.035), vec3(0.30, 0.25, 0.10), dustGrain), dustLow * smoothstep(0.3, 0.6, dustGrain));
        diffuseColor.rgb *= 0.94 + 0.1 * dustNoise(vOwn * 4.0);`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
        roughnessFactor = clamp(roughnessFactor + (dustNoise(vOwn * 22.0) - 0.4) * ${wear.toFixed(2)} + dustLow * 0.5, 0.04, 1.0);`);
  };
  material.customProgramCacheKey = () => `weather-${dust}-${top}-${wear}`;
  return material;
}

const shared = {};
function once(name, make) {
  return (shared[name] ??= make());
}

function paint(colour) {
  return weather(new THREE.MeshPhysicalMaterial({ color: colour, roughness: 0.42, metalness: 0.0, clearcoat: 1, clearcoatRoughness: 0.07 }), { dust: 0.62, top: 0.55 });
}

export function makeMaterials(paints) {
  return {
    paint: paint(paints.main),
    trim: paint(paints.trim ?? '#f3ead2'),
    accent: paint(paints.accent ?? '#2a2d2b'),
    canvas: weather(new THREE.MeshStandardMaterial({ color: paints.bag ?? '#d9cba4', roughness: 0.92, map: canvasWeave(), bumpMap: canvasWeave(), bumpScale: 0.6, side: THREE.DoubleSide }), { dust: 0.35, top: 0.5 }),
    seat: once('seat', () => weather(new THREE.MeshStandardMaterial({ color: '#3a2a20', roughness: 0.55 }), { dust: 0.1 })),
    dark: once('dark', () => weather(new THREE.MeshStandardMaterial({ color: '#23262a', roughness: 0.52, metalness: 0.2 }), { dust: 0.55 })),
    rubber: once('rubber', () => weather(new THREE.MeshStandardMaterial({ color: '#1c1c1d', roughness: 0.88 }), { dust: 0.26, top: 0.35 })),
    steel: once('steel', () => weather(new THREE.MeshStandardMaterial({ color: '#a9adb0', roughness: 0.42, metalness: 0.85 }), { dust: 0.4 })),
    chrome: once('chrome', () => new THREE.MeshStandardMaterial({ color: '#dfe2e4', roughness: 0.16, metalness: 1 })),
    brass: once('brass', () => new THREE.MeshStandardMaterial({ color: '#d7a545', roughness: 0.28, metalness: 1 })),
    lamp: once('lamp', () => new THREE.MeshStandardMaterial({ color: '#fff3cf', roughness: 0.12, emissive: '#ffdf9a', emissiveIntensity: 0.6 })),
    redLamp: once('redLamp', () => new THREE.MeshStandardMaterial({ color: '#b01208', roughness: 0.2, emissive: '#ff2a12', emissiveIntensity: 0.7 })),
    wood: once('wood', () => weather(new THREE.MeshStandardMaterial({ color: '#8a5a30', roughness: 0.7 }), { dust: 0.2 })),
    cutGrass: once('cutGrass', () => new THREE.MeshStandardMaterial({ color: '#7fae2a', roughness: 0.85 })),
    straw: once('straw', () => new THREE.MeshStandardMaterial({ color: '#d9b95a', roughness: 0.85 })),
    glass: once('glass', () => new THREE.MeshPhysicalMaterial({ color: '#9fc6d6', roughness: 0.05, metalness: 0, transparent: true, opacity: 0.35 })),
  };
}

let weave = null;
function canvasWeave() {
  if (weave) return weave;
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const pen = canvas.getContext('2d');
  pen.fillStyle = '#ececec';
  pen.fillRect(0, 0, size, size);
  for (let y = 0; y < size; y += 4) {
    for (let x = 0; x < size; x += 4) {
      const over = ((x + y) / 4) % 2;
      const g = (over ? 228 : 186) + ((x * 7 + y * 13) % 17);
      pen.fillStyle = `rgb(${g},${g},${g})`;
      pen.fillRect(x, y, 3.4, 3.4);
    }
  }
  weave = new THREE.CanvasTexture(canvas);
  weave.wrapS = weave.wrapT = THREE.RepeatWrapping;
  weave.colorSpace = THREE.SRGBColorSpace;
  weave.repeat.set(3, 3);
  weave.anisotropy = 4;
  return weave;
}
