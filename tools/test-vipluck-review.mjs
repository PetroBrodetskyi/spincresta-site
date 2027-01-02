import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { BRANDS } from '../scripts/brands.js';
import { COUNTRIES } from '../scripts/countries.js';
import { BRAND_HOMEPAGE_SCREENSHOTS } from '../scripts/brand-homepage-screenshots.js';
import { BRAND_NEW_GAMES } from '../scripts/brand-new-games.js';
import { BRAND_SNAPSHOT_CONFIGS } from '../scripts/brand-snapshot-configs.js';
import { getReviewProviders } from '../scripts/brand-review-providers.js';
import { getCountryCardBrands } from '../scripts/featured-brands.js';
import { escapeReview as esc } from './brand-review-template.mjs';
import { locales } from './jackspay-review-copy.mjs';
import { vipluckCopy } from './vipluck-review-copy.mjs';

const brand=BRANDS.find(b=>b.urlDetail==='brands/vipluck.html');
const image=BRAND_HOMEPAGE_SCREENSHOTS.vipluck, games=BRAND_NEW_GAMES.vipluck;
const prefix=lang=>lang==='en'?'/':`/${lang}/`;
const route=lang=>prefix(lang)+'brands/vipluck/';
const read=url=>readFileSync('.'+url+'index.html','utf8');
const tracker=esc(brand.urlCasino);
const markets=['AU','AT','BE','CA','HR','CZ','DE','HU','IE','IT','NZ','PL','ES','SK','DK','FR','PT'];

test('VIPLuck retains every supplied GEO and the original supplied assets, tracking link and payments',()=>{
  assert.deepEqual(brand.countries,markets);
  assert.equal(brand.urlCasino,'https://armadaapp.media-412.com/click?pid=3862&offer_id=124860');
  assert.equal(brand.bonus,vipluckCopy.en[0][3]);
  assert.equal(brand.reviewUpdatedAt,'2027-01-02');
  assert.ok(brand.hasDetailPage&&existsSync(brand.image));
  assert.equal(brand.bgColor,'#FFFFFF');
  assert.deepEqual(brand.payments,['visa','mastercard','banktransfer']);
  assert.match(image,/\/vipluck\/main-page\/vipluck-page_wjs6le\.webp$/);
  assert.deepEqual(games.map(g=>g.name),['Sweet Bonanza Xmas 2500','Xmas Guardians Megaways','Prestige Crown','Sticky Lips','Thunder Crown','Mr Bells 40']);
  assert.ok(games.every(g=>g.image.includes('/vipluck/new-games/')));
  assert.ok(getReviewProviders('vipluck').length>=80);
  const tabs=BRAND_SNAPSHOT_CONFIGS.vipluck.tabs;
  assert.deepEqual(tabs.map(t=>t.label),['Games','Live games','Betting']);
  assert.ok(tabs[0].available.includes('Live games')&&tabs[1].available.includes('Live roulette')&&tabs[2].available.includes('Tennis'));
  for(const c of COUNTRIES) assert.equal(getCountryCardBrands(BRANDS,c.code).includes(brand),markets.includes(c.code.toUpperCase()),c.code);
});

for (const lang of locales) test(`VIPLuck ${lang}: standard review, terms, localized SEO and country directory`,()=>{
  const html=read(route(lang));
  const [[title,h1,description,bonus],intro]=vipluckCopy[lang];
  assert.ok(html.includes(`<title>${esc(title)}</title>`));
  assert.ok(html.includes(`<h1>${esc(h1)}</h1>`));
  assert.ok(html.includes(`name="brand-snapshot-intro" content="${esc(intro)}"`));
  assert.ok(html.includes(`<img src="${image}" alt="" width="1512" height="741"`));
  assert.doesNotMatch(html,/spinko-2|href="https?:\/\/[^"/]*vipluck(?:1)?\.com/i);
  const links=[...html.matchAll(/href="([^"]*armadaapp\.media-412\.com[^"]*)"/g)].map(m=>m[1]);
  assert.ok(links.length>=7&&links.every(link=>link===tracker));
  const countries=html.match(/<div class="countries-container" id="brand-countries">[\s\S]*?<\/div>/)?.[0];
  assert.equal([...countries.matchAll(/class="flag-container(?: brand-country-market)?"/g)].length,17);
  assert.equal([...countries.matchAll(/<a class="flag-container"/g)].length,17);
  assert.match(html,/data-review-section="methods"/);
  assert.deepEqual([...html.matchAll(/<section\b[^>]*data-review-section="([^"]+)"/g)].map(m=>m[1]),['summary','bonuses','bonus-terms','games','sports','rewards','cashier','trust','providers','pros','suitability','faq']);
  assert.match(html,/data-review-section="sports" data-review-details/);
  assert.ok(html.indexOf('class="brand-new-games-panel"')<html.indexOf('id="brand-why-section"'));
  for(const g of games) assert.ok(html.includes(g.image)&&html.includes(esc(g.name)));
  const terms=html.match(/id="vipluck-bonus-terms"[\s\S]*?<\/section>/)[0];
  assert.match(terms,/35/); assert.match(terms,/40/); assert.match(terms,/5/); assert.match(terms,/Volt/);
  const graph=JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])['@graph'];
  const page=graph.find(n=>n['@type']==='WebPage');
  assert.deepEqual([page.name,page.description,page.url,page.image,page.dateModified],[title,description,'https://spincresta.com'+route(lang),image,brand.reviewUpdatedAt]);
  assert.equal(graph.find(n=>n['@type']==='FAQPage').mainEntity.length,10);
  assert.ok(html.includes(esc(bonus))&&html.includes('Spinstack Solutions S.R.L.')&&html.includes('Tobique Gaming Commission'));
  const directory=read(prefix(lang)+'casinos-and-betting/');
  const row=[...directory.matchAll(/<article class="casino-list-row"[^>]*>[\s\S]*?<\/article>/g)].map(x=>x[0]).find(x=>x.includes(`href="${route(lang)}"`));
  assert.ok(row&&row.includes(tracker)&&row.includes(esc(bonus)));
  for(const {code,slug} of COUNTRIES){
    const country=read(prefix(lang)+'online-casinos/'+slug+'/');
    const staticLinks=country.match(/<details class="country-review-directory">[\s\S]*?<\/details>/)?.[0]||'';
    assert.equal(staticLinks.includes(`href="${route(lang)}"`),markets.includes(code.toUpperCase()),code);
  }
});
