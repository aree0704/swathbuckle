// Photographs a list of fields (ids or numbers) into .work/look/field-<id>.jpg, one small picture each.
//   node tools/view-fields.mjs <id> [...] [--shot view] [--query "&back=30"]
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { openBrowser } from './browser.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const args = process.argv.slice(2);
const option = (name, fallback) => { const i = args.indexOf(name); return i < 0 ? fallback : args.splice(i, 2)[1]; };
const shot = option('--shot', 'view');
const extra = option('--query', '');
mkdirSync(join(root, '.work/look'), { recursive: true });
const browser = await openBrowser({ width: 720, height: 450 });
try {
  for (const id of args) {
    const began = Date.now();
    const page = await browser.newPage(720, 450);
    await page.go(`${browser.origin}/index.html?shot=${shot}&field=${id}&nohud=1&seed=1${extra}`);
    const ready = await page.waitFor('window.__shotReady === true', 40000);
    writeFileSync(join(root, '.work/look', `field-${id}.jpg`), await page.capture({ quality: 70 }));
    console.log(id, ready ? 'ok' : 'NOT READY', `${Date.now() - began} ms`, [...new Set(page.problems)].slice(0, 2).join(' ').slice(0, 300));
    await page.close();
  }
} finally {
  await browser.close();
}
