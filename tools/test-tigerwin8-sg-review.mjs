import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync as read} from 'node:fs';
import {BRANDS} from '../scripts/brands.js';
import {COUNTRIES} from '../scripts/countries.js';
import {getCountryCardBrands} from '../scripts/featured-brands.js';
import {BRAND_SNAPSHOT_CONFIGS} from '../scripts/brand-snapshot-configs.js';
import {tigerwin8Copy} from './tigerwin8-sg-review-copy.mjs';
import {escapeReview as esc} from './brand-review-template.mjs';
const slug='tigerwin8-sg';
const [brand]=BRANDS.filter(b=>b.urlDetail==='brands/'+slug+'.html');
test('TigerWin8 Singapore registry and snapshot',()=>{
 assert.equal(BRANDS.filter(b=>b.urlDetail===brand.urlDetail).length,1);
 assert.deepEqual(brand.countries,['SG']);
 assert.equal(brand.urlCasino,'https://armadaapp.media-412.com/click?pid=3862&offer_id=129533');
 assert.deepEqual(BRAND_SNAPSHOT_CONFIGS[slug].tabs.map(t=>t.label),['Games','Live games','Betting']);
 for(const tab of BRAND_SNAPSHOT_CONFIGS[slug].tabs) {
   assert.ok(tab.available.length&&tab.unavailable.length);
   assert.ok(tab.unavailable.every(x=>!tab.available.includes(x)));
 }
 for(const country of COUNTRIES) assert.equal(getCountryCardBrands(BRANDS,country.code).includes(brand),country.code==='sg');
});
const sitemap=read('sitemap.xml','utf8');
for(const [lang,c] of Object.entries(tigerwin8Copy))test('TigerWin8 '+lang+': review, schema, links and scope',()=>{
 const prefix=lang==='en'?'/':'/'+lang+'/', route=prefix+'brands/'+slug+'/', canonical='https://spincresta.com'+route;
 const html=read('.'+route+'index.html','utf8');
 assert.ok(html.includes('data-brand="'+slug+'"'));
 assert.ok(html.includes('<h1>'+esc(c[0])+'</h1>'));
 assert.equal(html.match(/name="description"\s+content="([^"]+)"/)?.[1],esc(c[1]));
 assert.ok(html.includes('rel="canonical" href="'+canonical+'"'));
 assert.equal((html.match(/<link rel="alternate" hreflang=/g)||[]).length,11);
 assert.equal(sitemap.split('<loc>'+canonical+'</loc>').length-1,1);
 assert.doesNotMatch(html,/offer_id=129532|href="https?:\/\/(?:www\.)?tigerwin8\.net|\bmafia\b|\bundefined\b/i);
 const parts=[...html.match(/<main class="content-review">([\s\S]*?)<\/main>/)[1].matchAll(/data-review-section="([^"]+)"/g)].map(m=>m[1]);
 assert.deepEqual(parts,['summary','bonuses','bonus-terms','games','sports','rewards','cashier','trust','providers','pros','suitability','faq']);
 assert.match(html,/data-review-section="sports" data-review-details/);
 assert.doesNotMatch(html,/data-review-fact-(?:label|value)=/);
 for(const kind of ['pros','cons'])assert.equal(html.match(new RegExp('is-'+kind+'-card">([\\s\\S]*?)</div>'))[1].match(/<span>/g).length,3);
 assert.equal((html.match(/class="brand-new-game-card"/g)||[]).length,6);
 const links=[...html.matchAll(/<a\b[^>]*href="([^"]+)"[^>]*\bsponsored\b/g)].map(m=>m[1]);
 assert.deepEqual(links,Array(7).fill(esc(brand.urlCasino)));
 const graph=JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])['@graph'];
 assert.equal(graph.find(n=>n['@type']==='WebPage').url,canonical);
 const faq=graph.find(n=>n['@type']==='FAQPage').mainEntity;
 assert.equal(faq.length,8);
 for(const q of faq)assert.ok(html.includes('<h3>'+esc(q.name)+'</h3><p>'+esc(q.acceptedAnswer.text)+'</p>'));
 for(const country of COUNTRIES){
   const dir=read('.'+prefix+'online-casinos/'+country.slug+'/index.html','utf8').match(/<details class="country-review-directory">[\s\S]*?<\/details>/)?.[0]||'';
   assert.equal(dir.includes('href="'+route+'"'),country.code==='sg',country.code);
 }
 const listing=read('.'+prefix+'casinos-and-betting/index.html','utf8').match(/<article class="casino-list-row" data-type="casino-betting" data-brand-slug="tigerwin8-sg">[\s\S]*?<\/article>/)?.[0];
 assert.ok(listing?.includes(esc(brand.urlCasino)));
});
