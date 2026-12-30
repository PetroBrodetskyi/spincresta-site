import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { australiaGuide } from './australia-search-copy.mjs';
import { australiaPage } from './sync-search-discovery.mjs';

for (const locale of ['en', 'de', 'es', 'it', 'pl', 'uk', 'pt', 'fr', 'hi', 'fi']) {
  test(`${locale}: Australia FAQ has seven localized answers, official links and equivalent schema`, () => {
    const prefix = locale === 'en' ? '' : locale + '/';
    const html = readFileSync(`${prefix}online-casinos/australia/index.html`, 'utf8');
    const {faq, payments} = australiaGuide(locale);
    const guide = html.match(/<div class="timeline country-guide-carousel"[^>]*>([\s\S]*?)<\/div>\s*<\/div>\s*<\/section>/)[1];
    assert.equal([...guide.matchAll(/<h3>/g)].length, 4);
    assert.ok(guide.includes('responsible-gambling/'));
    assert.ok(guide.includes(`<h3>${payments[0]}</h3><p>${payments[1]}</p>`));
    const grid = html.match(/<div class="faq-grid">([\s\S]*?)<\/div>\s*<\/div>\s*<\/section>/)[1];
    const cards = [...grid.matchAll(/<div class="faq-card"><h3>([\s\S]*?)<\/h3><p>([\s\S]*?)<\/p><\/div>/g)];
    assert.equal(cards.length, 7);
    const visible = cards.map(([, q, a]) => [q, a.replace(/<[^>]*>/g, '')]);
    assert.deepEqual(visible, faq);
    const graph = JSON.parse(html.match(/<script[^>]+type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/)[1])['@graph'];
    const schema = graph.find(node => node['@type'] === 'FAQPage').mainEntity;
    assert.deepEqual(schema.map(({name, acceptedAnswer}) => [name, acceptedAnswer.text]), visible);
    assert.ok(grid.includes('https://www.acma.gov.au/check-if-gambling-operator-legal'));
    assert.ok(grid.includes('https://www.dss.gov.au/gambling/gambling-reforms'));
    assert.ok(grid.includes('https://www.acma.gov.au/credit-ban'));
    assert.ok(grid.includes('https://www.betstop.gov.au/about/'));
    assert.equal(australiaPage(html, locale), html);
  });
}
