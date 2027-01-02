// Page-specific module. Loaded dynamically by scripts/main.js.

import { getBrandDetailSlug, getDefaultHomeRecommendations, prioritizeHomeRecommendations } from '../featured-brands.js?v=20261212-home-recommendations';

import { bindMovingCardStrip } from '../scrolling-card-strip.js?v=20261122-compact-reviews';
import { createReviewCard } from '../review-card.js?v=20261212-home-first-paint';
import { bindMobileEditorialCards } from '../editorial-accordion.js?v=20261125-country-guides';
import { bindHomeCountrySuggestion, revealCountryButton } from '../home-country-suggestion.js?v=20270101-country-reset';
import { ALL_COUNTRIES, COUNTRY_RESET_EVENT, getHomeCountryState, setHomeCountryState, resetHomeCountry } from '../home-country-session.js?v=20270101-country-reset';
export { advanceHomeGames } from '../scrolling-card-strip.js?v=20261122-compact-reviews';

export const HOME_GEO_BY_LOCALE = Object.freeze({
  de: 'DE',
  es: 'ES',
  it: 'IT',
  pl: 'PL',
  pt: 'PT',
  fr: 'FR',
  hi: 'IN',
  fi: 'FI',
});

const HOME_CATALOG_COUNTRY_ARTICLE = new Set([
  'czech-republic', 'netherlands', 'philippines', 'united-kingdom', 'united-states',
]);

export const homeCountryCatalogLabel = (country, slug, localeText) => localeText(
  `All casinos in ${HOME_CATALOG_COUNTRY_ARTICLE.has(slug) ? 'the ' : ''}${country}`,
  `${country} – alle Casinos`,
  `${country} – todos los casinos`,
  `${country} – tutti i casinò`,
  `${country} – wszystkie kasyna`,
  `${country} – усі казино`,
  `${country} – todos os casinos`,
  `${country} – tous les casinos`,
  `${country} के सभी कैसीनो`,
  `${country} – kaikki kasinot`,
);

export const HOME_NEW_REVIEW_SLUGS = [
  // Preserve editorial sequence where older reviews record a day but no time.
  'aladdinsgold',
  'cryptoreels',
  'allstarslots',
  'luckyred',
  'jackspay',
  'slotsandcasino',
  'duckyluck',
  'bitgames',
  'onlywin',
  'robocat',
  'allwin',
  'letslucky',
  'zizobet',
  'winairlines',
  'spininio',
  'jeetcity',
  'goldenstar',
  'luckyhunter',
  'moonwin',
  'mrpunter',
  'wildsino',
  'hollywin',
  'westace',
  'spinrise',
  'winhero',
  'casinoinfinity',
  'dazard',
  'billybillion',
  'spinko',
  'felicebet',
  'grandwin',
  'viperwin',
];

// These older reviews are waiting for a full editorial update. The normal
// timestamp ranking takes over as soon as a full review records its date.
const DEFERRED_UNDATED_REVIEWS = new Set([
  'crownslots', 'loki', 'onluck', 'evospin', 'neospin', 'gunsbet', '1red', 'spinch', 'casinoinfinity', 'vicibet',
  '30bet', '55bet', 'gqbet', 'manga', 'qbet', 'vavada',
]);

// Editorial dates are explicit: unrelated markup or registry edits don't bump a review.
export function selectLatestReviewBrands(brands, { market = '', fallbackSlugs = [], limit = 24 } = {}) {
  const fallback = new Map(fallbackSlugs.map((slug, rank) => [slug, rank]));
  const candidates = brands.flatMap((brand, index) => {
    const slug = getBrandDetailSlug(brand);
    if (!slug || !brand.hasDetailPage || brand.reviewComingSoon || !brand.image ||
        brand.notRecommended || brand.temporarilyUnavailable ||
        (market && !brand.countries?.some(code => code.toUpperCase() === market))) return [];
    const date = Date.parse(brand.reviewUpdatedAt);
    return [{ brand, slug, index, date: Number.isFinite(date) ? date : -Infinity }];
  });
  const rank = candidate => fallback.get(candidate.slug) ?? Infinity;
  const deferred = candidate => Number(candidate.date === -Infinity && DEFERRED_UNDATED_REVIEWS.has(candidate.slug));
  candidates.sort((a, b) => (b.date - a.date) || (deferred(a) - deferred(b)) ||
    (deferred(a) ? a.index - b.index : (rank(a) - rank(b)) || (b.index - a.index)));
  const seen = new Set();
  return candidates.filter(({ slug }) => {
    if (seen.has(slug)) return false;
    seen.add(slug);
    return true;
  }).slice(0, limit).map(({ brand }) => brand);
}

export const homeBrandScrollStep = (viewport, card, gap) => {
  const column = card + gap;
  return column > 0 ? column * Math.max(1, Math.floor((viewport + gap) / column)) : viewport;
};

export const forwardHomeBrandVerticalWheel = (event, page = window) => {
  if (!event.cancelable || event.defaultPrevented || event.shiftKey || event.ctrlKey || event.metaKey || event.altKey) return;
  // Read the units before the deltas; some browsers normalize deltas based on this access.
  const mode = event.deltaMode;
  const { deltaX, deltaY } = event;
  if (!deltaY || Math.abs(deltaY) <= Math.abs(deltaX)) return;

  const root = page.document.scrollingElement;
  if (!root) return;
  const current = root.scrollTop;
  const limit = root.scrollHeight - root.clientHeight;
  if (limit <= 0 || (deltaY < 0 ? current <= 0 : current >= limit)) return;

  const unit = mode === 1 ? parseFloat(page.getComputedStyle(root).lineHeight) || 16
    : mode === 2 ? root.clientHeight : 1;
  event.preventDefault();
  page.scrollBy({ top: deltaY * unit, behavior: 'instant' });
};

function bindHomeBrandTrack(grid, controls, previous, next) {
  const sync = () => {
    const end = Math.max(0, grid.scrollWidth - grid.clientWidth);
    const canAdvance = grid.scrollLeft < end - 2;
    controls.hidden = end < 3;
    previous.setAttribute('aria-disabled', String(grid.scrollLeft < 2));
    next.setAttribute('aria-disabled', String(!canAdvance));
    grid.tabIndex = controls.hidden ? -1 : 0;
    grid.classList.toggle('has-more-columns', canAdvance);
  };
  const step = direction => {
    const button = direction < 0 ? previous : next;
    if (controls.hidden || button.getAttribute('aria-disabled') === 'true') return;
    const card = grid.querySelector('.casino-catalog-card');
    if (!card) return;
    const gap = parseFloat(getComputedStyle(grid).columnGap) || 0;
    const distance = homeBrandScrollStep(grid.clientWidth, card.getBoundingClientRect().width, gap);
    const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth';
    grid.scrollBy({ left: direction * distance, behavior });
  };
  previous.addEventListener('click', () => step(-1));
  next.addEventListener('click', () => step(1));
  grid.addEventListener('keydown', event => {
    if (event.target !== grid || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    step(event.key === 'ArrowLeft' ? -1 : 1);
  });
  grid.addEventListener('wheel', event => {
    // A wheel sequence can stay latched to the track after its direction changes.
    // Route each vertical event independently; horizontal wheel and touch remain native.
    if (!controls.hidden) forwardHomeBrandVerticalWheel(event);
  }, { passive: false });
  grid.addEventListener('scroll', sync, { passive: true });
  if (window.ResizeObserver) new ResizeObserver(sync).observe(grid);
  else window.addEventListener('resize', sync, { passive: true });
  return sync;
}

export const initHomeGamesMotion = localeText => {
  const section = document.querySelector('.home-new-games');
  bindMovingCardStrip({
    grid: section?.querySelector('.home-games-grid'),
    toolbar: section?.querySelector('.home-showcase-heading > div'),
    id: 'new-games-strip',
    headingId: 'new-games-title',
    localeText,
  });
};

// Switching again during the fade replaces the pending update without restarting it.
export function createMarketTransition(groups, reducedMotion) {
  let pending;
  return async update => {
    if (pending) {
      pending = update;
      return;
    }
    if (reducedMotion.matches || !groups.every(group => group.animate)) {
      update();
      return;
    }

    pending = update;
    const fades = groups.map(group => {
      group.inert = true;
      return group.animate({ opacity: 0 }, { duration: 150, easing: 'ease-in', fill: 'forwards' });
    });
    await Promise.allSettled(fades.map(fade => fade.finished));
    const render = pending;
    pending = null;
    fades.forEach(fade => fade.cancel());
    groups.forEach(group => { group.inert = false; });
    render();
    if (!reducedMotion.matches) {
      for (const group of groups) {
        group.animate([
          { opacity: 0, transform: 'translateY(8px)' },
          { opacity: 1, transform: 'translateY(0)' },
        ], { duration: 300, easing: 'ease-out' });
      }
    }
  };
}

function createMarketJump(grid, title, reducedMotion, localeText) {
  const mobile = window.matchMedia('(max-width: 768px)');
  const label = localeText('View results', 'Ergebnisse anzeigen', 'Ver resultados', 'Mostra risultati',
    'Pokaż wyniki', 'Показати результати', 'Ver resultados', 'Voir les résultats', 'नतीजे देखें', 'Näytä tulokset');
  const jump = document.createElement('button');
  jump.type = 'button';
  jump.className = 'home-market-jump';
  jump.setAttribute('aria-controls', grid.id);
  let timer;
  const dismiss = () => {
    clearTimeout(timer);
    window.removeEventListener('scroll', checkPosition);
    jump.removeEventListener('blur', dismiss);
    jump.remove();
  };
  const belowFold = () => mobile.matches && grid.getBoundingClientRect().top >= window.innerHeight;
  const checkPosition = () => {
    if (!belowFold() && !jump.matches(':focus-visible')) dismiss();
  };
  jump.addEventListener('click', () => {
    dismiss();
    title.focus({ preventScroll: true });
    title.scrollIntoView({ block: 'start', behavior: reducedMotion.matches ? 'instant' : 'smooth' });
  });
  const show = () => {
    dismiss();
    if (!belowFold()) return;
    jump.replaceChildren(...Array.from(title.children, child => child.cloneNode(true)));
    jump.setAttribute('aria-label', label + ': ' + title.textContent);
    document.body.append(jump);
    jump.addEventListener('blur', dismiss);
    window.addEventListener('scroll', checkPosition, { passive: true });
    timer = setTimeout(() => {
      if (!jump.matches(':focus-visible')) dismiss();
    }, 2000);
  };
  return { show, dismiss };
}

export const initHomePage = context => {
  const {
    BRANDS,
    COUNTRIES,
    BRAND_NEW_GAMES,
    pageCountry,
    SITE_LOCALE,
    normalizeText,
    normalizeAssetPath,
    createCasinoCard,
    applyBrandLogoBackgrounds,
    requestPaymentIconSync,
    brandPagePath,
    localeText,
    setBrandBackground,
    noCountryCasinos,
  } = context;

  // Follow the existing market priority for localized results and their games.
  const HOME_MARKET_PRIORITY_SLUGS = [
    'fraga-tr',
    'zarbet',
    'lizaro',
    'spinboss',
    'dragonia',
    'yepcasino',
    'sunpalace',
    'leon-casino',
    'stonevegas',
    'immerion',
    'lasvegasusa',
    'trino',
    'gamblezen',
    '10bet',
    'pinco',
    'ybets',
  ];
  
  
  const getHomeGeoCode = () => HOME_GEO_BY_LOCALE[SITE_LOCALE] || '';
  
  const getHomeGeoBrands = countryCode => {
    if (!countryCode) return [];
  
    return BRANDS.map((brand, index) => ({ brand, index, slug: getBrandDetailSlug(brand) }))
      .filter(({ brand, slug }) =>
        Boolean(
          slug &&
          brand.hasDetailPage &&
          brand.urlDetail &&
          brand.image &&
          !brand.notRecommended &&
          !brand.temporarilyUnavailable &&
          brand.countries?.some(code => code.toUpperCase() === countryCode)
        )
      );
  };
  
  const selectUniqueHomeBrands = (candidates, limit) => {
    const selected = [];
    const slugs = new Set();
  
    candidates.forEach(candidate => {
      if (selected.length >= limit || slugs.has(candidate.slug)) return;
      slugs.add(candidate.slug);
      selected.push(candidate);
    });
  
    return selected;
  };
  
  const getHomeRecommendationCandidates = countryCode => {
    const candidates = getHomeGeoBrands(countryCode);
    const priority = new Map(HOME_MARKET_PRIORITY_SLUGS.map((slug, index) => [slug, index]));
  
    return candidates.sort((a, b) => {
      const score = candidate =>
        (candidate.brand.top?.some(code => code.toUpperCase() === countryCode) ? 2000 : 0) +
        (priority.has(candidate.slug) ? 1000 - priority.get(candidate.slug) : 0) +
        (candidate.brand.isTopRated ? 200 : 0) +
        (candidate.brand.isExclusive ? 60 : 0) +
        (candidate.brand.isNew ? 30 : 0);
      return score(b) - score(a) || a.index - b.index;
    });
  };
  
  const getHomeRecommendationBrands = (countryCode, { limit = 18, prioritize = false } = {}) => {
    if (countryCode) {
      const candidates = getHomeRecommendationCandidates(countryCode);
      if (!prioritize) return selectUniqueHomeBrands(candidates, limit).map(({ brand }) => brand);
      const brands = selectUniqueHomeBrands(candidates, Infinity).map(({ brand }) => brand);
      return prioritizeHomeRecommendations(brands).slice(0, limit);
    }
    return getDefaultHomeRecommendations(BRANDS);
  };

  let syncHomeBrandTrack = () => {};
  let homeBrandResetFrame = 0;
  const renderHomeRecommendationCards = (brands = getHomeRecommendationBrands(getHomeGeoCode(), { prioritize: true })) => {
    const grid = document.querySelector('.home-recommendation-grid');
    if (!grid) return;
    const fragment = document.createDocumentFragment();
    brands.forEach((brand, index) => fragment.appendChild(createCasinoCard(brand, {
      favorite: true,
      previewPriority: !grid.children.length && index < 2 ? (index === 0 ? "high" : "auto") : null,
    })));
    if (!brands.length) {
      const empty = document.createElement('p');
      empty.className = 'home-market-empty';
      empty.textContent = noCountryCasinos;
      fragment.appendChild(empty);
    }
    cancelAnimationFrame(homeBrandResetFrame);
    grid.classList.add('is-resetting');
    grid.replaceChildren(fragment);
    grid.scrollTo({ left: 0, behavior: 'instant' });
    // Don't let an old snap point or an in-flight arrow scroll affect the next market.
    homeBrandResetFrame = requestAnimationFrame(() => {
      grid.scrollTo({ left: 0, behavior: 'instant' });
      grid.classList.remove('is-resetting');
      syncHomeBrandTrack();
    });
    syncHomeBrandTrack();
    applyBrandLogoBackgrounds();
    requestPaymentIconSync();
  };
  
  
  const latestReviewsLabel = localeText(
    'Latest casino reviews', 'Neue Casino-Bewertungen', 'Últimas reseñas de casinos', 'Nuove recensioni di casinò',
    'Najnowsze recenzje kasyn', 'Нові огляди казино', 'Novas avaliações de casinos', 'Avis récents sur les casinos',
    'नई कैसीनो समीक्षाएँ', 'Uudet kasinoarvostelut'
  );

  const renderHomeNewReviews = (homeGeo = getHomeGeoCode()) => {
    const grid = document.querySelector('.home-new-reviews-grid');
    if (!grid) return;

    if (grid.hasAttribute('data-review-market') && grid.dataset.reviewMarket === homeGeo) return;
    const fragment = document.createDocumentFragment();
    const published = grid.dataset.publishedReviews?.split(' ');
    const eligible = published ? BRANDS.filter(b => published.includes(getBrandDetailSlug(b))) : BRANDS;
    const reviewCandidates = selectLatestReviewBrands(eligible, { market: homeGeo, fallbackSlugs: HOME_NEW_REVIEW_SLUGS });
    fragment.append(...reviewCandidates.map(brand => createReviewCard(brand, context)));
  
    grid.replaceChildren(fragment);
    grid.dataset.reviewMarket = homeGeo;
    grid.closest('.home-new-reviews').hidden = !reviewCandidates.length;
  };
  
  const initHomeMarketFilter = () => {
    const directory = document.querySelector('.home-country-directory');
    const section = document.getElementById('recommended-brands');
    const grid = section?.querySelector('.home-recommendation-grid');
    if (!directory || !section || !grid) return;

    const countries = new Map(COUNTRIES.map(country => [country.slug, country.code.toUpperCase()]));
    let selectedLink = null;

    const title = section.querySelector('#home-brand-carousel-title');
    const toolbar = section.querySelector('.home-brand-toolbar-actions');
    const topCatalogLink = toolbar?.querySelector('a');
    const catalogFooter = section.querySelector('.home-market-catalog-footer');
    const bottomCatalogLink = catalogFooter?.querySelector('a');
    if (!title || !topCatalogLink || !bottomCatalogLink) return;
    const defaultTitle = title.textContent;
    const defaultCatalog = [topCatalogLink, bottomCatalogLink].map(link => ({
      href: link.href, text: link.textContent, hidden: link.hidden,
    }));
    const controls = document.createElement('div');
    controls.className = 'home-brand-carousel-controls';
    controls.hidden = true;
    const arrow = (direction, label) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = `home-brand-arrow home-brand-arrow--${direction}`;
      button.setAttribute('aria-controls', grid.id);
      button.setAttribute('aria-label', label);
      return button;
    };
    const previous = arrow('previous', localeText('Previous brands', 'Vorherige Anbieter', 'Marcas anteriores', 'Marchi precedenti', 'Poprzednie marki', 'Попередні бренди', 'Marcas anteriores', 'Marques précédentes', 'पिछले ब्रांड', 'Edelliset brändit'));
    const next = arrow('next', localeText('Next brands', 'Nächste Anbieter', 'Marcas siguientes', 'Marchi successivi', 'Następne marki', 'Наступні бренди', 'Próximas marcas', 'Marques suivantes', 'अगले ब्रांड', 'Seuraavat brändit'));
    controls.append(previous, next);
    toolbar.append(controls);
    syncHomeBrandTrack = bindHomeBrandTrack(grid, controls, previous, next);

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const transition = createMarketTransition([section, document.querySelector('.home-new-reviews-grid')].filter(Boolean), reducedMotion);
    const jump = createMarketJump(grid, title, reducedMotion, localeText);
    const renderDefaultMarket = () => {
      delete section.dataset.selectedCountry;
      title.textContent = defaultTitle;
      [topCatalogLink, bottomCatalogLink].forEach((link, index) => {
        const original = defaultCatalog[index];
        link.href = original.href;
        link.textContent = original.text;
        link.hidden = original.hidden;
      });
      topCatalogLink.classList.remove('home-market-catalog-link');
      catalogFooter.classList.add('home-market-catalog-footer--mobile-default');
      catalogFooter.hidden = false;
      renderHomeRecommendationCards(getHomeRecommendationBrands(''));
      renderHomeNewReviews('');
    };
    const renderMarket = (link, slug, code, showJump) => {
      // A pending fade must never overwrite a later reset or country selection.
      if (selectedLink !== link) return;
      section.dataset.selectedCountry = slug;
      const countryName = document.createElement('span');
      countryName.textContent = link.textContent.trim();
      title.replaceChildren(countryName);
      const flagSrc = link.querySelector('img.flag')?.getAttribute('src');
      if (flagSrc) {
        const flag = document.createElement('img');
        flag.className = 'home-market-title-flag';
        flag.src = flagSrc;
        flag.alt = '';
        title.prepend(flag);
      }
      const catalogLabel = homeCountryCatalogLabel(countryName.textContent, slug, localeText);
      for (const catalogLink of [topCatalogLink, bottomCatalogLink]) {
        catalogLink.href = link.href;
        catalogLink.textContent = catalogLabel;
        catalogLink.hidden = false;
      }
      const brands = getHomeRecommendationBrands(code, { limit: Infinity });
      catalogFooter.classList.remove('home-market-catalog-footer--mobile-default');
      catalogFooter.hidden = false;
      topCatalogLink.classList.add('home-market-catalog-link');
      renderHomeRecommendationCards(brands);
      renderHomeNewReviews(code);
      if (showJump) jump.show();
    };

    const selectMarket = (link, slug, automatic = false) => {
      const code = countries.get(slug);
      if (!code) return;
      if (link === selectedLink) {
        if (!automatic) {
          resetHomeCountry({ source: 'active_country', locale: SITE_LOCALE, country: slug });
          clearMarket();
        }
        return;
      }
      selectedLink?.removeAttribute('aria-current');
      jump.dismiss();
      selectedLink = link;
      selectedLink.setAttribute('aria-current', 'true');
      setHomeCountryState(slug);
      if (automatic) {
        renderMarket(link, slug, code, false);
      } else {
        countrySuggestion?.select(link, slug);
        transition(() => renderMarket(link, slug, code, true));
      }
    };

    const countrySuggestion = bindHomeCountrySuggestion(directory, {
      COUNTRIES, localeText, SITE_LOCALE,
      onSuggestion: (link, slug) => selectMarket(link, slug, true),
    });

    const clearMarket = () => {
      countrySuggestion?.clear();
      jump.dismiss();
      selectedLink?.removeAttribute('aria-current');
      selectedLink = null;
      renderDefaultMarket();
    };
    const restoreMarket = () => {
      const state = getHomeCountryState();
      const cloud = directory.querySelector('.countries-cloud');
      const match = countries.has(state) && [...cloud.querySelectorAll('a.country-link')]
        .find(link => link.pathname.split('/').filter(Boolean).at(-1) === state);
      if (match) {
        if (selectedLink && selectedLink !== match) countrySuggestion?.clear();
        selectMarket(match, state, true);
        revealCountryButton(cloud, match);
      } else {
        // A stored reset must restore the global catalog, not the locale's former market.
        if (state === ALL_COUNTRIES || selectedLink) clearMarket();
        else renderDefaultMarket();
      }
    };
    window.addEventListener(COUNTRY_RESET_EVENT, clearMarket);
    window.addEventListener('pageshow', event => { if (event.persisted) restoreMarket(); });
    restoreMarket();

    directory.addEventListener('click', event => {
      const link = event.target.closest('.countries-cloud a.country-link');
      if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const slug = link.pathname.split('/').filter(Boolean).at(-1);
      if (!countries.has(slug)) return;
      event.preventDefault();
      selectMarket(link, slug);
    });
  };

  const initCountryCatalogReviews = () => {
    const catalog = document.querySelector('.country-catalog-results');
    if (!catalog) return;
    if (catalog.nextElementSibling?.matches('.country-catalog-reviews')) {
      return;
    }
    const section = document.createElement('section');
    const content = document.createElement('div');
    const title = document.createElement('h2');
    const grid = document.createElement('div');
    section.className = 'home-new-reviews country-catalog-reviews';
    section.setAttribute('aria-labelledby', 'new-reviews-title');
    content.className = 'container';
    title.id = 'new-reviews-title';
    title.textContent = latestReviewsLabel;
    grid.className = 'home-new-reviews-grid';
    content.append(title, grid);
    section.append(content);
    catalog.after(section);
    renderHomeNewReviews(pageCountry);
  };

  const renderLocalizedHomeGames = () => {
    const homeGeo = getHomeGeoCode();
    const grid = document.querySelector('.home-games-grid');
    if (!homeGeo || !grid) return;
  
    const candidates = getHomeRecommendationCandidates(homeGeo).filter(candidate =>
      Array.isArray(BRAND_NEW_GAMES[candidate.slug]) && BRAND_NEW_GAMES[candidate.slug].length
    );
    const selected = [];
    const brandSlugs = new Set();
    const gameNames = new Set();
  
    candidates.forEach(candidate => {
      if (selected.length >= 18 || brandSlugs.has(candidate.slug)) return;
      const games = BRAND_NEW_GAMES[candidate.slug] || [];
      const game = games.find(item => {
        const key = normalizeText(item?.name).trim().toLocaleLowerCase();
        return item?.image && key && !gameNames.has(key);
      });
      if (!game) return;
      brandSlugs.add(candidate.slug);
      gameNames.add(normalizeText(game.name).trim().toLocaleLowerCase());
      selected.push({ brand: candidate.brand, game });
    });
  
    const fragment = document.createDocumentFragment();
    selected.forEach(({ brand, game }) => {
      const brandName = normalizeText(brand.name);
      const gameName = normalizeText(game.name);
      const link = document.createElement('a');
      const image = document.createElement('img');
      const copy = document.createElement('span');
      const title = document.createElement('strong');
      const detail = document.createElement('small');
  
      link.className = 'home-game-card';
      link.href = brandPagePath(brand);
      image.src = game.image;
      image.alt = ''; // Game and casino names are already part of the link's text.
      image.loading = 'lazy';
      image.decoding = 'async';
      title.textContent = gameName;
      detail.textContent = brandName;
  
      copy.append(title, detail);
      link.append(image, copy);
      fragment.appendChild(link);
    });
  
    grid.replaceChildren(fragment);
  };

  const initMobileEditorialMethod = () => {
    const articles = document.querySelectorAll('.home-editorial-method .home-method-grid article');
    if (!articles.length) return;

    const collapsedLabel = localeText(
      'Show check details',
      'Prüfdetails anzeigen',
      'Mostrar los detalles de la revisión',
      'Mostra i dettagli del controllo',
      'Pokaż szczegóły weryfikacji',
      'Показати деталі перевірки',
      'Mostrar detalhes da verificação',
      'Afficher les détails du contrôle',
      'जाँच का विवरण दिखाएँ',
      'Näytä tarkistuksen tiedot'
    );
    const expandedLabel = localeText(
      'Hide check details',
      'Prüfdetails ausblenden',
      'Ocultar los detalles de la revisión',
      'Nascondi i dettagli del controllo',
      'Ukryj szczegóły weryfikacji',
      'Сховати деталі перевірки',
      'Ocultar detalhes da verificação',
      'Masquer les détails du contrôle',
      'जाँच का विवरण छिपाएँ',
      'Piilota tarkistuksen tiedot'
    );

    bindMobileEditorialCards(articles, {
      idPrefix: 'home-method',
      labels: { collapsed: collapsedLabel, expanded: expandedLabel },
    });
  };

  if (pageCountry) {
    initCountryCatalogReviews();
    return;
  }
  initHomeMarketFilter();
  renderLocalizedHomeGames();
  initHomeGamesMotion(localeText);
  initMobileEditorialMethod();
};
