import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { BRANDS } from '../scripts/brands.js';
import { BRAND_NEW_GAMES } from '../scripts/brand-new-games.js';
import { getReviewProviders } from '../scripts/brand-review-providers.js';
import { paymentMethodLabel } from '../scripts/payment-method-labels.js';
import { escapeReview as esc } from './brand-review-template.mjs';
import { locales } from './jackspay-review-copy.mjs';
import { luckywaveCopy } from './luckywave-review-copy.mjs';
import { unavailableLabel } from './sync-brand-availability.mjs';

const brand = BRANDS.find(b => b.urlDetail === 'brands/luckywave.html');
const read = file => readFileSync(file, 'utf8');
const sponsor = 'https://armadaapp.media-412.com/click?pid=3862&offer_id=121460';
const origin = 'https://spincresta.com';
const base = lang => lang === 'en' ? '/' : `/${lang}/`;
const route = lang => base(lang) + 'brands/luckywave/';

test('LuckyWave keeps the existing markets and verified payment/provider labels', () => {
  assert.equal(brand.urlCasino, brand.temporarilyUnavailable ? '' : sponsor);
  assert.equal(brand.bonus, luckywaveCopy.en[0][3]);
  assert.deepEqual(brand.countries, ['NL','FR','BE','UK','DE']);
  assert.deepEqual(brand.payments, ['visa','mastercard','banktransfer','bitcoin','tether','ethereum','dogecoin','litecoin','bitcoincash']);
  assert.ok(brand.payments.every(method => existsSync(`icons/payments/${method}.svg`)));
  for (const provider of ['Evolution','Hacksaw Gaming']) assert.ok(getReviewProviders('luckywave').some(([name]) => name === provider));
});

for (const lang of locales) test(`${lang}: LuckyWave casino, sports, cashier, SEO and affiliate consistency`, async () => {
  const html = read('.' + route(lang) + 'index.html');
  const [[title, h1, description, bonus], intro, terms, banking, , sports] = luckywaveCopy[lang];
  assert.ok(html.includes(`<h1>${esc(h1)}</h1>`) && html.includes(`<title>${esc(title)}</title>`));
  assert.ok(html.includes(`name="brand-snapshot-intro" content="${esc(intro)}"`));
  assert.doesNotMatch(html, /href="https?:\/\/(?:[^/" ]+\.)?luckywave\.com|50-facher Umsatz|real players/i);
  const sponsorLinks = [...html.matchAll(/href="([^"]*armadaapp\.media-412\.com[^"]*)"/g)].map(m => m[1]);
  if (brand.temporarilyUnavailable) {
    assert.equal(sponsorLinks.length, 0);
    assert.ok(html.includes(unavailableLabel(lang)));
  } else assert.ok(sponsorLinks.length >= 7 && sponsorLinks.every(url => url === esc(sponsor)));
  const main = html.match(/<main class="content-review">[\s\S]*?<\/main>/)?.[0];
  assert.ok(main);
  const panels = [...main.matchAll(/<section class="container" id="luckywave-([^"]+)" data-review-section="[^"]+" data-review-details>/g)].map(m => m[1]);
  assert.deepEqual(panels, ['bonuses','bonus-terms','games','sports','rewards','cashier','trust']);
  const section = key => main.match(new RegExp(`id="luckywave-${key}"[\\s\\S]*?<\\/section>`))?.[0];
  assert.ok(section('sports').includes(esc(sports)) && !section('games').includes(esc(sports)));
  assert.match(section('sports'), /4 × 10 €\/£ = 40 €\/£/);
  assert.match(section('sports'), /4 × 15 €\/£ = 60 €\/£/);
  for (const code of ['1LW','2LW','3LW','4LW']) assert.ok(section('bonuses').includes(code));
  assert.ok(section('bonus-terms').includes(esc(terms)) && section('bonus-terms').includes('40×'));
  const cashier = section('cashier');
  assert.ok(cashier.includes(esc(banking)));
  const [deposits, payouts, limits] = cashier.match(/<table>[\s\S]*?<\/table>/g);
  assert.doesNotMatch(deposits, /Bitcoin Cash/);
  assert.match(payouts, /Bitcoin Cash[\s\S]*?BCH/);
  assert.ok(limits.includes(new Intl.NumberFormat(lang === 'pt' ? 'pt-PT' : lang).format(120000) + ' €/£'));
  for (const method of brand.payments) assert.ok(html.includes(`title="${esc(paymentMethodLabel(method, lang))}"`));
  const games = html.match(/<section class="brand-new-games-panel"[^>]*>[\s\S]*?<\/section>/)?.[0];
  assert.ok(games && html.indexOf(games) < html.indexOf('id="brand-why-section"'));
  assert.doesNotMatch(games, /badge|tag-new|<small>/);
  for (const { name } of BRAND_NEW_GAMES.luckywave) assert.ok(games.includes(`<span>${esc(name)}</span>`));
  const graph = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])['@graph'];
  const page = graph.find(n => n['@type'] === 'WebPage');
  assert.deepEqual([page.url, page.name, page.description, page.dateModified], [origin + route(lang), title, description, brand.reviewUpdatedAt.slice(0,10)]);
  for (const { name, acceptedAnswer } of graph.find(n => n['@type'] === 'FAQPage').mainEntity) {
    assert.ok(html.includes(`<h3>${esc(name)}</h3><p>${esc(acceptedAnswer.text)}</p>`));
  }
  for (const other of locales) assert.ok(html.includes(`hreflang="${other === 'fi' ? 'fi-FI' : other}" href="${origin + route(other)}"`));
  assert.match(read('sitemap.xml').split('<loc>' + origin + route(lang) + '</loc>')[1].split('</url>')[0], /<lastmod>2026-11-29<\/lastmod>/);
  assert.ok(read('.' + base(lang) + 'casinos-and-betting/index.html').includes(esc(bonus)));
  assert.equal(read('.' + base(lang) + 'game-providers/index.html').includes(`href="${route(lang)}"`),
    !brand.temporarilyUnavailable && !brand.notRecommended);
  if (lang !== 'en') assert.equal((await import(`../scripts/brand-bonus-translations/${lang}.js`)).default[brand.bonus], bonus);
});
