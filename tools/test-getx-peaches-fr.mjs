import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { BRANDS } from '../scripts/brands.js';
import { BRAND_SNAPSHOT_CONFIGS } from '../scripts/brand-snapshot-configs.js';
import { getReviewProviders } from '../scripts/brand-review-providers.js';
import { locales } from './jackspay-review-copy.mjs';
import { escapeReview as esc } from './brand-review-template.mjs';
import { franceCopy } from './casinopeaches-fr-review-copy.mjs';
import { getxCopy } from './getx-review-copy.mjs';

for (const [slug, countries, offer, copy] of [
  ['getx', ['RU', 'KZ', 'AZ', 'KG', 'UZ', 'IN', 'AR', 'BR'], '124390', getxCopy],
  ['casinopeaches-fr', ['FR'], '121221', franceCopy],
]) {
  const brand = BRANDS.find(b => b.urlDetail === 'brands/' + slug + '.html');
  test(slug + ': correct markets, tracking and snapshot', () => {
    assert.deepEqual(brand.countries, countries);
    assert.equal(new URL(brand.urlCasino).searchParams.get('offer_id'), offer);
    assert.equal(BRAND_SNAPSHOT_CONFIGS[slug].tabs.length, 3);
  });
  for (const lang of locales) test(slug + ': ' + lang, () => {
    const prefix = lang === 'en' ? '' : lang + '/';
    const route = prefix + 'brands/' + slug + '/';
    const html = readFileSync(route + 'index.html', 'utf8');
    const c = copy[lang];
    assert.ok(html.includes('<h1>' + esc(c.h1) + '</h1>'));
    assert.ok(html.includes('rel="canonical" href="https://spincresta.com/' + route + '"'));
    assert.equal((html.match(/hreflang="/g) || []).length, 11);
    assert.equal((html.match(/class="brand-new-game-card"/g) || []).length, 6);
    assert.equal((html.match(/class="review-provider-logo"/g) || []).length, getReviewProviders(slug).length);
    assert.equal((html.match(/class="hero-flag"/g) || []).length, countries.length);
    assert.equal(html.includes('id="brand-payments"'), Boolean(brand.payments.length));
    assert.match(html, /data-review-section="sports" data-review-details/);
    assert.doesNotMatch(html, /casinopeaches1?\.com\/|batlj15\.life|offer_id=121220|mafia\//i);
    const links = [...html.matchAll(/<a\s+[^>]*href="([^"]+)"[^>]*sponsored/g)].map(m => m[1]);
    assert.deepEqual(links, Array(7).fill(esc(brand.urlCasino)));
    const graph = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])['@graph'];
    const faq = graph.find(node => node['@type'] === 'FAQPage').mainEntity;
    assert.equal(faq.length, 10);
    for (const { name, acceptedAnswer } of faq) assert.ok(html.includes('<h3>' + esc(name) + '</h3><p>' + esc(acceptedAnswer.text) + '</p>'));
    if (slug === 'getx') assert.match(html, /Sweet Bonanza[^]*?Hit Slot 2025[^]*?Mummyland Treasures[^]*?Wild Bounty Showdown[^]*?Le Bandit/);
    else assert.ok(html.includes(esc(c.access)) && html.includes('ANJ'));
  });
}
