import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { test } from 'node:test';
import { BRANDS } from '../scripts/brands.js';
import { getBrandDetailSlug, getDefaultHomeRecommendations, getFeaturedHomeBrands, prioritizeHomeRecommendations } from '../scripts/featured-brands.js';
import { createMarketTransition, forwardHomeBrandVerticalWheel, homeBrandScrollStep, homeCountryCatalogLabel } from '../scripts/pages/home.js';

test('rapid market changes swap both groups once, using the last selection', async () => {
  const animations = [];
  const groups = [{}, {}].map(() => ({
    animate(frames, options) {
      animations.push(options.duration);
      return { finished: Promise.resolve(), cancel() {} };
    },
  }));
  const transition = createMarketTransition(groups, { matches: false });
  const rendered = [];
  const done = transition(() => rendered.push('CA'));
  transition(() => rendered.push('UA'));
  assert.ok(groups.every(group => group.inert));
  assert.deepEqual(rendered, []);
  await done;
  assert.ok(groups.every(group => !group.inert));
  assert.deepEqual(rendered, ['UA']);
  assert.deepEqual(animations, [150, 150, 300, 300]);
});

test('reduced motion or missing animation support updates the market immediately', () => {
  for (const [group, matches] of [[{ animate: assert.fail }, true], [{}, false]]) {
    let updated = false;
    createMarketTransition([group], { matches })(() => { updated = true; });
    assert.ok(updated);
    assert.ok(!group.inert);
  }
});

test('country catalog links include the localized country name in all ten languages', () => {
  const examples = [
    ['Kenya', 'All casinos in Kenya'],
    ['Kenia', 'Kenia – alle Casinos'],
    ['Kenia', 'Kenia – todos los casinos'],
    ['Kenya', 'Kenya – tutti i casinò'],
    ['Kenia', 'Kenia – wszystkie kasyna'],
    ['Кенія', 'Кенія – усі казино'],
    ['Quênia', 'Quênia – todos os casinos'],
    ['Kenya', 'Kenya – tous les casinos'],
    ['केन्या', 'केन्या के सभी कैसीनो'],
    ['Kenia', 'Kenia – kaikki kasinot'],
  ];
  examples.forEach(([country, expected], index) =>
    assert.equal(homeCountryCatalogLabel(country, 'kenya', (...texts) => texts[index]), expected));
  assert.equal(homeCountryCatalogLabel('United States', 'united-states', text => text),
    'All casinos in the United States');
  assert.equal(homeCountryCatalogLabel('New Zealand', 'new-zealand', text => text),
    'All casinos in New Zealand');
});

const featuredSlugs = [
  'onlywin', 'fraga-ar', 'spinboss', 'stonevegas', 'lizaro',
  'zarbet', 'trino', 'gamblezen', '10bet', 'spinrise',
  'pinco', 'ybets', 'dazard', '22bet',
  'casinado', 'magneticslots', 'goldenstar', 'moonwin', 'mrpunter',
];

test('homepage search suggestions keep their previous editorial order and exclude Coolzino', () => {
  const featured = getFeaturedHomeBrands([...BRANDS].reverse());
  assert.deepEqual(featured.map(brand => brand.urlDetail), featuredSlugs.map(slug => `brands/${slug}.html`));
  assert.ok(!featured.some(brand => brand.name === 'Coolzino'));
  assert.deepEqual(featured[1].countries, ['AR']);
  for (const brand of featured) {
    assert.equal(brand, BRANDS.find(entry => entry.urlDetail === brand.urlDetail));
    assert.ok(brand.urlCasino && brand.image, brand.name);
  }
  for (const locale of ['', 'uk/']) {
    for (const slug of featuredSlugs) {
      const page = `../${locale}brands/${slug}/index.html`;
      assert.ok(existsSync(new URL(page, import.meta.url)), page);
    }
  }
});

const pins = ['allstarslots', 'mafia', 'winairlines', 'winolot', 'westace'];
test('homepage recommendations show the five editorial pins first without duplicates', () => {
  const recommended = getDefaultHomeRecommendations([...BRANDS].reverse());
  assert.deepEqual(recommended.map(getBrandDetailSlug), [...pins, ...featuredSlugs]);
  for (const locale of ['', 'uk/']) {
    for (const slug of pins) assert.ok(existsSync(new URL(`../${locale}brands/${slug}/index.html`, import.meta.url)), slug);
  }
});

test('localized homepage pins never add a brand absent from its market', () => {
  const bySlug = slug => BRANDS.find(brand => getBrandDetailSlug(brand) === slug);
  const eligible = ['westace', 'dazard', 'mafia', 'winairlines', 'winolot'].map(bySlug);
  assert.deepEqual(prioritizeHomeRecommendations(eligible).map(getBrandDetailSlug),
    ['mafia', 'winairlines', 'winolot', 'westace', 'dazard']);
  const offline = BRANDS.map(brand => getBrandDetailSlug(brand) === 'mafia' ? { ...brand, temporarilyUnavailable: true } : brand);
  assert.deepEqual(getDefaultHomeRecommendations(offline).map(getBrandDetailSlug), [...pins.filter(slug => slug !== 'mafia'), ...featuredSlugs]);
});

test('a brand becomes ineligible for homepage recommendations if it or its review is withdrawn', () => {
  const offlineFlags = [{ notRecommended: true }, { temporarilyUnavailable: true }, { hasDetailPage: false }];
  for (const flags of offlineFlags) {
    const registry = BRANDS.map(brand => brand.urlDetail === 'brands/fraga-ar.html' ? { ...brand, ...flags } : brand);
    const featured = getFeaturedHomeBrands(registry);
    assert.equal(featured.length, featuredSlugs.length - 1);
    assert.ok(!featured.some(brand => brand.name === 'Fraga'));
  }
});

test('carousel arrows advance full columns and still move on narrow viewports', () => {
  assert.equal(homeBrandScrollStep(1200, 260, 16), 1104);
  assert.equal(homeBrandScrollStep(340, 240, 12), 252);
  assert.equal(homeBrandScrollStep(240, 265, 12), 277);
  assert.equal(homeBrandScrollStep(340, 0, 0), 340);
});

const scrollHarness = () => {
  const root = { scrollTop: 150, scrollHeight: 1800, clientHeight: 700 };
  const calls = [];
  const page = {
    document: { scrollingElement: root },
    getComputedStyle: () => ({ lineHeight: '20px' }),
    scrollBy(options) { calls.push(options); root.scrollTop += options.top; },
  };
  const wheel = (deltaX, deltaY, options = {}) => {
    const event = { deltaX, deltaY, cancelable: true, preventDefault() { this.defaultPrevented = true; }, ...options };
    forwardHomeBrandVerticalWheel(event, page);
    return Boolean(event.defaultPrevented);
  };
  return { root, calls, wheel };
};

test('vertical wheel reaches the page immediately after horizontal movement over cards', () => {
  const { wheel, calls } = scrollHarness();
  assert.equal(wheel(60, 5), false);
  assert.equal(wheel(5, 50), true);
  assert.equal(wheel(0, -2, { deltaMode: 1 }), true);
  assert.deepEqual(calls, [{ top: 50, behavior: 'instant' }, { top: -40, behavior: 'instant' }]);
});

test('carousel keeps sideways wheel, browser shortcuts and behavior at the page edges native', () => {
  const { root, calls, wheel } = scrollHarness();
  for (const options of [{ shiftKey: true }, { ctrlKey: true }, { metaKey: true }, { altKey: true }, { cancelable: false }]) {
    assert.equal(wheel(0, 50, options), false);
  }
  assert.equal(wheel(20, 20), false);
  root.scrollTop = 0;
  assert.equal(wheel(0, -50), false);
  root.scrollTop = 1100;
  assert.equal(wheel(0, 50), false);
  assert.deepEqual(calls, []);
  assert.equal(wheel(0, -1, { deltaMode: 2 }), true);
  assert.deepEqual(calls, [{ top: -700, behavior: 'instant' }]);
});

test('localized Fraga Argentina cards keep the registry amount and currency', async () => {
  const { bonus } = BRANDS.find(brand => brand.urlDetail === 'brands/fraga-ar.html');
  for (const locale of ['de', 'es', 'it', 'pl', 'uk', 'pt', 'fr', 'hi', 'fi']) {
    const { default: translated } = await import(`../scripts/brand-bonus-translations/${locale}.js`);
    assert.match(translated[bonus], /860[ ,.\u00a0\u202f]?000 ARS.*500/, locale);
  }
});
