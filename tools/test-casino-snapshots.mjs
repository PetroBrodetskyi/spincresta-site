import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { BRANDS } from '../scripts/brands.js';
import { BRAND_SNAPSHOT_CONFIGS } from '../scripts/brand-snapshot-configs.js';
import { resolveBrandSnapshotKey } from '../scripts/pages/brand.js';
import { homeLanguagePaths } from './sync-home-language-switcher.mjs';

const reviews = {
  buzzluck: ['Blackjack', 'Roulette', 'Video poker', 'Jackpot games'],
  highnooncasino: ['Baccarat', 'Keno', 'Scratch cards', 'Video poker'],
  manhattanslots: ['Blackjack', 'Baccarat', 'Keno', 'Jackpot games'],
  ripper: ['Slots', 'Roulette', 'Scratch cards', 'Crash games'],
};

for (const [slug, categories] of Object.entries(reviews)) {
  test(`${slug}: localized reviews resolve a games-only snapshot with distinct status counts`, () => {
    const brand = BRANDS.find(item => item.urlDetail === `brands/${slug}.html`);
    assert.ok(brand);
    const config = BRAND_SNAPSHOT_CONFIGS[slug];
    assert.ok(config?.gamesOnly);
    assert.deepEqual(config.tabs.map(tab => tab.label), ['Games']);
    const [{ available, unavailable }] = config.tabs;
    for (const name of categories) assert.ok(available.includes(name), name);
    assert.ok(unavailable.length > 0);
    assert.equal(new Set([...available, ...unavailable]).size, available.length + unavailable.length);

    for (const [locale, prefix] of homeLanguagePaths) {
      const file = new URL(`..${prefix}brands/${slug}/index.html`, import.meta.url);
      const html = readFileSync(file, 'utf8');
      const key = html.match(/<body\b[^>]*data-brand="([^"]+)"/)?.[1];
      assert.equal(resolveBrandSnapshotKey(BRAND_SNAPSHOT_CONFIGS, brand, key), slug, locale);
      assert.match(html, /<meta name="brand-snapshot-intro" content="[^"]+"/, locale);
      assert.match(html, /<main class="content-review">/, locale);
      if (locale !== 'en') assert.ok(config.labels[locale]['Not surfaced:'], locale);
    }
  });
}
