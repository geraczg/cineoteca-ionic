import { readFile, writeFile, readdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';

const directory = new URL('../www/browser/', import.meta.url);
const worker = new URL('sw.js', directory);
const hash = createHash('sha256');
for (const entry of (await readdir(directory, { recursive: true, withFileTypes: true }))
  .filter(entry => entry.isFile() && entry.name !== 'sw.js')
  .map(entry => entry.parentPath + '/' + entry.name).sort()) {
  hash.update(await readFile(entry));
}
const assets = (await readdir(directory)).filter(name => /\.(js|css)$/.test(name) && name !== 'sw.js');
const source = (await readFile(worker, 'utf8'))
  .replace('cineoteca-v1', 'cineoteca-' + hash.digest('hex').slice(0, 12))
  .replace('/* APP_ASSETS */ []', JSON.stringify(assets));
await writeFile(worker, source);

