// Last Lantern Ferry hand-in program (Node 22, standard library only).
// Copies game/ and screenshots/ beside this file into the output directory
// (/output in the grader, MAKEFUN_OUTPUT_DIR locally) and writes
// dossier.json with the vendored make.fun library. Run locally with:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// The game itself is plain static files under game/; serve that folder with
// any static server and open index.html to play.

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function listFiles(dir: string, prefix: string): string[] {
  const found: string[] = [];
  for (const name of readdirSync(dir).sort()) {
    const path = join(dir, name);
    const rel = prefix ? prefix + '/' + name : name;
    if (statSync(path).isDirectory()) found.push(...listFiles(path, rel));
    else found.push(rel + ' (' + statSync(path).size + ' bytes)');
  }
  return found;
}

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
  console.log('dossier.json written to ' + out);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error('dossier refused: ' + err.message);
  console.error('game files:\n' + listFiles(join(out, 'game'), 'game').join('\n'));
  console.error('screenshots:\n' + listFiles(join(out, 'screenshots'), 'screenshots').join('\n'));
  process.exitCode = 1;
}
