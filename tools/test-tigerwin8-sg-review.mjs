import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync as read} from 'node:fs';
import {BRANDS} from '../scripts/brands.js';
import {COUNTRIES} from '../scripts/countries.js';
import {getCountryCardBrands} from '../scripts/featured-brands.js';
import {BRAND_SNAPSHOT_CONFIGS} from '../scripts/brand-snapshot-configs.js';
import {paymentMethodLabel} from '../scripts/payment-method-labels.js';
import {BRAND_HOMEPAGE_SCREENSHOTS} from '../scripts/brand-homepage-screenshots.js';
import {BRAND_NEW_GAMES} from '../scripts/brand-new-games.js';
import {tigerwin8Copy} from './tigerwin8-sg-review-copy.mjs';
import {tigerwin8MyCopy} from './tigerwin8-my-review-copy.mjs';
import {escapeReview as esc} from './brand-review-template.mjs';
for (const [market, copy, offer, otherOffer, payments] of [
 ['sg',tigerwin8Copy,'129533','129532',['paynow','surepay','bitcoin','tether','skrill']],
 ['my',tigerwin8MyCopy,'129532','129533',['duitnow','surepay','touchngo','banktransfer','bitcoin','tether']],
]) {
const slug='tigerwin8-'+market;
const [brand]=BRANDS.filter(b=>b.urlDetail==='brands/'+slug+'.html');
test('TigerWin8 '+market+' uses complete market-specific assets',()=>{
 const folder=market==='my'?'tigerwin8-my':'tigerwin8';
 const screenshot=BRAND_HOMEPAGE_SCREENSHOTS[slug];
 assert.ok(screenshot.includes('/spincresta/brands/'+folder+'/main-page/'));
 assert.doesNotMatch(screenshot,/c_crop/);
 assert.equal(BRAND_NEW_GAMES[slug].length,6);
 for(const game of BRAND_NEW_GAMES[slug]) assert.ok(game.image.includes('/spincresta/brands/'+folder+'/new-games/'));
});
test('TigerWin8 '+market+' registry and snapshot',()=>{
 assert.equal(BRANDS.filter(b=>b.urlDetail===brand.urlDetail).length,1);
 assert.deepEqual(brand.countries,[market.toUpperCase()]);
 assert.deepEqual(brand.payments,payments);
 for(const [method,label] of [['paynow','PayNow'],['surepay','SurePay'],['duitnow','DuitNow'],['touchngo',"Touch 'n Go"]]){
   assert.match(read('icons/payments/'+method+'.svg','utf8'),/<svg\b/);
   assert.equal(paymentMethodLabel(method),label);
 }
 assert.equal(brand.urlCasino,'https://armadaapp.media-412.com/click?pid=3862&offer_id='+offer);
 assert.deepEqual(BRAND_SNAPSHOT_CONFIGS[slug].tabs.map(t=>t.label),['Games','Live games','Betting']);
 for(const tab of BRAND_SNAPSHOT_CONFIGS[slug].tabs) {
   assert.ok(tab.available.length&&tab.unavailable.length);
   assert.ok(tab.unavailable.every(x=>!tab.available.includes(x)));
 }
 for(const country of COUNTRIES) assert.equal(getCountryCardBrands(BRANDS,country.code).includes(brand),country.code===market);
});
const sitemap=read('sitemap.xml','utf8');
for(const [lang,c] of Object.entries(copy))test('TigerWin8 '+market+' '+lang+': review, schema, links and scope',()=>{
 const prefix=lang==='en'?'/':'/'+lang+'/', route=prefix+'brands/'+slug+'/', canonical='https://spincresta.com'+route;
 const html=read('.'+route+'index.html','utf8');
 assert.ok(html.includes('data-brand="'+slug+'"'));
 assert.doesNotMatch(html,/data-review-market-(?:label|name)=/);
 const reference=read('.'+prefix+'brands/longfu88/index.html','utf8').match(/<h1[^>]*>([^<]+)<\/h1>/)[1].replace('Longfu88',brand.name);
 assert.ok(html.includes('<h1>'+esc(reference)+'</h1>'));
 assert.ok(html.includes('<title>'+esc(c[0])+'</title>'));
 for(const method of brand.payments) assert.match(html,new RegExp('/icons/payments/'+method+'\\.svg"'));
 assert.match(html,/class="brand-payments" data-review-section="methods"/);
 assert.equal(html.match(/name="description"\s+content="([^"]+)"/)?.[1],esc(c[1]));
 assert.ok(html.includes('rel="canonical" href="'+canonical+'"'));
 assert.equal((html.match(/<link rel="alternate" hreflang=/g)||[]).length,11);
 assert.equal(sitemap.split('<loc>'+canonical+'</loc>').length-1,1);
 assert.ok(!html.includes('offer_id='+otherOffer));
 assert.doesNotMatch(html,/href="https?:\/\/(?:www\.)?tigerwin8\.net|\bmafia\b|\bundefined\b/i);
 const parts=[...html.match(/<main class="content-review">([\s\S]*?)<\/main>/)[1].matchAll(/data-review-section="([^"]+)"/g)].map(m=>m[1]);
 assert.deepEqual(parts,['summary','bonuses','bonus-terms','games','sports','rewards','cashier','trust','providers','pros','suitability','faq']);
 assert.match(html,/data-review-section="sports" data-review-details/);
 assert.doesNotMatch(html,/data-review-fact-(?:label|value)=/);
 for(const kind of ['pros','cons'])assert.equal(html.match(new RegExp('is-'+kind+'-card">([\\s\\S]*?)</div>'))[1].match(/<span>/g).length,3);
 assert.equal((html.match(/class="brand-new-game-card"/g)||[]).length,6);
 assert.ok(html.includes('property="og:image" content="'+BRAND_HOMEPAGE_SCREENSHOTS[slug]+'"'));
 for(const game of BRAND_NEW_GAMES[slug]) assert.ok(html.includes(game.image));
 if(market==='my') assert.doesNotMatch(html,/\/spincresta\/brands\/tigerwin8\/(?:main-page|new-games)\//);
 const links=[...html.matchAll(/<a\b[^>]*href="([^"]+)"[^>]*\bsponsored\b/g)].map(m=>m[1]);
 assert.deepEqual(links,Array(7).fill(esc(brand.urlCasino)));
 const graph=JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])['@graph'];
 assert.equal(graph.find(n=>n['@type']==='WebPage').url,canonical);
 const faq=graph.find(n=>n['@type']==='FAQPage').mainEntity;
 assert.equal(faq.length,8);
 for(const q of faq)assert.ok(html.includes('<h3>'+esc(q.name)+'</h3><p>'+esc(q.acceptedAnswer.text)+'</p>'));
 for(const country of COUNTRIES){
   const dir=read('.'+prefix+'online-casinos/'+country.slug+'/index.html','utf8').match(/<details class="country-review-directory">[\s\S]*?<\/details>/)?.[0]||'';
   assert.equal(dir.includes('href="'+route+'"'),country.code===market,country.code);
 }
 const listing=read('.'+prefix+'casinos-and-betting/index.html','utf8').match(new RegExp('<article class="casino-list-row" data-type="casino-betting" data-brand-slug="'+slug+'">[\\s\\S]*?<\\/article>'))?.[0];
 assert.ok(listing?.includes(esc(brand.urlCasino)));
});
}
