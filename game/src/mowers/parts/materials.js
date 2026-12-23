// Paint with clear coat, chrome, rubber, stitched canvas. Everything low on a mower gathers grass dust.
import * as THREE from 'three';

const DUST_GLSL = /* glsl */ `
float dustHash(vec3 p) { p = fract(p * 0.3183 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float dustNoise(vec3 x) {
  vec3 i = floor(x); vec3 f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(dustHash(i), dustHash(i + vec3(1,0,0)), f.x), mix(dustHash(i + vec3(0,1,0)), dustHash(i + vec3(1,1,0)), f.x), f.y),
    mix(mix(dustHash(i + vec3(0,0,1)), dustHash(i + vec3(1,0,1)), f.x), mix(dustHash(i + vec3(0,1,1)), dustHash(i + vec3(1,1,1)), f.x), f.y), f.z);
}`;

// What years in the grass do to paint. The bench has marked every rounded edge: those are rubbed down to
// primer, whatever looks down is in shade, and the light of the sky runs along every outline.
const WORN_GLSL = /* glsl */ `
  float seen = 1.0 - smoothstep(0.006, 0.03, length(fwidth(vViewPosition)));
  // Chips come in clusters, and a bent edge loses its paint long before a flat panel does.
  float edge = smoothstep(0.1, 0.8, vBevel);
  float chips = dustNoise(vOwn * 11.0) * 0.55 + dustNoise(vOwn * 43.0) * 0.45;
  float low = smoothstep(0.75, 0.3, vOwn.y);
  float rub = smoothstep(0.84 - edge * 0.34 - low * 0.1, 0.88 - edge * 0.27 - low * 0.1, chips) * seen;
  float scratch = smoothstep(0.955, 0.99, dustNoise(vOwn * vec3(9.0, 60.0, 6.0) + 7.0)) * seen;
  diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * 0.22 + vec3(0.055, 0.05, 0.045), min(1.0, rub * 0.85 + scratch * 0.3));
  vec3 upward = (vec4(normal, 0.0) * viewMatrix).xyz;
  diffuseColor.rgb *= mix(0.5, 1.0, smoothstep(-0.75, 0.35, upward.y)) * mix(0.62, 0.94, smoothstep(0.1, 0.85, vOwn.y));
  roughnessFactor = min(1.0, roughnessFactor + rub * 0.35);`;
const RIM_GLSL = /* glsl */ `
  float grazing = 1.0 - saturate(dot(normal, normalize(vViewPosition)));
  float outline = pow(grazing, 3.2);
  // The lacquer mirrors the day: sky with clouds above, a ragged line of ripe crop below, both sharp where it is clean.
  vec3 mirrored = (vec4(reflect(-normalize(vViewPosition), normal), 0.0) * viewMatrix).xyz;
  float clouds = smoothstep(0.42, 0.66, dustNoise(mirrored * vec3(4.0, 9.0, 4.0) + 3.0) * 0.7 + dustNoise(mirrored * 17.0) * 0.3);
  float overCrop = smoothstep(0.0, 0.05, mirrored.y - 0.1 - 0.07 * dustNoise(vec3(mirrored.xz * 24.0, 1.0)));
  vec3 day = mix(vec3(0.16, 0.11, 0.03), mix(vec3(0.16, 0.26, 0.44), vec3(0.9, 0.86, 0.78), clouds), overCrop);
  float shine = (0.02 + 0.42 * pow(grazing, 6.0)) * (1.0 - min(1.0, dustLow * 1.3 + rub));
  outgoingLight = mix(outgoingLight, day, shine);
  // Paint in the shade keeps its colour: grey light from the sky would turn red into pink.
  float plain = dot(outgoingLight, vec3(0.3, 0.59, 0.11));
  float vivid = max(diffuseColor.r, max(diffuseColor.g, diffuseColor.b)) - min(diffuseColor.r, min(diffuseColor.g, diffuseColor.b));
  outgoingLight = max(vec3(0.0), mix(vec3(plain), outgoingLight, 1.0 + 0.42 * smoothstep(0.15, 0.5, vivid) * (1.0 - smoothstep(0.08, 0.24, plain))));
  outgoingLight += (diffuseColor.rgb * 0.9 + 0.015) * vec3(1.0, 0.93, 0.76) * outline * smoothstep(-0.25, 0.6, upward.y) * 0.7;`;

/** Adds grass dust near the ground and fine wear to a standard material, in the mower's own space. */
export function weather(material, { dust = 0.6, top = 0.62, wear = 0.12, worn = false } = {}) {
  material.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\nvarying vec3 vOwn;${worn ? '\nattribute float bevel;\nvarying float vBevel;' : ''}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\nvOwn = position;${worn ? '\nvBevel = bevel;' : ''}`);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\nvarying vec3 vOwn;\n${worn ? 'varying float vBevel;\n' : ''}${DUST_GLSL}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        float dustGrain = dustNoise(vOwn * 9.0) * 0.6 + dustNoise(vOwn * 31.0) * 0.4;
        float dustLow = smoothstep(${top.toFixed(2)}, 0.05, vOwn.y + (dustGrain - 0.5) * 0.45) * ${dust.toFixed(2)};
        diffuseColor.rgb = mix(diffuseColor.rgb, mix(vec3(0.12, 0.13, 0.035), vec3(0.30, 0.25, 0.10), dustGrain), dustLow * smoothstep(0.3, 0.6, dustGrain));
        diffuseColor.rgb *= 0.94 + 0.1 * dustNoise(vOwn * 4.0);`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
        roughnessFactor = clamp(roughnessFactor + (dustNoise(vOwn * 22.0) - 0.4) * ${wear.toFixed(2)} + dustLow * 0.5, 0.04, 1.0);`);
    if (worn) shader.fragmentShader = shader.fragmentShader
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n${WORN_GLSL}`)
      .replace('#include <opaque_fragment>', `${RIM_GLSL}\n#include <opaque_fragment>`);
  };
  material.customProgramCacheKey = () => `weather-${dust}-${top}-${wear}-${worn}`;
  return material;
}

const shared = {};
function once(name, make) {
  return (shared[name] ??= make());
}

function paint(colour) {
  return weather(new THREE.MeshPhysicalMaterial({ color: colour, roughness: 0.5, metalness: 0.0, clearcoat: 1, clearcoatRoughness: 0.035 }), { dust: 0.72, top: 0.58, worn: true });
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
