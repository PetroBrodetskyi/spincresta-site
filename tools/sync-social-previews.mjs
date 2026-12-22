// After changing artwork, run render-home-preview.mjs first. Sync never touches brand reviews.
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, relative, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { HOME_LABELS } from './polish-homepage-labels.mjs';
import { previewPath, syncSocialPreview } from './social-preview.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const skip = new Set(['brands', 'tools', 'tmp', 'research', 'images', 'icons', 'node_modules', 'fonts']);
function* pages(dir) {
  for (const entry of readdirSync(dir, {withFileTypes: true})) {
    if (entry.name.startsWith('.') || skip.has(entry.name)) continue;
    const file = join(dir, entry.name);
    if (entry.isDirectory()) yield* pages(file);
    else if (entry.name === 'index.html') yield file;
  }
}

const apply = process.argv.includes('--apply');
let count = 0;
const updates = new Map();
for (const file of pages(root)) {
  const parts = relative(root, dirname(file)).split('/');
  const locale = Object.hasOwn(HOME_LABELS, parts[0]) ? parts.shift() : 'en';
  const route = parts.join('/');
  const path = previewPath(route);
  if (!existsSync(join(root, path))) throw Error('Render missing preview: ' + path);
  const html = readFileSync(file, 'utf8');
  const next = syncSocialPreview(html, route, locale);
  if (next !== html) updates.set(file, next);
  count++;
}
if (apply) for (const [file, html] of updates) writeFileSync(file, html);
else if (updates.size) process.exitCode = 1;
console.log(`Social previews: ${count} pages checked, ${updates.size} ${apply ? 'updated' : 'need updating'}.`);
