import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { BRANDS } from '../scripts/brands.js';
import { BRAND_HOMEPAGE_SCREENSHOTS } from '../scripts/brand-homepage-screenshots.js';
import { BRAND_NEW_GAMES } from '../scripts/brand-new-games.js';
import { getReviewProviders } from '../scripts/brand-review-providers.js';
import { paymentMethodLabel } from '../scripts/payment-method-labels.js';
import { escapeReview as esc } from './brand-review-template.mjs';
import { locales, money } from './jackspay-review-copy.mjs';
import { bigDollarCopy } from './big-dollar-review-copy.mjs';

const brand = BRANDS.find(b => b.urlDetail === 'brands/big-dollar.html');
const image = BRAND_HOMEPAGE_SCREENSHOTS['big-dollar'];
const games = BRAND_NEW_GAMES['big-dollar'];
const prefix = lang => lang === 'en' ? '/' : `/${lang}/`;
const route = lang => prefix(lang) + 'brands/big-dollar/';
const read = path => readFileSync('.' + path + (path.endsWith('/') ? 'index.html' : ''), 'utf8');
const origin = 'https://spincresta.com';

test('Big Dollar registry has the approved affiliate URL, verified logos and six plain game inputs', () => {
  assert.equal(brand.urlCasino, 'https://armadaapp.media-412.com/click?pid=3862&offer_id=125693');
  assert.equal(brand.bonus, bigDollarCopy.en[0][3]);
  assert.equal(brand.bgColor, '#000000');
  assert.ok(brand.hasDetailPage && !brand.reviewComingSoon && existsSync(brand.image));
  assert.deepEqual(brand.countries, ['US']);
  assert.deepEqual(brand.payments, ['visa','mastercard','bitcoin','banktransfer','applepay','googlepay','paypal']);
  assert.ok(brand.payments.every(method => existsSync(`icons/payments/${method}.svg`)));
  assert.equal(games.length, 6);
  assert.ok(games.every(game => Object.keys(game).join() === 'name,image'));
  assert.equal(new Set(games.map(game => game.image)).size, 6);
  assert.deepEqual(getReviewProviders('big-dollar'), [['Betsoft Gaming','betsoft-gaming'],['Rival','rival'],['Saucify','saucify']]);
});

for (const lang of locales) test(`${lang}: Big Dollar review, financial terms, six games, SEO and directory links`, async () => {
  const html = read(route(lang));
  const [[title, heading, description, bonus], intro] = bigDollarCopy[lang];
  assert.ok(html.includes(`<h1>${esc(heading)}</h1>`));
  assert.ok(html.includes(`<title>${esc(title)}</title>`));
  assert.ok(html.includes(`name="brand-snapshot-intro" content="${esc(intro)}"`));
  assert.ok(html.includes(`<img src="${image}" alt="" width="1600" height="838"`));
  assert.match(html, /content="index, follow"/);
  assert.doesNotMatch(html, /ripper|121279|href="https?:\/\/[^"/]*betbigdollar\.com|data-review-section="sports"/i);
  const tracker = esc(brand.urlCasino);
  const links = [...html.matchAll(/href="([^"]*armadaapp\.media-412\.com[^"]*)"/g)].map(m => m[1]);
  assert.ok(links.length >= 7 && links.every(link => link === tracker));
  assert.deepEqual([...html.matchAll(/<section\b[^>]*data-review-section="([^"]+)"/g)].map(m => m[1]),
    ['summary', 'bonuses', 'bonus-terms', 'games', 'rewards', 'cashier', 'trust', 'providers', 'pros', 'suitability', 'faq']);
  const gallery = html.match(/<section class="brand-new-games-panel"[^>]*>[\s\S]*?<\/section>/)?.[0];
  assert.ok(gallery && html.indexOf(gallery) < html.indexOf('id="brand-why-section"'));
  assert.equal(gallery.split(`href="${tracker}"`).length, 7);
  assert.doesNotMatch(gallery, /badge|tag-new|<small>/);
  for (const { name, image } of games) {
    assert.ok(gallery.includes(`<span>${esc(name)}</span>`));
    assert.ok(gallery.includes(image));
  }
  for (const method of brand.payments) assert.ok(html.includes(`alt="${esc(paymentMethodLabel(method, lang))}" title="${esc(paymentMethodLabel(method, lang))}"`));
  const cashier = html.match(/id="big-dollar-cashier"[\s\S]*?<\/section>/)[0];
  assert.equal(cashier.split(`<td>${money(lang, 100)}</td>`).length, 3);
  assert.ok(cashier.includes(`<td>${money(lang, 20)}</td>`));
  const terms = html.match(/id="big-dollar-bonus-terms"[\s\S]*?<\/section>/)[0];
  assert.match(terms, /<td>60×<\/td>/);
  assert.ok(terms.includes(money(lang, 1000)));
  assert.match(html, /BIGD300/);
  assert.match(html, /BIG600/);
  const country = read(prefix(lang) + 'online-casinos/united-states/');
  assert.ok(country.includes(`href="${route(lang)}"`));
  const graph = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])['@graph'];
  const page = graph.find(n => n['@type'] === 'WebPage');
  assert.deepEqual([page.name, page.description, page.image, page.url, page.dateModified], [title, description, image, origin + route(lang), brand.reviewUpdatedAt.slice(0, 10)]);
  const faq = graph.find(n => n['@type'] === 'FAQPage').mainEntity;
  assert.equal(faq.length, 8);
  for (const { name, acceptedAnswer } of faq) assert.ok(html.includes(`<h3>${esc(name)}</h3><p>${esc(acceptedAnswer.text)}</p>`));
  for (const target of locales) assert.ok(html.includes(`hreflang="${target === 'fi' ? 'fi-FI' : target}" href="${origin + route(target)}"`));
  assert.ok(read('/sitemap.xml').includes(`<loc>${origin + route(lang)}</loc>`));
  const directory = read(prefix(lang) + 'casinos-and-betting/');
  const bigDollarSection = directory.match(/<section class="content" id="letter-B">[\s\S]*?<\/section>/)[0];
  assert.equal(directory.split(`href="${route(lang)}"`).length, 2);
  assert.ok(bigDollarSection.includes(`href="${route(lang)}"`) && bigDollarSection.includes(esc(bonus)));
  assert.ok(read(prefix(lang) + 'game-providers/').includes(`href="${route(lang)}"`));
  if (lang !== 'en') assert.equal((await import(`../scripts/brand-bonus-translations/${lang}.js`)).default[brand.bonus], bonus);
});
