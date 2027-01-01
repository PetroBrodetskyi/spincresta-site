import { emitEngagementEvent } from './engagement-tracking.js?v=20261231-engagement';

const STORAGE_KEY = 'spincresta-home-country';
const ENGLISH_RETURN_KEY = 'spincresta-home-return-en';
export const ALL_COUNTRIES = 'all';
export const COUNTRY_RESET_EVENT = 'spincresta:country-reset';
const fallback = new WeakMap();

// null means the visitor has not chosen anything yet; 'all' is an explicit reset.
export function getHomeCountryState(win = window) {
  try { return win.sessionStorage.getItem(STORAGE_KEY) ?? fallback.get(win) ?? null; }
  catch { return fallback.get(win) ?? null; }
}

export function setHomeCountryState(slug, win = window) {
  fallback.set(win, slug);
  try { win.sessionStorage.setItem(STORAGE_KEY, slug); } catch { /* Restricted storage. */ }
}

// The unprefixed English homepage normally detects browser language on entry.
// A deliberate return from an English page is navigation, not a new entry.
export function keepEnglishHomeReturn(locale, win = window) {
  try {
    if (locale !== 'en') {
      win.sessionStorage.removeItem(ENGLISH_RETURN_KEY);
      return false;
    }
    return win.sessionStorage.getItem(ENGLISH_RETURN_KEY) === 'true';
  } catch { return false; }
}

export function resetHomeCountry({ source, locale, country = '', win = window }) {
  const previous = country || getHomeCountryState(win);
  setHomeCountryState(ALL_COUNTRIES, win);
  if (previous && previous !== ALL_COUNTRIES) {
    emitEngagementEvent('country_reset', {
      country_slug: previous,
      reset_source: source,
      click_placement: source === 'active_country' ? 'home_country_directory'
        : source === 'choose_country' ? 'country_catalog' : 'header',
    }, locale, win);
  }
}

export function bindCountryResetNavigation({ locale, win = window, doc = document }) {
  if (doc.documentElement.dataset.countryResetBound) return;
  doc.documentElement.dataset.countryResetBound = 'true';
  const homePath = locale === 'en' ? '/' : `/${locale}/`;
  const countryPath = /^\/(?:de\/|es\/|it\/|pl\/|uk\/|pt\/|fr\/|hi\/|fi\/)?online-casinos\/([a-z0-9-]+)\/?$/;

  doc.addEventListener('click', event => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target?.closest?.('a[href]');
    if (!link || (link.target && link.target !== '_self')) return;
    const source = link.matches('.header a.logo') ? 'logo'
      : link.matches('.nav-countries-link') ? 'countries_nav'
      : link.matches('.home-country-return') ? 'choose_country' : '';
    if (!source) return;
    const destination = new URL(link.href, win.location.href);
    if (destination.origin !== win.location.origin || destination.pathname !== homePath) return;
    // Keep localized URLs and native navigation, including an anchor-only click on home.
    if (source !== 'logo') {
      destination.hash = 'home-country-title';
      link.href = destination.href;
    }
    if (locale === 'en' && win.location.pathname !== homePath) {
      try { win.sessionStorage.setItem(ENGLISH_RETURN_KEY, 'true'); } catch { /* Restricted storage. */ }
    }
    resetHomeCountry({ source, locale, country: win.location.pathname.match(countryPath)?.[1], win });
    win.dispatchEvent(new Event(COUNTRY_RESET_EVENT));
  }, { capture: true });
}
