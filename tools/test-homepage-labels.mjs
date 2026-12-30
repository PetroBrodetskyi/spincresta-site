import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { COUNTRIES } from '../scripts/countries.js';
import { HOME_LABELS, polishHomepageLabels } from './polish-homepage-labels.mjs';

const root = new URL('../', import.meta.url);
const attributes = html => [...html.matchAll(/\b(?:href|src|id|aria-label|aria-labelledby)="[^"]*"/g)].map(match => match[0]);

for (const [locale, copy] of Object.entries(HOME_LABELS)) {
  test(`${locale}: homepage uses direct headings without redundant eyebrows`, () => {
    const html = fs.readFileSync(new URL(locale === 'en' ? 'index.html' : `${locale}/index.html`, root), 'utf8');
    assert.equal(polishHomepageLabels(html, locale), html, 'published HTML matches the reviewed source');
    assert(!html.includes('class="home-section-kicker"'));
    for (const text of copy.slice(1)) assert(html.includes(`>${text}<`), `missing reviewed label: ${text}`);
    for (const id of ['recommended-brands', 'new-reviews-title', 'new-games-title', 'editorial-method-title']) {
      assert.equal([...html.matchAll(new RegExp(`id="${id}"`, 'g'))].length, 1);
    }

    const fixture = html.replace('<h2 id="new-reviews-title">', '<span class="home-section-kicker">RECENTLY ADDED TO SPINCRESTA</span><h2 id="new-reviews-title">');
    const polished = polishHomepageLabels(fixture, locale);
    assert(!polished.includes('class="home-section-kicker"'));
    assert.deepEqual(attributes(polished), attributes(fixture), 'links, assets and anchors stay intact');
    assert.equal(polished.match(/<h1\b[^>]*>[\s\S]*?<\/h1>/)[0], fixture.match(/<h1\b[^>]*>[\s\S]*?<\/h1>/)[0]);
    assert.equal(polishHomepageLabels(polished, locale), polished, 'the copy pass is idempotent');
  });

  test(`${locale}: the homepage country cloud replaces the video and exposes localized links without JS`, () => {
    const prefix = locale === 'en' ? '' : `${locale}/`;
    const html = fs.readFileSync(new URL(`${prefix}index.html`, root), 'utf8');
    const hero = html.match(/<section class="home-country-hero container"[^>]*>([\s\S]*?)<\/section>/)?.[1];
    assert.ok(hero, 'homepage country hero is present');
    assert.match(hero, /<h1 id="home-country-title">[^<]+<\/h1>/);
    assert.match(hero, /<nav class="home-country-directory" aria-label="[^"]+">/);
    assert.equal([...html.matchAll(/class="countries-cloud"/g)].length, 1, 'country links are not duplicated at the bottom');
    assert.doesNotMatch(html, /home-video-hero|home-hero_d0lzo1/);
    assert.doesNotMatch(hero, /href="#recommended-brands"/);
    assert.ok(!hero.includes(`href="/${prefix}top-casinos/"`), 'no duplicate rankings button above the country list');
    const recommendations = html.match(/<section[^>]*id="recommended-brands"[^>]*>[\s\S]*?<\/section>/)?.[0];
    assert.doesNotMatch(recommendations, /home-section-cta/);
    assert.equal(recommendations.split(`href="/${prefix}top-casinos/"`).length - 1, 2, 'desktop and mobile rankings links');
    assert.match(recommendations, /class="home-market-bar home-brand-toolbar"[\s\S]*?class="home-brand-view-all"[^>]*>[\s\S]*?id="home-brand-carousel"[\s\S]*?class="home-market-catalog-footer home-market-catalog-footer--mobile-default"/);
    assert.doesNotMatch(html, /home-casino-gallery|casino-gallery-title/);
    assert.doesNotMatch(html, /class="home-stats"|id="site(?:Country|Brand)Count"/);
    assert.match(html, /<\/nav>\s*<\/section>\s*<div class="content-area container">\s*<section class="home-showcase-section home-recommendations" id="recommended-brands" aria-label="[^"]+">\s*<div class="home-market-bar home-brand-toolbar">/);
    assert.ok(html.includes(`id="recommended-brands" aria-label="${copy[0]}"`));
    const hrefs = [...hero.matchAll(/class="country-link" href="([^"]+)"/g)].map(([, href]) => href);
    assert.deepEqual(hrefs, COUNTRIES.map(country => `/${prefix}online-casinos/${country.slug}/`));
    for (const href of hrefs) assert.ok(fs.existsSync(new URL(`.${href}index.html`, root)), href);
  });
}

test('homepage copy pass cannot edit other pages or unknown locales', () => {
  const html = fs.readFileSync(new URL('index.html', root), 'utf8');
  assert.throws(() => polishHomepageLabels(html, 'unknown'), /Unsupported/);
  assert.throws(() => polishHomepageLabels(html.replace('class="home-page"', 'class="home-page" data-page="about"'), 'en'), /Expected the homepage/);
});

test('all homepage methodology cards use the same four decorative icons after regeneration', () => {
  const sprite = fs.readFileSync(new URL('icons/ui/review-method.svg', root), 'utf8');
  const symbols = [...sprite.matchAll(/<symbol id="([^"]+)"/g)].map(([, id]) => id);
  const methodology = ['safety', 'bonus', 'payments', 'games'];
  assert.ok(methodology.every(icon => symbols.includes(icon)));
  for (const locale of Object.keys(HOME_LABELS)) {
    const html = fs.readFileSync(new URL(locale === 'en' ? 'index.html' : `${locale}/index.html`, root), 'utf8');
    const section = html.match(/<section class="home-showcase-section home-editorial-method"[^>]*>[\s\S]*?<\/section>/)[0];
    const icons = /<svg class="home-method-icon"[^>]*aria-hidden="true"[^>]*><use href="\/icons\/ui\/review-method\.svg\?v=[^"#]+#([^"]+)"><\/use><\/svg>/g;
    assert.deepEqual([...section.matchAll(icons)].map(([, id]) => id), methodology, locale);
    let number = 0;
    const original = section.replace(icons, () => `<span>0${++number}</span>`);
    assert.equal(polishHomepageLabels(html.replace(section, original), locale), html, locale);
  }
});

test('homepage method resources are contextually linked inside the four cards without a header paragraph', () => {
  for (const locale of Object.keys(HOME_LABELS)) {
    const prefix = locale === 'en' ? '/' : `/${locale}/`;
    const html = fs.readFileSync(new URL(`.${prefix}index.html`, root), 'utf8');
    const section = html.match(/<section class="home-showcase-section home-editorial-method"[^>]*>[\s\S]*?<\/section>/)[0];
    const heading = section.split('<div class="home-method-grid">')[0];
    assert.doesNotMatch(heading, /<p>|<a\b/, locale);
    const cards = [...section.matchAll(/<article>([\s\S]*?)<\/article>/g)].map(match => match[1]);
    assert.equal(cards.length, 4);
    assert.ok(cards[0].includes(`href="${prefix}online-casinos/"`), locale);
    assert.ok(cards[1].includes(`href="${prefix}blog/how-to-choose-an-online-casino/"`), locale);
    assert.ok(cards.every(card => card.includes('<p>') && card.match(/<p>([\s\S]*?)<\/p>/)[1].length > 115), locale);
    assert.ok(fs.existsSync(new URL(`.${prefix}online-casinos/index.html`, root)));
    assert.ok(fs.existsSync(new URL(`.${prefix}blog/how-to-choose-an-online-casino/index.html`, root)));
    const legacy = section.replace('</h2></div>', '</h2></div><p>Old generic resource introduction.</p>');
    assert.equal(polishHomepageLabels(html.replace(section, legacy), locale), html, locale);
  }
});

test('homepage copy pass removes the old stats block after regeneration', () => {
  const html = fs.readFileSync(new URL('index.html', root), 'utf8');
  const fixture = html.replace('      <div class="content-area container">\n',
    '      <div class="content-area container">\n        <section class="home-stats" aria-label="Coverage"><span id="siteCountryCount">0</span></section>\n\n');
  assert.notEqual(fixture, html);
  assert.equal(polishHomepageLabels(fixture, 'en'), html);
});

test('homepage copy pass removes the recommendation introduction without touching the cards or other headings', () => {
  const html = fs.readFileSync(new URL('index.html', root), 'utf8');
  const fixture = html.replace('id="recommended-brands" aria-label="Casino recommendations">\n',
    'id="recommended-brands">\n          <div class="home-showcase-heading"><div><h2>Compare online casinos</h2></div><p>Legacy introduction.</p></div>\n\n');
  assert.notEqual(fixture, html);
  assert.equal(polishHomepageLabels(fixture, 'en'), html);
});

test('regeneration replaces the old rankings banner with the final carousel controls', () => {
  const html = fs.readFileSync(new URL('index.html', root), 'utf8');
  const legacy = html.replace(/<div class="home-market-bar home-brand-toolbar">[\s\S]*?(?=\n        <\/section>)/,
    '<div class="casino-grid home-featured-casino-grid home-recommendation-grid"></div>' +
    '<div class="home-section-cta"><a href="/top-casinos/">Show top casinos</a></div>');
  assert.notEqual(legacy, html);
  assert.equal(polishHomepageLabels(legacy, 'en'), html);
});

test('homepage copy pass removes the redundant recommendation shortcut but keeps the rankings link', () => {
  const html = fs.readFileSync(new URL('index.html', root), 'utf8');
  const fixture = html.replace('</h1>\n        </div>\n        <nav class="home-country-directory"',
    '</h1>\n          <div class="home-country-hero-actions">\n            <a class="home-primary-action" href="#recommended-brands">Explore our recommendations</a>\n            <a class="home-secondary-action" href="/top-casinos/">View all casino rankings</a>\n          </div>\n        </div>\n        <nav class="home-country-directory"');
  assert.notEqual(fixture, html);
  assert.equal(polishHomepageLabels(fixture, 'en'), html);
});
