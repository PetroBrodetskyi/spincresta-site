import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { BRAND_SNAPSHOT_CONFIGS } from '../scripts/brand-snapshot-configs.js';
import { locales } from './jackspay-review-copy.mjs';

const sitemap = readFileSync('sitemap.xml', 'utf8');

test('WinPlace snapshot retains positive and not-surfaced categories', () => {
  const { tabs } = BRAND_SNAPSHOT_CONFIGS.winplace;
  assert.deepEqual(tabs.map(t => [t.available.length, t.unavailable]), [
    [21, ['Slingo']], [13, ['Live keno']], [28, ['Horse racing']],
  ]);
});

for (const lang of locales) test(`WinPlace ${lang} is an indexable editorial review with no gambling link or catalog card`, () => {
  const prefix = lang === 'en' ? '' : lang + '/';
  const route = `/${prefix}brands/winplace/`;
  const html = readFileSync(`.${route}index.html`, 'utf8');
  assert.match(html, /<body data-editorial-only="true"/);
  assert.match(html, /name="robots" content="index, follow"/);
  assert.doesNotMatch(html, /offer_id=128842|winplace11\.com|class="cta-brands"|nofollow sponsored/i);
  assert.equal((html.match(/<article class="brand-new-game-card"/g) || []).length, 6);
  assert.match(html, /id="winplace-sports" data-review-section="sports" data-review-details/);
  assert.ok(html.includes(`rel="canonical" href="https://spincresta.com${route}"`));
  assert.ok(sitemap.includes(`<loc>https://spincresta.com${route}</loc>`));
  for (const path of ['casinos-and-betting', 'online-casinos/switzerland']) {
    assert.ok(!readFileSync(`${prefix}${path}/index.html`, 'utf8').includes(`href="${route}"`));
  }
});
