import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';
import { BRANDS } from '../scripts/brands.js';
import { syncUnavailableBrandMarkup, unavailableLabel } from './sync-brand-availability.mjs';

const locales = ['en', 'de', 'es', 'it', 'pl', 'uk', 'pt', 'fr', 'hi', 'fi'];
const slugs = ['casinobossy', 'browinner'];
const brandFor = slug => BRANDS.find(brand => brand.urlDetail === `brands/${slug}.html`);
const anchors = html => [...html.matchAll(/<a\b[^>]*>[\s\S]*?<\/a\s*>/g)].map(match => match[0]);
const reference = brandFor('retrobet');

test('former warning pages keep the review link and use the localized unavailable action', () => {
  for (const slug of ["fugu","beef","sol","lex","legzo","izzi","irwin","gizbo","fresh","martin","drip","flagman"]) {
    const brand = brandFor(slug);
    assert(brand.hasDetailPage && brand.notRecommended && brand.temporarilyUnavailable, slug);
    assert.equal(brand.urlCasino, '', slug);
    for (const locale of locales) {
      const base = locale === 'en' ? '' : locale + '/';
      const review = fs.readFileSync(base + 'brands/' + slug + '/index.html', 'utf8');
      const row = fs.readFileSync(base + 'casinos-and-betting/index.html', 'utf8')
        .match(/<article\b[^>]*class="casino-list-row"[\s\S]*?<\/article>/g)
        .find(item => item.includes('href="/' + base + 'brands/' + slug + '/"'));
      for (const markup of [review, row]) {
        assert(markup?.includes('disabled aria-disabled="true">' + unavailableLabel(locale) + '</button>'), locale + '/' + slug);
        assert(!markup.includes('offer_id='), locale + '/' + slug);
      }
    }
  }
});

test('Casinobossy and Browinner use the established Retrobet unavailable state', () => {
  for (const slug of slugs) {
    const brand = brandFor(slug);
    for (const property of ['urlCasino', 'notRecommended', 'temporarilyUnavailable', 'hasDetailPage']) {
      assert.equal(brand[property], reference[property], `${slug}: ${property}`);
    }
    assert(brand.countries.includes('ES') && brand.countries.includes('KR'), 'historical market data is retained');
    assert(brand.payments.length && brand.image && brand.bgColor, 'review data remains intact');
  }
});

for (const locale of locales) {
  const prefix = locale === 'en' ? '' : `${locale}/`;
  for (const slug of slugs) {
    test(`${locale}/${slug}: static review and catalog cannot send casino traffic`, () => {
      const brand = brandFor(slug);
      const html = fs.readFileSync(`${prefix}brands/${slug}/index.html`, 'utf8');
      assert.equal(anchors(html).filter(anchor => /class="[^"]*\bcta-brands\b/.test(anchor)).length, 0);
      assert.equal([...html.matchAll(/<button\b[^>]*class="cta-brands cta-blocked"[^>]*disabled[^>]*aria-disabled="true"/g)].length, 2);
      assert(html.includes(unavailableLabel(locale)));
      assert(!/offer_id=(?:124532|124533)/.test(html));
      assert(!/<meta\b[^>]*name="robots"[^>]*content="[^"]*noindex/.test(html), 'the review stays indexable');
      assert.equal(syncUnavailableBrandMarkup(html, brand, locale), html, 'review synchronization is idempotent');

      const catalog = fs.readFileSync(`${prefix}casinos-and-betting/index.html`, 'utf8');
      const row = [...catalog.matchAll(/<article\b[^>]*class="casino-list-row"[\s\S]*?<\/article>/g)]
        .find(match => match[0].includes(`brands/${slug}/`))?.[0];
      assert(row, 'the historical review remains in the directory');
      assert(row.includes('class="cta cta-blocked" type="button" disabled aria-disabled="true"'));
      assert(anchors(row).some(anchor => anchor.includes(`brands/${slug}/`)), 'internal review links stay accessible');
      assert(!anchors(row).some(anchor => /href="https?:/.test(anchor)));
      assert.equal(syncUnavailableBrandMarkup(catalog, brand, locale), catalog);
    });
  }
}

test('availability synchronization preserves active brands and internal review links', () => {
  const fixture = '<article class="casino-list-row"><a class="cta" href="/brands/browinner/">Review</a><a class="cta" href="https://tracker.example/click">Play</a></article>';
  const brand = brandFor('browinner');
  const blocked = syncUnavailableBrandMarkup(fixture, brand, 'en');
  assert(blocked.includes('href="/brands/browinner/"'));
  assert(!blocked.includes('https://tracker.example'));
  assert.equal(syncUnavailableBrandMarkup(fixture, { ...brand, temporarilyUnavailable: false }, 'en'), fixture);
});

test('localized A–Z review tiles display the unavailable status outside the searchable brand name', () => {
  const source = fs.readFileSync('scripts/main.js', 'utf8')
    .match(/const applyNotRecommendedCasinoRows = \(\) => \{[\s\S]*?\n};/)?.[0];
  assert.ok(source);
  const href = '/uk/brands/coolzino/';
  let status;
  const name = {
    textContent: 'Coolzino',
    querySelector: () => ({}),
    after: node => { status = node; },
  };
  const tile = { getAttribute: () => href, contains: node => node === name, querySelector: () => status };
  const row = {
    classList: { add() {}, toggle() {} }, dataset: {},
    querySelector: selector => selector === '.casino-name' ? name : tile,
    querySelectorAll: () => [],
  };
  const run = vm.runInNewContext(source + '\napplyNotRecommendedCasinoRows;', {
    BRANDS,
    normalizePagePath: String,
    getBrandDetailPath: brand => '/' + brand.urlDetail.replace('.html', '/'),
    brandPagePath: brand => '/uk/' + brand.urlDetail.replace('.html', '/'),
    document: { querySelectorAll: selector => selector.includes('.casino-list-row') ? [row] : [], createElement: () => ({}) },
    getDisabledBrandCopy: () => ({ cta: 'Наразі недоступне' }),
  });
  run();
  assert.equal(row.dataset.temporarilyUnavailable, 'true');
  assert.equal(status.className, 'catalog-tile-availability');
  assert.equal(status.textContent, 'Наразі недоступне');
  assert.equal(name.textContent, 'Coolzino');
  const existing = status;
  run();
  assert.equal(status, existing);
});

test('country review links stay navigable and only inactive brands get muted text', () => {
  const source = fs.readFileSync('scripts/main.js', 'utf8')
    .match(/const applyNotRecommendedCasinoRows = \(\) => \{[\s\S]*?\n};/)?.[0];
  const brands = [
    { urlDetail: '/brands/active/' },
    { urlDetail: '/brands/paused/', temporarilyUnavailable: true },
    { urlDetail: '/brands/blocked/', notRecommended: true },
  ];
  const links = brands.map(({ urlDetail }) => ({
    getAttribute: key => key === 'href' ? '/uk' + urlDetail : null,
    classList: { toggle(name, on) { assert.equal(name, 'is-unavailable'); this.muted = on; } },
  }));
  const run = vm.runInNewContext(source + '\napplyNotRecommendedCasinoRows;', {
    BRANDS: brands, normalizePagePath: String,
    getBrandDetailPath: brand => brand.urlDetail,
    brandPagePath: brand => '/uk' + brand.urlDetail,
    document: { querySelectorAll: selector => selector === '.country-review-directory nav a[href]' ? links : [] },
  });
  run();
  assert.deepEqual(links.map(link => link.classList.muted), [false, true, true]);
  brands[1].temporarilyUnavailable = false;
  run();
  assert.equal(links[1].classList.muted, false);
});

test('unavailable grid cards omit the Review button but still open their brand page', () => {
  const main = fs.readFileSync('scripts/main.js', 'utf8');
  const source = main.match(/const createCasinoCard = \([\s\S]*?\n};(?=\n\nconst ITEMS_PER_BATCH)/)?.[0];
  const paymentSource = main.match(/^const displayedBrandPayments = .*;$/m)?.[0];
  assert.ok(source && paymentSource);
  const location = { href: '' };
  const cardFor = vm.runInNewContext(paymentSource + '\n' + source + '\ncreateCasinoCard;', {
    document: {
      body: { dataset: {} },
      createElement: () => ({
        dataset: {}, classList: { toggle() {} }, events: {},
        addEventListener(type, listener) { this.events[type] = listener; },
        querySelectorAll: () => [],
      }),
    },
    window: { location, open: () => assert.fail('Card must not open the casino') },
    PLACEHOLDER_LINK: '#', SITE_LOCALE: 'en', uiCopy: { review: 'Review' },
    cardCountryNames: null, BRAND_HOMEPAGE_SCREENSHOTS: {},
    BLOCKED_BRAND_ICON: '/blocked.svg', UNAVAILABLE_BRAND_ICON: '/unavailable.svg',
    normalizeText: String, escapeHtml: String, normalizeAssetPath: String,
    localizedBrandBonusText: String, localeText: first => first,
    brandPagePath: url => '/' + url.replace('.html', '/'),
    getBrandDetailSlug: ({ urlDetail }) => urlDetail.split('/').at(-1).replace('.html', ''),
    getBlockedCtaMarkup: () => '<span>Currently unavailable</span>',
    setBrandBackground() {}, createBadge: () => '', renderPayments: () => '',
  });

  for (const brand of [brandFor('fugu'), { ...reference, notRecommended: false }]) {
    const card = cardFor(brand);
    const reviewPath = '/' + brand.urlDetail.replace('.html', '/');
    assert.match(card.innerHTML, /casino-actions has-single-action/);
    assert.doesNotMatch(card.innerHTML, /cta-secondary/);
    assert.match(card.innerHTML, /<button[^>]*cta-blocked[^>]* disabled/);
    assert.equal(anchors(card.innerHTML).length, 1);
    assert.ok(card.innerHTML.includes(`class="casino-card-review-link" href="${reviewPath}"`));
    card.events.click({ target: { closest: () => null } });
    assert.equal(location.href, reviewPath);
  }
  const active = cardFor(brandFor('onlywin'));
  assert.match(active.innerHTML, /casino-actions has-two-actions/);
  assert.match(active.innerHTML, /<a class="cta cta-secondary" href="\/brands\/onlywin\/">Review<\/a>/);
  assert.doesNotMatch(active.innerHTML, /cta-blocked/);
});

test('Casinobossy generation cannot restore old or empty casino links', () => {
  const source = fs.readFileSync('tools/build-casinobossy-reviews.mjs', 'utf8').replace(/^import .*;\r?\n/gm, '');
  assert(!source.includes('offer_id=124533'), 'generator uses the registry, not a hardcoded destination');
  const generated = new Map();
  vm.runInNewContext(source, {
    fs: { readFileSync: fs.readFileSync, readdirSync: () => [], writeFileSync: (file, html) => generated.set(file, html) },
    BRANDS, syncUnavailableBrandMarkup, console: { log() {} },
  });
  for (const locale of locales) {
    const html = generated.get(`${locale === 'en' ? '' : `${locale}/`}brands/casinobossy/index.html`);
    assert(html.includes(unavailableLabel(locale)));
    assert(!anchors(html).some(anchor => /\bcta-brands\b/.test(anchor)));
    assert(!html.includes('href=""'));
  }
});
