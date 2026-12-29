import { cp, mkdir, readdir, rm } from 'node:fs/promises';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const output = resolve(root, '.cloudflare-public');
await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });
for (const entry of await readdir(root, { withFileTypes: true })) {
  const include = entry.isFile()
    ? /\.(html|txt|xml|ico|webmanifest)$/i.test(entry.name)
    : ['assets', 'work', 'journal', 'marketing'].includes(entry.name);
  if (include) await cp(resolve(root, entry.name), resolve(output, entry.name), { recursive: true });
}
