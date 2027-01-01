import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { isProductionAnalyticsHost } from '../scripts/engagement-tracking.js';

const source = fs.readFileSync(new URL('../scripts/main.js', import.meta.url), 'utf8');
const handlerCode = source.slice(
  source.indexOf('const initAffiliateClickTracking ='),
  source.indexOf('const relocateResponsibleGamblingRules ='),
);

class Element {
  constructor({ tag = 'a', parent, classes = '', href, sponsored = false, text = '', game, disabled } = {}) {
    Object.assign(this, { tag, parent, classes: classes.split(' '), href, textContent: text, game, disabled, dataset: {} });
    this.relList = { contains: word => word === 'sponsored' && sponsored };
  }
  matches(selectors) {
    return selectors.split(',').some(value => {
      const selector = value.trim();
      return selector === 'a[href]' ? this.tag === 'a' && !!this.href : this.classes.includes(selector.slice(1));
    });
  }
  closest(selectors) {
    return this.matches(selectors) ? this : this.parent?.closest(selectors) || null;
  }
  getAttribute(name) {
    return name === 'aria-disabled' && this.disabled ? 'true' : null;
  }
  querySelector(selector) {
    return selector === 'strong' && this.game ? { textContent: this.game } : null;
  }
}

function setup(brand = '') {
  const calls = [], listeners = [];
  const document = {
    documentElement: { dataset: {} },
    body: { dataset: { brand } },
    querySelector: () => null,
    addEventListener: (name, callback, options) => listeners.push({ name, callback, options }),
  };
  vm.runInNewContext(handlerCode + 'initAffiliateClickTracking(); initAffiliateClickTracking();', {
    document, Element, URL, SITE_LOCALE: 'it', isProductionAnalyticsHost,
    normalizeText: value => String(value || ''),
    window: {
      location: new URL('https://spincresta.com/it/'),
      gtag: (...args) => calls.push(args),
    },
  });
  assert.equal(listeners.filter(listener => listener.name === 'click').length, 1);
  return {
    calls,
    dispatch(target, { stopAtTarget = false, type = 'click', button = 0 } = {}) {
      for (const { name, callback, options } of listeners) {
        if (name === type && (!stopAtTarget || options?.capture)) callback({ target, button, type });
      }
    },
  };
}

test('Play on a listing is counted once even when the button stops bubbling', () => {
  const { calls, dispatch } = setup();
  const card = new Element({ tag: 'article', classes: 'casino-card' });
  card.dataset.page = '/it/brands/dudespin/';
  const link = new Element({
    parent: card, sponsored: true, href: 'https://tracker.example/click?offer_id=121514&clickid=private#fragment', text: 'Play',
  });
  dispatch(link, { stopAtTarget: true });
  assert.equal(calls.length, 1);
  assert.deepEqual(calls[0].slice(0, 2), ['event', 'affiliate_click']);
  assert.equal(calls[0][2].click_placement, 'listing_play');
  assert.equal(calls[0][2].link_url, 'https://tracker.example/click');
  assert.equal(calls[0][2].brand_slug, 'dudespin');
});

test('a nested game image and a review Play button get distinct affiliate placements', () => {
  const { calls, dispatch } = setup('dudespin');
  const game = new Element({ classes: 'brand-new-game-card', sponsored: true, href: 'https://tracker.example/click', text: 'Game One' });
  const button = new Element({ classes: 'cta-brands', sponsored: true, href: 'https://tracker.example/click', text: 'Play' });
  dispatch(new Element({ tag: 'img', parent: game }));
  dispatch(button);
  assert.deepEqual(calls.map(c => [c[1], c[2].click_placement]), [
    ['affiliate_click', 'review_game_card'], ['affiliate_click', 'review_play'],
  ]);
  assert.equal(calls[0][2].game_name, 'Game One');
  assert.equal(calls[0][2].brand_slug, 'dudespin');
  assert.equal(calls[1][2].game_name, undefined);
});

test('homepage game images opening reviews count only as internal game clicks', () => {
  const { calls, dispatch } = setup();
  const game = new Element({ classes: 'home-game-card', href: '/it/brands/dudespin/', game: 'Game One', text: 'Game One DudeSpin' });
  dispatch(new Element({ tag: 'img', parent: game }));
  assert.equal(calls.length, 1);
  assert.equal(calls[0][1], 'game_review_click');
  assert.equal(calls[0][2].click_placement, 'home_game_card');
  assert.equal(calls[0][2].brand_slug, 'dudespin');
  assert.equal(calls[0][2].game_name, 'Game One');
});

test('ordinary review links, disabled buttons, and invalid game destinations are ignored', () => {
  const { calls, dispatch } = setup();
  dispatch(new Element({ href: '/it/brands/dudespin/' }));
  dispatch(new Element({ sponsored: true, href: 'https://tracker.example/click', disabled: true }));
  dispatch(new Element({ classes: 'home-game-card', href: 'https://tracker.example/brands/dudespin/' }));
  dispatch(new Element({ sponsored: true, href: 'mailto:test@example.com' }));
  assert.equal(calls.length, 0);
});

test('country game cards do not count as homepage game clicks', () => {
  const { calls, dispatch } = setup();
  const section = new Element({ tag: 'section', classes: 'home-new-games country-new-games' });
  const link = new Element({ parent: section, classes: 'home-game-card', href: '/it/brands/dudespin/', game: 'Game One' });
  dispatch(link);
  assert.equal(calls.length, 1);
  assert.equal(calls[0][1], 'game_review_click');
  assert.equal(calls[0][2].click_placement, 'country_game_card');
});

test('a middle-click counts while a right-click does not', () => {
  const { calls, dispatch } = setup();
  const link = new Element({ sponsored: true, href: 'https://tracker.example/click' });
  dispatch(link, { type: 'auxclick', button: 1 });
  dispatch(link, { type: 'auxclick', button: 2 });
  assert.equal(calls.length, 1);
  assert.equal(calls[0][1], 'affiliate_click');
});
