import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { COUNTRIES } from '../scripts/countries.js';
import { HOME_LABELS } from './polish-homepage-labels.mjs';
import { badges, previewPath, syncSocialPreview } from './social-preview.mjs';

test('social PNGs are full size, unique and in sync with all non-brand pages', () => {
  execFileSync(process.execPath, ['tools/sync-social-previews.mjs', '--check']);
  const files = new Set();
  for (const route of ['', ...badges.keys()]) {
    const file = previewPath(route);
    assert.ok(!files.has(file), route);
    files.add(file);
    const png = readFileSync('.' + file);
    assert.equal(png.subarray(1, 4).toString(), 'PNG', file);
    assert.equal(png.readUInt32BE(16), 1200, file);
    assert.equal(png.readUInt32BE(20), 630, file);
  }
});

test('each country shares its own flag across languages and reviews stay untouched', () => {
  for (const {slug} of COUNTRIES) {
    const route = 'online-casinos/' + slug;
    assert.equal(badges.get(route), '/icons/' + slug + '-flag-icon.svg');
    const expected = 'https://spincresta.com/images/social/online-casinos-' + slug + '-v1.png';
    for (const locale of Object.keys(HOME_LABELS)) {
      const file = (locale === 'en' ? '' : locale + '/') + route + '/index.html';
      const head = readFileSync(file, 'utf8').split('</head>')[0];
      for (const tag of ['property="og:image"', 'name="twitter:image"']) {
        assert.ok(head.includes(tag + ' content="' + expected + '"'), file);
      }
    }
  }
  const brand = readFileSync('brands/goldenmina/index.html', 'utf8');
  assert.equal(syncSocialPreview(brand, 'brands/goldenmina', 'en'), brand);
});
