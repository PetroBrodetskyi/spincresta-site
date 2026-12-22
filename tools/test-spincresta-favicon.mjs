import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { HOME_LABELS } from './polish-homepage-labels.mjs';

const read = file => readFileSync(file, 'utf8');

test('SpinCresta ships small and full-size PNG marks, retaining the existing header wordmark', () => {
  for (const [name, dimension] of [['favicon-64.png', 64], ['favicon.png', 256]]) {
    const png = readFileSync(name);
    assert.equal(png.subarray(1, 4).toString(), 'PNG');
    assert.equal(png.readUInt32BE(16), dimension);
    assert.equal(png.readUInt32BE(20), dimension);
    assert.ok(png.length < (dimension === 64 ? 6000 : 50000));
  }
  const head = read('index.html').split('</head>')[0];
  assert.match(head, /rel="icon"[^>]*href="\/favicon-64\.png"/);
  assert.match(read('index.html'), /src="\/images\/spincresta-wordmark\.svg/);
  assert.match(read('styles/pages.css'), /\.footer-legal-copy::before\s*\{[^}]*background: url\("\/favicon-64\.png"\)/);
  assert.match(read('styles.css'), /@import url\(['"]\/styles\/pages\.css\?v=[^'"]+['"]\);/);
  execFileSync(process.execPath, ['tools/sync-spincresta-favicon.mjs', '--check']);
});

test('all homepages share the wide social image without replacing the site icons', () => {
  const file = 'images/spincresta-social-v1.png';
  const png = readFileSync(file);
  assert.equal(png.subarray(1, 4).toString(), 'PNG');
  assert.equal(png.readUInt32BE(16), 1200);
  assert.equal(png.readUInt32BE(20), 630);
  const image = 'https://spincresta.com/' + file;
  for (const locale of Object.keys(HOME_LABELS)) {
    const head = read(locale === 'en' ? 'index.html' : locale + '/index.html').split('</head>')[0];
    assert.match(head, /rel="icon"[^>]*href="\/favicon-64\.png"/);
    assert.match(head, /"logo":\s*\{[^}]*"url":\s*"https:\/\/spincresta\.com\/favicon\.png"/, locale);
    for (const [key, value] of Object.entries({
      'og:image': image, 'og:image:type': 'image/png', 'og:image:width': '1200',
      'og:image:height': '630', 'og:image:alt': 'SpinCresta',
      'twitter:card': 'summary_large_image', 'twitter:image': image, 'twitter:image:alt': 'SpinCresta',
    })) {
      const attr = key.startsWith('og:') ? 'property' : 'name';
      const matches = head.matchAll(new RegExp(`<meta\\s+${attr}="${key}"\\s+content="([^"]*)"`, 'g'));
      assert.deepEqual(Array.from(matches, match => match[1]), [value], locale + ': ' + key);
    }
  }
});
