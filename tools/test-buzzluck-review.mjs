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
import { buzzluckCopy } from './buzzluck-review-copy.mjs';

const brand = BRANDS.find(b => b.urlDetail === 'brands/buzzluck.html');
const image = BRAND_HOMEPAGE_SCREENSHOTS.buzzluck;
const games = BRAND_NEW_GAMES.buzzluck;
const prefix = lang => lang === 'en' ? '/' : `/${lang}/`;
const route = lang => prefix(lang) + 'brands/buzzluck/';
const read = path => readFileSync('.' + path + (path.endsWith('/') ? 'index.html' : ''), 'utf8');
const origin = 'https://spincresta.com';

test('Buzzluck registry has the approved affiliate URL, verified logos and six plain game inputs', () => {
  assert.equal(brand.urlCasino, 'https://armadaapp.media-412.com/click?pid=3862&offer_id=128787');
  assert.equal(brand.bonus, buzzluckCopy.en[0][3]);
  assert.equal(brand.bgColor, '#07090D');
  assert.ok(brand.hasDetailPage && !brand.reviewComingSoon && existsSync(brand.image));
  assert.deepEqual(brand.countries, ['US']);
  assert.ok(!brand.payments.includes('interac'));
  assert.ok(brand.payments.every(method => existsSync(`icons/payments/${method}.svg`)));
  assert.equal(games.length, 6);
  assert.ok(games.every(game => Object.keys(game).join() === 'name,image'));
  assert.equal(new Set(games.map(game => game.image)).size, 6);
  assert.deepEqual(getReviewProviders('buzzluck'), [['Realtime Gaming', 'realtime-gaming'], ['SpinLogic Gaming', null]]);
});

for (const lang of locales) test(`${lang}: Buzzluck review, financial terms, six games, SEO and directory links`, async () => {
  const html = read(route(lang));
  const [[title, heading, description, bonus], intro] = buzzluckCopy[lang];
  assert.ok(html.includes(`<h1>${esc(heading)}</h1>`));
  assert.ok(html.includes(`<title>${esc(title)}</title>`));
  assert.ok(html.includes(`name="brand-snapshot-intro" content="${esc(intro)}"`));
  assert.ok(html.includes(`<img src="${image}" alt="" width="3024" height="1582"`));
  assert.match(html, /content="index, follow"/);
  assert.doesNotMatch(html, /ripper|121279|href="https?:\/\/[^"/]*buzzluck\.com|data-review-section="sports"/i);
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
  const cashier = html.match(/id="buzzluck-cashier"[\s\S]*?<\/section>/)[0];
  const [deposit, payout] = cashier.match(/<table>[\s\S]*?<\/table>/g);
  assert.equal(deposit.split(`<td>${money(lang, 35)}</td>`).length, 4);
  assert.ok(payout.includes(`Bitcoin · Litecoin</th><td>${money(lang, 50)}</td>`));
  assert.equal(payout.split(`<td>${money(lang, 200)}</td>`).length, 3);
  assert.ok(payout.includes(`<td>${money(lang, 300)}</td>`));
  assert.doesNotMatch(payout, /Interac|Lightning|Mastercard/);
  const terms = html.match(/id="buzzluck-bonus-terms"[\s\S]*?<\/section>/)[0];
  assert.match(terms, /<td>50×<\/td><td>50×<\/td>/);
  assert.match(terms, /<td>10×<\/td>/);
  const graph = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])['@graph'];
  const page = graph.find(n => n['@type'] === 'WebPage');
  assert.deepEqual([page.name, page.description, page.image, page.url, page.dateModified], [title, description, image, origin + route(lang), brand.reviewUpdatedAt.slice(0, 10)]);
  const faq = graph.find(n => n['@type'] === 'FAQPage').mainEntity;
  assert.equal(faq.length, 8);
  for (const { name, acceptedAnswer } of faq) assert.ok(html.includes(`<h3>${esc(name)}</h3><p>${esc(acceptedAnswer.text)}</p>`));
  for (const target of locales) assert.ok(html.includes(`hreflang="${target === 'fi' ? 'fi-FI' : target}" href="${origin + route(target)}"`));
  assert.ok(read('/sitemap.xml').includes(`<loc>${origin + route(lang)}</loc>`));
  const directory = read(prefix(lang) + 'casinos-and-betting/');
  const buzzluckSection = directory.match(/<section class="content" id="letter-B">[\s\S]*?<\/section>/)[0];
  assert.equal(directory.split(`href="${route(lang)}"`).length, 2);
  assert.ok(buzzluckSection.includes(`href="${route(lang)}"`) && buzzluckSection.includes(esc(bonus)));
  assert.ok(read(prefix(lang) + 'game-providers/').includes(`href="${route(lang)}"`));
  if (lang !== 'en') assert.equal((await import(`../scripts/brand-bonus-translations/${lang}.js`)).default[brand.bonus], bonus);
});
