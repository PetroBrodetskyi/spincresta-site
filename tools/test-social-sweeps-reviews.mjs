import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { BRANDS } from '../scripts/brands.js';
import { BRAND_NEW_GAMES } from '../scripts/brand-new-games.js';
import { escapeReview as esc } from './brand-review-template.mjs';
import { socialSweepsCopy } from './social-sweeps-review-copy.mjs';

const read = file => readFileSync(file, 'utf8');
const sitemap = read('sitemap.xml');
for (const [slug, name, offerId, count] of [['chanced','Chanced','121245',6],['punt','Punt.com','121246',5]]) {
  const brand = BRANDS.find(b=>b.urlDetail===`brands/${slug}.html`);
  assert.equal(brand.name,name);
  assert.deepEqual(brand.countries,['US']);
  assert.equal(brand.bonus,socialSweepsCopy.en.bonus);
  assert.equal(brand.urlCasino,`https://armadaapp.media-412.com/click?pid=3862&offer_id=${offerId}`);
  assert.ok(existsSync(brand.image));
  assert.equal(new Set(BRAND_NEW_GAMES[slug].map(g=>g.name)).size,count);
  for (const [locale,c] of Object.entries(socialSweepsCopy)) {
    test(`${name} ${locale}: localized offer, official game art, paid links and FAQ parity`, async () => {
      const base = locale==='en'?'':locale+'/';
      const route = `/${base}brands/${slug}/`;
      const page = read(`.${route}index.html`);
      assert.match(page,/<meta name="robots" content="index, follow"/);
      assert.equal((page.match(/<h1>/g)||[]).length,1);
      assert.ok(page.includes(`<link rel="canonical" href="https://spincresta.com${route}"`));
      assert.ok(page.includes(esc(c.bonus)));
      assert.ok(page.includes(esc(c.eligibility)));
      assert.ok(page.includes(esc(c.payments)));
      assert.match(page,/<div class="brand-countries"/);
      assert.match(page,/<section class="brand-new-games-panel"/);
      assert.ok(page.includes(`src="/${brand.image}"`));
      assert.ok(!/Punt Casino|Aviamasters|offer_id=124859|href="https?:\/\/(?:www\.)?(?:punt|chanced)\.com\//i.test(page));
      for (const game of BRAND_NEW_GAMES[slug]) {
        assert.ok(page.includes(`src="${esc(game.image)}"`) && page.includes(`<span>${esc(game.name)}</span>`));
      }
      const pageLinks=[...page.matchAll(/href="(https:\/\/armadaapp\.media-412\.com\/click\?[^"]+)"/g)];
      assert.ok(pageLinks.length>=count+1);
      assert.ok(pageLinks.every(m=>m[1]===esc(brand.urlCasino)));
      const graph=JSON.parse(page.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])['@graph'];
      const faq=graph.find(n=>n['@type']==='FAQPage').mainEntity;
      assert.deepEqual(faq.map(q=>q.name),c.questions);
      for(const q of faq)assert.ok(page.includes(`<h3>${esc(q.name)}</h3><p>${esc(q.acceptedAnswer.text)}</p>`));
      assert.ok(sitemap.includes(`<loc>https://spincresta.com${route}</loc>`));
      assert.ok(read(base+'casinos-and-betting/index.html').includes(esc(c.bonus)));
      assert.ok(read(base+'online-casinos/united-states/index.html').includes(`href="${route}">${name}</a>`));
      if(locale!=='en')assert.equal((await import(`../scripts/brand-bonus-translations/${locale}.js`)).default[brand.bonus],c.bonus);
    });
  }
}
