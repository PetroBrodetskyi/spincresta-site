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
import { sportunaCopy } from './sportuna-review-copy.mjs';

const brand=BRANDS.find(b=>b.urlDetail==='brands/sportuna.html');
const image=BRAND_HOMEPAGE_SCREENSHOTS.sportuna, games=BRAND_NEW_GAMES.sportuna;
const prefix=lang=>lang==='en'?'/':`/${lang}/`;
const route=lang=>prefix(lang)+'brands/sportuna/';
const read=url=>readFileSync('.'+url+'index.html','utf8');
const tracker=esc(brand.urlCasino);
const markets=['DE','IT','ES','PL','HU','NO','CH','AT','CA','NZ','AU','CZ','FI','IE','SK','SI','RS','BE','LU','LV','HR','AL','SA','AE','QA','KW'];

test('Sportuna uses supplied 26 markets, approved tracking link, real payment icons and original Cloudinary media',()=>{
  assert.deepEqual(brand.countries,markets);
  assert.equal(brand.urlCasino,'https://armadaapp.media-412.com/click?pid=3862&offer_id=124862');
  assert.equal(brand.bonus,sportunaCopy.en[0][3]);
  assert.equal(brand.reviewUpdatedAt,'2027-01-01');
  assert.ok(brand.hasDetailPage&&existsSync(brand.image));
  assert.equal(brand.bgColor,'#0A0912');
  assert.ok(brand.payments.length>=10&&brand.payments.every(m=>existsSync(`icons/payments/${m}.svg`)));
  assert.match(image,/\/sportuna\/main-page\/sportuna-page_ej7mbc\.webp$/);
  assert.equal(games.length,6);
  assert.ok(games.every(g=>Object.keys(g).join()==='name,image'&&g.image.includes('/sportuna/new-games/')));
  assert.ok(getReviewProviders('sportuna').length>=20);
  const tabs=BRAND_SNAPSHOT_CONFIGS.sportuna.tabs;
  assert.deepEqual(tabs.map(t=>t.label),['Games','Live games','Betting']);
  assert.ok(tabs[0].available.includes('Live games')&&tabs[1].available.includes('Live roulette'));
  assert.ok(tabs.every(t=>t.unavailable.every(item=>!t.available.includes(item))));
  assert.ok(tabs[0].unavailable.length && tabs[1].unavailable.length);
  assert.deepEqual(tabs[2].unavailable, []);
  assert.ok(tabs[2].available.includes('Horse racing') && tabs[2].available.includes('Greyhound racing'));
  for (const lang of locales.filter(lang=>lang!=='en')) {
    assert.ok(BRAND_SNAPSHOT_CONFIGS.sportuna.labels[lang]['Bonus buy']);
    assert.notEqual(BRAND_SNAPSHOT_CONFIGS.sportuna.labels[lang]['Bonus buy'],'Bonus buy');
  }
  for(const c of COUNTRIES) assert.equal(getCountryCardBrands(BRANDS,c.code).includes(brand),markets.includes(c.code.toUpperCase()),c.code);
});

for (const lang of locales) test(`Sportuna ${lang}: standard review, terms, localized SEO, correct market links`,()=>{
  const html=read(route(lang));
  const [[title,h1,description,bonus],intro]=sportunaCopy[lang];
  assert.ok(html.includes(`<title>${esc(title)}</title>`));
  assert.ok(html.includes(`<h1>${esc(h1)}</h1>`));
  assert.ok(html.includes(`name="brand-snapshot-intro" content="${esc(intro)}"`));
  assert.ok(html.includes(`<img src="${image}" alt="" width="1512" height="741"`));
  assert.doesNotMatch(html,/spinko-2|href="https?:\/\/[^"/]*sportuna(?:208073)?\.com/i);
  const links=[...html.matchAll(/href="([^"]*armadaapp\.media-412\.com[^"]*)"/g)].map(m=>m[1]);
  assert.ok(links.length>=7&&links.every(link=>link===tracker));
  const countries=html.match(/<div class="countries-container" id="brand-countries">[\s\S]*?<\/div>/)?.[0];
  assert.equal([...countries.matchAll(/class="flag-container(?: brand-country-market)?"/g)].length,26);
  assert.equal([...countries.matchAll(/class="flag-container brand-country-market"/g)].length,6);
  assert.equal([...countries.matchAll(/<a class="flag-container"/g)].length,20);
  assert.match(html,/data-review-section="methods"/);
  assert.deepEqual([...html.matchAll(/<section\b[^>]*data-review-section="([^"]+)"/g)].map(m=>m[1]),['summary','bonuses','bonus-terms','games','sports','rewards','cashier','trust','providers','pros','suitability','faq']);
  assert.match(html,/data-review-section="sports" data-review-details/);
  assert.ok(html.indexOf('class="brand-new-games-panel"')<html.indexOf('id="brand-why-section"'));
  for(const g of games) assert.ok(html.includes(g.image)&&html.includes(esc(g.name)));
  const terms=html.match(/id="sportuna-bonus-terms"[\s\S]*?<\/section>/)[0];
  assert.match(terms,/35/); assert.match(terms,/40/); assert.match(terms,/100/); assert.match(terms,/10/); assert.match(html,/250/);
  const graph=JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])['@graph'];
  const page=graph.find(n=>n['@type']==='WebPage');
  assert.deepEqual([page.name,page.description,page.url,page.image,page.dateModified],[title,description,'https://spincresta.com'+route(lang),image,brand.reviewUpdatedAt]);
  assert.equal(graph.find(n=>n['@type']==='FAQPage').mainEntity.length,10);
  assert.ok(html.includes(esc(bonus)));
  const directory=read(prefix(lang)+'casinos-and-betting/');
  const row=[...directory.matchAll(/<article class="casino-list-row"[^>]*>[\s\S]*?<\/article>/g)].map(x=>x[0]).find(x=>x.includes(`href="${route(lang)}"`));
  assert.ok(row&&row.includes(tracker)&&row.includes(esc(bonus)));
  for(const {code,slug} of COUNTRIES){
    const country=read(prefix(lang)+'online-casinos/'+slug+'/');
    const staticLinks=country.match(/<details class="country-review-directory">[\s\S]*?<\/details>/)?.[0]||'';
    assert.equal(staticLinks.includes(`href="${route(lang)}"`),markets.includes(code.toUpperCase()),code);
  }
});
