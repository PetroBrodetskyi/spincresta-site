import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { BRANDS } from '../scripts/brands.js';
import { BRAND_NEW_GAMES } from '../scripts/brand-new-games.js';
import { getReviewProviders } from '../scripts/brand-review-providers.js';
import { BRAND_SNAPSHOT_CONFIGS } from '../scripts/brand-snapshot-configs.js';
import { escapeReview as esc } from './brand-review-template.mjs';
import { rollettoCopy } from './rolletto-review-copy.mjs';

const brand = BRANDS.find(brand => brand.urlDetail === 'brands/rolletto.html');
const read = file => readFileSync(file, 'utf8');
const sitemap = read('sitemap.xml');
const origin = 'https://spincresta.com';
const route = lang => (lang === 'en' ? '/' : `/${lang}/`) + 'brands/rolletto/';

test('Rolletto retains all approved markets, ranking flags and partner tracking', () => {
  assert.deepEqual(brand.countries, ['UK', 'DE', 'SE', 'NO', 'IT', 'FR', 'CA', 'AT', 'CH', 'FI', 'BR', 'PT', 'DK', 'ES']);
  assert.deepEqual(brand.top, ['CA', 'BR']);
  assert.equal(brand.urlCasino, 'https://armadaapp.media-412.com/click?pid=3862&offer_id=121065');
  assert.equal(brand.bonus, rollettoCopy.en.headline);
  assert.equal(BRAND_NEW_GAMES.rolletto.length, 6);
  assert.ok(getReviewProviders('rolletto').length >= 10);
  assert.deepEqual(BRAND_SNAPSHOT_CONFIGS.rolletto.tabs.map(t => t.label), ['Games', 'Live games', 'Betting']);
  for (const tab of BRAND_SNAPSHOT_CONFIGS.rolletto.tabs) assert.ok(tab.available.length && tab.unavailable.length);
});

for (const [lang, copy] of Object.entries(rollettoCopy)) test(`${lang}: full Rolletto template, FAQs, local routes, and assets`, async () => {
  const url = route(lang);
  const html = read('.' + url + 'index.html');
  const main = html.match(/<main class="content-review">[\s\S]*?<\/main>/)?.[0];
  assert.ok(main);
  assert.ok(html.includes(`<title>${esc(copy.title)}</title>`));
  assert.match(html, /id="brand-countries"/);
  const countryPanel = html.match(/id="brand-countries"[\s\S]*?<\/div>/)?.[0];
  const countryLinks = [...countryPanel.matchAll(/href="([^"]+)"/g)];
  assert.equal(countryLinks.length, brand.countries.length);
  for (const [, href] of countryLinks) assert.ok(existsSync('.' + href + 'index.html'));
  for (const method of brand.payments) assert.match(html, new RegExp(`/icons/payments/${method}\\.svg" alt="[^"]+" title="[^"]+"`));
  const gallery = html.match(/<section class="brand-new-games-panel"[\s\S]*?<\/section>/)?.[0];
  assert.ok(gallery && html.indexOf(gallery) < html.indexOf('id="brand-why-section"'));
  assert.equal((gallery.match(/class="brand-new-game-card"/g) || []).length, 6);
  assert.doesNotMatch(gallery, /badge|tag-new|<small>/);
  for (const game of BRAND_NEW_GAMES.rolletto) {
    assert.ok(gallery.includes(esc(game.image)));
    assert.ok(gallery.includes(`<span>${esc(game.name)}</span>`));
  }
  const tabs = [...main.matchAll(/data-review-section="([^"]+)" data-review-details/g)].map(([, key]) => key);
  assert.deepEqual(tabs, ['bonuses', 'bonus-terms', 'games', 'sports', 'rewards', 'cashier', 'trust']);
  assert.ok(main.includes('id="rolletto-providers"') && main.includes('id="rolletto-suitability"'));
  const sport = main.match(/id="rolletto-sports"[\s\S]*?<\/section>/)?.[0];
  assert.ok(sport.includes(esc(copy.freeBet)) && sport.includes(esc(copy.esports)));
  assert.doesNotMatch(html, /href="https?:\/\/(?:[\w-]+\.)*rolletto\.com/i);
  const affiliateLinks = [...html.matchAll(/href="([^"]*offer_id=121065)"/g)].map(([, href]) => href);
  assert.equal(affiliateLinks.length, 7);
  assert.ok(affiliateLinks.every(href => href === esc(brand.urlCasino)));
  const graph = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])['@graph'];
  const page = graph.find(node => node['@type'] === 'WebPage');
  assert.equal(page.url, origin + url);
  assert.equal(page.dateModified, brand.reviewUpdatedAt.slice(0, 10));
  assert.ok([...page.description].length <= 160);
  assert.ok(sitemap.split(`<loc>${origin + url}</loc>`)[1].split('</url>')[0].includes(`<lastmod>${page.dateModified}</lastmod>`));
  for (const other of Object.keys(rollettoCopy)) assert.ok(html.includes(`href="${origin + route(other)}"`));
  const faq = graph.find(node => node['@type'] === 'FAQPage').mainEntity;
  assert.equal(faq.length, 8);
  for (const { name, acceptedAnswer } of faq) assert.ok(main.includes(`<h3>${esc(name)}</h3><p>${esc(acceptedAnswer.text)}</p>`));
  if (lang !== 'en') assert.equal((await import(`../scripts/brand-bonus-translations/${lang}.js`)).default[brand.bonus], copy.headline);
});

test('the Rolletto page, metadata, directories and localization generator is repeatable', () => {
  execFileSync(process.execPath, ['tools/build-rolletto-review.mjs', '--check']);
});
