// Plays the real game in a headless browser: presses its keys, walks its menus, finishes a race, watches for errors.
//   node tools/play-test.mjs [menus|race|trial|cup|fields|sound] [--size 1280x800] [--look]
// --look saves what it saw as .work/look/play-<step>.jpg (768 wide).
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { openBrowser } from './browser.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const args = process.argv.slice(2);
const sizeAt = args.indexOf('--size');
const [width, height] = (sizeAt < 0 ? '1280x800' : args.splice(sizeAt, 2)[1]).split('x').map(Number);
const looking = args.includes('--look');
const part = args.find((a) => !a.startsWith('--')) ?? 'menus';
mkdirSync(join(root, '.work/look'), { recursive: true });

const browser = await openBrowser({ width, height });
const page = await browser.newPage(width, height);
const began = Date.now();
const say = (...words) => console.log(`${((Date.now() - began) / 1000).toFixed(0).padStart(3)}s`, ...words);
const look = async (name) => {
  if (!looking) return;
  await page.evaluate('swathbuckle.session.undrawn = false; swathbuckle.session.frame(1 / 60); swathbuckle.session.undrawn = true');
  const image = await page.capture({ quality: 60, scale: 768 / width });
  writeFileSync(join(root, '.work/look', `play-${name}.jpg`), image);
};
const tap = async (code) => { await page.press(code); await page.press(code, code, false); };
const click = (act, value = '') => page.evaluate(`document.querySelector('[data-do="${act}"]${value ? `[data-with="${value}"]` : ''}').click()`);
const heading = () => page.evaluate("(document.querySelector('.page h2, .page h1')?.textContent ?? '').slice(0, 60)");
const settle = () => page.waitFor('!window.swathbuckle.busy && Boolean(window.swathbuckle.session)', 40000);

// Hands your mower to a relief driver and runs the race without drawing, in slices so that the page stays alive.
const runRace = async () => {
  await page.evaluate(`(async () => {
    const { session } = window.swathbuckle;
    const { makeRivalDriver } = await import('/src/rivals/rival-driver.js');
    session.race.you.driver = makeRivalDriver(session.race.you.mower, 5, 'hard');
    session.paused = true;
    const from = performance.now();
    for (let i = 0; i < 16000 && !session.race.you.finished; i++) session.stepOnce();
    for (let i = 0; i < 240; i++) session.stepOnce();
    window.simulated = ((performance.now() - from) / 1000).toFixed(1);
    session.paused = false;
    session.sinceFinish = 3.7;
    session.frame(0.02);
  })()`);
  await page.waitFor("document.querySelector('.page.results')", 40000);
  say(`  the race took ${await page.evaluate('window.simulated')} s to step`);
};

const PARTS = {
  async menus() {
    await look('title');
    say('title:', await heading());
    for (const [act, name] of [['how', 'how'], ['options', 'options'], ['race', 'fields'], ['cup', 'cups']]) {
      await click(act);
      say(`${name}:`, await heading());
      await look(name);
      await click('back');
    }
    await click('race');
    await tap('ArrowRight');
    await click('pick', 'long-acre');
    say('mowers:', await heading());
    await look('mowers');
  },
  async race() {
    await click('race');
    await click('pick', 'long-acre');
    await click('pick', 'nell');
    await settle();
    say('started:', await page.evaluate('JSON.stringify({ phase: swathbuckle.session.race.phase, karts: swathbuckle.session.race.karts.length, grid: swathbuckle.session.race.you.gridPlace })'));
    await page.evaluate('for (let i = 0; i < 230; i++) swathbuckle.session.stepOnce()');
    await page.press('KeyW');
    await page.evaluate('for (let i = 0; i < 200; i++) swathbuckle.session.stepOnce()');
    say('after W:', await page.evaluate('Math.round(swathbuckle.session.race.you.speed * 3.6) + " km/h, bag " + swathbuckle.session.race.you.bag.toFixed(2)'));
    await page.evaluate('for (let i = 0; i < 90; i++) { swathbuckle.session.stepOnce(); swathbuckle.session.chase.follow(swathbuckle.session.race.you, swathbuckle.session.field.land, 1 / 60); }');
    await look('driving');
    await page.press('KeyW', 'KeyW', false);
    await tap('Escape');
    say('paused:', await heading());
    await look('pause');
    await tap('Escape');
    say('resumed:', await page.evaluate('!swathbuckle.session.paused'));
    await runRace();
    say('result:', await heading(), '|', await page.evaluate("document.querySelector('.results p').textContent"));
    await look('results');
    await click('drawing');
    await page.evaluate('swathbuckle.session.undrawn = false; for (let i = 0; i < 9; i++) swathbuckle.session.frame(0.4); swathbuckle.session.undrawn = true');
    say('drawing:', await page.evaluate("document.querySelector('.drawing p').textContent"));
    await look('drawing');
    await click('back');
    say('back at:', await heading());
    await click('home');
    await settle();
    say('home:', await heading());
  },
  // A whole race on every field, with one frame drawn in the middle of each.
  async fields() {
    const ids = await page.evaluate("import('/src/fields/all-fields.js').then((m) => m.FIELDS.map((f) => f.id))");
    const half = args.includes('--first') ? [0, 6] : args.includes('--second') ? [6, 12] : [0, 12];
    for (const [i, id] of [...ids.entries()].slice(...half)) {
      await click('race');
      await click('pick', id);
      await click('pick', ['nell', 'duke', 'reel', 'unit', 'puffin', 'lady', 'quick', 'damson'][i % 8]);
      await settle();
      await page.evaluate('for (let i = 0; i < 900; i++) swathbuckle.session.stepOnce(); swathbuckle.session.undrawn = false; swathbuckle.session.frame(1 / 60); swathbuckle.session.undrawn = true');
      await runRace();
      const late = await page.evaluate('(() => { const { race } = swathbuckle.session; for (let i = 0; i < 9000 && race.phase !== "done"; i++) race.step(); return race.karts.filter((k) => !k.finished).map((k) => k.mower.name).join(", "); })()');
      const held = await page.evaluate('(({ geometries, textures }) => geometries + " geometries, " + textures + " textures")(swathbuckle.renderer.info.memory) + ", " + Math.round((performance.memory?.usedJSHeapSize ?? 0) / 1e6) + " MB"');
      say(`${id}:`, await heading(), late ? `STUCK: ${late}` : 'everybody home', '·', held);
      if (late) failed = true;
      await click('home');
      await settle();
    }
  },
  // How loud is it? Listens to both channels of the desk at the lights, while driving and while boosting.
  async sound() {
    await page.evaluate('swathbuckle.desk.wake()');
    await click('race');
    await click('pick', 'long-acre');
    await click('pick', 'nell');
    await settle();
    await page.evaluate(`(() => {
      const { desk } = swathbuckle;
      window.ears = [desk.sounds, desk.music].map((from) => { const ear = desk.context.createAnalyser(); ear.fftSize = 8192; from.connect(ear); return ear; });
      window.listen = () => ears.map((ear) => { const a = new Float32Array(8192); ear.getFloatTimeDomainData(a); let sum = 0; let top = 0; for (const v of a) { sum += v * v; top = Math.max(top, Math.abs(v)); } return 'rms ' + Math.sqrt(sum / 8192).toFixed(3) + ' peak ' + top.toFixed(2); }).join(' | ');
    })()`);
    const hear = async (label, steps) => {
      await page.evaluate(`(async () => { const s = swathbuckle.session; s.undrawn = false; for (let k = 0; k < 4; k++) { for (let i = 0; i < ${steps}; i++) s.stepOnce(); s.frame(1 / 60); swathbuckle.band.update(); await new Promise((r) => setTimeout(r, 60)); } s.undrawn = true; })()`);
      say(`${label}: sounds, music:`, await page.evaluate('listen()'));
    };
    say('desk:', await page.evaluate('swathbuckle.desk.context.state'));
    await hear('at the lights', 30);
    await page.press('KeyW');
    await hear('pulling away', 40);
    await hear('at speed', 60);
    await page.evaluate('swathbuckle.session.race.you.bag = 1');
    await page.press('ShiftLeft');
    await hear('boosting', 10);
  },
  async trial() {
    for (const run of [1, 2]) {
      if (run === 1) { await click('trial'); await click('pick', 'long-acre'); await click('pick', 'reel'); } else await click('again');
      await settle();
      say(`run ${run}: already cut ${await page.evaluate('((swathbuckle.session.openedByGhost ?? 0) * 100).toFixed(1)')}%`);
      if (run === 2) {
        await page.evaluate('for (let i = 0; i < 420; i++) swathbuckle.session.stepOnce()');
        await look('ghost');
      }
      await runRace();
      say(`run ${run} time:`, await heading());
      await look('trial');
      say('prize:', await page.evaluate("document.querySelector('.prize').innerText.replace(/\\n+/g, ' · ')"));
    }
    await click('home');
    await settle();
    say('title says:', await page.evaluate("document.querySelector('[data-do=trial] small').textContent"));
    await click('trial');
    say('card says:', await page.evaluate("document.querySelector('[data-with=long-acre] em').textContent"));
    await look('trial-fields');
  },
  async cup() {
    await click('cup');
    await page.evaluate("document.querySelector('.card.cup').click()");
    await click('pick', 'damson');
    for (let round = 1; round <= 4; round++) {
      await settle();
      say(`round ${round}:`, await page.evaluate('swathbuckle.session.plan.name'));
      await runRace();
      say(' ', await heading());
      if (round === 2) { await click('drawing'); await click('back'); say('  up over the field and back:', await heading()); }
      await click('next');
      if (round === 4) await look('cup');
      if (round < 4) await click('next');
    }
    say('cup:', await heading());
  },
};

let failed = false;
try {
  await page.go(`${browser.origin}/index.html?still=1`);
  if (!await page.waitFor('window.__playReady === true', 60000)) { failed = true; say('the title never came up'); } else {
    // Software drawing is slow, so frames are drawn only when somebody looks.
    say('the title is up');
    await page.evaluate("swathbuckle.saved.options.detail = 'low'");
    await PARTS[part]();
  }
} catch (error) {
  failed = true;
  say('stopped:', String(error).slice(0, 400));
} finally {
  const problems = [...new Set(page.problems)].slice(0, 6);
  const outside = page.requests?.filter((url) => !url.startsWith(browser.origin) && !/^(data|blob):/.test(url)) ?? [];
  if (problems.length) { failed = true; say('problems:', problems.join('\n').slice(0, 1600)); }
  if (outside.length) { failed = true; say('outside requests:', outside.slice(0, 4).join(' ')); }
  say(failed ? 'FAILED' : `ok: ${part}, no page errors, no outside requests`);
  await browser.close();
}
process.exitCode = failed ? 1 : 0;
