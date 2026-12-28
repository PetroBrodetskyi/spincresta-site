import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { BRANDS } from '../scripts/brands.js';
import {COUNTRIES} from '../scripts/countries.js';
import {getCountryCardBrands} from '../scripts/featured-brands.js';
import {BRAND_SNAPSHOT_CONFIGS} from '../scripts/brand-snapshot-configs.js';
import { BRAND_HOMEPAGE_SCREENSHOTS } from '../scripts/brand-homepage-screenshots.js';
import { BRAND_NEW_GAMES } from '../scripts/brand-new-games.js';
import { getReviewProviders } from '../scripts/brand-review-providers.js';
import { paymentMethodLabel } from '../scripts/payment-method-labels.js';
import { escapeReview as esc } from './brand-review-template.mjs';
import { locales } from './jackspay-review-copy.mjs';
import { wildwinzCopy } from './wildwinz-review-copy.mjs';

const brand = BRANDS.find(b => b.urlDetail === 'brands/wildwinz.html');
const image = BRAND_HOMEPAGE_SCREENSHOTS['wildwinz'];
const games = BRAND_NEW_GAMES['wildwinz'];
const prefix = lang => lang === 'en' ? '/' : `/${lang}/`;
const route = lang => prefix(lang) + 'brands/wildwinz/';
const read = path => readFileSync('.' + path + (path.endsWith('/') ? 'index.html' : ''), 'utf8');
const origin = 'https://spincresta.com';

test('Wildwinz registry has the approved affiliate URL, verified logos and six plain game inputs', () => {
  assert.equal(brand.urlCasino, 'https://armadaapp.media-412.com/click?pid=3862&offer_id=126452');
  assert.equal(brand.bonus, wildwinzCopy.en[0][3]);
  assert.equal(brand.bgColor, '#05041F');
  assert.ok(brand.hasDetailPage && !brand.reviewComingSoon && existsSync(brand.image));
  assert.deepEqual(brand.countries, ['DE','AT','CH']);
  assert.deepEqual(brand.payments, ['visa','mastercard','banktransfer','bitcoin','ethereum','tether']);
  assert.ok(brand.payments.every(method => existsSync(`icons/payments/${method}.svg`)));
  assert.equal(games.length, 6);
  assert.ok(games.every(game => Object.keys(game).join() === 'name,image'));
  assert.equal(new Set(games.map(game => game.image)).size, 6);
  assert.ok(getReviewProviders('wildwinz').length >= 20);
  assert.deepEqual(BRAND_SNAPSHOT_CONFIGS.wildwinz.tabs.map(t=>t.label), ['Games','Live games','Betting']);
  for (const tab of BRAND_SNAPSHOT_CONFIGS.wildwinz.tabs) assert.ok(tab.unavailable.length && tab.unavailable.every(c=>!tab.available.includes(c)));
  for (const code of brand.countries) for(const locale of locales) assert.ok(brand.bonusByCountry[code][locale]);
  for (const country of COUNTRIES) assert.equal(getCountryCardBrands(BRANDS,country.code).includes(brand),brand.countries.includes(country.code.toUpperCase()));
});

for (const lang of locales) test(`${lang}: Wildwinz review, financial terms, six games, SEO and directory links`, async () => {
  const html = read(route(lang));
  const [[title, heading, description, bonus], intro] = wildwinzCopy[lang];
  assert.ok(html.includes(`<h1>${esc(heading)}</h1>`));
  assert.ok(html.includes(`<title>${esc(title)}</title>`));
  assert.ok(html.includes(`name="brand-snapshot-intro" content="${esc(intro)}"`));
  assert.ok(html.includes(`<img src="${image}" alt="" width="1600" height="832"`));
  assert.match(html, /content="index, follow"/);
  assert.doesNotMatch(html, /spinko-2|126451|href="https?:\/\/[^"/]*wildwinz\.com/i);
  const tracker = esc(brand.urlCasino);
  const links = [...html.matchAll(/href="([^"]*armadaapp\.media-412\.com[^"]*)"/g)].map(m => m[1]);
  assert.ok(links.length >= 7 && links.every(link => link === tracker));
  assert.deepEqual([...html.matchAll(/<section\b[^>]*data-review-section="([^"]+)"/g)].map(m => m[1]),
    ['summary', 'bonuses', 'bonus-terms', 'games', 'sports', 'rewards', 'cashier', 'trust', 'providers', 'pros', 'suitability', 'faq']);
  const gallery = html.match(/<section class="brand-new-games-panel"[^>]*>[\s\S]*?<\/section>/)?.[0];
  assert.ok(gallery && html.indexOf(gallery) < html.indexOf('id="brand-why-section"'));
  assert.equal(gallery.split(`href="${tracker}"`).length, 7);
  assert.doesNotMatch(gallery, /badge|tag-new|<small>/);
  for (const { name, image } of games) {
    assert.ok(gallery.includes(`<span>${esc(name)}</span>`));
    assert.ok(gallery.includes(image));
  }
  for (const method of brand.payments) assert.ok(html.includes(`alt="${esc(paymentMethodLabel(method, lang))}" title="${esc(paymentMethodLabel(method, lang))}"`));
  const cashier = html.match(/id="wildwinz-cashier"[\s\S]*?<\/section>/)[0];
  assert.match(cashier,/10\s?%/);
  for (const n of [1000, 5000, 20000]) assert.ok(cashier.includes(new Intl.NumberFormat(lang === 'pt' ? 'pt-PT' : lang).format(n)+' CAD'));
  const terms = html.match(/id="wildwinz-bonus-terms"[\s\S]*?<\/section>/)[0];
  assert.match(terms,/30/);
  assert.ok(html.includes('ALSI-202608056-FI2'));
  assert.match(html,/data-review-section="sports" data-review-details/);
  for (const {code,slug} of COUNTRIES) {
    const country = read(prefix(lang) + 'online-casinos/'+slug+'/');
    const nav = country.match(/<details class="country-review-directory">[\s\S]*?<\/details>/)?.[0]||'';
    assert.equal(nav.includes(`href="${route(lang)}"`), brand.countries.includes(code.toUpperCase()), code);
  }
  const graph = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])['@graph'];
  const page = graph.find(n => n['@type'] === 'WebPage');
  assert.deepEqual([page.name, page.description, page.image, page.url, page.dateModified], [title, description, image, origin + route(lang), brand.reviewUpdatedAt.slice(0, 10)]);
  const faq = graph.find(n => n['@type'] === 'FAQPage').mainEntity;
  assert.equal(faq.length, 8);
  for (const { name, acceptedAnswer } of faq) assert.ok(html.includes(`<h3>${esc(name)}</h3><p>${esc(acceptedAnswer.text)}</p>`));
  for (const target of locales) assert.ok(html.includes(`hreflang="${target === 'fi' ? 'fi-FI' : target}" href="${origin + route(target)}"`));
  assert.ok(read('/sitemap.xml').includes(`<loc>${origin + route(lang)}</loc>`));
  const directory = read(prefix(lang) + 'casinos-and-betting/');
  const wildwinzSection = directory.match(/<section class="content" id="letter-W">[\s\S]*?<\/section>/)[0];
  assert.equal(directory.split(`href="${route(lang)}"`).length, 2);
  assert.ok(wildwinzSection.includes(`href="${route(lang)}"`) && wildwinzSection.includes(esc(bonus)));
  assert.ok(read(prefix(lang) + 'game-providers/').includes(`href="${route(lang)}"`));
  if (lang !== 'en') assert.equal((await import(`../scripts/brand-bonus-translations/${lang}.js`)).default[brand.bonus], bonus);
});
