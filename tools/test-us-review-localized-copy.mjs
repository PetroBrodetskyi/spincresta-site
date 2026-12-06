import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { BRANDS } from '../scripts/brands.js';
import { escapeReview as esc } from './brand-review-template.mjs';
import { locales } from './jackspay-review-copy.mjs';
import { usReviewMetaDescription } from './us-review-meta-copy.mjs';

const slugs = ['aladdinsgold', 'cryptoreels', 'allstarslots', 'luckyred'];
const read = path => readFileSync('.' + path + 'index.html', 'utf8');

for (const locale of locales) test(locale + ': localized copy agrees with metadata and catalog links for the four U.S. reviews', () => {
  const prefix = locale === 'en' ? '/' : '/' + locale + '/';
  const catalog = read(prefix + 'casinos-and-betting/');
  for (const slug of slugs) {
    const route = prefix + 'brands/' + slug + '/';
    const html = read(route);
    const description = usReviewMetaDescription(slug, locale);
    assert.ok(description.length <= 165, slug);
    for (const [attribute, name] of [['name', 'description'], ['property', 'og:description'], ['name', 'twitter:description']]) {
      assert.ok(new RegExp('<meta\\s+' + attribute + '="' + name + '"\\s+content="([^"]+)"').exec(html)?.[1] === esc(description), route + ' ' + name);
    }
    const graph = JSON.parse(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/.exec(html)[1])['@graph'];
    assert.equal(graph.find(node => node['@type'] === 'WebPage').description, description, route);
    assert.doesNotMatch(html, /\uFFFD|Auszahlung.*Geschäftsstunden|baccarat’(?:ta|iin)|सभी विकल्प अमेरिकी खातों के लिए पुष्टि किए हुए नहीं हैं/);
    const brand = BRANDS.find(entry => entry.urlDetail === 'brands/' + slug + '.html');
    const row = [...catalog.matchAll(/<article class="casino-list-row"[^>]*>[\s\S]*?<\/article>/g)]
      .find(([markup]) => markup.includes('href="' + route + '"'))?.[0];
    assert.ok(row, route);
    assert.ok(row.includes('href="' + esc(brand.urlCasino) + '"'), route + ' catalog tracker');
    const links = [...html.matchAll(/<a\b[^>]*href="([^"]+)"[^>]*\brel="[^"]*sponsored[^"]*"/g)];
    assert.ok(links.length, route);
    for (const [, url] of links) assert.equal(url, esc(brand.urlCasino), route);
  }
});
