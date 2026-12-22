import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { matteCss, stripDecorativeLabels } from './polish-site-presentation.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const css = ['core', 'pages', 'blog'].map(name => fs.readFileSync(path.join(root, 'styles', `${name}.css`), 'utf8'));

test('remove decorative labels, not headings, facts or controls', () => {
  const kept = '<h1>Casino review</h1><h2>New games</h2><p>35x wagering</p><a href="/about/">About</a>' +
    '<span class="section-kicker" role="status">Loading</span><p class="eyebrow" id="anchor">Target</p>';
  const input = '<span class="home-section-kicker">LATEST RELEASES</span>' +
    '<p class="author-kicker">EDITORIAL TEAM</p><span class="brand-quick-facts__heading">At a glance</span>' + kept;
  assert.equal(stripDecorativeLabels(input), kept);
  assert.equal(stripDecorativeLabels('  <span class="blog-kicker">Blog</span>\n<h2>Articles</h2>'), '<h2>Articles</h2>');
  assert.equal(stripDecorativeLabels(kept), kept);
});

test('CSS polishing retains image blur, icons, counters and structural borders', () => {
  const before = '.title::before {content:"AVAILABILITY";} .hero::before {content:"";filter:blur(24px);background-image:var(--brand-showcase-image);}' +
    '.arrow::after {content:"\\2192";} .step::before {content:counter(step);} table {border-left:1px solid var(--surface-border);}' +
    '.panel {backdrop-filter:blur(16px);box-shadow:inset 0 1px 0 #fff,0 4px 12px rgba(0,0,0,.2);}';
  const after = matteCss(before);
  assert.match(after, /content: none/);
  assert.match(after, /filter:blur\(24px\)/);
  assert.match(after, /background-image:var\(--brand-showcase-image\)/);
  assert.match(after, /content:"\\2192"/);
  assert.match(after, /content:counter\(step\)/);
  assert.match(after, /border-left:1px solid var\(--surface-border\)/);
  assert.match(after, /backdrop-filter:none/);
  assert.doesNotMatch(after, /inset 0/);
  assert.match(after, /0 4px 12px rgba/);
  assert.equal(matteCss(after), after);
});

test('remove fixed-height and responsive vertical accents, not decorative bullets', () => {
  for (const height of ['62px', 'clamp(54px, 4vw, 68px)']) {
    const result = matteCss(`.intro::before {content:'';width:4px;height:${height};background:var(--section-accent);}`);
    assert.match(result, /content: none/);
  }
  assert.match(matteCss(".bullet::before {content:'';width:6px;height:6px;background:var(--section-accent);}"), /content:''/);
});

test('all published pages and source templates remain free of decorative labels', () => {
  const visit = directory => {
    for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
      if (entry.name.startsWith('.') || ['node_modules', 'tmp', 'research'].includes(entry.name)) continue;
      const file = path.join(directory, entry.name);
      if (entry.isDirectory()) visit(file);
      else if (entry.name === 'index.html' || file.startsWith(path.join(root, 'scripts') + path.sep) && entry.name.endsWith('.js') || /^tools\/(?:build-|redesign-|generate-).*\.mjs$/.test(path.relative(root, file))) {
        const source = fs.readFileSync(file, 'utf8');
        assert.equal(stripDecorativeLabels(source), source, path.relative(root, file));
      }
    }
  };
  visit(root);
});

test('all shared UI CSS stays matte after regeneration', () => {
  for (const source of css) {
    assert.equal(matteCss(source), source);
    const filters = [...source.matchAll(/(?:-webkit-)?backdrop-filter:\s*([^;]+);/g)];
    assert(filters.every(match => match[1].trim() === 'none'));
  }
  for (const name of ['surface-graphite-gradient', 'surface-graphite-gradient-hover', 'sticker-bg', 'sticker-bg-hover']) {
    for (const [, value] of css[0].matchAll(new RegExp(`--${name}:\\s*([^;]+);`, 'g'))) {
      assert.match(value.trim(), /^(?:#[\da-f]+|var\(--[\w-]+\))$/i, name);
    }
  }
  assert.doesNotMatch(css[1], /brand-showcase-image|\.brand-profile-showcase__media::before/);
  assert.match(css[1], /\.brand-profile-showcase__preview img\s*\{[^}]*object-fit: contain;/);
  assert.match(css[1], /\.game-art-backdrop::before\s*\{[^}]*background-image: var\(--game-art\);[^}]*filter: blur\(20px\)/);
});

test('published headers link directly to their localized homepage country cloud', () => {
  const locales = new Set(['de', 'es', 'it', 'pl', 'uk', 'pt', 'fr', 'hi', 'fi']);
  const visited = new Set();
  const visit = directory => {
    for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
      if (entry.name.startsWith('.') || ['node_modules', 'tmp', 'tools'].includes(entry.name)) continue;
      const file = path.join(directory, entry.name);
      if (entry.isDirectory()) visit(file);
      else if (entry.name === 'index.html') {
        const relative = path.relative(root, file);
        const locale = relative.split(path.sep)[0];
        const prefix = locales.has(locale) ? `/${locale}/` : '/';
        const html = fs.readFileSync(file, 'utf8');
        const header = html.match(/<header\b[^>]*class="header"[^>]*>[\s\S]*?<\/header>/)?.[0];
        if (!header) continue;
        assert.ok(header.includes(`class="nav-countries-link" href="${prefix}#home-country-title"`), relative);
        assert.doesNotMatch(header, /countriesDropdown|nav-dropdown/, relative);
        visited.add(prefix);
      }
    }
  };
  visit(root);
  assert.equal(visited.size, 10);
});

test('functional feedback rating label is a heading, not an eyebrow', () => {
  const feedback = fs.readFileSync(path.join(root, 'scripts/pages/brand-feedback.js'), 'utf8');
  assert.match(feedback, /<h3 id="brand-feedback-compose-title">[^\n]*\$\{[^}]*rateTitle[^}]*\}<\/h3>/);
  assert.match(feedback, /<fieldset[^>]*aria-labelledby="brand-feedback-compose-title"/);
  assert.doesNotMatch(feedback, /class="section-kicker"/);
});

test('actions and tabs share a rounded shape except for screenshot controls and account navigation', () => {
  const shared = fs.readFileSync(path.join(root, 'styles.css'), 'utf8');
  assert.match(shared, /--control-radius:\s*999px;/);
  const shapes = shared.match(/html:root body :is\(\s*button, [\s\S]*?\):not\(\.brand-why-media\):not\(:where\(\.account-menu > button\[role='tab'\]\)\) \{[^}]*\}/)?.[0];
  assert.ok(shapes, 'The shared palette must leave screenshot controls and account navigation unchanged.');
  for (const selector of ['.cta-primary', '.home-brand-view-all', '.home-brand-arrow', '.brand-favorite-button']) {
    assert.ok(shapes.includes(selector), selector);
  }
  assert.match(shapes, /border-radius:\s*var\(--control-radius\)\s*!important/);
});

test('primary buttons invert on dark surfaces and secondary buttons use the shared monochrome palette', () => {
  const shared = fs.readFileSync(path.join(root, 'styles.css'), 'utf8');
  assert.match(shared, /--control-primary-bg:\s*#000;\s*--control-primary-ink:\s*#fff;/);
  assert.match(shared, /--control-secondary-bg:\s*#fff;\s*--control-secondary-ink:\s*#111;/);
  assert.match(shared, /:where\(\.footer, \.home-new-games, \.home-editorial-method\)\s*\{[^}]*--control-primary-bg:\s*#fff;\s*--control-primary-ink:\s*#111;/);
  assert.match(shared, /background:\s*var\(--action-bg, var\(--button-bg, var\(--control-secondary-bg\)\)\)\s*!important/);
});

test('brand masthead reuses the actual review title, original CTA and optional preview', () => {
  const layout = fs.readFileSync(path.join(root, 'scripts/pages/brand-layout.js'), 'utf8');
  const masthead = layout.slice(layout.indexOf('const initBrandProfileShowcase'), layout.indexOf('const initRightRailContent'));
  assert.match(masthead, /if \(!logo \|\| !heading\) return/);
  assert.match(masthead, /title\.appendChild\(heading\)/);
  assert.match(masthead, /if \(ctaWrapper\) actions\.appendChild\(ctaWrapper\)/);
  assert.match(masthead, /if \(image\) \{\s*const figure = document\.createElement\('figure'\)/);
  assert.match(masthead, /figure\.appendChild\(image\);\s*bindImagePreview\(figure, image\);\s*showcase\.prepend\(figure\)/);
  assert.match(masthead, /actions\.prepend\(teaser\)/);
  assert.doesNotMatch(masthead, /brand-showcase-image|preview\.disabled/);
});

test('review identity overlaps only when the real screenshot is present', () => {
  assert.match(css[1], /\.brand-profile-showcase__preview \+ \.brand-profile-showcase__bar > \.brand-profile-showcase__identity\s*\{[^}]*margin-block-start:\s*calc\(-1 \*/);
  const layout = fs.readFileSync(path.join(root, 'scripts/pages/brand-layout.js'), 'utf8');
  assert.match(layout, /pageBrand\?\.notRecommended \|\| pageBrand\?\.temporarilyUnavailable \|\| pageBrand\?\.countryAvailabilityConfirmed === false\s*\? 0\s*: new Set\(pageBrand\?\.countries/);
});
