import { copyFileSync, existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

// The entrypoint packages existing static files; it never generates game source.
const root = fileURLToPath(new URL('.', import.meta.url));
const output = resolve(process.env.MAKEFUN_OUTPUT_DIR || '/output');
const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function packageTree(from: string, to: string): void {
  mkdirSync(to, { recursive: true });
  for (const entry of readdirSync(from, { withFileTypes: true }).sort((a, b) => a.name < b.name ? -1 : a.name > b.name ? 1 : 0)) {
    if (entry.isDirectory()) packageTree(join(from, entry.name), join(to, entry.name));
    else if (entry.isFile()) copyFileSync(join(from, entry.name), join(to, entry.name));
    else throw new Error(`Static package refuses special entry: ${entry.name}`);
  }
}

try {
  if (!existsSync(join(root, 'game', 'index.html'))) throw new Error('Missing game/index.html');
  mkdirSync(output, { recursive: true });
  packageTree(join(root, 'game'), join(output, 'game'));
  packageTree(join(root, 'screenshots'), join(output, 'screenshots'));
  writeFileSync(join(output, 'dossier.json'), buildDossier(output, caps));
  console.log('ASTROLABE GAMBIT: static game, four screenshots and canonical dossier packaged.');
} catch (error) {
  console.error(`ASTROLABE GAMBIT packaging failed: ${error instanceof Error ? error.message : String(error)}`);
  process.exitCode = 1;
}
