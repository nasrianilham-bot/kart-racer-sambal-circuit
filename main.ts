// Sambal Circuit GP — entry point (Node 22).
// Verifies the deliverable files and writes dossier.json describing them.
// The playable game itself is static: open game/index.html in Chrome.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));
const deliverables = [
  'game/index.html',
  'screenshots/grid.png',
  'screenshots/race.png',
  'screenshots/item.png',
  'screenshots/finish.png',
  'README.md',
  'LICENSE',
];
const files = deliverables.map((rel) => {
  const abs = join(root, rel);
  if (!existsSync(abs)) throw new Error(`Missing deliverable: ${rel}`);
  const bytes = readFileSync(abs);
  return { path: rel, bytes: statSync(abs).size,
    sha256: createHash('sha256').update(bytes).digest('hex') };
});
const html = readFileSync(join(root, 'game/index.html'), 'utf8');
if (/https?:\/\//.test(html)) throw new Error('game/index.html must make no network requests');
for (const needle of ['Sambal Circuit GP', 'LAP', 'SAMBAL BOOST', 'YOU WIN']) {
  if (!html.includes(needle)) throw new Error(`game/index.html is missing: ${needle}`);
}
const dossier = {
  title: 'Sambal Circuit GP',
  kind: 'kart-racer-game',
  summary:
    'Original offline pseudo-3D kart racer on a tropical volcano island: ' +
    '8 karts on a starting grid, 3 laps, curves and hills, centrifugal drift, ' +
    'off-road slowdown, rival AI with rubber-banding and collisions, item boxes ' +
    '(Sambal Boost, Bubble Shield, Durian Drop, Coconut Rocket), lap counter, ' +
    'live position, speedometer, minimap, countdown and a finish you can cross first.',
  play: 'game/index.html',
  screenshots: files.filter((f) => f.path.startsWith('screenshots/')).map((f) => f.path),
  controls: ['W/Up gas', 'S/Down brake', 'A-D/Left-Right steer', 'SPACE use item', 'R restart', 'mouse/touch sides to steer'],
  network: 'none at runtime; all art is canvas paths, all logic inline JS',
  files,
};
writeFileSync(join(root, 'dossier.json'), JSON.stringify(dossier, null, 2) + '\n');
console.log(`dossier.json written: ${files.length} files verified`);
for (const f of files) console.log(`  ${f.path}  ${f.bytes} bytes`);
