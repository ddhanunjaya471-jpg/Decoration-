import { cp, mkdir } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const staticAssets = [
  ['public/images', 'public/build/images'],
  ['public/fonts', 'public/build/fonts'],
  ['seed/photos', 'public/build/seed/photos'],
];

for (const [source, destination] of staticAssets) {
  const destinationPath = resolve(projectRoot, destination);
  await mkdir(dirname(destinationPath), { recursive: true });
  await cp(resolve(projectRoot, source), destinationPath, { recursive: true });
}

await cp(
  resolve(projectRoot, 'public/build/index.html'),
  resolve(projectRoot, 'public/build/404.html'),
);
