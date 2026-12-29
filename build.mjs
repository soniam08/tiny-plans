import { build } from 'esbuild';
import { mkdir, copyFile } from 'node:fs/promises';

await mkdir('dist', { recursive: true });
const assets = ['index.html', 'gacha.css', 'gacha.js', 'ideas.js', 'capsule-satin.webp', 'machine-first.webp', 'machine-fallback.webp', 'three-LICENSE.txt'];
await Promise.all(assets.map(name => copyFile('src/' + name, 'dist/' + name)));
await build({
  entryPoints: ['src/machine.js'],
  outfile: 'dist/machine-3d.js',
  bundle: true,
  minify: true,
  format: 'esm',
});
