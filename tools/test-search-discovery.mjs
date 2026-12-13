import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {BRANDS} from '../scripts/brands.js';
import {COUNTRIES} from '../scripts/countries.js';
import {getBrandDetailSlug} from '../scripts/featured-brands.js';
import {collectionGrids, syncCollection} from './collection-search.mjs';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const paths = new Set([...read('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => new URL(m[1]).pathname));
const locales = {en: '', de: 'DE', es: 'ES', it: 'IT', pl: 'PL', uk: '', pt: 'PT', fr: 'FR', hi: 'IN', fi: 'FI'};
for (const [locale, homeMarket] of Object.entries(locales)) {
  test(locale + ': curated collections contain the same published reviews as the registry selection', () => {
    const root = locale === 'en' ? '/' : '/' + locale + '/';
    for (const [route, [,flag]] of Object.entries(collectionGrids)) {
      const html = read(root.slice(1) + route + '/index.html');
      const list = html.match(/<ul class="collection-review-links">([\s\S]*?)<\/ul>/);
      const expected = new Set(BRANDS.filter(b => b[flag] && b.hasDetailPage && !b.reviewComingSoon && !b.temporarilyUnavailable && !b.notRecommended)
        .map(b => root+'brands/'+getBrandDetailSlug(b)+'/').filter(url => paths.has(url)));
      const actual = [...(list?.[1] || '').matchAll(/<a href="([^"]+)"/g)].map(m=>m[1]);
      assert.deepEqual(actual, [...expected], route);
      assert.equal(syncCollection(html,locale,route,BRANDS,new Set([...paths].map(p=>'https://spincresta.com'+p))),html);
    }
  });
  test(locale + ': initial review links match the published routes and local market', () => {
    const root = locale === 'en' ? '/' : '/' + locale + '/';
    for (const country of [null, ...COUNTRIES]) {
      const market = country?.code.toUpperCase() ?? homeMarket;
      const path = root + (country ? 'online-casinos/' + country.slug + '/' : '');
      const html = read(path.slice(1) + 'index.html');
      if (country) {
        // The latest-review strip is capped; the HTML directory must cover every
        // published review for this market even when a crawler cannot run JS.
        const directory = html.match(/<!-- crawlable-reviews:start -->([\s\S]*?)<!-- crawlable-reviews:end -->/)?.[1] || '';
        const reviews = [...directory.matchAll(/<a href="([^"]+)"/g)].map(m => m[1]);
        const expected = new Set(BRANDS.filter(b => b.hasDetailPage && b.countries?.includes(market))
          .map(b => root + 'brands/' + getBrandDetailSlug(b) + '/').filter(url => paths.has(url)));
        assert.deepEqual(new Set(reviews), expected, path);
        assert.equal(reviews.length, expected.size, path + ': duplicate review');
        assert.equal(Number(directory.match(/<span>\((\d+)\)<\/span>/)?.[1] ?? 0), expected.size, path);
        assert.equal([...html.matchAll(/id="gambling-guide"/g)].length, 1, path);
        const catalogStart = html.match(/<section class="content country-catalog-results">([\s\S]*?)id="brand-cards"/);
        assert.ok(catalogStart, path);
        assert.doesNotMatch(catalogStart[1], /<p\b/i, path + ': place explanatory copy in the country guide');
      } else {
        const method = html.match(/id="editorial-method-title"[\s\S]*?<\/section>/)?.[0];
        for (const route of ['blog/how-to-choose-an-online-casino/', 'online-casinos/']) {
          assert.ok(paths.has(root + route) && method?.includes('href="' + root + route + '"'), path + route);
        }
      }
      assert.equal([...html.matchAll(/id="new-reviews-title"/g)].length, 1, path);
      const grid = html.match(/<div class="home-new-reviews-grid"[^>]*>([\s\S]*?)<\/div>/);
      assert.ok(grid, path);
      const links = [...grid[1].matchAll(/<a class="home-new-review-card" href="([^"]+)"/g)].map(m => m[1]);
      const eligible = BRANDS.filter(b => b.hasDetailPage && b.image && !b.reviewComingSoon && !b.notRecommended && !b.temporarilyUnavailable && (!market || b.countries?.includes(market)));
      const eligibleRoutes = new Set(eligible.map(b => root + 'brands/' + getBrandDetailSlug(b) + '/').filter(p => paths.has(p)));
      assert.equal(links.length, Math.min(eligibleRoutes.size, 24), path);
      assert.equal(new Set(links).size, links.length, path);
      for (const link of links) assert.ok(eligibleRoutes.has(link), path + ' -> ' + link);
      if (country?.code === 'au') {
        assert.ok(html.includes('href="https://www.acma.gov.au/about-interactive-gambling-act"'), path);
        assert.ok(html.includes('href="https://www.acma.gov.au/check-if-gambling-operator-legal"'), path);
      }
    }
  });
}
