// Copies the production build into the repository root, which is what the
// branch-based GitHub Pages site (main / root) publishes.
import { cp, mkdir, readdir, rm, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join } from 'node:path';

const root = process.cwd();
const dist = join(root, 'dist');

if (!existsSync(join(dist, 'index.html'))) {
  console.error('dist/index.html is missing — run the build first.');
  process.exit(1);
}

const keep = new Set(['app', 'node_modules', 'dist', 'scripts', '.git', '.github']);

// drop the previous published bundle
if (existsSync(join(root, 'assets'))) await rm(join(root, 'assets'), { recursive: true, force: true });
for (const entry of await readdir(dist)) {
  if (keep.has(entry)) continue;
  const from = join(dist, entry);
  const to = join(root, entry);
  if (existsSync(to)) await rm(to, { recursive: true, force: true });
  await cp(from, to, { recursive: true });
}
await mkdir(join(root, 'assets'), { recursive: true }).catch(() => {});
// GitHub Pages branch deployments run Jekyll by default; keep the build byte-for-byte.
await writeFile(join(root, '.nojekyll'), '');
console.log('Published dist/ to the repository root.');
