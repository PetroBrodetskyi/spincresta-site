import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { BRANDS } from '../scripts/brands.js';
import { getReviewProviders } from '../scripts/brand-review-providers.js';
import { BRAND_SNAPSHOT_CONFIGS } from '../scripts/brand-snapshot-configs.js';
import { locales } from './jackspay-review-copy.mjs';
import { escapeReview as esc } from './brand-review-template.mjs';
import { peachesCopy } from './casinopeaches-review-copy.mjs';

const brand = BRANDS.find(b => b.urlDetail === 'brands/casinopeaches.html');
const read = path => readFileSync(path, 'utf8');
test('Casino Peaches retains the agreed markets and distinct French offer', () => {
  assert.deepEqual(brand.countries, ['UK', 'IE', 'NL', 'SE', 'ES', 'IT', 'DE']);
  assert.deepEqual(brand.top, ['UK']);
  assert.equal(new URL(brand.urlCasino).searchParams.get('offer_id'), '121220');
  const france = BRANDS.find(b => b.urlDetail === 'brands/casinopeaches-fr.html');
  assert.deepEqual(france.countries, ['FR']);
  assert.notEqual(brand.urlCasino, france.urlCasino);
  assert.equal(BRAND_SNAPSHOT_CONFIGS.casinopeaches.tabs.length, 3);
});

for (const lang of locales) test('Casino Peaches: ' + lang, () => {
  const prefix = lang === 'en' ? '' : lang + '/';
  const route = prefix + 'brands/casinopeaches/';
  const html = read(route + 'index.html');
  const c = peachesCopy[lang];
  assert.ok(html.includes('<h1>' + esc(c.h1) + '</h1>'));
  assert.ok(html.includes('rel="canonical" href="https://spincresta.com/' + route + '"'));
  assert.equal((html.match(/hreflang="/g) || []).length, 11);
  assert.equal((html.match(/class="brand-new-game-card"/g) || []).length, 6);
  assert.equal((html.match(/class="review-provider-logo"/g) || []).length, getReviewProviders('casinopeaches').length);
  for (const id of brand.payments) assert.ok(html.includes('/icons/payments/' + id + '.svg'));
  assert.match(html, /data-review-section="sports" data-review-details[^>]*>[^]*?Valorant/);
  assert.doesNotMatch(html, /offer_id=121221|casinopeaches1?\.com\/|mafia\//i);
  const links = [...html.matchAll(/<a\s+[^>]*href="([^"]+)"[^>]*sponsored/g)].map(m => m[1]);
  assert.deepEqual(links, Array(7).fill(esc(brand.urlCasino)));
  const graph = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])['@graph'];
  const page = graph.find(node => node['@type'] === 'WebPage');
  assert.deepEqual([page.name, page.description, page.dateModified], [c.title, c.description, brand.reviewUpdatedAt.slice(0,10)]);
  const faq = graph.find(node => node['@type'] === 'FAQPage').mainEntity;
  assert.equal(faq.length, 10);
  for (const { name, acceptedAnswer } of faq) assert.ok(html.includes('<h3>' + esc(name) + '</h3><p>' + esc(acceptedAnswer.text) + '</p>'));
  const directory = read(prefix + 'casinos-and-betting/index.html');
  const row = directory.split('data-brand-slug="casinopeaches">')[1].split('</article>')[0];
  assert.ok(row.includes(esc(c.bonus)) && row.includes(esc(brand.urlCasino)));
});
