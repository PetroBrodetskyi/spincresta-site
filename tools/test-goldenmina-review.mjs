import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { BRANDS } from '../scripts/brands.js';
import { BRAND_HOMEPAGE_SCREENSHOTS } from '../scripts/brand-homepage-screenshots.js';
import { BRAND_NEW_GAMES } from '../scripts/brand-new-games.js';
import { BRAND_SNAPSHOT_CONFIGS } from '../scripts/brand-snapshot-configs.js';
import { COUNTRIES } from '../scripts/countries.js';
import { getCountryCardBrands } from '../scripts/featured-brands.js';
import { getReviewProviders } from '../scripts/brand-review-providers.js';
import { escapeReview as esc } from './brand-review-template.mjs';
import { locales } from './jackspay-review-copy.mjs';
import { goldenminaCopy } from './goldenmina-review-copy.mjs';

const brand = BRANDS.find(entry => entry.urlDetail === 'brands/goldenmina.html');
const screenshot = BRAND_HOMEPAGE_SCREENSHOTS.goldenmina;
const games = BRAND_NEW_GAMES.goldenmina;
const codes = ['IT', 'SE', 'GR', 'DE', 'FR'];
const read = file => readFileSync(file, 'utf8');
const sitemap = read('sitemap.xml');

test('GoldenMina: offer markets, affiliate destination, payments, provider list and snapshot', () => {
  assert.deepEqual(brand.countries, codes);
  assert.equal(brand.countryAvailabilityConfirmed, false);
  for (const { code } of COUNTRIES) {
    const cards = getCountryCardBrands(BRANDS, code).filter(b => b.urlDetail === brand.urlDetail);
    assert.equal(cards.length, codes.includes(code.toUpperCase()) ? 1 : 0, code);
  }
  assert.equal(brand.urlCasino, 'https://armadaapp.media-412.com/click?pid=3862&offer_id=129241');
  assert.equal(brand.bgColor, '#2A2D33');
  assert.equal(brand.bonus, goldenminaCopy.en.bonus);
  assert.ok(existsSync(brand.image));
  assert.match(screenshot, /\/goldenmina\/main-page\//);
  assert.equal(new Set(games.map(game => game.image)).size, 6);
  for (const { image } of games) assert.match(image, /\/goldenmina\/new-games\/goldenmina-new-game-[\w-]+_[a-z0-9]{6}\.webp$/);
  assert.equal(new Set(brand.payments).size, 7);
  for (const method of brand.payments) assert.ok(existsSync(`icons/payments/${method}.svg`), method);
  assert.equal(getReviewProviders('goldenmina').length, 47);
  assert.deepEqual(BRAND_SNAPSHOT_CONFIGS.goldenmina.tabs.map(tab => [tab.label, tab.available.length, tab.unavailable.length]),
    [['Games', 9, 4], ['Live games', 7, 1]]);
});

for (const lang of locales) test(`GoldenMina (${lang}): review, ranking links, localized copy and search metadata`, async () => {
  const prefix = lang === 'en' ? '/' : `/${lang}/`;
  const route = prefix + 'brands/goldenmina/';
  const canonical = 'https://spincresta.com' + route;
  const html = read('.' + route + 'index.html');
  const copy = goldenminaCopy[lang];
  assert.match(html, /<body\b[^>]*\bdata-brand="GoldenMina"/);
  assert.match(html, /name="robots" content="index, follow"/);
  assert.doesNotMatch(html, /https?:\/\/(?:www\.)?goldenmina\d*\.|\bmafia\b|offer_id=124859|undefined/i);
  for (const item of [`<title>${esc(copy.title)}</title>`, `<h1>${esc(copy.h1)}</h1>`,
    `rel="canonical" href="${canonical}"`, `src="${screenshot}"`, `background-color: ${brand.bgColor}`]) assert.ok(html.includes(item), item);
  const {description, screenshotAlt} = copy;
  assert.ok([...description].length >= 25 && [...description].length <= 160);
  assert.equal(html.match(/<meta\s+name="description"\s+content="([^"]+)"/)?.[1], esc(description));
  assert.notEqual(copy.snapshot, copy.intro);
  assert.ok(html.includes(`name="brand-snapshot-intro" content="${esc(copy.snapshot)}"`));
  assert.ok(html.includes(`<h3>${esc(copy.liveTitle)}</h3><p class="section-intro">${esc(copy.live)}</p>`));
  assert.ok(html.includes(`src="${screenshot}" alt="${esc(screenshotAlt)}"`));
  for (const [imageTag] of html.matchAll(/<img\b[^>]*>/gi)) assert.match(imageTag, /\salt="/i);
  assert.equal([...html.matchAll(/<link rel="alternate" hreflang="[^"]+" href="[^"]+\/brands\/goldenmina\/"/g)].length, 11);
  const main = html.match(/<main class="content-review">([\s\S]*?)<\/main>/)[1];
  assert.deepEqual([...main.matchAll(/data-review-section="([^"]+)"/g)].map(m => m[1]),
    ['summary', 'bonuses', 'bonus-terms', 'games', 'rewards', 'cashier', 'trust', 'providers', 'pros', 'suitability', 'faq']);
  assert.doesNotMatch(html.replaceAll('support@goldenmina.com', ''), /golden-?mina\.com|mailto:|data-review-section="sports"/i);
  assert.match(main, /support@goldenmina\.com/);
  assert.doesNotMatch(main, /href="(?:https?:)?\/\//);
  assert.match(main, /ALSI-202608053-FI2/);
  for (const field of ['games', 'safer', 'terms', 'banking', 'trust']) assert.ok(main.includes(esc(copy[field])), field);
  for (const method of brand.payments) assert.match(html, new RegExp(`/icons/payments/${method}\\.svg" alt="[^"]+" title="[^"]+"`));
  assert.equal((html.match(/class="brand-new-game-card"/g) || []).length, 6);
  for (const { name, image } of games) assert.ok(html.includes(`<span>${esc(name)}</span>`) && html.includes(`src="${image}"`), name);
  const affiliateLinks = [...html.matchAll(/<a\s+[^>]*\bhref="([^"]+)"[^>]*\bsponsored\b/g)].map(match => match[1]);
  assert.deepEqual(affiliateLinks, Array(7).fill(esc(brand.urlCasino)));
  const graph = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])['@graph'];
  const page = graph.find(node => node['@type'] === 'WebPage');
  assert.deepEqual([page.url, page.name, page.description, page.image], [canonical, copy.title, description, screenshot]);
  const faq = graph.find(node => node['@type'] === 'FAQPage').mainEntity;
  assert.equal(faq.length, 8);
  for (const q of faq) assert.ok(main.includes(`<h3>${esc(q.name)}</h3><p>${esc(q.acceptedAnswer.text)}</p>`));
  for (const { code, slug } of COUNTRIES) {
    const file = `.${prefix}online-casinos/${slug}/index.html`;
    const country = read(file);
    const links = country.match(/<details class="country-review-directory">[\s\S]*?<\/details>/)?.[0] || '';
    const expected = codes.includes(code.toUpperCase()) ? 1 : 0;
    assert.equal(links.split(`href="${route}"`).length - 1, expected, file);
    assert.equal(html.includes(`href="${prefix}online-casinos/${slug}/"`), Boolean(expected), slug);
  }
  assert.equal([...html.matchAll(/<a class="flag-container"/g)].length, 5);
  const directory = read(`.${prefix}casinos-and-betting/index.html`);
  const listing = [...directory.matchAll(/<article class="casino-list-row"[^>]*>[\s\S]*?<\/article>/g)]
    .find(([row]) => row.includes(`href="${route}"`))[0];
  assert.ok(listing.includes(esc(copy.bonus)));
  if (lang !== 'en') assert.equal((await import(`../scripts/brand-bonus-translations/${lang}.js`)).default[brand.bonus], copy.bonus);
  assert.equal(sitemap.split(`<loc>${canonical}</loc>`).length - 1, 1);
});
