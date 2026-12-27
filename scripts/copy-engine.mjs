// Zkopíruje Stockfish (lite, jednovláknový) z node_modules do public/engine.
import { copyFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const src = new URL('../node_modules/stockfish/', import.meta.url);
const dst = new URL('../public/engine/', import.meta.url);
mkdirSync(fileURLToPath(dst), { recursive: true });

for (const [from, to] of [
  ['bin/stockfish-19-lite-single.js', 'stockfish.js'],
  ['bin/stockfish-19-lite-single.wasm', 'stockfish.wasm'],
  ['Copying.txt', 'COPYING.txt'],
]) {
  copyFileSync(new URL(from, src), new URL(to, dst));
}
