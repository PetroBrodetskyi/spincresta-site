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
import { hadesbetCopy } from './hadesbet-review-copy.mjs';
import { locales } from './jackspay-review-copy.mjs';

const brand = BRANDS.find(entry => entry.urlDetail === 'brands/hadesbet.html');
const screenshot = BRAND_HOMEPAGE_SCREENSHOTS.hadesbet;
const games = BRAND_NEW_GAMES.hadesbet;
const read = path => readFileSync(path, 'utf8');
const sitemap = read('sitemap.xml');

test('Hadesbet registry, confirmed media, and all three snapshot tabs', () => {
  assert.equal(brand.urlCasino, 'https://armadaapp.media-412.com/click?pid=3862&offer_id=128843');
  assert.deepEqual(brand.countries, ['CH']);
  assert.equal(brand.bonus, hadesbetCopy.en.bonus);
  assert.equal(brand.bgColor, '#1C1C1C');
  assert.ok(existsSync(brand.image));
  assert.match(screenshot, /\/hadesbet\/main-page\/hadesbet-page_[^/]+\.webp$/);
  assert.equal(new Set(games.map(g => g.image)).size, 6);
  assert.ok(games.every(g => /\/hadesbet\/new-games\/hadesbet-new-game-[^/]+\.webp$/.test(g.image)));
  assert.equal(brand.payments.length, 8);
  for (const key of brand.payments) assert.ok(existsSync(`icons/payments/${key}.svg`), key);
  assert.equal(getReviewProviders('hadesbet').length, 5);
  const { tabs, labels, showTabNotes } = BRAND_SNAPSHOT_CONFIGS.hadesbet;
  assert.equal(showTabNotes, false);
  assert.deepEqual(tabs.map(t => [t.label, t.available.length, t.unavailable.length]), [['Games', 16, 3], ['Live games', 6, 3], ['Betting', 28, 1]]);
  for (const t of tabs) assert.ok(t.unavailable.every(key => !t.available.includes(key)));
  for (const lang of locales) for (const key of ['Not surfaced:', 'New games', 'Prediction markets', 'Live lottery']) assert.ok(labels[lang][key], `${lang} ${key}`);
  assert.equal(labels.uk['Live games'], 'Ігри наживо');
  assert.equal(labels.hi.Betting, 'सट्टेबाज़ी');
  assert.equal(labels.fi['Instant win'], 'Pikavoittopelit');
});

for (const lang of locales) test(`Hadesbet ${lang}: full review template, localized metadata, and CH catalog`, async () => {
  const p = lang === 'en' ? '/' : `/${lang}/`;
  const route = `${p}brands/hadesbet/`;
  const canonical = `https://spincresta.com${route}`;
  const html = read(`.${route}index.html`);
  const copy = hadesbetCopy[lang];
  assert.match(html, /<body\b[^>]*\bdata-brand="Hadesbet"/);
  assert.doesNotMatch(html, /hadesbet\d*\.com|winplace|offer_id=128842|slotlair/i);
  for (const item of [`<title>${esc(copy.title)}</title>`, `<h1>${esc(copy.h1)}</h1>`,
    `rel="canonical" href="${canonical}"`, `src="${screenshot}"`]) assert.ok(html.includes(item), item);
  assert.equal(html.match(/<meta\s+name="description"\s+content="([^"]+)"/)?.[1], esc(copy.intro));
  assert.equal([...html.matchAll(/<link rel="alternate" hreflang="[^\"]+" href="[^\"]+\/brands\/hadesbet\/"/g)].length, 11);
  const article = html.match(/<main class="content-review">([\s\S]*?)<\/main>/)[1];
  assert.deepEqual([...article.matchAll(/data-review-section="([^"]+)"/g)].map(m => m[1]),
    ['summary', 'bonuses', 'bonus-terms', 'games', 'sports', 'rewards', 'cashier', 'trust', 'providers', 'pros', 'suitability', 'faq']);
  assert.ok(article.match(/id="hadesbet-sports" data-review-section="sports" data-review-details>[\s\S]*?<\/section>/)[0].includes(esc(copy.sports)));
  assert.ok(!article.match(/id="hadesbet-bonuses"[\s\S]*?<\/section>/)[0].includes(esc(copy.sports)));
  for (const text of ['1HB', '2HB', '3HB', '4HB', 'HB250', '40×', '5 USDT', '20 USDT', copy.limits, copy.banking, copy.trust]) assert.ok(article.includes(esc(text)), text);
  assert.equal((html.match(/class="brand-new-game-card"/g) || []).length, 6);
  for (const { name, image } of games) assert.ok(html.includes(`<span>${esc(name)}</span>`) && html.includes(`src="${image}"`));
  const paidLinks = [...html.matchAll(/<a\s+[^>]*\bhref="([^"]+)"[^>]*\bsponsored\b/g)].map(match => match[1]);
  assert.deepEqual(paidLinks, Array(7).fill(esc(brand.urlCasino)));
  const schema = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])['@graph'];
  const page = schema.find(n => n['@type'] === 'WebPage');
  assert.deepEqual([page.url, page.name, page.description, page.image], [canonical, copy.title, copy.intro, screenshot]);
  const faq = schema.find(n => n['@type'] === 'FAQPage').mainEntity;
  assert.equal(faq.length, 9);
  const deposit = faq[3].acceptedAnswer.text;
  assert.match(deposit, /Visa/);
  assert.match(deposit, /Mastercard/);
  assert.match(deposit, /CHF 20|20 CHF/);
  assert.doesNotMatch(deposit, /·/);
  assert.match(faq[4].acceptedAnswer.text, /1–3.+5–7/);
  for (const q of faq) assert.ok(article.includes(`<h3>${esc(q.name)}</h3><p>${esc(q.acceptedAnswer.text)}</p>`));
  assert.ok(html.includes(`href="${p}online-casinos/switzerland/"`));
  const markets = COUNTRIES.filter(({ slug }) => {
    const file = `.${p}online-casinos/${slug}/index.html`;
    return existsSync(file) && read(file).includes(`href="${route}"`);
  });
  assert.deepEqual(markets.map(m => m.code), ['ch']);
  const directory = read(`.${p}casinos-and-betting/index.html`);
  const listings = [...directory.matchAll(/<article class="casino-list-row"[^>]*>[\s\S]*?<\/article>/g)].filter(m => m[0].includes(`href="${route}"`));
  assert.equal(listings.length, 1);
  assert.ok(listings[0][0].includes(esc(copy.bonus)) && listings[0][0].includes(esc(brand.urlCasino)));
  if (lang !== 'en') assert.equal((await import(`../scripts/brand-bonus-translations/${lang}.js`)).default[brand.bonus], copy.bonus);
  assert.equal(sitemap.split(`<loc>${canonical}</loc>`).length - 1, 1);
});
