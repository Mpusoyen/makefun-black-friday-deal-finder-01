// Bargain Beacon — the hand-in program for black-friday-deal-finder-01.
//
// The entry is a static site: app/ holds the finder (index.html, style.css,
// deals.js, main.js, views.js) and screenshots/ holds four real renders of
// it. This program copies both folders into the output directory and writes
// dossier.json with the kit's vendored library, which is what the scorer
// reads. It runs on Node 22+ with the standard library only, no network,
// and both runs must produce identical bytes.
//
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

function copyTree(name) {
  const from = join(repoRoot, name);
  const to = join(outputDir, name);
  if (!existsSync(from)) return;
  mkdirSync(to, { recursive: true });
  cpSync(from, to, { recursive: true });
}

mkdirSync(outputDir, { recursive: true });
copyTree('app');
copyTree('screenshots');

// The entry is not complete without its screenshots: they are how the
// site is presented, so fail loudly instead of handing in a
// screenshot-less dossier.
if (!existsSync(join(outputDir, 'screenshots'))) {
  throw new Error('screenshots/ is missing: take the four renders first');
}

// Caps match the gate in the kit's RULES.txt: at most 4 screenshots, each
// at most 256 KiB; app/ at most 993 files and 16 MiB; dossier text capped.
writeFileSync(
  join(outputDir, 'dossier.json'),
  buildDossier(outputDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  }),
);
