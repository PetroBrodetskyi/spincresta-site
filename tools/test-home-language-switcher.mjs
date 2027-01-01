import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';
import { homeLanguagePaths, HOME_PAGE_ASSET_VERSION, HEADER_STYLE_REVISION, syncHomeLanguageSwitcher } from './sync-home-language-switcher.mjs';
import { syncDefaultTheme } from './sync-default-theme.mjs';

test('all homepages expose canonical language links in the original HTML', () => {
  const sitemap = fs.readFileSync('sitemap.xml', 'utf8');
  for (const [locale, route] of homeLanguagePaths) {
    const file = `${route.slice(1)}index.html`;
    const html = fs.readFileSync(file, 'utf8');
    assert.equal(syncHomeLanguageSwitcher(html, locale), html, file);
    assert.equal(syncDefaultTheme(html), html, file);

    const menu = html.match(/<details class="language-switcher" data-static-language-switcher>[\s\S]+?<\/details>/g);
    assert.equal(menu?.length, 1, file);
    assert.ok(html.indexOf(menu[0]) < html.indexOf('</header>'), file);
    const options = [...menu[0].matchAll(/<a class="language-switcher-option" href="([^"]+)" lang="([^"]+)"([^>]*)>/g)];
    assert.equal(options.length, 10, file);
    for (const [, href, lang, attrs] of options) {
      assert.equal(href, homeLanguagePaths.get(lang), file);
      assert.ok(sitemap.includes(`<loc>https://spincresta.com${href}</loc>`), href);
      assert.equal(attrs.includes('aria-current="page"'), lang === locale, file);
      assert.match(attrs, /aria-label="[^"]+"/, file);
    }
    assert.equal(new Set(options.map(([, , lang]) => lang)).size, 10, file);
    assert.ok(html.includes(`src="/scripts/main.js?v=${HOME_PAGE_ASSET_VERSION}"`), file);
    assert.ok(html.includes(`href="/styles.css?v=${HOME_PAGE_ASSET_VERSION}${HEADER_STYLE_REVISION}"`), file);
  }
});

test('runtime enhances the existing menu without duplicating it or losing language preference', () => {
  let href = '/';
  const english = {
    getAttribute: name => name === 'lang' ? 'en' : href,
    setAttribute: (_, value) => { href = value; },
  };
  const handlers = {};
  const documentHandlers = {};
  const account = {};
  const switcher = {
    dataset: {},
    nextElementSibling: account,
    querySelectorAll: () => [english],
    addEventListener: (event, listener) => { handlers[event] = listener; },
    contains: () => false,
    removeAttribute: name => { assert.equal(name, 'open'); closeCount++; },
  };
  const appended = [];
  const persisted = [];
  let closeCount = 0;
  const header = {
    querySelector: selector => selector === '.language-switcher' ? switcher : account,
    append: element => appended.push(element),
  };
  const document = {
    querySelector: () => header,
    createElement: () => assert.fail('must reuse the existing switcher'),
    addEventListener: (event, listener) => { documentHandlers[event] = listener; },
  };
  const source = fs.readFileSync('scripts/main.js', 'utf8');
  const init = source.slice(source.indexOf('const getLocaleSwitchPath ='), source.indexOf('const renderPayments ='));
  vm.runInNewContext(`${init}\ninitLanguageSwitcher(); initLanguageSwitcher();`, {
    document,
    window: { location: { pathname: '/uk/', search: '?utm_source=example', hash: '#home-country-title' } },
    persistLanguage: locale => persisted.push(locale),
  });
  assert.equal(href, '/?utm_source=example#home-country-title');
  assert.deepEqual(appended, []);
  handlers.click({ target: { closest: () => english } });
  documentHandlers.click({ target: {} });
  assert.deepEqual(persisted, ['en']);
  assert.equal(closeCount, 2);
});

function enterPage({ pathname = '/', locale = 'en', stored = null, languages, language, blockedStorage = false, search = '', hash = '', englishReturn = false } = {}) {
  const source = fs.readFileSync('scripts/main.js', 'utf8');
  const constants = source.slice(source.indexOf('const LANGUAGE_STORAGE_KEY ='), source.indexOf('const BLOCKED_BRAND_ICON ='));
  const entry = source.slice(source.indexOf('const getStoredLanguage ='), source.indexOf('const GERMAN_COUNTRY_SLUGS ='));
  const redirects = [];
  const writes = [];
  vm.runInNewContext(`${constants}\n${entry}`, {
    SITE_LOCALE: locale,
    keepEnglishHomeReturn: () => englishReturn,
    window: {
      location: { pathname, search, hash, replace: target => redirects.push(target) },
      navigator: { languages, language },
      localStorage: {
        getItem: key => {
          assert.equal(key, 'spincresta-language');
          if (blockedStorage) throw new Error('Storage unavailable');
          return stored;
        },
        setItem: (key, value) => writes.push([key, value]),
      },
    },
  });
  assert.deepEqual(writes, [], 'visiting a page must not change the stored preference');
  return redirects;
}

test('homepage respects the stored language, including explicit English', () => {
  assert.deepEqual(enterPage({ stored: 'uk', languages: ['de-DE'] }), ['/uk/']);
  assert.deepEqual(enterPage({ stored: 'en', languages: ['de-DE'] }), []);
});

test('deliberately returning from an English page keeps English irrespective of browser language', () => {
  assert.deepEqual(enterPage({stored:'uk', languages:['de-DE'], englishReturn:true}), []);
});

test('homepage chooses the first supported browser language and preserves URL state', () => {
  for (const [locale, route] of homeLanguagePaths) {
    assert.deepEqual(
      enterPage({ languages: [`${locale}-XX`], search: '?utm_source=test', hash: '#section' }),
      locale === 'en' ? [] : [`${route}?utm_source=test#section`],
    );
  }
  assert.deepEqual(enterPage({ languages: ['ja-JP', 'pt-BR', 'en-US'] }), ['/pt/']);
  assert.deepEqual(enterPage({ languages: ['en-US', 'de-DE'] }), []);
  assert.deepEqual(enterPage({ pathname: '/index.html', language: 'FR-ca' }), ['/fr/']);
  assert.deepEqual(enterPage({ languages: [], language: 'pl-PL' }), ['/pl/']);
});

test('unsupported languages fall back to English; inaccessible storage does not prevent detection', () => {
  assert.deepEqual(enterPage({ languages: ['ja-JP', 'zh-CN'] }), []);
  assert.deepEqual(enterPage(), []);
  assert.deepEqual(enterPage({ stored: 'invalid', language: 'fi-FI' }), ['/fi/']);
  assert.deepEqual(enterPage({ blockedStorage: true, languages: ['hi-IN'] }), ['/hi/']);
});

test('direct links keep their original language regardless of preference', () => {
  for (const [locale, route] of homeLanguagePaths) {
    if (locale !== 'en') {
      assert.deepEqual(enterPage({ pathname: route, locale, stored: 'en', languages: ['de-DE'] }), []);
    }
    for (const page of ['brands/redstag/', 'online-casinos/australia/', 'top-casinos/', 'blog/example/']) {
      assert.deepEqual(enterPage({ pathname: `${route}${page}`, locale, stored: 'fi', languages: ['uk-UA'] }), []);
    }
  }
});
