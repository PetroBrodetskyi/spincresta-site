import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { BRANDS } from '../scripts/brands.js';
import { BRAND_NEW_GAMES } from '../scripts/brand-new-games.js';
import { getReviewProviders } from '../scripts/brand-review-providers.js';
import { escapeReview as esc } from './brand-review-template.mjs';
import { locales, money } from './jackspay-review-copy.mjs';
import { vegasCopy } from './vegas-review-copy.mjs';

const brand = BRANDS.find(b => b.urlDetail === 'brands/vegas.html');
const site = 'https://spincresta.com';
const prefix = lang => lang === 'en' ? '/' : `/${lang}/`;
const route = lang => `${prefix(lang)}brands/vegas/`;
const read = path => readFileSync('.' + path + (path.endsWith('/') ? 'index.html' : ''), 'utf8');
const sitemap = read('/sitemap.xml');
const badges = ['visa', 'mastercard', 'discover', 'googlepay', 'applepay', 'cashapp', 'bitcoin', 'bitcoinlightning', 'bitcoincash', 'ethereum', 'litecoin', 'banktransfer', 'couriercheck'];
const cta = esc(brand.urlCasino);

test('Vegas has exactly the confirmed payment methods, provider, U.S. catalog, and approved CTA', () => {
  assert.deepEqual(brand.countries, ['US']);
  assert.equal(brand.urlCasino, 'https://armadaapp.media-412.com/click?pid=3862&offer_id=121272');
  assert.deepEqual(brand.payments, badges);
  assert.ok(badges.every(method => existsSync(`icons/payments/${method}.svg`)));
  assert.deepEqual(getReviewProviders('vegas'), [['SpinLogic Gaming', null]]);
  const sun = BRANDS.find(b => b.urlDetail === 'brands/sunpalace.html');
  assert.ok(Date.parse(brand.reviewUpdatedAt) > Date.parse(sun.reviewUpdatedAt));
});

for (const lang of locales) test(`${lang}: Vegas banking, standard review, verified CTA, metadata and FAQ parity`, () => {
  const html = read(route(lang));
  const copy = vegasCopy[lang];
  assert.ok(html.includes(`<h1>${esc(copy.heading)}</h1>`));
  assert.ok(html.includes(`<title>${esc(copy.title)}</title>`));
  assert.equal([...html.matchAll(/(?:name|property)="(?:description|og:description|twitter:description)"\s+content="([^"]*)"/g)].filter(([, value]) => value === esc(copy.description)).length, 3);
  assert.match(html, /name="robots" content="index, follow"/);
  assert.doesNotMatch(html, /RTG Reels \d+|href="https?:\/\/[^"/]*vegascasinoonline\.|data-review-section="sports"|Casino Online Casino Review/i);
  const destinations = [...html.matchAll(/href="([^"]*armadaapp\.media-412\.com[^"]*)"/g)].map(([, href]) => href);
  assert.ok(destinations.length >= 7 && destinations.every(link => link === cta));
  assert.deepEqual([...html.matchAll(/<section\b[^>]*data-review-section="([^"]+)"/g)].map(([, key]) => key),
    ['summary', 'bonuses', 'bonus-terms', 'games', 'rewards', 'cashier', 'trust', 'providers', 'pros', 'suitability', 'faq']);
  const gallery = html.match(/<section class="brand-new-games-panel"[^>]*>[\s\S]*?<\/section>/)?.[0];
  assert.ok(gallery && gallery.split(`href="${cta}"`).length === 7);
  assert.ok(html.indexOf(gallery) < html.indexOf('id="brand-why-section"'));
  for (const game of BRAND_NEW_GAMES.vegas) assert.ok(gallery.includes(`<span>${esc(game.name)}</span>`));
  assert.ok(badges.every(method => html.includes(`src="/icons/payments/${method}.svg"`)));
  assert.ok(!html.includes('/icons/payments/interac.svg'));

  const cashier = html.match(/<section\b[^>]*id="vegas-cashier"[\s\S]*?<\/section>/)?.[0];
  const tables = cashier.match(/<table>[\s\S]*?<\/table>/g);
  assert.equal(tables.length, 2);
  for (const [name, amount] of [['Bitcoin Lightning', 5], ['Google Pay · Apple Pay · Cash App', 10], ['Bitcoin Cash · Litecoin', 10],
    ['Visa · Mastercard · Discover', 25], ['Bitcoin · Ethereum', 25]]) assert.ok(tables[0].includes(`${name}</th><td>${money(lang, amount)}</td>`));
  assert.ok(tables[1].includes(`Bitcoin</th><td>${money(lang, 100)}</td>`));
  assert.equal(tables[1].split(`<td>${money(lang, 100)}</td>`).length - 1, 2);
  assert.ok(tables[1].includes(`<td>${money(lang, 150)}</td>`));
  assert.doesNotMatch(tables[1], /Cash App|Visa|Bitcoin Lightning|Interac/);
  for (const code of ['VEGAS20', '400BONUS', '150BONUS', 'BOLT50', 'CRYPTO', '50REWARD']) assert.ok(html.includes(code));

  const graph = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])['@graph'];
  const page = graph.find(n => n['@type'] === 'WebPage');
  assert.equal(page.url, site + route(lang));
  assert.equal(page.dateModified, brand.reviewUpdatedAt.slice(0, 10));
  const faq = graph.find(n => n['@type'] === 'FAQPage').mainEntity;
  assert.equal(faq.length, 7);
  for (const { name, acceptedAnswer } of faq) assert.ok(html.includes(`<h3>${esc(name)}</h3><p>${esc(acceptedAnswer.text)}</p>`));
  for (const target of locales) assert.ok(html.includes(`hreflang="${target === 'fi' ? 'fi-FI' : target}" href="${site + route(target)}"`));
  assert.ok(sitemap.includes(`<loc>${site + route(lang)}</loc>\n    <lastmod>${page.dateModified}</lastmod>`));
  assert.ok(read(`${prefix(lang)}game-providers/`).includes(`href="${route(lang)}"`));
});
