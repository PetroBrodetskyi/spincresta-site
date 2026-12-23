import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { COUNTRIES } from '../scripts/countries.js';
import { BRANDS } from '../scripts/brands.js';
import { getBrandDetailSlug, getCountryCardBrands } from '../scripts/featured-brands.js';
import { HOME_LABELS } from './polish-homepage-labels.mjs';
import { simplifyCountryCatalog } from './simplify-country-catalogs.mjs';
import { countryReviewScope } from './country-review-scope.mjs';

const root = new URL('../', import.meta.url);
const published = BRANDS.filter(brand => brand.hasDetailPage && !brand.reviewComingSoon &&
  fs.existsSync(new URL(`brands/${getBrandDetailSlug(brand)}/index.html`, root)));

test('every published review has a market in the country directory', () => {
  const markets = new Set(COUNTRIES.map(country => country.code.toUpperCase()));
  for (const brand of published) {
    assert.ok(brand.countries?.some(code => markets.has(code.toUpperCase())), brand.urlDetail);
  }
});

test('country cards skip disabled offers and retain priority and registry order for ties', () => {
  const brands = [
    { name: 'First', countries: ['ES'] },
    { name: 'Paused', countries: ['ES'], temporarilyUnavailable: true, countryPagePriority: 1 },
    { name: 'Blocked', countries: ['ES'], notRecommended: true },
    { name: 'Other market', countries: ['IT'] },
    { name: 'Priority', countries: ['es'], countryPagePriority: 2 },
    { name: 'Last', countries: ['ES'] },
  ];
  assert.deepEqual(getCountryCardBrands(brands, 'ES').map(b => b.name), ['Priority', 'First', 'Last']);
  assert.deepEqual(getCountryCardBrands(brands.slice(1, 3), 'ES'), []);
});

test('each country grid includes all and only eligible brands', () => {
  for (const { code } of COUNTRIES) {
    const expected = BRANDS.filter(brand => !brand.notRecommended && !brand.temporarilyUnavailable &&
      brand.countries?.some(market => market.toLowerCase() === code));
    assert.deepEqual(new Set(getCountryCardBrands(BRANDS, code)), new Set(expected), code);
  }
});

for (const locale of Object.keys(HOME_LABELS)) {
  test(`${locale}: all country catalogs retain their original routes and editorial sections`, () => {
    const prefix = locale === 'en' ? '/' : `/${locale}/`;
    for (const country of COUNTRIES) {
      const pathname = `${prefix}online-casinos/${country.slug}/`;
      const html = fs.readFileSync(new URL(`.${pathname}index.html`, root), 'utf8');
      const canonical = html.match(/<link\b(?=[^>]*\brel="canonical")[^>]*href="([^"]+)"/i)?.[1];
      assert.equal(canonical, `https://spincresta.com${pathname}`);
      assert.match(html, /class="home-country-hero country-catalog-heading container"/);
      assert.match(html, /class="content country-catalog-results"/);
      assert.match(html, /data-carousel="gambling-guide"/, pathname);
      assert.match(html, /id="brand-cards"/);
      const directory = html.match(/<details class="country-review-directory">[\s\S]*?<\/details>/)?.[0] || '';
      const links = [...directory.matchAll(/<a href="([^"]+)"/g)].map(match => match[1]);
      const expected = published.filter(brand => brand.countries.includes(country.code.toUpperCase()))
        .map(brand => `${prefix}brands/${getBrandDetailSlug(brand)}/`);
      assert.deepEqual(links.sort(), expected.sort(), pathname);
      assert.doesNotMatch(html, /class="country-catalog-intro"/);
      assert.match(html, /id="expert-review"/);
      const notice = html.match(/<p class="expert-disclaimer">([^<]+)<\/p>/)?.[1];
      assert.ok(notice && !notice.includes('2026'), pathname);
      assert.equal(html.match(/<div class="expert-body">\s*<p>([^<]*)<\/p>\s*<h3>[^<]*<\/h3>\s*<ul class="expert-methodology">/)?.[1], countryReviewScope[locale], pathname);
      assert.match(html, /href="\/styles\.css\?v=[^"]+-expert-contrast"/, pathname);
      assert.equal(simplifyCountryCatalog(html, locale, country), html);
    }
  });
}

test('the shared light expert card sets readable colors without depending on a desktop breakpoint', () => {
  const css = fs.readFileSync(new URL('styles/section-contrast-preview.css', root), 'utf8');
  const core = fs.readFileSync(new URL('styles/core.css', root), 'utf8');
  const style = css.slice(css.indexOf('html:root body[data-country] .expert-review {'),
    css.indexOf('html:root body :is(.brand-related-reviews, .country-new-games)'));
  assert.doesNotMatch(style, /@media/);
  assert.match(style, /\.expert-review\s*\{[^}]*background: #fff;/);
  assert.match(style, /\.expert-byline-label, \.expert-meta, \.expert-body > p, \.expert-criteria li\s*\)\s*\{\s*color: var\(--text-muted\)/);
  assert.match(style, /\.expert-info h3, \.expert-body > p:first-of-type\s*\)\s*\{\s*color: var\(--text-main\)/);
  assert.match(style, /\.expert-methodology > li:nth-child\(n\)\s*\{[^}]*background: #f1f4f9;\s*color: var\(--text-muted\)/);
  assert.match(style, /\.expert-linkedin\s*\{\s*color: var\(--editorial-blue\)/);
  assert.match(style, /\.expert-linkedin\):focus-visible\s*\{[^}]*outline: 2px solid/);

  const luminance = hex => hex.match(/.{2}/g).map(pair => {
    const s = parseInt(pair, 16) / 255;
    return s <= .04045 ? s / 12.92 : ((s + .055) / 1.055) ** 2.4;
  }).reduce((sum, value, i) => sum + value * [.2126, .7152, .0722][i], 0);
  for (const name of ['text-main', 'text-muted', 'editorial-blue']) {
    const hex = (core + css).match(new RegExp(`--${name}: #([a-f0-9]{6});`, 'i'))?.[1];
    assert.ok(hex, name);
    for (const surface of ['ffffff', 'f1f4f9']) {
      assert.ok((luminance(surface) + .05) / (luminance(hex) + .05) >= 4.5, name);
    }
  }
});
