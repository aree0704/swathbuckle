// Takes the screenshots: serves game/, opens each shot in a headless browser and saves real renders.
//   CHROME=<path to chrome-headless-shell> node tools/shoot.mjs [name ...] [--query "&x=1"] [--size 1280x800] [--final]
// Writes .work/shots/<name>.jpg (full size) and .work/look/<name>.jpg (768x480); --final also fills screenshots/.
import { mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { openBrowser } from './browser.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const args = process.argv.slice(2);
const option = (name, fallback) => {
  const i = args.indexOf(name);
  return i < 0 ? fallback : args.splice(i, 2)[1];
};
const extra = option('--query', '');
const suffix = option('--as', '');
const [width, height] = option('--size', '1280x800').split('x').map(Number);
const crop = option('--crop', '').split(',').filter(Boolean).map(Number);
const final = args.includes('--final');
const wanted = args.filter((a) => !a.startsWith('--'));
const shots = JSON.parse(readFileSync(join(root, 'shots.json'), 'utf8'));
const list = wanted.length ? wanted.map((w) => shots.find((s) => s.name.includes(w)) ?? { name: `${w}.jpg`, query: `?shot=${w}&seed=1` }) : shots;

mkdirSync(join(root, '.work/shots'), { recursive: true });
mkdirSync(join(root, '.work/look'), { recursive: true });

const browser = await openBrowser({ width, height });
let failed = false;
try {
  for (const shot of list) {
    const began = Date.now();
    const page = await browser.newPage(width, height);
    await page.go(`${browser.origin}/index.html${shot.query}${extra}`);
    const ready = await page.waitFor('window.__shotReady === true', 75000);
    const problems = [...new Set(page.problems)].sort((a, b) => /Error/.test(b) - /Error/.test(a)).slice(0, 6);
    if (!ready || problems.length) {
      failed = true;
      console.log(`${shot.name}: ${ready ? 'page problems' : 'NOT READY'}`, problems.join('\n').slice(0, 1800));
    }
    const name = shot.name.replace('.jpg', `${suffix}.jpg`);
    const look = await page.capture(crop.length ? { quality: 70, clip: { x: crop[0], y: crop[1], width: crop[2], height: crop[3] } } : { quality: 62, scale: 768 / width });
    writeFileSync(join(root, '.work/look', name), look);
    let full = '';
    if (final && ready) {
      // Only the pictures that will be handed in need the full size, at the best quality that fits.
      let quality = 86;
      let image = await page.capture({ quality });
      while (image.length > 255000 && quality > 40) {
        quality -= image.length > 300000 ? 10 : 4;
        image = await page.capture({ quality });
      }
      writeFileSync(join(root, '.work/shots', name), image);
      writeFileSync(join(root, 'screenshots', shot.name), image);
      full = `full ${statSync(join(root, 'screenshots', shot.name)).size} B at q${quality}, `;
    }
    const state = await page.evaluate('JSON.stringify(window.__shotState ?? null)');
    console.log(`${name}: ${Math.round((Date.now() - began) / 1000)} s, ${full}look ${look.length} B ${state}`);
    await page.close();
  }
} finally {
  await browser.close();
}
process.exitCode = failed ? 1 : 0;
