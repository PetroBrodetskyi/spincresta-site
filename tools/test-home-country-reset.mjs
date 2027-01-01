import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { ALL_COUNTRIES, COUNTRY_RESET_EVENT, bindCountryResetNavigation, keepEnglishHomeReturn, getHomeCountryState, setHomeCountryState } from '../scripts/home-country-session.js';

const locales = ['en','de','es','it','pl','uk','pt','fr','hi','fi'];
const storage = () => {
  const data = new Map();
  return { getItem: key => data.get(key) ?? null, setItem: (key,value) => data.set(key,value), removeItem: key => data.delete(key) };
};

function page(path, locale, sessionStorage = storage()) {
  const events = [], emitted = [], handlers = {};
  const win = { location: new URL(`https://spincresta.com${path}`), sessionStorage,
    gtag: (...args) => emitted.push(args), dispatchEvent: event => events.push(event.type) };
  const doc = { documentElement: { dataset: {} }, addEventListener: (name, handler) => { handlers[name] = handler; } };
  bindCountryResetNavigation({locale,win,doc});
  const click = (selector, href, modifiers = {}) => {
    const link = { href: new URL(href,win.location).href, matches: value => value === selector };
    handlers.click({button:0,target:{closest:()=>link}, ...modifiers});
    return link.href;
  };
  return {win,emitted,events,click};
}

for (const locale of locales) {
  const prefix = locale === 'en' ? '/' : `/${locale}/`;
  test(`${locale}: logo, desktop/mobile Countries and country chooser reset to localized home`, () => {
    const html = fs.readFileSync(`${prefix.slice(1)}index.html`,'utf8');
    const detail = fs.readFileSync(`${prefix.slice(1)}online-casinos/germany/index.html`,'utf8');
    assert.ok(html.includes(`href="${prefix}" class="logo"`));
    assert.ok(html.includes(`href="${prefix}#home-country-title"`));
    assert.ok(detail.includes(`class="home-country-return" href="${prefix}`));
    for (const [selector, href, source, expected] of [
      ['.header a.logo',prefix,'logo',prefix],
      ['.nav-countries-link',`${prefix}#home-country-title`,'countries_nav',`${prefix}#home-country-title`],
      ['.home-country-return',prefix,'choose_country',`${prefix}#home-country-title`],
    ]) {
      const start = page(`${prefix}online-casinos/germany/`,locale);
      setHomeCountryState('germany',start.win);
      assert.equal(start.click(selector,href),`https://spincresta.com${expected}`);
      assert.equal(getHomeCountryState(start.win),ALL_COUNTRIES);
      assert.deepEqual(start.events,[COUNTRY_RESET_EVENT]);
      assert.equal(start.emitted.length,1);
      assert.equal(start.emitted[0][1],'country_reset');
      assert.equal(start.emitted[0][2].country_slug,'germany');
      assert.equal(start.emitted[0][2].reset_source,source);
      assert.equal(start.emitted[0][2].page_language,locale);
      const after = page(prefix,locale,start.win.sessionStorage);
      assert.equal(getHomeCountryState(after.win),ALL_COUNTRIES);
      assert.equal(keepEnglishHomeReturn(locale,after.win),locale === 'en');
      assert.equal(keepEnglishHomeReturn(locale,after.win),locale === 'en','refresh keeps the language');
      assert.equal(keepEnglishHomeReturn('uk',after.win),false);
      after.click('.header a.logo',prefix);
      assert.deepEqual(after.emitted,[],'no reset event when no filter is active');
      setHomeCountryState('austria',after.win);
      assert.equal(getHomeCountryState(page(prefix,locale,after.win.sessionStorage).win),'austria');
    }
  });
}

test('modified clicks, unrelated navigation and a new session do not clear a selection', () => {
  const f = page('/uk/','uk');
  setHomeCountryState('germany',f.win);
  f.click('.header a.logo','/uk/',{metaKey:true});
  f.click('.nav-countries-link','/uk/',{button:1});
  f.click('.other','/uk/');
  f.click('.nav-countries-link','https://other.example/uk/');
  assert.equal(getHomeCountryState(f.win),'germany');
  assert.deepEqual(f.emitted,[]);
  assert.equal(getHomeCountryState(page('/uk/','uk').win),null);
});
