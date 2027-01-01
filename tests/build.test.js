import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { cp, mkdtemp, readFile, rm, stat } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));

test('clean production build includes its local scripts, styles and fallback images', async () => {
  // Build from a fresh directory so stale dist files cannot hide missing assets.
  const workspace = await mkdtemp(join(root, '.build-test-'));
  try {
    await cp(join(root, 'src'), join(workspace, 'src'), { recursive: true });
    execFileSync(process.execPath, [join(root, 'build.mjs')], { cwd: workspace });
    const output = join(workspace, 'dist');
    const html = await readFile(join(output, 'index.html'), 'utf8');
    const css = await readFile(join(output, 'gacha.css'), 'utf8');
    const script = await readFile(join(output, 'gacha.js'), 'utf8');
    const references = [
      ...Array.from(html.matchAll(/\b(?:src|href)="([^"]+)"/g), match => match[1]),
      ...Array.from(css.matchAll(/url\(\s*["']?([^)"']+)["']?\s*\)/g), match => match[1]),
      ...Array.from(script.matchAll(/\bfrom\s+["'](\.\/[^"']+)["']/g), match => match[1]),
    ];
    const local = references
      .filter(ref => !/^(?:#|[a-z]+:|\/\/)/i.test(ref))
      .map(ref => ref.split(/[?#]/)[0]);
    assert(local.includes('machine-fallback.webp'), 'the no-WebGL fallback is referenced');
    assert(local.includes('machine-3d.js'), 'the bundled 3D scene is referenced');
    for (const asset of new Set(local)) {
      const file = await stat(join(output, asset));
      assert(file.isFile() && file.size > 0, 'Missing or empty production asset: ' + asset);
    }
    for (const asset of ['machine-first.webp', 'machine-fallback.webp', 'capsule-satin.webp']) {
      assert.deepEqual(await readFile(join(output, asset)), await readFile(join(root, 'src', asset)));
    }
  } finally {
    await rm(workspace, { recursive: true, force: true });
  }
});
