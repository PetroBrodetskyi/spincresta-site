import test from 'node:test';
import assert from 'node:assert/strict';
import { createScrollMilestones, initEngagementTracking, navigationEvent, isProductionAnalyticsHost } from '../scripts/engagement-tracking.js';

test('scroll milestones require actual movement and emit each threshold at most once', () => {
  const progress = createScrollMilestones();
  assert.deepEqual(progress(0, 1000, 100), []);
  assert.deepEqual(progress(225, 1000, 100), [25]);
  assert.deepEqual(progress(700, 1000, 100), [50, 75]);
  assert.deepEqual(progress(900, 1000, 100), []);
  assert.deepEqual(createScrollMilestones()(0, 400, 800), []);
});

test('internal country and review navigation tracks localized destinations without query strings', () => {
  const location = new URL('https://spincresta.com/uk/');
  assert.deepEqual(navigationEvent('/uk/online-casinos/united-states/?utm_source=test', location, 'home_country_directory'), {
    name: 'country_click', params: {country_slug:'united-states',destination_path:'/uk/online-casinos/united-states/',click_placement:'home_country_directory'},
  });
  assert.deepEqual(navigationEvent('/uk/brands/redstag/#faq', location, 'latest_reviews'), {
    name:'review_click', params:{brand_slug:'redstag',destination_path:'/uk/brands/redstag/',click_placement:'latest_reviews'},
  });
  assert.equal(navigationEvent('https://elsewhere.test/brands/redstag/', location, 'content'), null);
  assert.equal(navigationEvent('/uk/online-casinos/', location, 'content'), null);
  assert.equal(navigationEvent('/de/brands/redstag/', new URL('https://spincresta.com/uk/brands/redstag/'), 'content'), null);
});

test('only production domains emit site interaction events; handlers bind just once', () => {
  for (const host of ['localhost','127.0.0.1','preview.vercel.app','']) assert.equal(isProductionAnalyticsHost(host), false);
  assert.equal(isProductionAnalyticsHost('spincresta.com'), true);
  const emitted = [], listeners = new Map(), doc = {
    documentElement:{dataset:{},scrollHeight:1000},
    addEventListener:(name, fn)=>listeners.set(name,fn),
  };
  const win = {
    location:new URL('https://spincresta.com/'), scrollY:0, innerHeight:100,
    addEventListener:(name,fn)=>listeners.set(name,fn),
    gtag:(...args)=>emitted.push(args),
  };
  initEngagementTracking({locale:'en',win,doc});
  const original = listeners.get('scroll');
  initEngagementTracking({locale:'en',win,doc});
  assert.equal(listeners.get('scroll'), original);
  original(); win.scrollY=700; original(); win.scrollY=20; original(); win.scrollY=850; original();
  assert.deepEqual(emitted.map(e=>e[1]), ['scroll_25','scroll_50','scroll_75']);
  const link = { href:'https://spincresta.com/brands/redstag/', getAttribute:()=>null,
    relList:{contains:()=>false},matches:()=>false,closest:()=>null };
  listeners.get('click')({type:'click',target:{closest:()=>link}});
  assert.equal(emitted.at(-1)[1], 'review_click');
  const game = {...link,matches:className=>className==='.home-game-card'};
  listeners.get('click')({type:'click',target:{closest:()=>game}});
  assert.equal(emitted.length,4);
  const selector = {...link,href:'https://spincresta.com/online-casinos/italy/',closest:selector=>selector.includes('data-country-selection-tracking')?{}:null};
  listeners.get('click')({type:'click',button:0,target:{closest:()=>selector}});
  assert.equal(emitted.length,4,'a normal homepage selection must not also count as navigation');
  listeners.get('click')({type:'click',button:0,metaKey:true,target:{closest:()=>selector}});
  assert.equal(emitted.at(-1)[1],'country_click','opening the country guide in another tab counts as navigation');
  listeners.clear();
  initEngagementTracking({locale:'en',win:{...win,location:new URL('http://127.0.0.1:5506/')},doc:{...doc,documentElement:{dataset:{}}}});
  assert.equal(listeners.size,0);
});
