import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { BRANDS } from '../scripts/brands.js';
import { syncUnavailableBrandMarkup, unavailableLabel } from './sync-brand-availability.mjs';

const brand = BRANDS.find(({ urlDetail }) => urlDetail === 'brands/luckywave.html');
const read = path => readFileSync(path, 'utf8');

test('LuckyWave keeps its indexable review and a label-only availability pause', () => {
  assert.ok(brand.hasDetailPage && brand.temporarilyUnavailable && brand.notRecommended && brand.availabilityLabelOnly);
  assert.equal(brand.urlCasino, '');
  assert.match(read('scripts/main.js'), /if \(!brand\.availabilityLabelOnly\) insertBrandRiskInlineNotice\(brand\);/);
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
