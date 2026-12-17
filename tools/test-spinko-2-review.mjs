import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { BRANDS } from '../scripts/brands.js';
import { BRAND_HOMEPAGE_SCREENSHOTS } from '../scripts/brand-homepage-screenshots.js';
import { BRAND_NEW_GAMES } from '../scripts/brand-new-games.js';
import { BRAND_SNAPSHOT_CONFIGS } from '../scripts/brand-snapshot-configs.js';
import { COUNTRIES } from '../scripts/countries.js';
import { getReviewProviders } from '../scripts/brand-review-providers.js';
import { escapeReview as esc } from './brand-review-template.mjs';
import { locales } from './jackspay-review-copy.mjs';
import { spinkoCopy } from './spinko-2-review-copy.mjs';

const brand = BRANDS.find(entry => entry.urlDetail === 'brands/spinko-2.html');
const screenshot = BRAND_HOMEPAGE_SCREENSHOTS['spinko-2'];
const games = BRAND_NEW_GAMES['spinko-2'];
const codes = ['DE', 'PT', 'PL', 'IT', 'CA', 'AT', 'AU', 'NZ', 'CH', 'GR', 'FI', 'HU', 'LT', 'LV'];
const read = file => readFileSync(file, 'utf8');
const sitemap = read('sitemap.xml');

test('Spinko: approved markets, affiliate destination, payments, provider list and snapshot', () => {
  assert.deepEqual(brand.countries, codes);
  assert.equal(brand.urlCasino, 'https://armadaapp.media-412.com/click?pid=3862&offer_id=126451');
  assert.equal(brand.bgColor, '#0A082B');
  assert.equal(brand.bonus, spinkoCopy.en.bonus);
  assert.ok(existsSync(brand.image));
  assert.match(screenshot, /\/spinko2\/main-page\//);
  assert.equal(new Set(games.map(game => game.image)).size, 6);
  for (const game of games) assert.match(game.image, /\/spinko2\/new-games\/spinko2-new-game-[a-z-]+\.webp$/);
  const previous = BRANDS.find(entry => entry.urlDetail === 'brands/spinko.html');
  assert.ok(previous.temporarilyUnavailable && !previous.urlCasino);
  assert.notEqual(screenshot, BRAND_HOMEPAGE_SCREENSHOTS.spinko);
  assert.deepEqual(brand.payments, ['visa', 'mastercard', 'banktransfer', 'interac', 'applepay', 'revolut', 'skrill', 'neteller', 'mifinity']);
  assert.ok(!brand.isNew);
  for (const method of brand.payments) assert.ok(existsSync(`icons/payments/${method}.svg`), method);
  assert.equal(getReviewProviders('spinko-2').length, 29);
  assert.deepEqual(BRAND_SNAPSHOT_CONFIGS['spinko-2'].tabs.map(tab => [tab.label, tab.available.length, tab.unavailable.length]),
    [['Games', 7, 6], ['Live games', 5, 3], ['Betting', 9, 8]]);
});

for (const lang of locales) test(`Spinko (${lang}): review, ranking links, localized copy and search metadata`, async () => {
  const prefix = lang === 'en' ? '/' : `/${lang}/`;
  const route = prefix + 'brands/spinko-2/';
  const canonical = 'https://spincresta.com' + route;
  const html = read('.' + route + 'index.html');
  const copy = spinkoCopy[lang];
  assert.match(html, /<body\b[^>]*\bdata-brand="spinko-2"/);
  assert.match(html, /name="robots" content="index, follow"/);
  assert.doesNotMatch(html, /https?:\/\/(?:www\.)?spinko\d*\.|\bmafia\b|offer_id=124859|undefined/i);
  for (const item of [`<title>${esc(copy.title)}</title>`, `<h1>${esc(copy.h1)}</h1>`,
    `rel="canonical" href="${canonical}"`, `src="${screenshot}"`, `background-color: ${brand.bgColor}`]) assert.ok(html.includes(item), item);
  const {description, screenshotAlt} = copy;
  assert.ok([...description].length >= 25 && [...description].length <= 160);
  assert.equal(html.match(/<meta\s+name="description"\s+content="([^"]+)"/)?.[1], esc(description));
  assert.ok(html.includes(`name="brand-snapshot-intro" content="${esc(copy.intro)}"`));
  assert.ok(html.includes(`src="${screenshot}" alt="${esc(screenshotAlt)}"`));
  for (const [imageTag] of html.matchAll(/<img\b[^>]*>/gi)) assert.match(imageTag, /\salt="/i);
  assert.equal([...html.matchAll(/<link rel="alternate" hreflang="[^"]+" href="[^"]+\/brands\/spinko-2\/"/g)].length, 11);
  const main = html.match(/<main class="content-review">([\s\S]*?)<\/main>/)[1];
  assert.deepEqual([...main.matchAll(/data-review-section="([^"]+)"/g)].map(m => m[1]),
    ['summary', 'bonuses', 'bonus-terms', 'games', 'sports', 'rewards', 'cashier', 'trust', 'providers', 'pros', 'suitability', 'faq']);
  assert.match(main, /data-review-section="sports" data-review-details[^>]*>[\s\S]*?Free Money Bet/);
  for (const field of ['welcome', 'spins', 'terms', 'rules', 'games', 'live', 'sports', 'sportRules', 'freeBet', 'cashback', 'rewards', 'banking', 'limits', 'kyc', 'trust', 'safer']) assert.ok(main.includes(esc(copy[field])), field);
  for (const method of brand.payments) assert.match(html, new RegExp(`/icons/payments/${method}\\.svg" alt="[^"]+" title="[^"]+"`));
  assert.equal((html.match(/class="brand-new-game-card"/g) || []).length, 6);
  for (const { name, image } of games) assert.ok(html.includes(`<span>${esc(name)}</span>`) && html.includes(`src="${image}"`), name);
  const affiliateLinks = [...html.matchAll(/<a\s+[^>]*\bhref="([^"]+)"[^>]*\bsponsored\b/g)].map(match => match[1]);
  assert.deepEqual(affiliateLinks, Array(7).fill(esc(brand.urlCasino)));
  assert.doesNotMatch(html, /casabet|rioace|tigre\.bet\b|<a[^>]+href=""/i);
  assert.ok(main.includes('Wanted Dead or a Wild') && main.includes('Mortal Oath') && main.includes('Pirate Bonanza'));
  const graph = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])['@graph'];
  const page = graph.find(node => node['@type'] === 'WebPage');
  assert.deepEqual([page.url, page.name, page.description, page.image], [canonical, copy.title, description, screenshot]);
  const faq = graph.find(node => node['@type'] === 'FAQPage').mainEntity;
  assert.equal(faq.length, 13);
  for (const q of faq) assert.ok(main.includes(`<h3>${esc(q.name)}</h3><p>${esc(q.acceptedAnswer.text)}</p>`));
  const relevant = [];
  for (const { code, slug } of COUNTRIES) {
    const file = `.${prefix}online-casinos/${slug}/index.html`;
    if (existsSync(file) && read(file).includes(`href="${route}"`)) relevant.push(code.toUpperCase());
  }
  assert.deepEqual(relevant.sort(), [...codes].sort());
  assert.equal([...html.matchAll(/<a class="flag-container"/g)].length, codes.length);
  assert.ok(!read(`.${prefix}new-casinos/index.html`).includes(`href="${route}"`));
  const directory = read(`.${prefix}casinos-and-betting/index.html`);
  const listing = [...directory.matchAll(/<article class="casino-list-row"[^>]*>[\s\S]*?<\/article>/g)]
    .find(([row]) => row.includes(`href="${route}"`))[0];
  assert.ok(listing.includes(esc(copy.bonus)) && listing.includes('data-type="casino-betting"'));
  if (lang !== 'en') assert.equal((await import(`../scripts/brand-bonus-translations/${lang}.js`)).default[brand.bonus], copy.bonus);
  assert.equal(sitemap.split(`<loc>${canonical}</loc>`).length - 1, 1);
});
