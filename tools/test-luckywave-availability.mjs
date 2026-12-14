import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { runInNewContext } from 'node:vm';
import { BRANDS } from '../scripts/brands.js';
import { syncUnavailableBrandMarkup, unavailableLabel } from './sync-brand-availability.mjs';

const brand = BRANDS.find(({ urlDetail }) => urlDetail === 'brands/luckywave.html');
const read = path => readFileSync(path, 'utf8');

test('LuckyWave keeps its indexable review and a label-only availability pause', () => {
  assert.ok(brand.hasDetailPage && brand.temporarilyUnavailable && brand.notRecommended && brand.availabilityLabelOnly);
  assert.equal(brand.urlCasino, '');
});

test('Paused reviews keep four distinct active alternatives even without a notice', () => {
  const main = read('scripts/main.js');
  const source = main.slice(main.indexOf('const getBrandAlternatives ='), main.indexOf('const applyNotRecommendedCasinoRows ='));
  for (const paused of BRANDS.filter(b => b.temporarilyUnavailable)) {
    const cards = [];
    let panel;
    const document = {
      body: { classList: { add() {}, toggle() {} } },
      querySelectorAll: () => [],
      querySelector: selector => selector.endsWith('.brand-sticky-main')
        ? { insertAdjacentElement: (_, node) => { panel = node; } } : null,
      createElement: () => ({
        classList: { toggle() {} }, setAttribute() {},
        querySelector: () => ({ appendChild: card => cards.push(card) }),
      }),
    };
    runInNewContext(source + '\napplyNotRecommendedBrandPage(paused);', {
      BRANDS, paused, document, SITE_LOCALE: 'en', UNAVAILABLE_BRAND_COPY: { en: {} },
      UNAVAILABLE_BRAND_ICON: '', getBrandDetailPath: b => b.urlDetail,
      normalizeBrandKey: name => name.toLowerCase(), escapeHtml: String, createCasinoCard: b => b,
    });
    assert.equal(panel.innerHTML.includes('brand-risk-inline__notice'), !paused.availabilityLabelOnly);
    assert.ok(panel.innerHTML.includes('brand-risk-inline-grid'));
    assert.equal(cards.length, 4);
    assert.equal(new Set(cards.map(b => b.name)).size, 4);
    for (const b of cards) {
      assert.ok(b.name !== paused.name && !b.notRecommended && !b.temporarilyUnavailable && !b.reviewComingSoon);
      assert.ok(b.urlCasino && b.hasDetailPage);
      assert.ok(read(b.urlDetail.replace('.html', '/index.html')).includes('<h1'));
    }
  }
});

for (const locale of ['en', 'de', 'es', 'it', 'pl', 'uk', 'pt', 'fr', 'hi', 'fi']) {
  test(`${locale}: LuckyWave cannot send traffic from its static review or directory`, () => {
    const prefix = locale === 'en' ? '' : locale + '/';
    const review = read(prefix + 'brands/luckywave/index.html');
    assert.match(review, /class="cta-brands cta-blocked" type="button" disabled aria-disabled="true"/);
    assert.ok(review.includes(unavailableLabel(locale)));
    assert.doesNotMatch(review, /offer_id=121460|<a\b[^>]+class="[^"]*\bcta-brands\b|<meta\b[^>]+name="robots"[^>]+content="[^"]*noindex/i);
    assert.equal(syncUnavailableBrandMarkup(review, brand, locale), review);
    const route = '/' + prefix + 'brands/luckywave/';
    const directory = read(prefix + 'casinos-and-betting/index.html');
    const row = [...directory.matchAll(/<article\b[^>]*class="casino-list-row"[\s\S]*?<\/article>/g)]
      .find(([markup]) => markup.includes(`href="${route}"`))?.[0];
    assert.ok(row?.includes(unavailableLabel(locale)), 'directory keeps the review link and disabled action');
    assert.match(row, /class="cta cta-blocked" type="button" disabled aria-disabled="true"/);
    assert.doesNotMatch(row, /offer_id=121460|href="https?:\/\//);
    assert.equal(syncUnavailableBrandMarkup(directory, brand, locale), directory);
    assert.ok(read('sitemap.xml').includes(`<loc>https://spincresta.com${route}</loc>`));
  });
}
