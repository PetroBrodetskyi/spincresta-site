import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { applySearchPriority } from './apply-search-priorities.mjs';
import { priorityHubLinks, searchPriority } from './search-priority-copy.mjs';

const read = route => readFileSync('.' + route + 'index.html', 'utf8');
const sitemap = readFileSync('sitemap.xml', 'utf8');
const safe = text => text.replace(/&/g, '&amp;');

for (const [route, copy] of Object.entries(searchPriority)) test(`${route} has coherent, indexable search copy`, () => {
  const html = read(route);
  const canonical = 'https://spincresta.com' + route;
  assert.equal(applySearchPriority(html, route), html);
  assert.match(html, /name="robots" content="index, follow"/);
  assert.ok(html.includes(`rel="canonical" href="${canonical}"`));
  assert.ok(sitemap.includes(`<loc>${canonical}</loc>`));
  assert.ok(html.includes(`<title>${safe(copy.title)}</title>`));
  for (const key of ['description', 'og:description', 'twitter:description']) {
    const tag = [...html.matchAll(/<meta\b[^>]*>/gi)].map(([tag]) => tag).find(tag => tag.includes(`="${key}"`));
    assert.ok(tag?.includes(`content="${safe(copy.description)}"`), key);
  }
  const json = JSON.parse(html.match(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/)[1]);
  const page = json['@graph'].find(node => ['WebPage','ProfilePage'].includes(node['@type']));
  assert.deepEqual([page.name, page.description], [copy.title, copy.description]);
  if (copy.h1) {
    assert.ok(html.includes(`<h1>${safe(copy.h1)}</h1>`));
    const leaf = json['@graph'].find(node => node['@type'] === 'BreadcrumbList').itemListElement.at(-1);
    assert.deepEqual([leaf.item, leaf.name], [canonical, copy.h1]);
  }
  if (copy.cards) {
    const guide = html.match(/data-carousel="gambling-guide"[^>]*>([\s\S]*?)<\/section>/)?.[1];
    assert.ok(guide, route);
    for (const [heading] of Object.values(copy.cards)) assert.ok(guide.includes('<h3>' + safe(heading) + '</h3>'), heading);
  }
  if (copy.faq) {
    const schema = json['@graph'].find(node => node['@type'] === 'FAQPage').mainEntity;
    for (const [question, answer] of Object.values(copy.faq)) {
      assert.equal(schema.find(item => item.name === question).acceptedAnswer.text, answer);
      assert.ok(html.includes(`<h3>${safe(question)}</h3>`));
      assert.ok(html.includes(`<p>${safe(answer)}</p>`));
    }
  }
});

for (const [route, paragraph] of Object.entries(priorityHubLinks)) test(`${route} links to prioritized guides in the initial HTML`, () => {
  const html = read(route);
  assert.equal(applySearchPriority(html, route), html);
  assert.equal(html.split(paragraph).length, 2);
  for (const [, href] of paragraph.matchAll(/href="([^"]+)"/g)) {
    const [path, fragment] = href.split('#');
    assert.ok(existsSync('.' + path + 'index.html'));
    assert.ok(sitemap.includes(`<loc>https://spincresta.com${path}</loc>`));
    assert.equal(fragment, 'gambling-guide');
    assert.ok(read(path).includes('id="' + fragment + '"'));
  }
});

for (const slug of ['austria', 'italy']) test(`${slug}: the stale static offers are gone but review links remain crawlable`, () => {
  const html = read(`/online-casinos/${slug}/`);
  assert.match(html, /id="brand-cards">\s*<\/div>/);
  assert.match(html, /<!-- crawlable-reviews:start -->[\s\S]*?<a href="\/brands\//);
});
