import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { BRANDS } from '../scripts/brands.js';
import { BRAND_HOMEPAGE_SCREENSHOTS } from '../scripts/brand-homepage-screenshots.js';
import { BRAND_NEW_GAMES } from '../scripts/brand-new-games.js';
import { BRAND_SNAPSHOT_CONFIGS } from '../scripts/brand-snapshot-configs.js';
import { getReviewProviders } from '../scripts/brand-review-providers.js';
import { escapeReview as esc } from './brand-review-template.mjs';
import { locales, money } from './jackspay-review-copy.mjs';
import { clubWorldCopy, clubWorldHeadline } from './clubworld-review-copy.mjs';

const brand = BRANDS.find(b => b.urlDetail === 'brands/clubworld.html');
const image = BRAND_HOMEPAGE_SCREENSHOTS.clubworld;
const games = BRAND_NEW_GAMES.clubworld;
const route = (lang, path) => (lang === 'en' ? '/' : `/${lang}/`) + path;
const htmlAt = path => readFileSync('.' + path + 'index.html', 'utf8');

test('Club World uses the supplied logo, six Cloudinary game images, and the approved tracker', () => {
  assert.equal(brand.urlCasino, 'https://armadaapp.media-412.com/click?pid=3862&offer_id=128784');
  assert.equal(brand.image, 'images/clubworld.png');
  assert.equal(brand.bgColor, '#181818');
  assert.deepEqual(brand.countries, ['US']);
  assert.ok(brand.hasDetailPage && !brand.reviewComingSoon && existsSync(brand.image));
  assert.ok(image.includes('/clubworld/main-page/'));
  assert.equal(new Set(games.map(game => game.image)).size, 6);
  assert.ok(games.every(game => game.image.includes('/clubworld/new-games/')));
  assert.ok(BRAND_SNAPSHOT_CONFIGS.clubworld.tabs.length);
  assert.deepEqual(getReviewProviders('clubworld'), [['Realtime Gaming', 'realtime-gaming']]);
  assert.ok(brand.advertisedPayments.every(method => existsSync(`icons/payments/${method}.svg`)));
});

for (const lang of locales) test(`${lang}: Club World review, factual banking details, FAQ and crawlable links`, async () => {
  const path = route(lang, 'brands/clubworld/');
  const html = htmlAt(path);
  const [heading, title] = clubWorldCopy[lang][0].split('|');
  assert.ok(html.includes(`<h1>${esc(heading)}</h1>`));
  assert.ok(html.includes(`<title>${esc(title)}</title>`));
  assert.match(html, /name="robots" content="index, follow"/);
  assert.doesNotMatch(html, /aladdinsgold|cryptoreels|allstarslots|ALSI-202409030-F12|7DAYWELCOME200|WELCOMEOTHERGAMES|href="https?:\/\/(?:www\.)?clubworldcasinos\.com|data-review-section="sports"/i);
  const tracking = esc(brand.urlCasino);
  const links = [...html.matchAll(/href="([^"]*armadaapp\.media-412\.com[^"]*)"/g)].map(([, href]) => href);
  assert.ok(links.length >= 7 && links.every(href => href === tracking));
  const gallery = html.match(/<section class="brand-new-games-panel"[^>]*>[\s\S]*?<\/section>/)?.[0];
  assert.ok(gallery && gallery.split(`href="${tracking}"`).length === 7);
  assert.ok(html.indexOf(gallery) < html.indexOf('id="brand-why-section"'));
  for (const { name, image } of games) assert.ok(gallery.includes(`<span>${esc(name)}</span>`) && gallery.includes(`src="${image}"`));
  assert.deepEqual([...html.matchAll(/<section\b[^>]*data-review-section="([^"]+)"/g)].map(([, key]) => key),
    ['summary', 'bonuses', 'bonus-terms', 'games', 'rewards', 'cashier', 'trust', 'providers', 'pros', 'suitability', 'faq']);
  assert.match(html, /BIGSLOT[^<]*300\s*%/);
  assert.match(html, /NEW100[^<]*100\s*%/);
  assert.match(html, /<td>50×<\/td>/);
  assert.match(html, /ALSI-202409030-FI2/);
  assert.ok(html.includes('id="brand-countries"') && html.includes(`src="/${brand.image}"`));
  assert.ok(brand.advertisedPayments.every(method => html.includes(`src="/icons/payments/${method}.svg"`)));
  const cashier = html.match(/<section\b[^>]*id="clubworld-cashier"[\s\S]*?<\/section>/)?.[0];
  assert.ok(cashier.includes(`Bitcoin</th><td>${money(lang, 35)}</td>`) && cashier.includes(`Litecoin</th><td>${money(lang, 35)}</td>`));
  const graph = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])['@graph'];
  const page = graph.find(n => n['@type'] === 'WebPage');
  assert.equal(page.url, `https://spincresta.com${path}`);
  assert.equal(page.image, image);
  assert.equal(page.dateModified, brand.reviewUpdatedAt.slice(0, 10));
  const faq = graph.find(n => n['@type'] === 'FAQPage').mainEntity;
  assert.equal(faq.length, 8);
  for (const { name, acceptedAnswer } of faq) assert.ok(html.includes(`<h3>${esc(name)}</h3><p>${esc(acceptedAnswer.text)}</p>`));
  for (const locale of locales) {
    const tag = locale === 'fi' ? 'fi-FI' : locale;
    assert.ok(html.includes(`hreflang="${tag}" href="https://spincresta.com${route(locale, 'brands/clubworld/')}"`));
  }
  assert.ok(readFileSync('sitemap.xml', 'utf8').includes(`<loc>https://spincresta.com${path}</loc>`));
  for (const target of ['casinos-and-betting/', 'online-casinos/united-states/', 'game-providers/']) {
    assert.ok(htmlAt(route(lang, target)).includes(`href="${path}"`), target);
  }
  if (lang !== 'en') assert.equal((await import(`../scripts/brand-bonus-translations/${lang}.js`)).default[brand.bonus], clubWorldHeadline(lang));
});
