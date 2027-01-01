import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { BRANDS } from '../scripts/brands.js';
import { topCasinosForCountry } from '../scripts/pages/top-casinos.js';
import { syncTopCasinoMarkets } from './top-casino-markets.mjs';
import { syncDefaultTheme } from './sync-default-theme.mjs';

const read = route => fs.readFileSync(new URL('../' + route + '/index.html', import.meta.url), 'utf8');
const countryLinks = html => [...html.matchAll(/<a class="country-link" href="([^"]+)"[^>]*><img[^>]*><span>([^<]+)<\/span><\/a>/g)]
  .map(([, href, title]) => [href, title]);

test('all localized rankings have the same country links as home and a single ranking panel', () => {
  for (const prefix of ['', 'de/', 'es/', 'it/', 'pl/', 'uk/', 'pt/', 'fr/', 'hi/', 'fi/']) {
    const html = read(prefix + 'top-casinos');
    const picker = html.split('<!-- top-casino-picker:start -->')[1].split('<!-- top-casino-picker:end -->')[0];
    const home = fs.readFileSync(new URL('../' + prefix + 'index.html', import.meta.url), 'utf8');
    const homeCloud = home.split('<nav class="home-country-directory"')[1].split('</nav>')[0];
    assert.equal((picker.match(/class="country-cloud-row"/g) || []).length, 5, prefix);
    assert.equal((homeCloud.match(/class="country-cloud-row"/g) || []).length, 5, prefix);
    const links = [...picker.matchAll(/^<a class="country-link".*<\/a>$/gm)].map(([link]) => link).join('\n');
    assert.ok(countryLinks(picker).length > 55, prefix);
    assert.deepEqual(countryLinks(picker), countryLinks(homeCloud), prefix);
    assert.equal((html.match(/\bdata-top-casino-results\b/g) || []).length, 1, prefix);
    assert.doesNotMatch(html, /top-casinos-hero-actions|class="content" data-country=/, prefix);
    assert.equal(syncTopCasinoMarkets(html, prefix ? prefix.slice(0, -1) : 'en', links), html, prefix);
    assert.equal(syncDefaultTheme(html), html, `${prefix || 'en'}: current ranking entry assets`);
  }
});

test('the selected country keeps the existing preview ranking order and limit', () => {
  const brands = [
    { name: 'ordinary', countries: ['BD'] },
    { name: 'priority later', countries: ['BD'], countryPagePriority: 3 },
    { name: 'another country', countries: ['CA'], top: ['CA'] },
    { name: 'top', countries: ['BD'], top: ['BD'] },
    { name: 'priority first', countries: ['BD'], countryPagePriority: 1 },
    { name: 'blocked', countries: ['BD'], temporarilyUnavailable: true, countryPagePriority: 0 },
    { name: 'ordinary two', countries: ['BD'] },
  ];
  assert.deepEqual(topCasinosForCountry(brands, 'BD').map(brand => brand.name),
    ['priority first', 'priority later', 'top', 'ordinary', 'ordinary two']);
  assert.deepEqual(topCasinosForCountry(brands, 'XX'), []);
});

test('the sixth mobile card follows the desktop ranking and stays within the same market', () => {
  const brands = [
    { name: 'available first', countries: ['BR'], countryPagePriority: 1 },
    { name: 'unavailable', countries: ['BR'], temporarilyUnavailable: true, countryPagePriority: 0 },
    { name: 'different market', countries: ['CA'], countryPagePriority: 0 },
    ...Array.from({ length: 6 }, (_, index) => ({ name: `available ${index}`, countries: ['BR'] })),
  ];
  const desktop = topCasinosForCountry(brands, 'BR');
  const mobile = topCasinosForCountry(brands, 'BR', 6);
  assert.deepEqual(mobile, [...desktop, brands[7]]);
  assert.deepEqual(topCasinosForCountry(brands, 'CA', 6), [brands[2]]);
  assert.deepEqual(topCasinosForCountry(brands, 'XX', 6), []);
});

test('only the all-rankings mobile view uses a horizontal single-row card strip', () => {
  const js = fs.readFileSync(new URL('../scripts/pages/top-casinos.js', import.meta.url), 'utf8');
  const css = fs.readFileSync(new URL('../styles/pages.css', import.meta.url), 'utf8');
  assert.match(js, /results\.dataset\.rankingView = link \? 'country' : 'all'/);
  const strip = css.match(/@media \(max-width: 767px\)\s*\{\s*html:root body\[data-page='top-casinos'\] \[data-ranking-view='all'\] \.top-casino-ranking \.casino-catalog-grid\s*\{([^}]+)\}/)?.[1];
  assert.ok(strip);
  assert.match(strip, /grid-template-rows: auto/);
  assert.match(strip, /grid-auto-flow: column/);
  assert.match(strip, /grid-auto-columns: min\(76%,/);
  assert.match(strip, /overflow-x: auto/);
  assert.match(strip, /scroll-snap-type: inline mandatory/);
  assert.match(css, /@media \(min-width: 768px\)[\s\S]*?\.top-casino-mobile-extra\s*\{\s*display: none;/);
});

test('paused brands keep their review pages but rank below active casinos', () => {
  const ranking = topCasinosForCountry(BRANDS, 'CA', BRANDS.length);
  const lastActive = ranking.findLastIndex(brand => !brand.notRecommended && !brand.temporarilyUnavailable);
  assert.ok(lastActive >= 0);
  for (const slug of ['22bet', 'azurslot', '22bit', 'betlabel', 'koifortune', '22casino', 'planbet', 'safecasino']) {
    const brand = BRANDS.find(entry => entry.urlDetail === `brands/${slug}.html`);
    assert.ok(brand?.hasDetailPage && brand.notRecommended && brand.temporarilyUnavailable, slug);
    assert.equal(brand.urlCasino, '', slug);
    assert.ok(ranking.indexOf(brand) > lastActive, slug);
    assert.equal(brand.countryPagePriority, undefined, slug);
    assert.ok(!brand.top?.length, slug);
  }
});

test('Casinova has ranking priority for Canada only', () => {
  const casinova = BRANDS.find(brand => brand.urlDetail === 'brands/casinova.html');
  assert.deepEqual(casinova.top, ['CA']);
  const ordinary = { name: 'Regular listing', countries: ['CA', 'ES'] };
  assert.deepEqual(topCasinosForCountry([ordinary, casinova], 'CA'), [casinova, ordinary]);
  assert.deepEqual(topCasinosForCountry([ordinary, casinova], 'ES'), [ordinary, casinova]);
});
