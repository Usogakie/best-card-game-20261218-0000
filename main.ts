// TIDEBANK hand-in program (Node 22, standard library only). The playable game is the static
// game/ folder beside this file; running this copies game/ and screenshots/ into the output
// directory and writes dossier.json there with the vendored make.fun library. Deterministic:
// the same entry files always produce byte-identical output, with no network and no clock reads.
//
// Local run:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Then open out/game/index.html in a desktop browser (it also runs offline from file://).

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(outDir, { recursive: true });
cpSync(join(here, 'game'), join(outDir, 'game'), { recursive: true });
mkdirSync(join(outDir, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(outDir, 'screenshots'), { recursive: true });
}

// Caps mirror the scorer's gate so a local run refuses exactly what the grader would refuse:
// dossier text budget, at most 4 screenshots of 256 KiB, and the game/ tree size limits.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(join(outDir, 'dossier.json'), buildDossier(outDir, caps));
  console.log('TIDEBANK: game/, screenshots/ and dossier.json written to ' + outDir);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error('TIDEBANK: dossier refused: ' + err.message);
  process.exitCode = 1;
}
