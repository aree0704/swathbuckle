// Runs main.ts twice into out/ and says whether both runs wrote the same bytes.
//   node tools/same-output.mjs
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));

function build() {
  const run = spawnSync(process.execPath, ['main.ts'], { cwd: root, env: { ...process.env, MAKEFUN_OUTPUT_DIR: 'out' }, encoding: 'utf8' });
  if (run.status !== 0) throw new Error(`main.ts ended with ${run.status}: ${run.stderr.slice(-400)}`);
  const files = filesUnder(join(root, 'out')).sort();
  const sum = createHash('sha256');
  let bytes = 0;
  for (const file of files) {
    const data = readFileSync(file);
    bytes += data.length;
    sum.update(relative(root, file)).update('\0').update(data);
  }
  return { sum: sum.digest('hex'), files: files.length, bytes };
}

const filesUnder = (folder) => readdirSync(folder).flatMap((name) => {
  const path = join(folder, name);
  return statSync(path).isDirectory() ? filesUnder(path) : [path];
});

const first = build();
const second = build();
const same = first.sum === second.sum;
console.log(`${same ? 'same bytes twice' : 'THE TWO RUNS DIFFER'}: ${second.files} files, ${second.bytes} bytes, ${second.sum.slice(0, 16)}`);
process.exitCode = same ? 0 : 1;
