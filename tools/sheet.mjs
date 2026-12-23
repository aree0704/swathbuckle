// Puts several look copies on one contact sheet, so that one glance covers them all.
//   node tools/sheet.mjs <out-name> <look-name> [...]      (names without .jpg, from .work/look)
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { openBrowser } from './browser.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const [out, ...names] = process.argv.slice(2);
const columns = names.length > 6 ? 3 : 2;
const cell = columns === 3 ? 360 : 560;
const rows = Math.ceil(names.length / columns);
const width = columns * cell;
const height = Math.round(rows * cell * 0.625);
const browser = await openBrowser({ width, height });
try {
  const page = await browser.newPage(width, height);
  await page.go('about:blank');
  const pictures = names.map((name) => `<img style="width:${cell}px;display:block" src="data:image/jpeg;base64,${readFileSync(join(root, '.work/look', `${name}.jpg`)).toString('base64')}">`);
  await page.evaluate(`document.body.style.cssText = 'margin:0;display:grid;grid-template-columns:repeat(${columns},${cell}px)'; document.body.innerHTML = ${JSON.stringify(pictures.join(''))}; Promise.all([...document.images].map((i) => i.decode()))`);
  let quality = 66;
  let image = await page.capture({ quality });
  while (image.length > 88000 && quality > 12) { quality -= 8; image = await page.capture({ quality }); }
  if (image.length > 88000) throw new Error(`${out}: ${image.length} B is too big to look at, put fewer pictures on it`);
  writeFileSync(join(root, '.work/look', `${out}.jpg`), image);
  console.log(`${out}.jpg: ${names.length} pictures, ${width}x${height}, ${image.length} B`);
} finally {
  await browser.close();
}
