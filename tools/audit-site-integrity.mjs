#!/usr/bin/env node

import fs from 'node:fs';
import path from 'node:path';
import { BRAND_SNAPSHOT_CONFIGS } from '../scripts/brand-snapshot-configs.js';
import { resolveBrandSnapshotKey } from '../scripts/pages/brand.js';
import { BRANDS } from '../scripts/brands.js';

const ROOT = process.cwd();
const EXCLUDED_ROOTS = new Set(['.git', '.vercel', 'node_modules', 'tmp', 'keyboard-diagnostics', 'tools']);
const htmlFiles = [];

const walk = directory => {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    if (entry.name.startsWith('.')) continue;
    if (directory === ROOT && entry.isDirectory() && EXCLUDED_ROOTS.has(entry.name)) continue;

    const absolute = path.join(directory, entry.name);
    if (entry.isDirectory()) walk(absolute);
    else if (entry.name === 'index.html') htmlFiles.push(absolute);
  }
};

const resolveLocalReference = (sourceFile, reference) => {
  const clean = reference.split(/[?#]/)[0];
  if (!clean) return null;

  let target = clean.startsWith('/')
    ? path.join(ROOT, clean.slice(1))
    : path.resolve(path.dirname(sourceFile), clean);

  if (clean.endsWith('/')) target = path.join(target, 'index.html');
  else if (fs.existsSync(target) && fs.statSync(target).isDirectory()) target = path.join(target, 'index.html');
  return target;
};

walk(ROOT);

const errors = [];

// These images are inserted by main.js and cannot be found in static HTML.
// Match displayedBrandPayments: include advertised methods, not blank draft slots.
const methods = BRANDS.flatMap(brand => [...(brand.payments || []), ...(brand.advertisedPayments || [])]);
for (const method of new Set(methods.filter(Boolean))) {
  if (!fs.existsSync(path.join(ROOT, 'icons', 'payments', `${method}.svg`))) {
    errors.push(`brands.js: missing payment logo /icons/payments/${method}.svg`);
  }
}

for (const file of htmlFiles.sort()) {
  const html = fs.readFileSync(file, 'utf8');
  const relative = path.relative(ROOT, file);
  const ids = [...html.matchAll(/\bid=["']([^"']+)["']/gi)].map(match => match[1]);
  const idSet = new Set();
  const generatedIds = new Set();

  if (/<meta\b[^>]*\bname=["']brand-snapshot-intro["']/i.test(html)) {
    const brandKey = html
      .match(/<body\b[^>]*\bdata-brand=["']([^"']+)["']/i)?.[1]
      ?.toLowerCase();
    // Some reviews use the display name (e.g. Punt.com) instead of the URL slug.
    const brand = BRANDS.find(item => item.name.toLowerCase() === brandKey);
    if (!brandKey || !resolveBrandSnapshotKey(BRAND_SNAPSHOT_CONFIGS, brand, brandKey)) {
      errors.push(`${relative}: brand snapshot meta has no matching runtime config`);
    }
  }

  if (/data-page=["']top-casinos["']/i.test(html)) {
    for (const [, slug] of html.matchAll(/\bdata-top-casino-country=["']([a-z0-9-]+)["']/gi)) {
      generatedIds.add(`top-${slug}`);
    }
  }

  for (const id of ids) {
    if (idSet.has(id)) errors.push(`${relative}: duplicate id #${id}`);
    idSet.add(id);
  }

  for (const match of html.matchAll(/\b(?:href|src)=["']([^"']+)["']/gi)) {
    const reference = match[1].trim();
    if (!reference || /^(?:https?:|mailto:|tel:|data:|javascript:)/i.test(reference)) continue;

    if (reference.startsWith('#')) {
      let id = reference.slice(1);
      try { id = decodeURIComponent(id); } catch { /* Invalid fragments are reported as missing. */ }
      if (id && !idSet.has(id) && !generatedIds.has(id)) errors.push(`${relative}: missing local anchor ${reference}`);
      continue;
    }

    const target = resolveLocalReference(file, reference);
    if (target && !fs.existsSync(target)) {
      errors.push(`${relative}: missing local resource ${reference} -> ${path.relative(ROOT, target)}`);
    }
  }
}

console.log(`Site integrity audit: ${htmlFiles.length} pages, ${errors.length} errors.`);
if (errors.length) {
  console.error(errors.slice(0, 500).join('\n'));
  process.exitCode = 1;
}
