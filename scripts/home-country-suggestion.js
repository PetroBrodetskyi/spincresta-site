import { emitEngagementEvent, isProductionAnalyticsHost } from './engagement-tracking.js?v=20261231-engagement';

export function suggestedCountrySlug(countries, code) {
  const normalize = value => String(value || '').trim().toUpperCase().replace(/^UK$/, 'GB');
  const matching = countries.find(country => normalize(country.code) === normalize(code));
  return matching?.slug || '';
}

export async function fetchSuggestedCountry(countries, { win = window, fetchImpl = fetch } = {}) {
  if (!isProductionAnalyticsHost(win.location.hostname)) return '';
  try {
    const response = await fetchImpl('/api/geo-country', {
      credentials: 'omit', cache: 'no-store', signal: AbortSignal.timeout(1800),
    });
    if (!response.ok) return '';
    return suggestedCountrySlug(countries, (await response.json()).country);
  } catch {
    return '';
  }
}

// Reveal the existing country button by scrolling the cloud horizontally.
// Do not move links or change the page's vertical scroll.
export function revealCountryButton(cloud, link) {
  const max = Math.max(0, cloud.scrollWidth - cloud.clientWidth);
  if (max <= 2) return;
  const track = cloud.getBoundingClientRect(), button = link.getBoundingClientRect();
  if (button.left >= track.left && button.right <= track.right) return;
  const delta = button.left - track.left - (cloud.clientWidth - button.width) / 2;
  cloud.scrollLeft = Math.max(0, Math.min(max, cloud.scrollLeft + delta));
}

export function bindHomeCountrySuggestion(directory, { COUNTRIES, localeText, SITE_LOCALE, onSuggestion, win = window, fetchImpl = fetch }) {
  const cloud = directory.querySelector('.countries-cloud');
  if (!cloud || directory.hasAttribute('data-country-selection-tracking')) return;
  const links = [...cloud.querySelectorAll('a.country-link')];
  if (!links.length) return;
  directory.dataset.countrySelectionTracking = 'true';
  let interacted = false, firstScroll = false, scrollMethod = '', scrollStart = 0, suggestedLink = null;
  const emit = (name, params) => emitEngagementEvent(name, params, SITE_LOCALE, win);
  const suggestedLabel = localeText('Suggested country', 'Vorgeschlagenes Land', 'País sugerido', 'Paese suggerito', 'Sugerowany kraj', 'Ймовірна країна', 'País sugerido', 'Pays suggéré', 'सुझाया गया देश', 'Ehdotettu maa');
  const armScroll = method => {
    interacted = true;
    if (firstScroll) return;
    if (!scrollMethod) scrollStart = cloud.scrollLeft;
    scrollMethod = method;
  };
  cloud.addEventListener('pointerdown', () => armScroll('pointer'), { passive: true });
  cloud.addEventListener('wheel', event => { if (Math.abs(event.deltaX) > 0 || event.shiftKey) armScroll('wheel'); }, { passive: true });
  cloud.addEventListener('keydown', event => {
    if (['ArrowLeft', 'ArrowRight', 'Tab', 'Home', 'End'].includes(event.key)) armScroll('keyboard');
  });
  cloud.addEventListener('focusin', () => { interacted = true; });
  cloud.addEventListener('scroll', () => {
    if (firstScroll || !scrollMethod || Math.abs(cloud.scrollLeft - scrollStart) < 16) return;
    firstScroll = true;
    emit('country_scroll', { scroll_method: scrollMethod, click_placement: 'home_country_directory' });
  }, { passive: true });

  fetchSuggestedCountry(COUNTRIES, { win, fetchImpl }).then(slug => {
    // A late response cannot interrupt a visitor who already interacted.
    if (!slug || interacted) return;
    const match = links.find(link => new URL(link.href).pathname.split('/').filter(Boolean).at(-1) === slug);
    if (!match) return;
    suggestedLink = match;
    match.dataset.suggestedCountry = 'true';
    match.setAttribute('aria-label', `${match.textContent.trim()} — ${suggestedLabel}`);
    match.title = suggestedLabel;
    onSuggestion(match, slug);
    revealCountryButton(cloud, match);
  });

  return {
    select(link, slug) {
      interacted = true;
      emit('country_select', {
        country_slug: slug,
        selection_source: link === suggestedLink ? 'suggested' : 'manual',
        click_placement: 'home_country_directory',
      });
      if (suggestedLink) {
        delete suggestedLink.dataset.suggestedCountry;
        suggestedLink.removeAttribute('aria-label');
        suggestedLink.removeAttribute('title');
      }
      suggestedLink = null;
    },
  };
}
