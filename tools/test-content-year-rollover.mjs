import assert from 'node:assert/strict';
import test from 'node:test';
import { rollPageYear } from './rollover-content-year.mjs';

test('annual review labels change without changing facts or asset versions', () => {
  const graph = {
    '@graph': [
      { '@type': 'WebPage', name: 'Casino Review 2026', description: 'Guide for 2026.', dateModified: '2026-08-03' },
      { '@type': 'Article', headline: 'Casino Review 2026', description: 'Guide for 2026.', datePublished: '2026-07-14' },
      { '@type': 'FAQPage', mainEntity: [{ '@type': 'Question', name: 'When did it launch?', acceptedAnswer: { '@type': 'Answer', text: 'It launched in 2026.' } }] },
    ],
  };
  const html = `<html lang="en"><head><title>Casino Review 2026</title>
<meta name="description" content="Guide for 2026.">
<meta property="og:title" content="Casino Review 2026">
<meta name="twitter:title" content="Casino Review 2026">
<link rel="canonical" href="https://spincresta.com/brands/example/">
<link rel="stylesheet" href="/styles.css?v=20261124">
<script type="application/ld+json">${JSON.stringify(graph)}</script>
</head><body><h1>Casino Review 2026</h1>
<p>Offer valid until December 31, 2026.</p>
<time datetime="2026-08-03">August 3, 2026</time>
<p>World Cup 2026; license 2026-00231.</p>
<footer><p>Copyright 2026 SpinCresta.com. All rights reserved.</p></footer></body></html>`;
  const next = rollPageYear(html, 'brands/example/index.html');
  assert.match(next, /<title>Casino Review 2027<\/title>/);
  assert.match(next, /content="Guide for 2027\."/);
  assert.match(next, /property="og:title" content="Casino Review 2027"/);
  assert.match(next, /name="twitter:title" content="Casino Review 2027"/);
  assert.match(next, /<h1>Casino Review 2027<\/h1>/);
  assert.match(next, /Copyright 2026–2027 SpinCresta\.com/);
  assert.match(next, /Offer valid until December 31, 2026\./);
  assert.match(next, /World Cup 2026; license 2026-00231\./);
  assert.match(next, /datetime="2026-08-03">August 3, 2026/);
  assert.match(next, /\/styles\.css\?v=20261124/);
  const updated = JSON.parse(next.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
  assert.deepEqual(updated['@graph'][0], { ...graph['@graph'][0], name: 'Casino Review 2027', description: 'Guide for 2027.' });
  assert.deepEqual(updated['@graph'][1], { ...graph['@graph'][1], headline: 'Casino Review 2027', description: 'Guide for 2027.' });
  assert.deepEqual(updated['@graph'][2], graph['@graph'][2]);
  assert.equal(rollPageYear(next, 'brands/example/index.html'), next);
});

test('historical article title and dates remain intact, including localized pages', () => {
  const html = '<title>2026 gambling events</title><h1>2026 gambling events</h1><p>Published in 2026.</p><footer>Copyright 2026SpinCresta.com.</footer>';
  assert.equal(rollPageYear(html, 'it/articles/example/index.html'),
    '<title>2026 gambling events</title><h1>2026 gambling events</h1><p>Published in 2026.</p><footer>Copyright 2026–2027 SpinCresta.com.</footer>');
  assert.equal(rollPageYear('<title>Найкращі онлайн-казино 2026</title><h1>Найкращі онлайн-казино 2026 року</h1>', 'uk/index.html'),
    '<title>Найкращі онлайн-казино 2027</title><h1>Найкращі онлайн-казино 2027 року</h1>');
});

test('copyright range preserves the original year and is idempotent', () => {
  const footer = '<footer>© 2027 SpinCresta.com.</footer>';
  const current = '<footer>© 2026–2027 SpinCresta.com.</footer>';
  assert.equal(rollPageYear(footer, 'de/index.html'), current);
  assert.equal(rollPageYear(current, 'de/index.html'), current);
  assert.equal(rollPageYear(current, 'de/index.html', '2027', '2028'), '<footer>© 2026–2028 SpinCresta.com.</footer>');
});

test('standard localized footers missing a copyright get the existing notice', () => {
  const missing = '<footer class="footer">\n  <div class="container">\n    <p>18+ | Азартні ігри можуть викликати залежність.</p>\n  </div>\n</footer>';
  const completed = rollPageYear(missing, 'uk/brands/spinko/index.html');
  assert.match(completed, /© 2026–2027 SpinCresta\.com\. Усі права захищено\./);
  assert.match(completed, /18\+ \| Азартні ігри можуть викликати залежність\./);
  assert.equal(rollPageYear(completed, 'uk/brands/spinko/index.html'), completed);
});
