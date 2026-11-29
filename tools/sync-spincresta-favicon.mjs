import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const skip = new Set(['tools', 'tmp', 'node_modules', 'images', 'icons', 'fonts']);
function publicHtml(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    if (entry.name.startsWith('.') || skip.has(entry.name)) return [];
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return publicHtml(path);
    return entry.isFile() && entry.name.endsWith('.html') ? [path] : [];
  });
}
export function syncSpincrestaFavicon(source) {
  // Change the tab icon only. Keep /favicon.png at higher resolution for the
  // existing Organization and social-preview image references.
  return source.replace(/<link\b[^>]*>/gi, tag => {
    if (!/\brel=["']icon["']/i.test(tag)) return tag;
    return tag.replace(/(\bhref=["'])\/favicon\.png(["'])/i, '$1/favicon-64.png$2');
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const apply = process.argv.includes('--apply');
  const builders = readdirSync(join(root, 'tools'))
    .filter(name => /^build-.*\.mjs$/.test(name)).map(name => join(root, 'tools', name));
  const pages = publicHtml(root);
  let updated = 0;
  for (const file of [...pages, ...builders]) {
    const source = readFileSync(file, 'utf8');
    const result = syncSpincrestaFavicon(source);
    if (result === source) continue;
    updated++;
    if (apply) writeFileSync(file, result);
  }
  console.log(`SpinCresta favicon: ${updated} files ${apply ? 'updated' : 'need updating'}; ${pages.length} public HTML files checked.`);
  if (!apply && updated) process.exitCode = 1;
}
