import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { BRANDS } from '../scripts/brands.js';
import { BRAND_NEW_GAMES } from '../scripts/brand-new-games.js';
import { COUNTRIES } from '../scripts/countries.js';
import { escapeReview as esc } from './brand-review-template.mjs';
import { locales } from './jackspay-review-copy.mjs';
import { slotlairCopy } from './slotlair-review-copy.mjs';

const brand = BRANDS.find(({ urlDetail }) => urlDetail === 'brands/slotlair.html');
const read = path => readFileSync(path, 'utf8');
const sitemap = read('sitemap.xml');
const origin = 'https://spincresta.com';
const expectedTopics = ['summary', 'bonuses', 'bonus-terms', 'games', 'sports', 'rewards', 'cashier', 'trust', 'providers', 'pros', 'suitability', 'faq'];

test('SlotLair registry uses only CH, existing payment icons, and an approved affiliate CTA', () => {
  assert.deepEqual(brand.countries, ['CH']);
  assert.deepEqual(brand.top ?? [], []);
  assert.equal(brand.bonus, slotlairCopy.en[3]);
  assert.match(brand.urlCasino, /^https:\/\/armadaapp\.media-412\.com\//);
  for (const key of brand.payments) assert.ok(existsSync(`icons/payments/${key}.svg`), key);
  assert.equal(new Set(BRAND_NEW_GAMES.slotlair.map(game => game.image)).size, 6);
  for (const { image } of BRAND_NEW_GAMES.slotlair) assert.ok(existsSync('.' + image), image);
});

for (const locale of locales) test(`SlotLair review and Swiss-only catalog in ${locale}`, async () => {
  const prefix = locale === 'en' ? '/' : `/${locale}/`;
  const route = prefix + 'brands/slotlair/';
  const review = read('.' + route + 'index.html');
  const [title, h1, description, bonus] = slotlairCopy[locale];
  assert.ok(review.includes(`<h1>${esc(h1)}</h1>`));
  assert.ok(review.includes(`rel="canonical" href="${origin + route}"`));
  const countries = review.match(/<div class="countries-container" id="brand-countries">([\s\S]*?)<\/div>/)[1];
  assert.deepEqual([...countries.matchAll(/href="([^"]+)"/g)].map(m => m[1]), [prefix + 'online-casinos/switzerland/']);
  const main = review.match(/<main class="content-review">([\s\S]*?)<\/main>/)[1];
  assert.deepEqual([...main.matchAll(/data-review-section="([^"]+)"/g)].map(m => m[1]), expectedTopics);
  assert.match(main, /id="slotlair-sports" data-review-section="sports" data-review-details/);
  assert.equal((review.match(/class="brand-new-game-card"/g) || []).length, 6);
  for (const { name, image } of BRAND_NEW_GAMES.slotlair) {
    assert.ok(review.includes(`<span>${esc(name)}</span>`));
    assert.ok(review.includes(`src="${image}"`));
  }
  assert.doesNotMatch(review, /slotlair\.com|10,000 \+ 300|3[.]000 EUR\/GBP/g);
  assert.deepEqual([...new Set([...review.matchAll(/<a\s+[^>]*\bhref="([^"]+)"[^>]*\bsponsored\b/g)].map(m => m[1]))], [esc(brand.urlCasino)]);
  const graph = JSON.parse(review.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])['@graph'];
  const { name, description: seo, dateModified } = graph.find(item => item['@type'] === 'WebPage');
  assert.deepEqual([name, seo, dateModified], [title, description, brand.reviewUpdatedAt.slice(0, 10)]);
  const faq = graph.find(item => item['@type'] === 'FAQPage').mainEntity;
  assert.equal(faq.length, 8);
  for (const { name, acceptedAnswer } of faq) assert.ok(main.includes(`<h3>${esc(name)}</h3><p>${esc(acceptedAnswer.text)}</p>`));
  assert.ok(sitemap.includes(`<loc>${origin + route}</loc>`));
  const catalog = read('.' + prefix + 'casinos-and-betting/index.html');
  const row = [...catalog.matchAll(/<article class="casino-list-row"[^>]*>[\s\S]*?<\/article>/g)].find(m => m[0].includes(`href="${route}"`))[0];
  assert.ok(row.includes(esc(bonus)));
  assert.ok(row.includes(esc(new Intl.DisplayNames(locale, { type: 'region' }).of('CH'))));
  if (locale !== 'en') assert.equal((await import(`../scripts/brand-bonus-translations/${locale}.js`)).default[brand.bonus], bonus);
  const markets = COUNTRIES.filter(({ slug }) => {
    const path = '.' + prefix + 'online-casinos/' + slug + '/index.html';
    return existsSync(path) && read(path).includes(`href="${route}"`);
  });
  assert.deepEqual(markets.map(({ code }) => code), ['ch']);
});
