// Hands in "Not On The Menu!" for make.fun's turkey escape game bounty (Node 22, standard library
// only). The game is game/ (plain static files: index.html, style.css and ES modules, no library,
// no network request); the screenshots are screenshots/ (taken by tools/shoot.py from the game's
// own ?shot= scenes). This copies both to the output directory and writes dossier.json with the
// kit's vendored buildDossier, byte for byte what the gate rebuilds.
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

/** Copy one folder of the repository into the output, replacing any earlier copy. */
function handIn(folder: string): void {
  const from = join(repoRoot, folder);
  const to = join(outputDir, folder);
  if (existsSync(to)) rmSync(to, { recursive: true, force: true });
  mkdirSync(to, { recursive: true });
  if (existsSync(from)) cpSync(from, to, { recursive: true });
}

mkdirSync(outputDir, { recursive: true });
handIn('game');
handIn('screenshots');

// The gate's own caps; only text_max_bytes shapes the dossier's bytes.
const dossier = buildDossier(outputDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
});
writeFileSync(join(outputDir, 'dossier.json'), dossier);
