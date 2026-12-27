import assert from 'node:assert/strict';
import {readFileSync as read} from 'node:fs';
import test from 'node:test';
import {BRANDS} from '../scripts/brands.js';
import {COUNTRIES} from '../scripts/countries.js';
import {getCountryCardBrands} from '../scripts/featured-brands.js';
import {norsewinCopy} from './norsewin-review-copy.mjs';
import {BRAND_SNAPSHOT_CONFIGS} from '../scripts/brand-snapshot-configs.js';
import {escapeReview as esc} from './brand-review-template.mjs';

const brand = BRANDS.filter(b => b.urlDetail === 'brands/norsewin.html');
assert.equal(brand.length, 1);
const markets = 'DE AT CH PL IE DK NO SE PT NZ AU HU SI CA'.split(' ');
const href = esc(brand[0].urlCasino);
const sitemap = read('sitemap.xml','utf8');
test('Norsewin: separate live snapshot lists verified table categories', () => {
  const tabs = BRAND_SNAPSHOT_CONFIGS.norsewin.tabs;
  assert.deepEqual(tabs.map(t=>t.label),['Games','Live games']);
  for (const category of ['Live roulette','Live blackjack','Live baccarat','Live dice games']) assert.ok(tabs[1].available.includes(category));
  for (const tab of tabs) {
    assert.ok(tab.unavailable.length, tab.label+': missing Not surfaced list');
    assert.ok(tab.unavailable.every(item=>!tab.available.includes(item)), tab.label+': contradictory category');
  }
});
for (const [lang, copy] of Object.entries(norsewinCopy)) test('Norsewin: ' + lang, () => {
  const prefix = lang === 'en' ? '/' : '/' + lang + '/';
  const route = prefix + 'brands/norsewin/';
  const canonical = 'https://spincresta.com'+route;
  const html = read('.'+route+'index.html','utf8');
  assert.doesNotMatch(html, /data-review-market-(?:label|name)=/);
  assert.doesNotMatch(html, /data-review-fact-(?:label|value)=/);
  const reference=read('.'+prefix+'brands/stonevegas/index.html','utf8').match(/<h1[^>]*>([^<]+)<\/h1>/)[1].replace('StoneVegas','Norsewin');
  assert.ok(html.includes('<h1>'+esc(reference)+'</h1>'));
  assert.ok(html.includes('<title>'+esc(copy[0])+'</title>'));
  assert.ok(html.includes('rel="canonical" href="'+canonical+'"'));
  assert.equal(html.match(/name="description"\s+content="([^"]+)"/)?.[1],esc(copy[1]));
  assert.equal((html.match(/<link rel="alternate" hreflang=/g)||[]).length,11);
  assert.ok(sitemap.includes('<loc>'+canonical+'</loc>'));
  assert.doesNotMatch(html,/href="https?:\/\/(?:www\.)?norsewin\.com|\bmafia\b|\bundefined\b/i);
  assert.equal((html.match(/class="brand-new-game-card"/g)||[]).length,6);
  const links = [...html.matchAll(/<a\b[^>]*href="([^"]+)"[^>]*\bsponsored\b/g)].map(m=>m[1]);
  assert.deepEqual(links,Array(7).fill(href));
  const graph = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])['@graph'];
  assert.equal(graph.find(n=>n['@type']==='WebPage').url,canonical);
  const sections = page => Array.from(page.match(/<main class="content-review">([\s\S]*?)<\/main>/)[1].matchAll(/data-review-section="([^"]+)"/g),m=>m[1]);
  assert.deepEqual(sections(html), sections(read('.'+prefix+'brands/goldenmina/index.html','utf8')));
  for(const kind of ['pros','cons']) assert.equal(html.match(new RegExp('is-'+kind+'-card">([\\s\\S]*?)</div>'))[1].match(/<span>/g).length,3);
  assert.equal(graph.find(n=>n['@type']==='FAQPage').mainEntity.length,8);
  assert.ok(html.includes('ICONIC21') && html.includes('Mega Roulette'));
  for (const q of graph.find(n=>n['@type']==='FAQPage').mainEntity) assert.ok(html.includes('<h3>'+esc(q.name)+'</h3><p>'+esc(q.acceptedAnswer.text)+'</p>'));
  for (const {code,slug} of COUNTRIES) {
    const listed = markets.includes(code.toUpperCase());
    const dir = read('.'+prefix+'online-casinos/'+slug+'/index.html','utf8').match(/<details class="country-review-directory">[\s\S]*?<\/details>/)?.[0] || '';
    assert.equal(dir.includes('href="'+route+'"'),listed,code);
    assert.equal(getCountryCardBrands(BRANDS,code).includes(brand[0]),listed,code);
  }
});
