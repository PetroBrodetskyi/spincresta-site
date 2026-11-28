import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { BRANDS } from '../scripts/brands.js';
import { BRAND_HOMEPAGE_SCREENSHOTS } from '../scripts/brand-homepage-screenshots.js';
import { BRAND_NEW_GAMES } from '../scripts/brand-new-games.js';
import { getReviewProviders } from '../scripts/brand-review-providers.js';
import { providerLogoPath } from '../scripts/provider-logo-library.js';
import { paymentMethodLabel } from '../scripts/payment-method-labels.js';
import { escapeReview as esc } from './brand-review-template.mjs';
import { locales } from './jackspay-review-copy.mjs';
import { ripperCopy, ripperHeadline } from './ripper-review-copy.mjs';

const brand = BRANDS.find(b => b.urlDetail === 'brands/ripper.html');
const image = BRAND_HOMEPAGE_SCREENSHOTS.ripper;
const read = path => readFileSync('.' + path + (path.endsWith('/') ? 'index.html' : ''), 'utf8');
const origin = 'https://spincresta.com';
const prefix = lang => lang === 'en' ? '/' : `/${lang}/`;
const route = lang => `${prefix(lang)}brands/ripper/`;

test('Ripper uses the approved tracker, confirmed catalog, and exact replacement image', () => {
  assert.equal(brand.urlCasino, 'https://armadaapp.media-412.com/click?pid=3862&offer_id=121279');
  assert.deepEqual(brand.countries, ['US']);
  assert.match(image, /\/v1795881133\/spincresta\/brands\/ripper\/main-page\/ripper-page_fno4dj\.webp$/);
  assert.deepEqual(BRAND_NEW_GAMES.ripper.map(g => g.name), ['Super Bonus', 'Silver Ball', 'Astromaster', 'Roulette by Luna', 'Super Goal', 'Nine Balls']);
  assert.equal(new Set(BRAND_NEW_GAMES.ripper.map(g => g.image)).size, 6);
  assert.equal(brand.bonus, ripperHeadline.en);
  assert.deepEqual(getReviewProviders('ripper').map(([, key]) => key), [
    'bgaming', 'rival', 'arrows-edge', 'betsoft-gaming', 'aristocrat', 'belatra', 'booongo', 'dragon-gaming', 'ela-games',
    'felix-gaming', 'light-and-wonder', 'mascot', 'nucleus-gaming', '1spin4win', 'platipus', 'qora-gaming', 'saucify',
    'vibra-gaming', 'yggdrasil', 'booming-games',
  ]);
  for (const [, key] of getReviewProviders('ripper')) assert.ok(existsSync('.' + providerLogoPath(key)), key);
  assert.ok(brand.payments.every(method => existsSync(`icons/payments/${method}.svg`)));
});

for (const lang of locales) test(`${lang}: Ripper review, verified amounts, assets and indexable markup`, async () => {
  const html = read(route(lang));
  const [title, heading, description] = ripperCopy[lang].seo;
  const [overview,,,,,timing] = ripperCopy[lang].body;
  assert.ok(html.includes(`<h1>${esc(heading)}</h1>`));
  assert.ok(html.includes(`<title>${esc(title)}</title>`));
  assert.ok(html.includes(`name="brand-snapshot-intro" content="${esc(overview)}"`));
  assert.ok(html.includes(`<img src="${image}" alt="" width="3024" height="1586"`));
  for (const name of ['og:image', 'twitter:image']) assert.ok(html.includes(`property="${name}" content="${image}"`) || html.includes(`name="${name}" content="${image}"`));
  assert.doesNotMatch(html, /v1785082589|href="https?:\/\/[^"/]*(?:ripperpokies|rcpokies)\.|data-review-section="sports"/i);
  const links = [...html.matchAll(/href="([^"]*armadaapp\.media-412\.com[^"]*)"/g)].map(m => m[1]);
  assert.ok(links.length >= 7 && links.every(link => link === esc(brand.urlCasino)));
  assert.deepEqual([...html.matchAll(/<section\b[^>]*data-review-section="([^"]+)"/g)].map(m => m[1]),
    ['summary', 'bonuses', 'bonus-terms', 'games', 'rewards', 'cashier', 'trust', 'providers', 'pros', 'suitability', 'faq']);
  const gallery = html.match(/<section class="brand-new-games-panel"[^>]*>[\s\S]*?<\/section>/)?.[0];
  assert.ok(gallery && html.indexOf(gallery) < html.indexOf('id="brand-why-section"'));
  for (const { name, image } of BRAND_NEW_GAMES.ripper) {
    assert.ok(gallery.includes(`<span>${esc(name)}</span>`));
    assert.ok(gallery.includes(image));
  }
  for (const method of brand.payments) {
    const name = esc(paymentMethodLabel(method, lang));
    assert.ok(html.includes(`src="/icons/payments/${method}.svg" alt="${name}" title="${name}"`));
  }
  for (const [name] of getReviewProviders('ripper')) assert.ok(html.includes(`<span>${esc(name)}</span>`));
  const cashier = html.match(/id="ripper-cashier"[\s\S]*?<\/section>/)[0];
  const [deposits, payouts] = cashier.match(/<table>[\s\S]*?<\/table>/g);
  assert.match(deposits, /Neosurf · eZeeWallet · Litecoin · Bitcoin Cash · QuickPay/);
  assert.match(deposits, /Bitcoin · CashtoCode eVoucher · Ether · Tether/);
  assert.match(payouts, /Bitcoin · eZeeWallet/);
  assert.doesNotMatch(payouts, /Lightning|QuickPay|Apple Pay|Google Pay|Tether|Visa|Mastercard|CashtoCode/);
  for (const n of [210, 100, 50, 60]) assert.match(payouts, new RegExp(`(?:\\$${n}(?!\\d)|${n}\\s*\\$)`));
  assert.ok(cashier.includes(esc(timing)));
  const bonuses = html.match(/id="ripper-bonuses"[\s\S]*?<\/section>/)[0];
  for (const [code, multiplier] of [[150, 30], [175, 30], [200, 35], [225, 40]]) assert.match(bonuses, new RegExp(`RIPPER${code}</th><td>[^<]+</td><td>[^<]+${multiplier}×`));
  const graph = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])['@graph'];
  const page = graph.find(n => n['@type'] === 'WebPage');
  assert.equal(page.description, description);
  assert.equal(page.name, title);
  assert.equal(page.image, image);
  assert.equal(page.url, origin + route(lang));
  assert.equal(page.dateModified, brand.reviewUpdatedAt.slice(0, 10));
  const faq = graph.find(n => n['@type'] === 'FAQPage').mainEntity;
  assert.equal(faq.length, 7);
  for (const { name, acceptedAnswer } of faq) assert.ok(html.includes(`<h3>${esc(name)}</h3><p>${esc(acceptedAnswer.text)}</p>`));
  for (const target of locales) assert.ok(html.includes(`hreflang="${target === 'fi' ? 'fi-FI' : target}" href="${origin + route(target)}"`));
  assert.ok(read('/sitemap.xml').includes(`<loc>${origin + route(lang)}</loc>\n    <lastmod>${page.dateModified}</lastmod>`));
  assert.ok(read(`${prefix(lang)}game-providers/`).includes(`href="${route(lang)}"`));
  const directory = read(`${prefix(lang)}casinos-and-betting/`);
  const row = [...directory.matchAll(/<article class="casino-list-row"[\s\S]*?<\/article>/g)]
    .find(([candidate]) => candidate.includes(`href="${route(lang)}"`))?.[0];
  assert.ok(row?.includes(esc(ripperHeadline[lang])));
  if (lang !== 'en') assert.equal((await import(`../scripts/brand-bonus-translations/${lang}.js`)).default[brand.bonus], ripperHeadline[lang]);
});
