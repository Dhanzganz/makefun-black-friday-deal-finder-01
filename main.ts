// DealHawk — black-friday-deal-finder-01 entry (Node 22, standard library only).
//
// The site lives in app/ as plain static files (index.html, CSS and ES modules,
// deals held in app/deals.js) and its screenshots in screenshots/. This program
// hands the entry in: it copies app/ and screenshots/ from beside this file to
// the output directory and writes /output/dossier.json with the vendored
// make.fun library, which is what the scorer reads. Leave
// vendor/makefun-frontend.ts exactly as the kit shipped it: the scorer
// rebuilds the dossier with its own copy and requires a byte-for-byte match.
//
// Run locally with MAKEFUN_OUTPUT_DIR set, e.g.:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

function countEntries(dir) {
  let n = 0;
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    n += 1;
    if (statSync(p).isDirectory()) n += countEntries(p);
  }
  return n;
}

mkdirSync(out, { recursive: true });
cpSync(join(here, 'app'), join(out, 'app'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// Guard the scorer's caps before the dossier is built: at most 4 screenshots
// and 256 KiB each, at most 993 entries and 16 MiB in app/.
const shots = readdirSync(join(out, 'screenshots'));
if (shots.length > 4) throw new Error(`too many screenshots: ${shots.length}`);
for (const s of shots) {
  const size = statSync(join(out, 'screenshots', s)).size;
  if (size > 262144) throw new Error(`screenshot over 256 KiB: ${s}`);
}
if (countEntries(join(out, 'app')) > 993) throw new Error('app/ has more than 993 entries');

writeFileSync(
  join(out, 'dossier.json'),
  buildDossier(out, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  }),
);
