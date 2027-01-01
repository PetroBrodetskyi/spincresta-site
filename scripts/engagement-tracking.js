// Track editorial navigation and real vertical progress without sending test
// interactions to the production analytics property.
export const isProductionAnalyticsHost = hostname => /^(?:www\.)?spincresta\.com$/i.test(hostname || '');

export function emitEngagementEvent(name, params, locale, win = window) {
  if (!isProductionAnalyticsHost(win.location.hostname) || typeof win.gtag !== 'function') return;
  win.gtag('event', name, { page_language: locale, transport_type: 'beacon', ...params });
}

export function createScrollMilestones() {
  const sent = new Set();
  return (scrollTop, scrollHeight, viewportHeight) => {
    if (scrollTop <= 0 || scrollHeight <= viewportHeight) return [];
    const progress = 100 * Math.max(0, Math.min(scrollTop, scrollHeight - viewportHeight))
      / (scrollHeight - viewportHeight);
    return [25, 50, 75].filter(percent => {
      if (progress < percent || sent.has(percent)) return false;
      sent.add(percent);
      return true;
    });
  };
}

const route = pathname => pathname.replace(/(?:\/index\.html|\.html|\/)$/, '').replace(/^\/(?:de|es|it|pl|uk|pt|fr|hi|fi)(?=\/|$)/, '');

export function navigationEvent(href, location, placement) {
  let url;
  try { url = new URL(href, location.href); } catch { return null; }
  if (url.origin !== location.origin || route(url.pathname) === route(location.pathname)) return null;
  const country = route(url.pathname).match(/^\/online-casinos\/([a-z0-9-]+)$/i)?.[1];
  const brand = route(url.pathname).match(/^\/brands\/([a-z0-9-]+)$/i)?.[1];
  if (country) return { name: 'country_click', params: { country_slug: country, destination_path: url.pathname, click_placement: placement } };
  if (brand) return { name: 'review_click', params: { brand_slug: brand, destination_path: url.pathname, click_placement: placement } };
  return null;
}

export function initEngagementTracking({ locale, win = window, doc = document } = {}) {
  if (!isProductionAnalyticsHost(win.location.hostname) || doc.documentElement.dataset.engagementTrackingBound === 'true') return;
  doc.documentElement.dataset.engagementTrackingBound = 'true';
  const emit = (name, params) => emitEngagementEvent(name, params, locale, win);
  const milestones = createScrollMilestones();
  let lastScrollTop = win.scrollY;
  // Neither initial page rendering nor resizing is a scroll interaction.
  win.addEventListener('scroll', () => {
    const scrollTop = win.scrollY;
    if (scrollTop <= lastScrollTop) { lastScrollTop = scrollTop; return; }
    lastScrollTop = scrollTop;
    if (typeof win.gtag !== 'function') return;
    for (const percent of milestones(scrollTop, doc.documentElement.scrollHeight, win.innerHeight)) {
      emit(`scroll_${percent}`, { percent_scrolled: percent });
    }
  }, { passive: true });

  const trackNavigation = event => {
    if (event.type === 'auxclick' && event.button !== 1) return;
    const link = event.target?.closest?.('a[href]');
    if (!link || link.getAttribute('aria-disabled') === 'true' || link.relList.contains('sponsored')) return;
    // The homepage selector changes the displayed market in place. Its
    // normal selections are recorded by country_select, not country_click.
    if (event.type === 'click' && event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey &&
      link.closest('.home-country-directory[data-country-selection-tracking] .countries-cloud')) return;
    // Existing game_review_click is already the dedicated game-to-review event.
    if (link.matches('.home-game-card') || link.closest('.language-switcher')) return;
    const placement = link.closest('.casino-card, .casino-list-row') ? 'listing'
      : link.closest('#related-brand-reviews') ? 'related_reviews'
      : link.closest('.country-catalog-reviews') ? 'country_latest_reviews'
      : link.closest('.home-new-reviews') ? 'latest_reviews'
      : link.closest('.home-country-directory') ? 'home_country_directory'
      : link.closest('header') ? 'header'
      : link.closest('footer') ? 'footer' : 'content';
    const tracked = navigationEvent(link.href, win.location, placement);
    if (tracked) emit(tracked.name, tracked.params);
  };
  doc.addEventListener('click', trackNavigation, { capture: true });
  doc.addEventListener('auxclick', trackNavigation, { capture: true });
}
