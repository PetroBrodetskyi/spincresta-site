import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { COUNTRIES } from '../scripts/countries.js';
import { GET } from '../api/geo-country.mjs';
import { bindHomeCountrySuggestion, fetchSuggestedCountry, revealCountryButton, suggestedCountrySlug } from '../scripts/home-country-suggestion.js';
import { ALL_COUNTRIES, COUNTRY_RESET_EVENT, getHomeCountryState, setHomeCountryState, resetHomeCountry } from '../scripts/home-country-session.js?v=20270101-country-reset';

test('geolocation endpoint returns only the country and prevents shared caching', async () => {
  const response = GET(new Request('https://spincresta.com/api/geo-country', {
    headers: {'x-vercel-ip-country':'IT','x-real-ip':'192.0.2.1','x-vercel-ip-city':'Rome'},
  }));
  assert.deepEqual(await response.json(), {country:'IT'});
  assert.match(response.headers.get('Cache-Control'), /no-store/);
  assert.equal((await GET(new Request('https://spincresta.com/api/geo-country')).json()).country, null);
  assert.equal((await GET(new Request('https://spincresta.com/api/geo-country',{headers:{'x-vercel-ip-country':'XX'}})).json()).country, null);
});

test('known countries are matched without sending IP or making geo requests in local previews', async () => {
  assert.equal(suggestedCountrySlug(COUNTRIES,'IT'), 'italy');
  assert.equal(suggestedCountrySlug(COUNTRIES,'GB'), 'united-kingdom');
  assert.equal(suggestedCountrySlug(COUNTRIES,'ZZ'), '');
  const win = {location:new URL('https://spincresta.com/uk/')};
  assert.equal(await fetchSuggestedCountry(COUNTRIES,{win,fetchImpl:async(url, options)=>{
    assert.equal(url,'/api/geo-country');
    assert.equal(options.credentials,'omit');
    assert.equal(options.cache,'no-store');
    return {ok:true,json:async()=>({country:'IT'})};
  }}),'italy');
  assert.equal(await fetchSuggestedCountry(COUNTRIES,{win:{location:new URL('http://127.0.0.1:5506/')},fetchImpl:()=>assert.fail('local preview must not call geo')}),'');
  assert.equal(await fetchSuggestedCountry(COUNTRIES,{win,fetchImpl:async()=>{throw Error('offline')}}),'');
});

test('suggested and selected country buttons use the same shared primary palette', () => {
  const css = fs.readFileSync('styles.css', 'utf8');
  const primary = css.slice(css.indexOf('/* Primary actions and selected controls'), css.indexOf('@media (hover: hover)', css.indexOf('/* Primary actions and selected controls')));
  assert.match(primary, /\.countries-cloud \.country-link\[aria-current='true'\]/);
  assert.match(primary, /\.home-country-directory \.countries-cloud \.country-link\[data-suggested-country\]/);
  assert.match(primary, /--button-bg: var\(--control-primary-bg\)/);
  assert.match(primary, /--button-ink: var\(--control-primary-ink\)/);
  assert.doesNotMatch(fs.readFileSync('styles/pages.css', 'utf8'), /data-suggested-country/);
});

test('an off-screen button is revealed within the existing cloud without reordering or navigation', () => {
  const cloud={scrollLeft:0,scrollWidth:1600,clientWidth:400,getBoundingClientRect:()=>({left:10,right:410})};
  revealCountryButton(cloud,{getBoundingClientRect:()=>({left:650,right:750,width:100})});
  assert.equal(cloud.scrollLeft,490);
  revealCountryButton(cloud,{getBoundingClientRect:()=>({left:160,right:260,width:100})});
  assert.equal(cloud.scrollLeft,490);
  const desktop={...cloud,scrollWidth:400,scrollLeft:0};
  revealCountryButton(desktop,{getBoundingClientRect:()=>({left:310,right:410,width:100})});
  assert.equal(desktop.scrollLeft,0);
});

function fixture(fetchImpl, onSuggestion = () => {}) {
  const links = COUNTRIES.map(c=>({
    href:'https://spincresta.com/online-casinos/'+c.slug+'/',textContent:c.name,dataset:{},attrs:{},
    setAttribute(k,v){this.attrs[k]=v;},getAttribute(k){return this.attrs[k] ?? null;},removeAttribute(k){delete this.attrs[k];},
    getBoundingClientRect:()=>({left:650,right:750,width:100}),
  }));
  const cloud={scrollLeft:0,scrollWidth:1600,clientWidth:400,events:{},
    getBoundingClientRect:()=>({left:10,right:410}),
    querySelectorAll:()=>links,addEventListener(k,v){this.events[k]=v;},
  };
  const directory={dataset:{},querySelector:()=>cloud,hasAttribute(k){return k==='data-country-selection-tracking' && !!this.dataset.countrySelectionTracking;}};
  const emitted=[],win={location:new URL('https://spincresta.com/'),gtag:(...args)=>emitted.push(args)};
  const picker=bindHomeCountrySuggestion(directory,{COUNTRIES,localeText:en=>en,SITE_LOCALE:'en',win,fetchImpl,onSuggestion});
  return {cloud,links,emitted,picker,win};
}

test('a geo suggestion is highlighted in place; automatic revealing never counts as country_scroll or country_select', async () => {
  const suggested = [];
  const f=fixture(async()=>({ok:true,json:async()=>({country:'IT'})}), (link, slug) => suggested.push([link, slug]));
  const original=f.links.map(l=>l.href);
  await new Promise(resolve=>setImmediate(resolve));
  const italy=f.links.find(l=>l.href.endsWith('/italy/'));
  assert.deepEqual(f.links.map(l=>l.href),original);
  assert.equal(italy.dataset.suggestedCountry,'true');
  assert.deepEqual(suggested, [[italy, 'italy']]);
  assert.equal(f.cloud.scrollLeft,490);
  f.cloud.events.scroll();
  assert.equal(f.emitted.length,0);
  f.cloud.events.pointerdown();f.cloud.scrollLeft+=50;f.cloud.events.scroll();f.cloud.scrollLeft+=100;f.cloud.events.scroll();
  f.picker.select(italy,'italy');
  assert.equal(italy.dataset.suggestedCountry,undefined);
  f.picker.select(f.links[0],'argentina');
  assert.deepEqual(f.emitted.map(e=>[e[1],e[2].selection_source]),[
    ['country_scroll',undefined],['country_select','suggested'],['country_select','manual'],
  ]);
});

test('late geolocation never changes a country already selected by the visitor', async () => {
  let resolveGeo;
  const f=fixture(()=>new Promise(resolve=>{resolveGeo=resolve;}), () => assert.fail('must not change the manual market'));
  f.cloud.events.pointerdown();
  f.picker.select(f.links[0],'argentina');
  resolveGeo({ok:true,json:async()=>({country:'IT'})});
  await new Promise(resolve=>setImmediate(resolve));
  assert.equal(f.cloud.scrollLeft,0);
  assert.equal(f.links.some(l=>l.dataset.suggestedCountry),false);
  assert.equal(f.emitted[0][2].selection_source,'manual');
});

test('a session reset suppresses both a pending geo response and future requests', async () => {
  let resolveGeo;
  const f = fixture(() => new Promise(resolve => { resolveGeo = resolve; }), () => assert.fail('reset must prevent a suggestion'));
  setHomeCountryState(ALL_COUNTRIES, f.win);
  resolveGeo({ok:true,json:async()=>({country:'DE'})});
  await new Promise(resolve=>setImmediate(resolve));
  assert.equal(f.links.some(l => l.dataset.suggestedCountry), false);
  assert.deepEqual(f.emitted, []);
  // Reloading the directory in this session must not even request IP detection.
  const directory = {dataset:{}, querySelector:()=>f.cloud, hasAttribute:()=>false};
  bindHomeCountrySuggestion(directory, { COUNTRIES, localeText:en=>en, SITE_LOCALE:'en', win:f.win,
    fetchImpl:()=>assert.fail('explicit reset must survive reload'), onSuggestion:()=>assert.fail('no suggestion') });
});

test('IP-selected Germany renders the matching cards, reviews and catalog links on the Ukrainian homepage', async () => {
  const source = fs.readFileSync('scripts/pages/home.js', 'utf8');
  const init = source.slice(source.indexOf('const initHomeMarketFilter ='), source.indexOf('const initCountryCatalogReviews ='));
  const element = () => ({
    dataset: {}, attrs: {}, children: [], classList: { add() {}, remove() {} },
    setAttribute(key, value) { this.attrs[key] = value; },
    getAttribute(key) { return this.attrs[key] ?? null; },
    removeAttribute(key) { delete this.attrs[key]; },
    append(...children) { this.children.push(...children); },
    prepend(child) { this.children.unshift(child); },
    replaceChildren(...children) { this.children = children; },
  });
  const countryLink = (slug, name) => ({
    ...element(), href: `https://spincresta.com/uk/online-casinos/${slug}/`,
    pathname: `/uk/online-casinos/${slug}/`, textContent: name,
    querySelector: () => ({ getAttribute: () => '/icons/flag.svg' }),
    getBoundingClientRect: () => ({ left: 650, right: 750, width: 100 }),
  });
  const germany = countryLink('germany', 'Німеччина'), austria = countryLink('austria', 'Австрія');
  const cloud = {
    scrollLeft: 0, scrollWidth: 1600, clientWidth: 400,
    getBoundingClientRect: () => ({ left: 10, right: 410 }),
    querySelectorAll: () => [germany, austria], addEventListener() {},
  };
  const handlers = {};
  const directory = {
    dataset: {}, querySelector: () => cloud, hasAttribute: () => false,
    addEventListener(name, handler) { handlers[name] = handler; },
  };
  const title = {...element(), textContent:'Рекомендовані казино'}, grid = { id: 'grid' },
    top = {...element(), href:'/uk/top-casinos/', textContent:'Показати топ казино'},
    bottom = {...element(), href:'/uk/top-casinos/', textContent:'Показати топ казино'};
  const toolbar = { ...element(), querySelector: () => top };
  const footer = { ...element(), querySelector: () => bottom };
  const section = {
    ...element(), querySelector(selector) {
      return {
        '.home-recommendation-grid': grid, '#home-brand-carousel-title': title,
        '.home-brand-toolbar-actions': toolbar, '.home-market-catalog-footer': footer,
      }[selector];
    },
  };
  const doc = {
    querySelector: selector => selector === '.home-country-directory' ? directory : null,
    getElementById: () => section, createElement: element,
  };
  const emitted = [], rendered = [], reviews = [];
  let jumps = 0, transitions = 0;
  const win = { location: new URL('https://spincresta.com/uk/'), gtag: (...args) => emitted.push(args),
    matchMedia: () => ({ matches: false }), addEventListener: (name, handler) => { handlers[name] = handler; } };
  vm.runInNewContext(`${init}\ninitHomeMarketFilter();`, {
    document: doc, window: win,
    ALL_COUNTRIES, COUNTRY_RESET_EVENT, revealCountryButton,
    getHomeCountryState: () => getHomeCountryState(win), setHomeCountryState: slug => setHomeCountryState(slug,win),
    resetHomeCountry: options => resetHomeCountry({...options,win}),
    COUNTRIES, localeText: (...texts) => texts[5], SITE_LOCALE: 'uk',
    syncHomeBrandTrack: null, bindHomeBrandTrack: () => () => {},
    createMarketTransition: () => update => { transitions++; update(); },
    createMarketJump: () => ({ show: () => jumps++, dismiss: () => {} }),
    homeCountryCatalogLabel: name => `${name} – усі казино`,
    getHomeRecommendationBrands: code => [code],
    renderHomeRecommendationCards: brands => rendered.push(...brands),
    renderHomeNewReviews: code => reviews.push(code),
    bindHomeCountrySuggestion: (directory, options) => bindHomeCountrySuggestion(directory, {
      ...options, win, fetchImpl: async () => ({ ok: true, json: async () => ({ country: 'DE' }) }),
    }),
  });
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(germany.attrs['aria-current'], 'true');
  assert.equal(section.dataset.selectedCountry, 'germany');
  assert.equal(title.children.at(-1).textContent, 'Німеччина');
  assert.equal(top.href, germany.href);
  assert.equal(bottom.href, germany.href);
  assert.deepEqual(rendered, ['', 'DE']);
  assert.deepEqual(reviews, ['', 'DE']);
  assert.equal(cloud.scrollLeft, 490);
  assert.equal(jumps, 0);
  assert.equal(transitions, 0);
  assert.equal(emitted.length, 0);

  const click = link => handlers.click({ target: { closest: () => link }, button: 0, preventDefault() {} });
  click(germany);
  assert.equal(jumps, 0);
  assert.equal(getHomeCountryState(win), ALL_COUNTRIES);
  assert.equal(germany.attrs['aria-current'], undefined);
  assert.equal(germany.dataset.suggestedCountry, undefined);
  assert.equal(section.dataset.selectedCountry, undefined);
  assert.equal(title.textContent, 'Рекомендовані казино');
  assert.equal(top.href, '/uk/top-casinos/');
  assert.deepEqual(rendered, ['', 'DE', '']);
  assert.equal(emitted[0][1], 'country_reset');
  assert.equal(emitted[0][2].reset_source, 'active_country');
  click(austria);
  assert.equal(germany.attrs['aria-current'], undefined);
  assert.equal(austria.attrs['aria-current'], 'true');
  assert.equal(section.dataset.selectedCountry, 'austria');
  assert.deepEqual(rendered, ['', 'DE', '', 'AT']);
  assert.deepEqual(reviews, ['', 'DE', '', 'AT']);
  assert.equal(top.href, austria.href);
  assert.equal(emitted[1][2].selection_source, 'manual');
  resetHomeCountry({ source:'logo', locale:'uk', win });
  handlers[COUNTRY_RESET_EVENT]();
  assert.equal(section.dataset.selectedCountry, undefined);
  assert.equal(austria.attrs['aria-current'], undefined);
  assert.equal(reviews.at(-1), '');
  assert.equal(emitted.at(-1)[2].reset_source, 'logo');
  // Browser history can restore a cached homepage; the session reset still wins.
  handlers.pageshow({persisted:true});
  assert.equal(section.dataset.selectedCountry, undefined);
  assert.equal(emitted.length, 3);
});
