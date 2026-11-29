import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { BRANDS } from '../scripts/brands.js';
import { BRAND_HOMEPAGE_SCREENSHOTS } from '../scripts/brand-homepage-screenshots.js';
import { BRAND_NEW_GAMES } from '../scripts/brand-new-games.js';
import { BRAND_SNAPSHOT_CONFIGS } from '../scripts/brand-snapshot-configs.js';
import { COUNTRIES } from '../scripts/countries.js';
import { escapeReview as esc } from './brand-review-template.mjs';
import { locales } from './jackspay-review-copy.mjs';
import { winplaceCopy } from './winplace-review-copy.mjs';

const brand = BRANDS.find(b => b.urlDetail === 'brands/winplace.html');
const read = file => readFileSync(file, 'utf8');
const origin = 'https://spincresta.com';
const games = BRAND_NEW_GAMES.winplace;
const screenshot = BRAND_HOMEPAGE_SCREENSHOTS.winplace;
const sitemap = read('sitemap.xml');

test('Swiss WinPlace snapshot covers populated game catalogs and confirmed betting categories', () => {
  const { tabs, labels, showTabNotes } = BRAND_SNAPSHOT_CONFIGS.winplace;
  const expected = [
    ['Games', 21, ['Instant win', 'Video poker', 'Keno', 'Scratch cards'], ['Slingo']],
    ['Live games', 13, ['VIP live casino', 'Sic Bo', 'Craps', 'Andar Bahar', 'Live lottery'], ['Live keno']],
    ['Betting', 28, ['Handball', 'Cricket', 'Rugby', 'Boxing', 'MMA', 'Motorsport', 'Prediction markets'], ['Horse racing']],
  ];
  assert.equal(showTabNotes, false);
  for (const [i, [title, count, samples, notSurfaced]] of expected.entries()) {
    assert.equal(tabs[i].label, title);
    assert.equal(new Set(tabs[i].available).size, count);
    assert.deepEqual(tabs[i].unavailable, notSurfaced);
    assert.ok(notSurfaced.every(key => !tabs[i].available.includes(key)));
    for (const sample of samples) assert.ok(tabs[i].available.includes(sample), sample);
  }
  for (const lang of locales) {
    for (const key of ['New games', 'Instant win', 'Table games', 'Lottery', 'Live lottery', 'Prediction markets', 'Golf', 'Darts', 'Live keno', 'Not surfaced:']) {
      assert.ok(labels[lang][key], `Missing ${lang} WinPlace label: ${key}`);
    }
  }
  assert.equal(labels.uk['Prediction markets'], 'Ринки прогнозів');
});

test('WinPlace keeps the supplied CH-only registry and verified media and payments', () => {
  assert.deepEqual(brand.countries, ['CH']);
  assert.equal(brand.urlCasino, 'https://armadaapp.media-412.com/click?pid=3862&offer_id=128842');
  assert.equal(brand.bgColor, '#1A1A22');
  assert.equal(brand.bonus, winplaceCopy.en[3]);
  assert.ok(existsSync(brand.image));
  assert.match(screenshot, /\/winplace\/main-page\/winplace-page_/);
  assert.equal(new Set(games.map(g => g.image)).size, 6);
  assert.equal(brand.payments.length, 8);
  for (const key of brand.payments) assert.ok(existsSync(`icons/payments/${key}.svg`), key);
});

for (const lang of locales) test(`WinPlace ${lang}: template, Swiss market, localized SEO, and supported offers`, async () => {
  const p = lang === 'en' ? '/' : `/${lang}/`;
  const route = p + 'brands/winplace/';
  const html = read('.' + route + 'index.html');
  const [title, h1, description, bonus, terms, alternative, , sports, , , caps, trust] = winplaceCopy[lang];
  assert.match(html, /<body\b[^>]*\bdata-brand="WinPlace"/);
  assert.ok(html.includes(`name="brand-snapshot-intro" content="${esc(description)}"`));
  assert.ok(html.includes(`rel="canonical" href="${origin + route}"`));
  assert.ok(html.includes(`<title>${esc(title)}</title>`));
  assert.ok(html.includes(`<h1>${esc(h1)}</h1>`));
  assert.ok(html.includes(`src="${esc(screenshot)}"`));
  assert.doesNotMatch(html, /slotlair|winplace11\.com|offer_id=121462/i);
  const localesOnPage = [...html.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)"/g)];
  assert.equal(localesOnPage.length, 11);
  assert.ok(localesOnPage.every(m => m[2].endsWith('/brands/winplace/')));
  const main = html.match(/<main class="content-review">([\s\S]*?)<\/main>/)[1];
  assert.deepEqual([...main.matchAll(/data-review-section="([^"]+)"/g)].map(m => m[1]),
    ['summary', 'bonuses', 'bonus-terms', 'games', 'sports', 'rewards', 'cashier', 'trust', 'providers', 'pros', 'suitability', 'faq']);
  const sportsbook = main.match(/<section class="container" id="winplace-sports" data-review-section="sports" data-review-details>([\s\S]*?)<\/section>/)[1];
  assert.ok(sportsbook.includes(esc(sports)));
  assert.ok(!main.match(/id="winplace-bonuses"[^>]*>[\s\S]*?<\/section>/)[0].includes(esc(sports)));
  for (const value of [terms, alternative, caps, trust, '1WP', '2WP', '3WP', '40×', '0.003 BTC', '5 USDT']) {
    const localized = /0\.003/.test(value) && !['en','de','hi'].includes(lang) ? '0,003 BTC' : value;
    assert.ok(main.includes(esc(localized)), localized);
  }
  assert.equal((html.match(/class="brand-new-game-card"/g) || []).length, 6);
  for (const { name, image } of games) assert.ok(html.includes(`<span>${esc(name)}</span>`) && html.includes(`src="${image}"`));
  const paidLinks = [...html.matchAll(/<a\s+[^>]*\bhref="([^"]+)"[^>]*\bsponsored\b/g)].map(m => m[1]);
  assert.equal(paidLinks.length, 7);
  assert.ok(paidLinks.every(link => link === esc(brand.urlCasino)));
  const schema = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])['@graph'];
  const page = schema.find(n => n['@type'] === 'WebPage');
  assert.deepEqual([page.url, page.name, page.description, page.image], [origin + route, title, description, screenshot]);
  const faq = schema.find(n => n['@type'] === 'FAQPage').mainEntity;
  assert.equal(faq.length, 8);
  for (const { name, acceptedAnswer } of faq) assert.ok(main.includes(`<h3>${esc(name)}</h3><p>${esc(acceptedAnswer.text)}</p>`));
  const country = html.match(/<div class="countries-container" id="brand-countries">([\s\S]*?)<\/div>/)[1];
  assert.deepEqual([...country.matchAll(/href="([^"]+)"/g)].map(m => m[1]), [p + 'online-casinos/switzerland/']);
  const markets = COUNTRIES.filter(({ slug }) => {
    const path = '.' + p + 'online-casinos/' + slug + '/index.html';
    return existsSync(path) && read(path).includes(`href="${route}"`);
  });
  assert.deepEqual(markets.map(m => m.code), ['ch']);
  const list = read('.' + p + 'casinos-and-betting/index.html');
  const listing = [...list.matchAll(/<article class="casino-list-row"[^>]*>[\s\S]*?<\/article>/g)]
    .filter(m => m[0].includes(`href="${route}"`));
  assert.equal(listing.length, 1);
  assert.ok(listing[0][0].includes(esc(bonus)));
  assert.ok(listing[0][0].includes(esc(brand.urlCasino)));
  if (lang !== 'en') assert.equal((await import(`../scripts/brand-bonus-translations/${lang}.js`)).default[brand.bonus], bonus);
  assert.equal([...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].filter(m => m[1] === origin + route).length, 1);
});
