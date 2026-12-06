import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { BRANDS } from '../scripts/brands.js';
import { BRAND_HOMEPAGE_SCREENSHOTS } from '../scripts/brand-homepage-screenshots.js';
import { BRAND_NEW_GAMES } from '../scripts/brand-new-games.js';
import { BRAND_SNAPSHOT_CONFIGS } from '../scripts/brand-snapshot-configs.js';
import { getReviewProviders } from '../scripts/brand-review-providers.js';
import { escapeReview as esc } from './brand-review-template.mjs';
import { cryptoReelsCopy, cryptoReelsHeadline } from './cryptoreels-review-copy.mjs';

const brand = BRANDS.find(value => value.urlDetail === 'brands/cryptoreels.html');
const locales = Object.keys(cryptoReelsCopy);
const prefix = lang => lang === 'en' ? '/' : '/' + lang + '/';
const route = lang => prefix(lang) + 'brands/cryptoreels/';
const read = route => readFileSync('.' + route + (route.endsWith('/') ? 'index.html' : ''), 'utf8');

test('Crypto Reels preserves its US market, approved tracking, brand artwork and confirmed Bitcoin method', () => {
  assert.equal(brand.hasDetailPage, true);
  assert.ok(!brand.reviewComingSoon);
  assert.deepEqual(brand.countries, ['US']);
  assert.equal(brand.urlCasino, 'https://armadaapp.media-412.com/click?pid=3862&offer_id=128783');
  assert.equal(brand.image, 'images/cryptoreels.png');
  assert.ok(existsSync(brand.image));
  assert.equal(brand.bgColor, '#E90859');
  assert.deepEqual(brand.payments, ['bitcoin'], 'Footer badges are not verified U.S. payment options');
  assert.deepEqual(brand.advertisedPayments, ['visa', 'mastercard', 'americanexpress', 'interac', 'bitcoin', 'bitcoinlightning', 'bitcoincash', 'ethereum', 'litecoin', 'tether', 'binance', 'usdc']);
  for (const method of brand.advertisedPayments) assert.ok(existsSync('icons/payments/' + method + '.svg'), method);
  assert.equal(brand.bonus, cryptoReelsHeadline('en'));
  assert.equal(new Set(BRAND_NEW_GAMES.cryptoreels.map(({ image }) => image)).size, 6);
  assert.deepEqual(getReviewProviders('cryptoreels'), [['Realtime Gaming', 'realtime-gaming']]);
  assert.ok(BRAND_SNAPSHOT_CONFIGS.cryptoreels.tabs[0].available.includes('Live games'));
});

for (const lang of locales) test(lang + ': indexable Crypto Reels with correct offer, payment evidence and shared layout', async () => {
  const html = read(route(lang));
  const href = 'href="' + esc(brand.urlCasino) + '"';
  const [reviewTitle, title] = cryptoReelsCopy[lang][0].split('|');
  assert.ok(html.includes('<h1>' + esc(reviewTitle) + '</h1>'));
  assert.ok(html.includes('<title>' + esc(title) + '</title>'));
  assert.ok(html.includes('src="/' + brand.image + '"'));
  assert.match(html, /name="robots" content="index, follow"/);
  assert.doesNotMatch(html, /allstarslots|All Star Slots|offer_id=128781|href="https?:\/\/(?:www\.)?cryptoreels\.com|data-review-section="sports"/i);
  assert.ok(html.includes(href + ' class="cta-brands"'));
  assert.match(html, /WELCOMECRYPTO[^<]*450\s*%/);
  assert.match(html, /<td>50×<\/td><td>50×<\/td>/);
  assert.match(html, /ALSI-202409030-FI2/);
  const cashier = html.match(/<section\b[^>]*id="cryptoreels-cashier"[\s\S]*?<\/section>/)?.[0];
  assert.ok(cashier);
  for (const method of brand.advertisedPayments) assert.ok(html.includes('src="/icons/payments/' + method + '.svg"'), method);
  assert.match(cashier, /Bitcoin \(BTC\)<\/th><td>[^<]*35[^<]*50[,\.\s]000[^<]*<\/td><td>[^<]*50[^<]*5[,\.\s]001[^<]*<\/td>/u);
  for (const name of ['Visa', 'Mastercard', 'American Express', 'Interac', 'Bitcoin Lightning', 'Bitcoin Cash', 'Ethereum', 'Litecoin', 'Tether', 'Binance', 'USD Coin'])
    assert.ok(cashier.includes(name), name);
  const gallery = html.match(/<section class="brand-new-games-panel"[^>]*>[\s\S]*?<\/section>/)?.[0];
  assert.ok(gallery && gallery.split(href).length === 7);
  if (lang === 'en') assert.ok(gallery.includes('>New Games</h2>'));
  if (lang === 'uk') assert.ok(gallery.includes('>Нові ігри</h2>'));
  for (const { name, image } of BRAND_NEW_GAMES.cryptoreels) assert.ok(gallery.includes('<span>' + esc(name) + '</span>') && gallery.includes('src="' + image + '"'));
  assert.deepEqual([...html.matchAll(/<section\b[^>]*data-review-section="([^"]+)"/g)].map(([, key]) => key),
    ['summary', 'bonuses', 'bonus-terms', 'games', 'rewards', 'cashier', 'trust', 'providers', 'pros', 'suitability', 'faq']);
  assert.equal((html.match(/<span>- /g) || []).length, 8);
  const graph = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])['@graph'];
  const page = graph.find(node => node['@type'] === 'WebPage');
  assert.equal(page.image, BRAND_HOMEPAGE_SCREENSHOTS.cryptoreels);
  assert.equal(page.url, 'https://spincresta.com' + route(lang));
  const faq = graph.find(node => node['@type'] === 'FAQPage').mainEntity;
  assert.equal(faq.length, 8);
  for (const { name, acceptedAnswer } of faq) assert.ok(html.includes('<h3>' + esc(name) + '</h3><p>' + esc(acceptedAnswer.text) + '</p>'));
  for (const locale of locales) assert.ok(html.includes('hreflang="' + (locale === 'fi' ? 'fi-FI' : locale) + '" href="https://spincresta.com' + route(locale) + '"'));
  assert.ok(read('/sitemap.xml').includes('<loc>https://spincresta.com' + route(lang) + '</loc>'));
  for (const target of ['casinos-and-betting/', 'online-casinos/united-states/', 'game-providers/'])
    assert.ok(read(prefix(lang) + target).includes('href="' + route(lang) + '"'), target);
  if (lang !== 'en') assert.equal((await import('../scripts/brand-bonus-translations/' + lang + '.js')).default[brand.bonus], cryptoReelsHeadline(lang));
});
