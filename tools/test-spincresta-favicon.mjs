import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import test from 'node:test';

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
  assert.match(head, /name="twitter:image" content="https:\/\/spincresta\.com\/favicon\.png"/);
  assert.match(read('index.html'), /src="\/images\/spincresta-wordmark\.svg/);
  assert.match(read('styles/pages.css'), /\.footer-legal-copy::before\s*\{[^}]*background: url\("\/favicon-64\.png"\)/);
  assert.match(read('styles.css'), /@import url\(['"]\/styles\/pages\.css\?v=[^'"]+['"]\);/);
  execFileSync(process.execPath, ['tools/sync-spincresta-favicon.mjs', '--check']);
});
