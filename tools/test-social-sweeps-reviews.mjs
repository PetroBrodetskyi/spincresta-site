import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { BRANDS } from '../scripts/brands.js';
import { BRAND_NEW_GAMES } from '../scripts/brand-new-games.js';
import { getReviewProviders } from '../scripts/brand-review-providers.js';
import { BRAND_SNAPSHOT_CONFIGS } from '../scripts/brand-snapshot-configs.js';
import { resolveBrandSnapshotKey } from '../scripts/pages/brand.js';
import { escapeReview as esc } from './brand-review-template.mjs';
import { socialSweepsCopy } from './social-sweeps-review-copy.mjs';
import { socialSweepsDetails, socialSweepsPlaythrough } from './social-sweeps-review-details.mjs';

const read = file => readFileSync(file, 'utf8');
const sitemap = read('sitemap.xml');
test('snapshot resolves by review URL even when the display name changes', () => {
  const key = resolveBrandSnapshotKey;
  assert.equal(key(BRAND_SNAPSHOT_CONFIGS, {urlDetail:'brands/punt.html'}, 'Punt.com'), 'punt');
  assert.equal(key(BRAND_SNAPSHOT_CONFIGS, {urlDetail:'brands/chanced.html'}, 'Chanced'), 'chanced');
  assert.equal(key(BRAND_SNAPSHOT_CONFIGS, undefined, 'Chanced'), 'chanced');
  assert.equal(key(BRAND_SNAPSHOT_CONFIGS, undefined, 'constructor'), null);
});
for (const [slug, name, offerId, providerCount] of [['chanced','Chanced','121245',31],['punt','Punt.com','121246',30]]) {
  const count = 6;
  const brand = BRANDS.find(b=>b.urlDetail===`brands/${slug}.html`);
  assert.equal(brand.name,name);
  assert.deepEqual(brand.countries,['US']);
  assert.equal(brand.bonus,socialSweepsCopy.en.bonus);
  assert.equal(brand.urlCasino,`https://armadaapp.media-412.com/click?pid=3862&offer_id=${offerId}`);
  assert.ok(existsSync(brand.image));
  assert.deepEqual(brand.payments,['visa','mastercard','discover']);
  assert.equal(new Set(BRAND_NEW_GAMES[slug].map(g=>g.name)).size,count);
  assert.equal(getReviewProviders(slug).length,providerCount);
  const live=BRAND_SNAPSHOT_CONFIGS[slug].tabs.find(tab=>tab.available.includes('Live blackjack'));
  assert.ok(live?.available.includes('Live roulette') && live?.available.includes('Live poker'));
  assert.equal(BRAND_SNAPSHOT_CONFIGS[slug].gamesOnly,true);
  for (const game of BRAND_NEW_GAMES[slug]) {
    if(game.image.startsWith('/'))assert.ok(existsSync('.'+game.image));
  }
  if(slug==='punt') {
    assert.ok(BRAND_NEW_GAMES.punt.every(g=>!g.name.startsWith('MLK')));
    assert.ok(BRAND_NEW_GAMES.punt.find(g=>g.name==='Mystic Match').image.includes('/punt/new-games/'));
  }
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
      const rule=socialSweepsPlaythrough[locale][slug==='chanced'?0:1];
      assert.ok(page.includes(esc(rule)));
      assert.match(page,/Crazy Time A, Monopoly Roulette, EZ Baccarat, Gravity Poker/);
      assert.match(page,/<div class="brand-countries"/);
      assert.match(page,/<section class="brand-new-games-panel"/);
      assert.match(page,/src="\/icons\/payments\/discover\.svg" alt="Discover" title="Discover"/);
      assert.doesNotMatch(page,/americanexpress|American Express/);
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
      assert.deepEqual(faq.map(q=>q.name),[...c.questions,...socialSweepsDetails[locale].questions]);
      assert.equal(faq.length,9);
      for(const q of faq)assert.ok(page.includes(`<h3>${esc(q.name)}</h3><p>${esc(q.acceptedAnswer.text)}</p>`));
      const sectionNames = [...page.matchAll(/<section\b[^>]*data-review-section="([^"]+)"/g)].map(([,id])=>id);
      assert.deepEqual(sectionNames,['summary','bonuses','bonus-terms','games','cashier','trust','providers','pros','suitability','faq']);
      const fit=page.match(/<section\b[^>]*data-review-section="suitability"[\s\S]*?<\/section>/)[0];
      assert.equal((fit.match(/class="feature-card glass-card"/g)||[]).length,2);
      assert.ok(fit.includes(esc(socialSweepsDetails[locale].checklist)));
      const strip=page.match(/<ul\b[^>]*class="review-provider-strip"[\s\S]*?<\/ul>/)[0];
      assert.equal((strip.match(/<li>/g)||[]).length,providerCount);
      for (const [provider] of getReviewProviders(slug)) assert.ok(strip.includes(`<span>${esc(provider)}</span>`));
      assert.ok(sitemap.includes(`<loc>https://spincresta.com${route}</loc>`));
      assert.ok(read(base+'casinos-and-betting/index.html').includes(esc(c.bonus)));
      assert.ok(read(base+'game-providers/index.html').includes(`href="${route}"`));
      assert.ok(read(base+'online-casinos/united-states/index.html').includes(`href="${route}">${name}</a>`));
      if(locale!=='en')assert.equal((await import(`../scripts/brand-bonus-translations/${locale}.js`)).default[brand.bonus],c.bonus);
    });
  }
}
