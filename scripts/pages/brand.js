// Brand-review module. Loaded only on body[data-brand] pages.

import { isBrandSportsSection } from './brand-layout.js?v=20261118-brand-games-row';
import { classifyReviewSection, compareReviewSections, reviewSectionLabel } from './brand-review-order.js?v=20261123-single-row';
import { initBrandReviewStrips } from './brand-review-strips.js?v=20261123-single-row';
import { initBrandProviderStrips, insertBrandProviderSection } from './brand-provider-strip.js?v=20261127-realtime-gaming';

const sportsbookHeadingPattern = /^(?:sportsbook|sportwetten|apuestas deportivas|scommesse sportive|zakłady sportowe|букмекер(?:ський розділ)?|спортбук|спортивні ставки|ставки на спорт|apostas desportivas|apostas esportivas|paris sportifs|स्पोर्ट्सबुक|खेल सट्टेबाज़ी|urheiluvedonlyönti)$/iu;
export const isSportsbookFeatureHeading = heading => sportsbookHeadingPattern.test(String(heading || '').trim());
export const BRAND_TABLE_TOPICS = Object.freeze(['summary', 'bonuses', 'bonus-terms', 'games', 'sports', 'cashier', 'trust']);
export const resolveBrandSnapshotKey = (configs, brand, pageKey) => {
  const slug = brand?.urlDetail?.match(/^\/?brands\/([a-z0-9-]+)\.html$/i)?.[1]?.toLowerCase();
  const fallback = String(pageKey || '').trim().toLowerCase();
  return [slug, fallback].find(key => key && Object.hasOwn(configs, key)) ?? null;
};
const bonusTermsId = /(?:^|-)(?:bonus-(?:terms|rules)|wagering)$/i;
const bonusTermsHeading = /^(?:(?:important |casino )?bonus (?:terms|rules)|wagering requirements|wichtige bonusbedingungen|condiciones del bono importantes|termini importanti del bonus|ważne warunki bonusu|важливі бонусні умови|termos importantes de b[oó]nus|conditions importantes des bonus|महत्वपूर्ण बोनस शर्तें|tärkeät bonusehdot)(?:$|[\s:–&])/iu;

// Legacy pages may already have separate terms tables under the Bonuses topic.
// Split only terms-only sections, never arbitrary rows from an offer table.
export function findSeparateBonusTerms(sections) {
  const tables = sections.filter(section => section.kind === 'bonuses' && section.rows > 0);
  const conditions = tables.filter(({ id, heading }) => bonusTermsId.test(id) || bonusTermsHeading.test(heading.normalize('NFC').trim()));
  if (conditions.length === 0 || conditions.length === tables.length ||
      tables.reduce((sum, section) => sum + section.rows, 0) < 6) return [];
  return conditions;
}
export function mobileReviewTableMode(rows, columnCount) {
  if (!rows.length) return 'stack';
  if (columnCount === 2 && rows.every(row => row.cells[0].matches('th[scope="row"]'))) return 'key-value';
  if (columnCount !== 3) return 'stack';
  const texts = rows.map(row => Array.from(row.cells, cell => cell.textContent.trim()));
  const concise = texts.every(row => row.every(value => value.length <= 30));
  const numeric = texts.every(row => row.filter(value => /\p{N}/u.test(value)).length >= 2);
  return concise && numeric ? 'matrix' : 'stack';
}
const BRAND_DETAIL_TOPICS = [...BRAND_TABLE_TOPICS, 'rewards'].sort(compareReviewSections);
const REVIEW_DETAIL_ORDER = [...BRAND_DETAIL_TOPICS, 'suitability', 'more'];
export const belongsInReviewDetails = ({ kind, rail, hasTable, explicit = false }) => {
  if (!REVIEW_DETAIL_ORDER.includes(kind)) return false;
  if (kind === 'sports') return !rail || rail === 'betting';
  return !rail && (hasTable || (explicit && BRAND_DETAIL_TOPICS.includes(kind)));
};

export const groupBrandReviewDetails = sections => {
  const eligible = sections.filter(belongsInReviewDetails);
  if (!eligible.some(section => section.hasTable || section.explicit)) return [];
  return REVIEW_DETAIL_ORDER.map(kind => [kind, eligible.filter(section => section.kind === kind)])
    .filter(([, entries]) => entries.length);
};

export const initBrandPage = context => {
  const {
    BRANDS,
    BRAND_SNAPSHOT_CONFIGS,
    SITE_LOCALE,
    uiCopy,
    normalizeText,
    normalizeAssetPath,
    findBrandByPageKey,
    normalizeBrandKey,
    getDisabledBrandCopy,
    getBlockedCtaMarkup,
    escapeHtml,
    slugifyText,
    localeText,
    syncHeaderFlowMetrics,
    setBrandBackground,
  } = context;

  const getBrandSnapshotName = () => {
    const registryName = findBrandByPageKey(context.brandKey)?.name;
    if (registryName) return registryName;
    const heading = document.querySelector('.hero h1, .hero-content h1, h1');
    if (!heading) return 'This brand';
    return normalizeText(heading.textContent).replace(/\s+Review$/i, '').trim() || 'This brand';
  };
  
  const initStickyBrandTitle = () => {
    const brandKey = document.body.dataset.brand?.toLowerCase();
    if (!brandKey) return;
    const brand = findBrandByPageKey(brandKey);
    const isBlocked = Boolean(brand?.notRecommended);
    const isUnavailable = Boolean(brand?.temporarilyUnavailable);
  
    const source = document.querySelector('.brand-sticky-aside') || document.querySelector('.hero');
    const heading = source?.querySelector('h1');
    const brandLogo = source?.querySelector('.brand-logo');
    const heroCta = source?.querySelector('a.cta-brands[href]');
    const header = document.querySelector('.header');
    if (!source || !heading || !header) return;
    if (document.querySelector('.brand-sticky-title')) return;
  
    const titleText = normalizeText(heading.textContent).trim();
    if (!titleText) return;
  
    const casinoHref = heroCta?.getAttribute('href')?.trim() || '';
    if (!casinoHref && !isBlocked) return;
  
    const brandLogoSrc = brandLogo?.getAttribute('src') || '';
    const brandLogoMarkup = brandLogoSrc
      ? `
        <span class="brand-sticky-title__brand" aria-hidden="true">
          <img
            class="brand-sticky-title__brand-logo"
            src="${brandLogoSrc}"
            alt=""
          />
        </span>
      `
      : '';
  
    const stickyTitle = document.createElement(isBlocked ? 'div' : 'a');
    stickyTitle.className = 'brand-sticky-title';
    if (isBlocked) {
      stickyTitle.classList.add('is-not-recommended');
      stickyTitle.classList.toggle('is-temporarily-unavailable', isUnavailable);
      stickyTitle.setAttribute('role', 'status');
      stickyTitle.setAttribute(
        'aria-label',
        isUnavailable
          ? localeText(`${titleText} is currently unavailable`, `${titleText} ist derzeit nicht verfügbar`, `${titleText} no está disponible actualmente`)
          : localeText(`${titleText} is not recommended`, `${titleText} wird nicht empfohlen`, `${titleText} no está recomendado`)
      );
    } else {
      stickyTitle.href = casinoHref;
      stickyTitle.target = heroCta?.getAttribute('target') || '_blank';
      stickyTitle.rel = heroCta?.getAttribute('rel') || 'noopener noreferrer nofollow sponsored';
      stickyTitle.setAttribute('aria-label', localeText(`Visit ${titleText}`, `${titleText} besuchen`, `Visitar ${titleText}`));
    }
    stickyTitle.innerHTML = `
      <div class="brand-sticky-title__inner">
        ${brandLogoMarkup}
        <span class="brand-sticky-title__text">${titleText}</span>
        <span class="brand-sticky-title__cta${isBlocked ? ' cta-blocked' : ''}">
          ${isBlocked ? getBlockedCtaMarkup(brand) : uiCopy.visitCasino}
        </span>
      </div>
    `;
    setBrandBackground(stickyTitle.querySelector('.brand-sticky-title__brand'), brand?.bgColor);
  
    document.body.appendChild(stickyTitle);
  
    const updateStickyVisibility = () => {
      const headerHeight = header.offsetHeight || 0;
      const headingBottom = heading.getBoundingClientRect().bottom;
      const shouldShow = headingBottom <= headerHeight + 16;
      stickyTitle.classList.toggle('is-visible', shouldShow);
    };
  
    updateStickyVisibility();
  
    window.addEventListener('scroll', updateStickyVisibility, { passive: true });
    window.addEventListener('resize', updateStickyVisibility);
  };
  
  const normalizeFinalBrandCtaLabels = () => {
    document
      .querySelectorAll('body[data-brand] .final-cta-glass a.cta-brands')
      .forEach(link => {
        link.textContent = uiCopy.claimBonusPlay;
      });
  };

  const removeFinalBrandCtas = () => {
    document.querySelectorAll('body[data-brand] .final-cta-glass').forEach(card => {
      const section = card.closest('section.container');
      if (section && section.children.length === 1) {
        section.remove();
        return;
      }

      card.remove();
    });
  };
  
  const getShortBrandSectionLabel = title => {
    const normalizedTitle = normalizeText(title);
    const lowerTitle = normalizedTitle.toLowerCase();
  
    if (/why players choose|warum spieler|por qué los jugadores|perché i giocatori scelgono|dlaczego gracze wybierają|чому гравці обирають|por que os jogadores escolhem/.test(lowerTitle)) return localeText('Highlights', 'Highlights', 'Aspectos clave', null, null, 'Головне');
    if (/available countries|verfügbare länder|países disponibles|paesi disponibili|dostępne kraje|доступні країни/.test(lowerTitle)) return localeText('Countries', 'Länder', 'Países', null, null, 'Країни');
    if (/payment|zahlung|pago|pagament|płatno/.test(lowerTitle)) return localeText('Payments', 'Zahlungen', 'Pagos');
    if (
      /games|slots|live betting|betting snapshot|spiele|sportwetten|juegos|tragaperras|apuestas|giochi|scommesse|gry|automaty|zakłady|ігри|ігор|слоти|ставки|jogos|apostas|jeux|pelit|vedonlyön|गेम|बेटिंग/.test(lowerTitle)
    ) return localeText('Games', 'Spiele', 'Juegos', 'Giochi', 'Gry', 'Ігри', 'Jogos', 'Jeux', 'गेम', 'Pelit');
    if (/bonus|promotion|aktion|bono|promoción|promozion|promocj|бонус|акці/.test(lowerTitle)) return localeText('Bonuses', 'Boni', 'Bonos', null, null, 'Бонуси');
    if (/checklist|checkliste|lista de control|lista di controllo|lista kontrolna|lista de verificação/.test(lowerTitle)) return localeText('Checklist', 'Checkliste', 'Lista');
    if (/licensing|trust|lizenz|vertrauen|licencia|confianza|licenz|fiducia|affidabil|licenc|wiarygod|licença|confiança|fiabilidade/.test(lowerTitle)) return localeText('Trust', 'Vertrauen', 'Confianza');
    if (/faq|pregunta|pergunt|question|domand|pytan|питан|kysytt|kysym|सवाल|प्रश्न/.test(lowerTitle)) return 'FAQ';
    if ((/pros|vorteile|ventajas|vantaggi|zalety|plusy|переваги|плюси|vantagens|\bpro\b/.test(lowerTitle)) && (/cons|nachteile|desventajas|svantaggi|contro|wady|minusy|недоліки|мінуси|desvantagens|contras/.test(lowerTitle))) return localeText('Pros & Cons', 'Vor- & Nachteile', 'Ventajas y desventajas', null, null, 'Переваги та недоліки');
    if (/suits|passt|geeignet|ideal para|ideale per|adatto|najlepsze dla|odpowiednie dla/.test(lowerTitle)) return localeText('Best For', 'Geeignet für', 'Ideal para');
  
    return normalizedTitle.replace(/\s+Review$/i, '').split(/[,&:|]/)[0].trim().slice(0, 18);
  };
  
  const initBrandSectionNav = () => {
    const heroContent =
      document.querySelector('body[data-brand] .brand-sticky-aside .hero-content') ||
      document.querySelector('body[data-brand] .hero-content');
    const reviewRoot =
      document.querySelector('body[data-brand] .brand-sticky-review-layout') ||
      document.querySelector('body[data-brand] main.content-review') ||
      document.querySelector('body[data-brand]');
    if (!heroContent || !reviewRoot || heroContent.querySelector('.brand-section-nav')) return;
  
    const titleSelector = [
      '.brand-hero-why > .title',
      '.brand-why-heading > .title',
      '[data-review-strip] > .title',
      '.brand-countries > .title',
      '.brand-payments > .title',
      '.brand-availability-widget .title',
      '.content-review > section > .title',
      '.content-review > section > h2',
      '.content-article > section > .title',
      '.content-article > section > h2',
      '.brand-sticky-aside > .brand-sidebar-section > :is(.title, h2)',
      '.final-cta-glass .title',
    ].join(', ');
  
    const headings = Array.from(reviewRoot.querySelectorAll(titleSelector))
      .map(heading => {
        const text = normalizeText(heading.textContent).trim();
        const kind = heading.closest('[data-review-section]')?.dataset.reviewSection;
        const legacyLabel = normalizeText(heading.dataset.navLabel || '').trim() ||
          (kind === 'sports' ? reviewSectionLabel('sports', localeText) : getShortBrandSectionLabel(text));
        return { heading, text, kind: kind || 'more', legacyLabel };
      })
      .filter(item => item.text && !item.heading.closest('[hidden]'));
  
    if (!headings.length) return;
  
    headings.forEach(({ heading, legacyLabel }, index) => {
      if (!heading.id) {
        const baseId = slugifyText(legacyLabel || heading.textContent) || `brand-section-${index + 1}`;
        let nextId = baseId;
        let suffix = 2;
        while (document.getElementById(nextId)) {
          nextId = `${baseId}-${suffix}`;
          suffix += 1;
        }
        heading.id = nextId;
      }
    });

    const firstByTopic = new Map();
    headings.forEach(item => {
      if (!firstByTopic.has(item.kind)) firstByTopic.set(item.kind, item.heading);
    });
    const topics = [...firstByTopic].sort(([left], [right]) => compareReviewSections(left, right));
  
    const nav = document.createElement('nav');
    nav.className = 'brand-section-nav';
    const navTitle = localeText(
      'Contents', 'Inhalt', 'Índice', 'Indice', 'Spis treści',
      'Зміст огляду', 'Índice', 'Sommaire', 'विषय-सूची', 'Sisältö'
    );
    nav.setAttribute('aria-label', navTitle);
    nav.innerHTML = `
      <p class="brand-section-nav__title" aria-hidden="true">${escapeHtml(navTitle)}</p>
      <div class="brand-section-nav__links">
        ${topics
          .map(
            ([kind, heading]) => `
              <a href="#${escapeHtml(heading.id)}" data-review-topic="${kind}">${escapeHtml(heading.closest('[data-review-tab-label]')?.dataset.reviewTabLabel || reviewSectionLabel(kind, localeText))}</a>
            `
          )
          .join('')}
      </div>
    `;

    const ctaWrapper = heroContent.querySelector('.hero-cta-wrapper');
    if (ctaWrapper) {
      ctaWrapper.insertAdjacentElement('afterend', nav);
    } else {
      heroContent.appendChild(nav);
    }
    observeBrandSectionNav(nav, reviewRoot);
  };

  const observeBrandSectionNav = (nav, reviewRoot) => {
    const header = document.querySelector('.header');
    const main = reviewRoot.querySelector('.brand-sticky-main') || reviewRoot;
    const links = () => Array.from(nav.querySelectorAll('a[data-review-topic]'));
    const targetForHash = hash => {
      try {
        return hash && document.getElementById(decodeURIComponent(hash.slice(1)));
      } catch {
        return null;
      }
    };
    const setCurrent = (link, candidates = links()) => candidates.forEach(candidate => {
      if (candidate === link && candidate.getAttribute('aria-current') !== 'location') {
        candidate.setAttribute('aria-current', 'location');
      } else if (candidate !== link && candidate.hasAttribute('aria-current')) {
        candidate.removeAttribute('aria-current');
      }
    });

    let explicit = null;
    let pendingHash = window.location.hash;
    let frame = 0;
    const selectHash = (hash, candidates) => {
      const target = targetForHash(hash);
      const block = target?.closest('[data-review-section]') || target;
      const link = candidates.find(item => item.hash === hash) ||
        candidates.find(item => item.dataset.reviewTopic === block?.dataset.reviewSection);
      if (!link || !block) return;
      const panel = block.closest('.brand-review-details__panel');
      const readingBlock = panel?.firstElementChild === block ? panel.closest('.brand-review-details') : block;
      explicit = { block: readingBlock, link, until: performance.now() + 1300 };
      setCurrent(link, candidates);
    };
    const update = () => {
      frame = 0;
      const candidates = links();
      if (pendingHash) {
        selectHash(pendingHash, candidates);
        pendingHash = '';
      }
      const readingLine = Math.max(0, header?.getBoundingClientRect().bottom || 0) + 50;
      if (explicit) {
        const position = explicit.block.getBoundingClientRect();
        if (position.top <= readingLine && position.bottom > readingLine) {
          explicit.until = 0;
          setCurrent(explicit.link, candidates);
          return;
        }
        if (performance.now() < explicit.until) return;
        explicit = null;
      }

      let active = candidates[0];
      let closest = -Infinity;
      for (const block of main.querySelectorAll('[data-review-section]:not([hidden])')) {
        const position = block.getBoundingClientRect();
        if (position.height === 0 || position.top > readingLine || position.top < closest) continue;
        const link = candidates.find(item => item.dataset.reviewTopic === block.dataset.reviewSection);
        if (link) {
          active = link;
          closest = position.top;
        }
      }
      if (active) setCurrent(active, candidates);
    };
    const schedule = () => { if (!frame) frame = window.requestAnimationFrame(update); };
    nav.addEventListener('click', event => {
      const link = event.target.closest('a[data-review-topic]');
      if (link && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
        selectHash(link.hash, links());
      }
    });
    window.addEventListener('hashchange', () => {
      pendingHash = window.location.hash;
      if (!pendingHash) explicit = null;
      schedule();
    });
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });
    reviewRoot.addEventListener('brand-review-tab-change', () => {
      explicit = null;
      schedule();
    });
    schedule();
  };
  
  const initBrandHeroPanels = () => {
    const heroContent = document.querySelector('body[data-brand] .hero-content');
    if (!heroContent || heroContent.dataset.panelsReady === 'true') return;
  
    const logo = heroContent.querySelector(':scope > .brand-logo-container');
    const nav = heroContent.querySelector(':scope > .brand-section-nav');
    if (!logo) return;
  
    const logoPanel = document.createElement('div');
    logoPanel.className = 'brand-hero-panel brand-hero-logo-panel';
    logoPanel.appendChild(logo);
  
    const summaryPanel = document.createElement('div');
    summaryPanel.className = 'brand-hero-panel brand-hero-summary-panel';
  
    const summaryNodes = Array.from(heroContent.children).filter(child => child !== logo && child !== nav);
    summaryPanel.append(...summaryNodes);
  
    const panels = [logoPanel];
    if (nav) {
      const navPanel = document.createElement('div');
      navPanel.className = 'brand-hero-panel brand-hero-nav-panel';
      navPanel.appendChild(nav);
      panels.push(navPanel);
    }
    panels.push(summaryPanel);
  
    heroContent.replaceChildren(...panels);
    heroContent.dataset.panelsReady = 'true';
  };

  const initReviewerByline = () => {
    const summaryPanel = document.querySelector(
      'body[data-brand] .brand-hero-summary-panel'
    );
    if (!summaryPanel || summaryPanel.querySelector('.brand-reviewer-byline')) return;

    const authorPrefix = SITE_LOCALE === 'en' ? '' : `/${SITE_LOCALE}`;
    const authorHref = `${authorPrefix}/authors/odri-chambers/`;
    const reviewedBy = localeText(
      'Reviewed by',
      'Geprüft von',
      'Revisado por',
      'Verificato da',
      'Zweryfikowane przez',
      'Перевірила',
      'Revisto por',
      'Vérifié par',
      'समीक्षा की',
      'Arvioinut'
    );
    const expertRole = localeText(
      'iGaming Expert',
      'iGaming-Expertin',
      'Experta en iGaming',
      'Esperta iGaming',
      'Ekspertka iGaming',
      'Експертка з iGaming',
      'Especialista em iGaming',
      'Experte iGaming',
      'iGaming विशेषज्ञ',
      'iGaming-asiantuntija'
    );

    const byline = document.createElement('a');
    byline.className = 'brand-reviewer-byline';
    byline.href = authorHref;
    byline.rel = 'author';
    byline.setAttribute('aria-label', `${reviewedBy} Odri Chambers, ${expertRole}`);
    byline.innerHTML = `
      <span class="brand-reviewer-byline__avatar" aria-hidden="true">
        <img
          src="/images/team/odri-chambers.jpg"
          alt=""
          width="800"
          height="800"
          loading="lazy"
          decoding="async"
        />
      </span>
      <span class="brand-reviewer-byline__copy">
        <span>${escapeHtml(reviewedBy)} <strong>Odri Chambers</strong></span>
        <span>${escapeHtml(expertRole)}</span>
      </span>
    `;

    summaryPanel.prepend(byline);
  };

  const initMobileTableDisclosures = () => {
    const collapsedLabel = localeText(
      'Show full table',
      'Vollständige Tabelle anzeigen',
      'Mostrar la tabla completa',
      'Mostra la tabella completa',
      'Pokaż całą tabelę',
      'Показати всю таблицю',
      'Mostrar a tabela completa',
      'Afficher le tableau complet',
      'पूरी तालिका दिखाएँ',
      'Näytä koko taulukko'
    );
    const expandedLabel = localeText(
      'Show fewer rows',
      'Weniger Zeilen anzeigen',
      'Mostrar menos filas',
      'Mostra meno righe',
      'Pokaż mniej wierszy',
      'Показати менше рядків',
      'Mostrar menos linhas',
      'Afficher moins de lignes',
      'कम पंक्तियाँ दिखाएँ',
      'Näytä vähemmän rivejä'
    );

    document
      .querySelectorAll('body[data-brand] :is(.content-review, .content-article) > section.container table')
      .forEach((table, index) => {
        if (table.dataset.mobileDisclosureReady === 'true') {
          return;
        }
        const rows = table.querySelectorAll('tbody > tr');
        if (rows.length <= 3) return;

        const tableId = table.id || `brand-table-${normalizeBrandKey(context.brandKey || 'review')}-${index + 1}`;
        table.id = tableId;
        table.classList.add('brand-mobile-table');
        if (rows.length > 4) table.classList.add('brand-table-is-long');
        table.dataset.mobileDisclosureReady = 'true';

        const toggle = document.createElement('button');
        toggle.type = 'button';
        toggle.className = 'brand-table-toggle';
        toggle.setAttribute('aria-controls', tableId);

        const syncToggle = isExpanded => {
          table.classList.toggle('is-mobile-expanded', isExpanded);
          toggle.setAttribute('aria-expanded', isExpanded ? 'true' : 'false');
          toggle.innerHTML = `<span>${isExpanded ? expandedLabel : collapsedLabel}</span><i aria-hidden="true"></i>`;
        };

        toggle.addEventListener('click', () => {
          syncToggle(toggle.getAttribute('aria-expanded') !== 'true');
        });
        table.insertAdjacentElement('afterend', toggle);
        syncToggle(false);
      });
  };

  // Separate clearly labeled sportsbook cards from mixed feature grids.
  const splitSportsbookCards = () => {
    const layout = document.querySelector('.brand-sticky-review-layout');
    if (!layout) return;
    layout.querySelectorAll('.brand-sticky-main .content-review > section:not([data-brand-rail])').forEach(section => {
      const cards = Array.from(section.querySelectorAll(':scope > .features-grid > .feature-card, :scope > .premium-grid > .feature-card'));
      const betting = cards.filter(card => isSportsbookFeatureHeading(
        normalizeText(card.querySelector(':scope > :is(strong, h3, h4)')?.textContent || '').trim()
      ));
      if (!betting.length || betting.length === cards.length) return;

      const bettingSection = document.createElement('section');
      bettingSection.className = 'container brand-betting-section';
      bettingSection.dataset.brandRail = 'betting';
      const heading = document.createElement('h2');
      heading.className = 'title';
      heading.textContent = localeText(
        'Sportsbook', 'Sportwetten', 'Apuestas deportivas', 'Scommesse sportive', 'Zakłady sportowe',
        'Ставки на спорт', 'Apostas desportivas', 'Paris sportifs', 'स्पोर्ट्सबुक', 'Urheiluvedonlyönti'
      );
      const grid = document.createElement('div');
      grid.className = 'features-grid';
      if (betting.length === 1) {
        betting[0].querySelector(':scope > :is(strong, h3, h4)')?.remove();
        grid.classList.add('brand-betting-summary');
      }
      grid.append(...betting);
      bettingSection.append(heading, grid);
      section.after(bettingSection);
    });
  };

  const normalizeBrandReviewBlocks = () => {
    const layout = document.querySelector('.brand-sticky-review-layout');
    const main = layout?.querySelector(':scope > .brand-sticky-main');
    if (!main) return;
    const article = main.querySelector('.content-review');
    const mark = (element, kind) => { if (element) element.dataset.reviewSection = kind; };
    const highlights = main.querySelector('#brand-why-section, .brand-hero-why');
    const countries = main.querySelector('.brand-countries');
    const payments = main.querySelector('.brand-payments');
    mark(highlights, 'highlights');
    mark(countries, 'countries');
    mark(payments, 'methods');

    // These blocks are generated from registry data; omit an empty group instead of
    // adding a heading and link which do not go anywhere.
    const brand = findBrandByPageKey(context.brandKey);
    if (brand && countries && !brand.countries?.some(Boolean) && !countries.querySelector('#brand-countries > *')) {
      countries.hidden = true;
    }
    if (brand && payments && !brand.payments?.some(Boolean) && !payments.querySelector('#brand-payments > *')) {
      payments.hidden = true;
    }

    // The product snapshot shares the games topic, regardless of where a source placed it.
    const snapshot = main.querySelector('.brand-availability-widget')?.closest('section');
    if (snapshot && article) article.append(snapshot);
    mark(snapshot, 'games');

    main.querySelectorAll('.content-review, .content-article').forEach(contents => {
      const sections = Array.from(contents.querySelectorAll(':scope > section'));
      for (const section of sections) {
        if (section === snapshot) continue;
        const title = section.querySelector(':scope > :is(h2, .title)');
        const heading = normalizeText(title?.textContent || '').trim();
        const kind = classifyReviewSection({
          id: section.id,
          heading,
          navLabel: title?.dataset.navLabel,
          kind: section.dataset.reviewSection,
          isSports: isBrandSportsSection({ kind: section.dataset.brandRail, id: section.id, heading }),
          isFaq: Boolean(section.querySelector(':scope > :is(.site-faq-list, .faq-grid)')),
          isPros: Boolean(section.querySelector(':scope > .pros-cons-grid')),
        });
        mark(section, kind);
        if (kind === 'sports') section.classList.add('brand-betting-section');
      }
      const bonusSections = sections.filter(section => section.dataset.reviewSection === 'bonuses')
        .map(section => ({
          section, kind: section.dataset.reviewSection, id: section.id,
          heading: normalizeText(section.querySelector(':scope > :is(h2, .title)')?.textContent || ''),
          rows: section.querySelectorAll('tbody > tr').length,
        }));
      findSeparateBonusTerms(bonusSections).forEach(({ section }) => mark(section, 'bonus-terms'));
      const ordered = [...sections].sort((left, right) => compareReviewSections(
        left.dataset.reviewSection, right.dataset.reviewSection
      ));
      // Preserve independent children such as notices; only move actual sections.
      for (const section of sections) section.before(document.createComment('review block slot'));
      const slots = [...contents.childNodes].filter(node => node.nodeType === Node.COMMENT_NODE && node.data === 'review block slot');
      slots.forEach((slot, index) => slot.replaceWith(ordered[index]));
    });
  };

  const styleReviewTables = () => {
    document.querySelectorAll('.brand-sticky-review-layout :is(.content-review, .content-article, .brand-betting-section) table')
      .forEach(table => {
        if (table.closest('.brand-review-table-frame')) return;
        const frame = document.createElement('div');
        frame.className = 'brand-review-table-frame';
        const headings = Array.from(table.querySelectorAll('thead th'));
        const rows = Array.from(table.querySelectorAll('tbody > tr'));
        if (headings.length > 1 && table.tHead?.rows.length === 1 &&
            !table.querySelector('[rowspan], [colspan], tfoot, colgroup, caption') &&
            rows.length && rows.every(row => row.cells.length === headings.length &&
              Array.from(row.cells).every((cell, index) => cell.tagName === 'TD' ||
                (index === 0 && cell.matches('th[scope="row"]'))))) {
          table.classList.add('brand-review-table--stackable');
          table.dataset.mobileTableMode = mobileReviewTableMode(rows, headings.length);
          table.setAttribute('role', 'table');
          const roles = { THEAD: 'rowgroup', TBODY: 'rowgroup', TR: 'row', TH: 'columnheader', TD: 'cell' };
          table.querySelectorAll('thead, tbody, tr, th, td').forEach(cell => {
            cell.setAttribute('role', cell.matches('th[scope="row"]') ? 'rowheader' : roles[cell.tagName]);
            if (cell.matches('td, th[scope="row"]')) {
              const label = document.createElement('span');
              label.className = 'brand-review-table__label';
              label.setAttribute('aria-hidden', 'true');
              label.textContent = headings[cell.cellIndex].textContent.trim();
              cell.prepend(label);
            }
          });
        } else {
          frame.tabIndex = 0;
          frame.setAttribute('role', 'group');
          const heading = table.closest('section')?.querySelector(':scope > :is(h2, h3, .title)');
          if (heading?.id) frame.setAttribute('aria-labelledby', heading.id);
          else if (heading?.textContent.trim()) frame.setAttribute('aria-label', heading.textContent.trim());
        }
        const disclosure = table.nextElementSibling?.matches('.brand-table-toggle') ? table.nextElementSibling : null;
        table.before(frame);
        frame.append(table);
        if (disclosure) frame.append(disclosure);
      });
  };

  const initBrandReviewDetails = () => {
    const article = document.querySelector('.brand-sticky-main :is(.content-review, .content-article)');
    if (!article || article.querySelector('.brand-review-details')) return;
    const sections = Array.from(article.querySelectorAll(':scope > section[data-review-section]:not([hidden])'),
      section => ({
        section,
        kind: section.dataset.reviewSection,
        rail: section.dataset.brandRail,
        hasTable: Boolean(section.querySelector('table')),
        explicit: section.hasAttribute('data-review-details'),
      }));
    const groups = groupBrandReviewDetails(sections);
    if (!groups.length) return;

    const details = document.createElement('section');
    details.className = 'container brand-review-details';
    const title = document.createElement('h2');
    title.className = 'title';
    title.id = 'brand-review-details';
    title.textContent = localeText(
      'Review details', 'Details zur Bewertung', 'Detalles de la reseña', 'Dettagli della recensione',
      'Szczegóły recenzji', 'Деталі огляду', 'Detalhes da análise', 'Détails de l’avis',
      'समीक्षा की जानकारी', 'Arvostelun tiedot'
    );
    details.setAttribute('aria-labelledby', title.id);
    details.append(title);
    sections.find(belongsInReviewDetails).section.before(details);
    if (groups.length === 1) {
      const [kind, topicSections] = groups[0];
      const panel = document.createElement('div');
      panel.className = 'brand-review-details__panel';
      panel.append(...topicSections.map(({ section }) => section));
      details.dataset.reviewSection = kind;
      details.append(panel);
      return;
    }

    const tabList = document.createElement('div');
    tabList.className = 'brand-review-details__tabs';
    tabList.setAttribute('role', 'tablist');
    tabList.setAttribute('aria-labelledby', title.id);
    details.append(tabList);
    const general = localeText('General', 'Allgemein', 'General', 'Generale', 'Ogólne', 'Загальне', 'Geral', 'Général', 'सामान्य', 'Yleistä');
    const payment = localeText('Payments', 'Zahlungen', 'Pagos', 'Pagamenti', 'Płatności', 'Платежі', 'Pagamentos', 'Paiements', 'भुगतान', 'Maksut');
    const checklist = localeText('Before you register', 'Vor der Registrierung', 'Antes de registrarte', 'Prima di registrarti',
      'Przed rejestracją', 'Перед реєстрацією', 'Antes de te registares', 'Avant de vous inscrire', 'पंजीकरण से पहले', 'Ennen rekisteröitymistä');
    const entries = groups.map(([kind, topicSections]) => {
      const tab = document.createElement('button');
      const panel = document.createElement('div');
      tab.id = `brand-review-tab-${kind}`;
      tab.type = 'button';
      tab.setAttribute('role', 'tab');
      tab.textContent = topicSections.find(({ section }) => section.dataset.reviewTabLabel)?.section.dataset.reviewTabLabel ||
        (kind === 'summary' ? general : kind === 'cashier' ? payment
          : kind === 'suitability' ? checklist : reviewSectionLabel(kind, localeText));
      panel.id = `brand-review-panel-${kind}`;
      panel.className = 'brand-review-details__panel';
      panel.tabIndex = 0;
      panel.setAttribute('role', 'tabpanel');
      panel.setAttribute('aria-labelledby', tab.id);
      tab.setAttribute('aria-controls', panel.id);
      panel.append(...topicSections.map(({ section }) => section));
      tabList.append(tab);
      details.append(panel);
      return { tab, panel, kind };
    });

    const activate = (entry, { focus = false, announce = true } = {}) => {
      details.dataset.reviewSection = entry.kind;
      entries.forEach(({ tab, panel }) => {
        const selected = tab === entry.tab;
        tab.setAttribute('aria-selected', String(selected));
        tab.tabIndex = selected ? 0 : -1;
        panel.hidden = !selected;
      });
      if (focus) entry.tab.focus({ preventScroll: true });
      const strip = tabList.getBoundingClientRect();
      const selectedTab = entry.tab.getBoundingClientRect();
      if (selectedTab.right > strip.right) tabList.scrollLeft += selectedTab.right - strip.right;
      else if (selectedTab.left < strip.left) tabList.scrollLeft -= strip.left - selectedTab.left;
      if (announce) details.dispatchEvent(new Event('brand-review-tab-change', { bubbles: true }));
    };
    const showFragment = hash => {
      if (!hash) return;
      let target;
      try {
        target = document.getElementById(decodeURIComponent(hash.slice(1)));
      } catch {
        return;
      }
      const panel = target?.closest('.brand-review-details__panel');
      const entry = panel && entries.find(item => item.panel === panel);
      if (entry && panel.hidden) activate(entry, { announce: false });
    };

    entries.forEach((entry, index) => {
      entry.tab.addEventListener('click', () => activate(entry));
      entry.tab.addEventListener('keydown', event => {
        const last = entries.length - 1;
        const next = { Home: 0, End: last, ArrowLeft: index ? index - 1 : last, ArrowRight: index === last ? 0 : index + 1 };
        if (!Object.hasOwn(next, event.key)) return;
        event.preventDefault();
        activate(entries[next[event.key]], { focus: true });
      });
    });
    // Make a hidden target visible before the shared anchor handler measures it.
    document.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      showFragment(event.target.closest?.('a[href^="#"]')?.getAttribute('href'));
    }, true);
    window.addEventListener('hashchange', () => showFragment(window.location.hash));
    activate(entries[0], { announce: false });
    showFragment(window.location.hash);
  };
  
  const SNAPSHOT_DE_TRANSLATIONS = {
    'Games & Betting Snapshot': 'Spiele- und Wettüberblick',
    'Visible now:': 'Aktuell sichtbar:',
    'Not surfaced:': 'Nicht eingeblendet:',
    'These are the main game categories currently visible in the account.':
      'Dies sind die wichtigsten Spielkategorien, die aktuell im Konto sichtbar sind.',
    'These are the main betting categories currently visible in the account.':
      'Dies sind die wichtigsten Wettkategorien, die aktuell im Konto sichtbar sind.',
    'These are the live-dealer categories currently visible in the account.':
      'Dies sind die aktuell im Konto sichtbaren Live-Dealer-Kategorien.',
    Games: 'SPIELE',
    GAMES: 'SPIELE',
    'LIVE GAMES': 'LIVE-SPIELE',
    Betting: 'SPORTWETTEN',
    BETTING: 'SPORTWETTEN',
    Slots: 'Slots',
    Roulette: 'Roulette',
    Blackjack: 'Blackjack',
    Baccarat: 'Baccarat',
    Poker: 'Poker',
    Keno: 'Keno',
    Bingo: 'Bingo',
    'Jackpot games': 'Jackpot-Spiele',
    'Live games': 'Live-Spiele',
    'Live dice games': 'Live-Würfelspiele',
    'Craps and dice': 'Craps und Würfelspiele',
    'Scratch cards': 'Rubbellose',
    'Video poker': 'Video-Poker',
    'Crash games': 'Crash-Spiele',
    'Other live games': 'Weitere Live-Spiele',
    'Live casino': 'Live-Casino',
    'Game shows': 'Game Shows',
    'Live bingo': 'Live-Bingo',
    'Combat sports': 'Kampfsportarten',
    'Live shows': 'Live-Spielshows', 'Live baccarat': 'Live-Baccarat', 'Live blackjack': 'Live-Blackjack',
    'Live poker': 'Live-Poker', 'Live roulette': 'Live-Roulette', Football: 'Fußball', Basketball: 'Basketball',
    Tennis: 'Tennis', 'Table tennis': 'Tischtennis', Volleyball: 'Volleyball', 'Ice hockey': 'Eishockey',
    Cricket: 'Cricket', Baseball: 'Baseball', Handball: 'Handball', 'American football': 'American Football',
    eSports: 'E-Sport', 'Virtual sports': 'Virtuelle Sportarten', Boxing: 'Boxen', 'Martial arts': 'Kampfsport', Motorsport: 'Motorsport', 'Horse racing': 'Pferderennen',
  };
  const SNAPSHOT_ES_TRANSLATIONS = {
    'Games & Betting Snapshot': 'Resumen de juegos y apuestas',
    'Visible now:': 'Visible ahora:',
    'Not surfaced:': 'No disponible:',
    'These are the main game categories currently visible in the account.':
      'Estas son las principales categorías de juegos visibles actualmente en la cuenta.',
    'These are the main betting categories currently visible in the account.':
      'Estas son las principales categorías de apuestas visibles actualmente en la cuenta.',
    'These are the live-dealer categories currently visible in the account.':
      'Estas son las categorías principales de casino en vivo visibles actualmente en la cuenta.',
    Games: 'JUEGOS',
    GAMES: 'JUEGOS',
    'LIVE GAMES': 'JUEGOS EN VIVO',
    Betting: 'APUESTAS',
    BETTING: 'APUESTAS',
    Slots: 'Tragaperras',
    Roulette: 'Ruleta',
    Blackjack: 'Blackjack',
    Baccarat: 'Bacará',
    Poker: 'Póker',
    Keno: 'Keno',
    Bingo: 'Bingo',
    'Jackpot games': 'Juegos con jackpot',
    'Live games': 'Juegos en vivo',
    'Live dice games': 'Juegos de dados en vivo',
    'Craps and dice': 'Craps y dados',
    'Scratch cards': 'Rasca y gana',
    'Video poker': 'Video póker',
    'Crash games': 'Juegos crash',
    'Other live games': 'Otros juegos en vivo',
    'Live casino': 'Casino en vivo',
    'Game shows': 'Game shows',
    'Live bingo': 'Bingo en vivo',
    'Combat sports': 'Deportes de combate',
    'Live shows': 'Programas en vivo', 'Live baccarat': 'Bacará en vivo', 'Live blackjack': 'Blackjack en vivo',
    'Live poker': 'Póker en vivo', 'Live roulette': 'Ruleta en vivo', Football: 'Fútbol', Basketball: 'Baloncesto',
    Tennis: 'Tenis', 'Table tennis': 'Tenis de mesa', Volleyball: 'Voleibol', 'Ice hockey': 'Hockey sobre hielo',
    Cricket: 'Críquet', Baseball: 'Béisbol', Handball: 'Balonmano', 'American football': 'Fútbol americano',
    eSports: 'Esports', 'Virtual sports': 'Deportes virtuales', Boxing: 'Boxeo', 'Martial arts': 'Artes marciales', Motorsport: 'Automovilismo', 'Horse racing': 'Carreras de caballos',
  };
  const SNAPSHOT_IT_TRANSLATIONS = {
    'Games & Betting Snapshot': 'Panoramica di giochi e scommesse',
    'Visible now:': 'Disponibili ora:',
    'Not surfaced:': 'Non disponibili:',
    'These are the main game categories currently visible in the account.':
      'Queste sono le principali categorie di giochi attualmente visibili nell’account.',
    'These are the main betting categories currently visible in the account.':
      'Queste sono le principali categorie di scommesse attualmente visibili nell’account.',
    'These are the live-dealer categories currently visible in the account.':
      'Queste sono le principali categorie con croupier dal vivo attualmente visibili nell’account.',
    Games: 'GIOCHI',
    GAMES: 'GIOCHI',
    'LIVE GAMES': 'GIOCHI LIVE',
    Betting: 'SCOMMESSE',
    BETTING: 'SCOMMESSE',
    Slots: 'Slot',
    Roulette: 'Roulette',
    Blackjack: 'Blackjack',
    Baccarat: 'Baccarat',
    Poker: 'Poker',
    Keno: 'Keno',
    Bingo: 'Bingo',
    'Jackpot games': 'Giochi con jackpot',
    'Live games': 'Giochi live',
    'Live dice games': 'Giochi di dadi live',
    'Craps and dice': 'Craps e dadi',
    'Scratch cards': 'Gratta e vinci',
    'Video poker': 'Video poker',
    'Crash games': 'Giochi crash',
    'Other live games': 'Altri giochi live',
    'Live casino': 'Casinò live',
    'Game shows': 'Game show',
    'Live bingo': 'Bingo live',
    'Combat sports': 'Sport da combattimento',
    'Live shows': 'Game show live', 'Live baccarat': 'Baccarat live', 'Live blackjack': 'Blackjack live',
    'Live poker': 'Poker live', 'Live roulette': 'Roulette live', Football: 'Calcio', Basketball: 'Pallacanestro',
    Tennis: 'Tennis', 'Table tennis': 'Tennistavolo', Volleyball: 'Pallavolo', 'Ice hockey': 'Hockey su ghiaccio',
    Cricket: 'Cricket', Baseball: 'Baseball', Handball: 'Pallamano', 'American football': 'Football americano',
    eSports: 'Esports', 'Virtual sports': 'Sport virtuali', Boxing: 'Pugilato', 'Martial arts': 'Arti marziali', Motorsport: 'Motorsport', 'Horse racing': 'Corse ippiche',
  };
  const SNAPSHOT_PL_TRANSLATIONS = {
    'Games & Betting Snapshot': 'Przegląd gier i zakładów',
    'Visible now:': 'Dostępne teraz:',
    'Not surfaced:': 'Niedostępne:',
    'These are the main game categories currently visible in the account.':
      'To główne kategorie gier widoczne obecnie na koncie.',
    'These are the main betting categories currently visible in the account.':
      'To główne kategorie zakładów widoczne obecnie na koncie.',
    'These are the live-dealer categories currently visible in the account.':
      'To główne kategorie gier z krupierem na żywo widoczne obecnie na koncie.',
    Games: 'GRY',
    GAMES: 'GRY',
    'LIVE GAMES': 'GRY NA ŻYWO',
    Betting: 'ZAKŁADY',
    BETTING: 'ZAKŁADY',
    Slots: 'Automaty',
    Roulette: 'Ruletka',
    Blackjack: 'Blackjack',
    Baccarat: 'Bakarat',
    Poker: 'Poker',
    Keno: 'Keno',
    Bingo: 'Bingo',
    'Jackpot games': 'Gry jackpot',
    'Live games': 'Gry na żywo',
    'Live dice games': 'Gry w kości na żywo',
    'Craps and dice': 'Craps i gry w kości',
    'Scratch cards': 'Zdrapki',
    'Video poker': 'Wideopoker',
    'Crash games': 'Gry crash',
    'Other live games': 'Inne gry na żywo',
    'Live casino': 'Kasyno na żywo',
    'Game shows': 'Teleturnieje',
    'Live bingo': 'Bingo na żywo',
    'Combat sports': 'Sporty walki',
    'Live shows': 'Teleturnieje na żywo', 'Live baccarat': 'Bakarat na żywo', 'Live blackjack': 'Blackjack na żywo',
    'Live poker': 'Poker na żywo', 'Live roulette': 'Ruletka na żywo', Football: 'Piłka nożna', Basketball: 'Koszykówka',
    Tennis: 'Tenis', 'Table tennis': 'Tenis stołowy', Volleyball: 'Siatkówka', 'Ice hockey': 'Hokej na lodzie',
    Cricket: 'Krykiet', Baseball: 'Baseball', Handball: 'Piłka ręczna', 'American football': 'Futbol amerykański',
    eSports: 'Esport', 'Virtual sports': 'Sporty wirtualne', Boxing: 'Boks', 'Martial arts': 'Sztuki walki', Motorsport: 'Sporty motorowe', 'Horse racing': 'Wyścigi konne',
  };
  const SNAPSHOT_UK_TRANSLATIONS = {
    'Games & Betting Snapshot': 'Огляд ігор і ставок',
    'Visible now:': 'Доступно зараз:',
    'Not surfaced:': 'Не представлено:',
    'These are the main game categories currently visible in the account.':
      'Це основні категорії ігор, які зараз доступні в акаунті.',
    'These are the main betting categories currently visible in the account.':
      'Це основні категорії ставок, які зараз доступні в акаунті.',
    'These are the live-dealer categories currently visible in the account.':
      'Це основні категорії ігор із live-дилерами, які зараз доступні в акаунті.',
    Games: 'ІГРИ',
    GAMES: 'ІГРИ',
    'LIVE GAMES': 'LIVE-ІГРИ',
    Betting: 'СТАВКИ',
    BETTING: 'СТАВКИ',
    Slots: 'Слоти',
    Roulette: 'Рулетка',
    Blackjack: 'Блекджек',
    Baccarat: 'Бакара',
    Poker: 'Покер',
    Keno: 'Кено',
    Bingo: 'Бінго',
    'Jackpot games': 'Джекпот-ігри',
    'Live games': 'Live-ігри',
    'Live dice games': 'Live-ігри в кості',
    'Craps and dice': 'Крепс та ігри в кості',
    'Scratch cards': 'Скретч-картки',
    'Video poker': 'Відеопокер',
    'Crash games': 'Краш-ігри',
    'Other live games': 'Інші live-ігри',
    'Live casino': 'Live-казино',
    'Game shows': 'Ігрові шоу',
    'Live bingo': 'Live-бінго',
    'Combat sports': 'Єдиноборства',
    'Live shows': 'Live-шоу', 'Live baccarat': 'Live-бакара', 'Live blackjack': 'Live-блекджек',
    'Live poker': 'Live-покер', 'Live roulette': 'Live-рулетка', Football: 'Футбол', Basketball: 'Баскетбол',
    Tennis: 'Теніс', 'Table tennis': 'Настільний теніс', Volleyball: 'Волейбол', 'Ice hockey': 'Хокей',
    Cricket: 'Крикет', Baseball: 'Бейсбол', Handball: 'Гандбол', 'American football': 'Американський футбол',
    eSports: 'Кіберспорт', 'Virtual sports': 'Віртуальний спорт', Boxing: 'Бокс', 'Martial arts': 'Бойові мистецтва', Motorsport: 'Автоспорт', 'Horse racing': 'Кінні перегони',
  };
  const SNAPSHOT_PT_TRANSLATIONS = {
    'Games & Betting Snapshot': 'Resumo de jogos e apostas',
    'Visible now:': 'Disponível agora:',
    'Not surfaced:': 'Não disponível:',
    'These are the main game categories currently visible in the account.':
      'Estas são as principais categorias de jogos atualmente visíveis na conta.',
    'These are the main betting categories currently visible in the account.':
      'Estas são as principais categorias de apostas atualmente visíveis na conta.',
    'These are the live-dealer categories currently visible in the account.':
      'Estas são as principais categorias com dealer ao vivo atualmente visíveis na conta.',
    Games: 'JOGOS',
    GAMES: 'JOGOS',
    'LIVE GAMES': 'JOGOS AO VIVO',
    Betting: 'APOSTAS',
    BETTING: 'APOSTAS',
    Slots: 'Slots',
    Roulette: 'Roleta',
    Blackjack: 'Blackjack',
    Baccarat: 'Bacará',
    Poker: 'Póquer',
    Keno: 'Keno',
    Bingo: 'Bingo',
    'Jackpot games': 'Jogos com jackpot',
    'Live games': 'Jogos ao vivo',
    'Live dice games': 'Jogos de dados ao vivo',
    'Craps and dice': 'Craps e jogos de dados',
    'Scratch cards': 'Raspadinhas',
    'Video poker': 'Vídeo póquer',
    'Crash games': 'Jogos crash',
    'Other live games': 'Outros jogos ao vivo',
    'Live casino': 'Casino ao vivo',
    'Game shows': 'Game shows',
    'Live bingo': 'Bingo ao vivo',
    'Combat sports': 'Desportos de combate',
    'Live shows': 'Game shows ao vivo', 'Live baccarat': 'Bacará ao vivo', 'Live blackjack': 'Blackjack ao vivo',
    'Live poker': 'Póquer ao vivo', 'Live roulette': 'Roleta ao vivo', Football: 'Futebol', Basketball: 'Basquetebol',
    Tennis: 'Ténis', 'Table tennis': 'Ténis de mesa', Volleyball: 'Voleibol', 'Ice hockey': 'Hóquei no gelo',
    Cricket: 'Críquete', Baseball: 'Basebol', Handball: 'Andebol', 'American football': 'Futebol americano',
    eSports: 'Esports', 'Virtual sports': 'Desportos virtuais', Boxing: 'Boxe', 'Martial arts': 'Artes marciais', Motorsport: 'Desportos motorizados', 'Horse racing': 'Corridas de cavalos',
  };
  const SNAPSHOT_FR_TRANSLATIONS = {
    'Games & Betting Snapshot': 'Aperçu des jeux et des paris',
    'Visible now:': 'Disponible actuellement :',
    'Not surfaced:': 'Non proposé :',
    'These are the main game categories currently visible in the account.':
      'Voici les principales catégories de jeux actuellement visibles dans le compte.',
    'These are the main betting categories currently visible in the account.':
      'Voici les principales catégories de paris actuellement visibles dans le compte.',
    'These are the live-dealer categories currently visible in the account.':
      'Voici les principales catégories avec croupier en direct actuellement visibles dans le compte.',
    Games: 'JEUX',
    GAMES: 'JEUX',
    'LIVE GAMES': 'JEUX EN DIRECT',
    Betting: 'PARIS',
    BETTING: 'PARIS',
    Slots: 'Machines à sous',
    Roulette: 'Roulette',
    Blackjack: 'Blackjack',
    Baccarat: 'Baccarat',
    Poker: 'Poker',
    Keno: 'Keno',
    Bingo: 'Bingo',
    'Jackpot games': 'Jeux à jackpot',
    'Live games': 'Jeux en direct',
    'Live dice games': 'Jeux de dés en direct',
    'Craps and dice': 'Craps et jeux de dés',
    'Scratch cards': 'Jeux à gratter',
    'Video poker': 'Vidéo poker',
    'Crash games': 'Jeux crash',
    'Other live games': 'Autres jeux en direct',
    'Live casino': 'Casino en direct',
    'Game shows': 'Jeux télévisés',
    'Live bingo': 'Bingo en direct',
    'Combat sports': 'Sports de combat',
    'Live shows': 'Jeux télévisés en direct', 'Live baccarat': 'Baccarat en direct', 'Live blackjack': 'Blackjack en direct',
    'Live poker': 'Poker en direct', 'Live roulette': 'Roulette en direct', Football: 'Football', Basketball: 'Basket-ball',
    Tennis: 'Tennis', 'Table tennis': 'Tennis de table', Volleyball: 'Volley-ball', 'Ice hockey': 'Hockey sur glace',
    Cricket: 'Cricket', Baseball: 'Baseball', Handball: 'Handball', 'American football': 'Football américain',
    eSports: 'Esport', 'Virtual sports': 'Sports virtuels', Boxing: 'Boxe', 'Martial arts': 'Arts martiaux', Motorsport: 'Sports mécaniques', 'Horse racing': 'Courses hippiques',
  };
  const SNAPSHOT_HI_TRANSLATIONS = {
    'Games & Betting Snapshot': 'गेम और बेटिंग का सार',
    'Visible now:': 'अभी उपलब्ध:',
    'Not surfaced:': 'उपलब्ध नहीं:',
    'These are the main game categories currently visible in the account.': 'खाते में फिलहाल उपलब्ध प्रमुख गेम श्रेणियां ये हैं।',
    'These are the main betting categories currently visible in the account.': 'खाते में फिलहाल उपलब्ध प्रमुख बेटिंग श्रेणियां ये हैं।',
    'These are the live-dealer categories currently visible in the account.': 'खाते में फिलहाल उपलब्ध प्रमुख लाइव-डीलर श्रेणियां ये हैं।',
    Games: 'गेम', GAMES: 'गेम', 'LIVE GAMES': 'लाइव गेम', Betting: 'बेटिंग', BETTING: 'बेटिंग',
    Slots: 'स्लॉट', Roulette: 'रूलेट', Blackjack: 'ब्लैकजैक', Baccarat: 'बैकारेट', Poker: 'पोकर',
    Keno: 'कीनो', Bingo: 'बिंगो', 'Jackpot games': 'जैकपॉट गेम', 'Live games': 'लाइव गेम',
    'Live dice games': 'लाइव डाइस गेम', 'Craps and dice': 'क्रैप्स और डाइस', 'Scratch cards': 'स्क्रैच कार्ड',
    'Video poker': 'वीडियो पोकर', 'Crash games': 'क्रैश गेम', 'Other live games': 'अन्य लाइव गेम',
    'Live casino': 'लाइव कैसीनो', 'Game shows': 'गेम शो',
    'Live bingo': 'लाइव बिंगो', 'Combat sports': 'कॉम्बैट स्पोर्ट्स',
    'Live shows': 'लाइव गेम शो', 'Live baccarat': 'लाइव बैकारेट', 'Live blackjack': 'लाइव ब्लैकजैक',
    'Live poker': 'लाइव पोकर', 'Live roulette': 'लाइव रूलेट', Football: 'फ़ुटबॉल', Basketball: 'बास्केटबॉल',
    Tennis: 'टेनिस', 'Table tennis': 'टेबल टेनिस', Volleyball: 'वॉलीबॉल', 'Ice hockey': 'आइस हॉकी',
    Cricket: 'क्रिकेट', Baseball: 'बेसबॉल', Handball: 'हैंडबॉल', 'American football': 'अमेरिकन फ़ुटबॉल',
    eSports: 'ईस्पोर्ट्स', 'Virtual sports': 'वर्चुअल स्पोर्ट्स', Boxing: 'मुक्केबाज़ी', 'Martial arts': 'मार्शल आर्ट्स', Motorsport: 'मोटरस्पोर्ट', 'Horse racing': 'घुड़दौड़',
  };
  const SNAPSHOT_FI_TRANSLATIONS = {
    'Games & Betting Snapshot': 'Pelit ja vedonlyönti lyhyesti',
    'Visible now:': 'Saatavilla nyt:',
    'Not surfaced:': 'Ei näkyvissä:',
    'These are the main game categories currently visible in the account.':
      'Nämä ovat tilillä tällä hetkellä näkyvät tärkeimmät peliluokat.',
    'These are the main betting categories currently visible in the account.':
      'Nämä ovat tilillä tällä hetkellä näkyvät tärkeimmät vedonlyöntiluokat.',
    'These are the live-dealer categories currently visible in the account.':
      'Nämä ovat tilillä tällä hetkellä näkyvät tärkeimmät live-jakajapelien luokat.',
    Games: 'PELIT', GAMES: 'PELIT', 'LIVE GAMES': 'LIVE-PELIT', Betting: 'VEDONLYÖNTI', BETTING: 'VEDONLYÖNTI',
    Slots: 'Kolikkopelit', Roulette: 'Ruletti', Blackjack: 'Blackjack', Baccarat: 'Baccarat', Poker: 'Pokeri',
    Keno: 'Keno', Bingo: 'Bingo', 'Jackpot games': 'Jackpottipelit', 'Live games': 'Live-pelit',
    'Live dice games': 'Live-noppapelit', 'Craps and dice': 'Craps ja noppapelit', 'Scratch cards': 'Raaputusarvat',
    'Video poker': 'Videopokeri', 'Crash games': 'Crash-pelit', 'Other live games': 'Muut live-pelit',
    'Live casino': 'Livekasino', 'Game shows': 'Peliohjelmat',
    'Live bingo': 'Live-bingo', 'Combat sports': 'Kamppailu-urheilu',
    'Live shows': 'Live-peliohjelmat', 'Live baccarat': 'Live-baccarat', 'Live blackjack': 'Live-blackjack',
    'Live poker': 'Live-pokeri', 'Live roulette': 'Live-ruletti', Football: 'Jalkapallo', Basketball: 'Koripallo',
    Tennis: 'Tennis', 'Table tennis': 'Pöytätennis', Volleyball: 'Lentopallo', 'Ice hockey': 'Jääkiekko',
    Cricket: 'Kriketti', Baseball: 'Baseball', Handball: 'Käsipallo', 'American football': 'Amerikkalainen jalkapallo',
    eSports: 'E-urheilu', 'Virtual sports': 'Virtuaaliurheilu', Boxing: 'Nyrkkeily', 'Martial arts': 'Kamppailulajit', Motorsport: 'Moottoriurheilu', 'Horse racing': 'Hevosurheilu',
  };
  
  const snapshotLabel = value =>
    BRAND_SNAPSHOT_CONFIGS[document.body.dataset.brand?.toLowerCase()]?.labels?.[SITE_LOCALE]?.[value] ||
    (SITE_LOCALE === 'de'
      ? SNAPSHOT_DE_TRANSLATIONS[value] || value
      : SITE_LOCALE === 'es'
        ? SNAPSHOT_ES_TRANSLATIONS[value] || value
        : SITE_LOCALE === 'it'
          ? SNAPSHOT_IT_TRANSLATIONS[value] || value
          : SITE_LOCALE === 'pl'
            ? SNAPSHOT_PL_TRANSLATIONS[value] || value
            : SITE_LOCALE === 'uk'
              ? SNAPSHOT_UK_TRANSLATIONS[value] || value
              : SITE_LOCALE === 'pt'
                ? SNAPSHOT_PT_TRANSLATIONS[value] || value
                : SITE_LOCALE === 'fr'
                  ? SNAPSHOT_FR_TRANSLATIONS[value] || value
                  : SITE_LOCALE === 'hi'
                    ? SNAPSHOT_HI_TRANSLATIONS[value] || value
                    : SITE_LOCALE === 'fi'
                      ? SNAPSHOT_FI_TRANSLATIONS[value] || value
          : value);
  
  const renderSnapshotItems = (items, isAvailable) =>
    items
      .map(
        item => `
          <div class="availability-item ${isAvailable ? 'is-available' : 'is-unavailable'}">
            <img
              src="${isAvailable ? '/icons/ui/confirm-icon.svg' : '/icons/ui/remove-close-round-grey-icon.svg'}"
              alt=""
              aria-hidden="true"
            />
            <span>${normalizeText(snapshotLabel(item))}</span>
          </div>
        `
      )
      .join('');
  
  const renderBrandAvailabilityWidget = brandKey => {
    const normalizedKey = resolveBrandSnapshotKey(BRAND_SNAPSHOT_CONFIGS, findBrandByPageKey(brandKey), brandKey);
    const config = normalizedKey ? BRAND_SNAPSHOT_CONFIGS[normalizedKey] : null;
    if (!config || document.querySelector('.brand-availability-widget')) return;
  
    const reviewRoot = document.querySelector('main.content-review');
    if (!reviewRoot) return;
    const anchor = document.querySelector('.brand-payments, .brand-countries')?.closest('section') || reviewRoot;
  
    const brandName = getBrandSnapshotName();
    const snapshotIntro =
      document
        .querySelector('meta[name="brand-snapshot-intro"]')
        ?.getAttribute('content')
        ?.trim() || '';
    const section = document.createElement('section');
    section.className = 'container';
    section.id = `${normalizedKey}-snapshot`;
  
    const tabsMarkup = config.tabs
      .map((tab, index) => {
        const tabId = `${normalizedKey}-snapshot-tab-${index + 1}`;
        const panelId = `${normalizedKey}-snapshot-panel-${index + 1}`;
        const availableCount = tab.available.length;
        const unavailableCount = tab.unavailable.length;
  
        return {
          button: `
            <button
              class="availability-tab ${index === 0 ? 'is-active' : ''}"
              type="button"
              role="tab"
              id="${tabId}"
              aria-selected="${index === 0 ? 'true' : 'false'}"
              aria-controls="${panelId}"
              data-tab-target="${panelId}"
              ${index === 0 ? '' : 'tabindex="-1"'}
            >
              ${normalizeText(snapshotLabel(tab.label))}
            </button>
          `,
          panel: `
            <div
              class="availability-panel ${index === 0 ? 'is-active' : ''}"
              id="${panelId}"
              role="tabpanel"
              aria-labelledby="${tabId}"
              ${index === 0 ? '' : 'hidden'}
            >
              <div class="availability-grid">
                ${renderSnapshotItems(tab.available, true)}
                ${renderSnapshotItems(tab.unavailable, false)}
              </div>
  
              <div class="availability-summary">
                <div class="availability-counts">
                  <span class="is-available">
                    <img src="/icons/ui/confirm-icon.svg" alt="" aria-hidden="true" />
                    ${snapshotLabel('Visible now:')} ${availableCount}
                  </span>
                  ${unavailableCount > 0 ? `<span class="is-unavailable">
                    <img src="/icons/ui/remove-close-round-grey-icon.svg" alt="" aria-hidden="true" />
                    ${snapshotLabel('Not surfaced:')} ${unavailableCount}
                  </span>` : ''}
                </div>
                ${config.showTabNotes === false ? '' : `<p>${normalizeText(
                  snapshotLabel(
                    config.notes?.[SITE_LOCALE] || tab.note || `These are the main ${tab.label.toLowerCase()} sections currently visible on the account.`
                  )
                )}</p>`}
              </div>
            </div>
          `,
        };
      })
      .reduce(
        (acc, item) => {
          acc.buttons.push(item.button);
          acc.panels.push(item.panel);
          return acc;
        },
        { buttons: [], panels: [] }
      );
  
    const snapshotTitle = config.gamesOnly
      ? localeText('Games Snapshot', 'Spiele im Überblick', 'Resumen de juegos', 'Panoramica dei giochi',
        'Przegląd gier', 'Огляд ігор', 'Resumo dos jogos', 'Aperçu des jeux', 'गेम का सार', 'Pelit lyhyesti')
      : normalizeText(snapshotLabel('Games & Betting Snapshot'));
    section.innerHTML = `
      <div class="brand-availability-widget glass-section">
        <h2 class="title">${escapeHtml(snapshotTitle)}</h2>
        <p class="brand-availability-intro">
          ${normalizeText(
            snapshotIntro ||
              localeText(
                `Game and betting categories at ${brandName}. Availability can vary by country.`,
                `Spiele und Wettmärkte bei ${brandName}. Das Angebot kann je nach Land variieren.`,
                `Categorías de juegos y apuestas de ${brandName}. La oferta puede variar según el país.`,
                `Categorie di giochi e scommesse di ${brandName}. L’offerta può variare in base al paese.`,
                `Kategorie gier i zakładów w ${brandName}. Oferta może się różnić w zależności od kraju.`,
                `Категорії ігор і ставок у ${brandName}. Вибір може залежати від країни.`,
                `Categorias de jogos e apostas da ${brandName}. A oferta pode variar consoante o país.`,
                `Catégories de jeux et de paris chez ${brandName}. L’offre peut varier selon le pays.`,
                `${brandName} पर गेम और बेटिंग की श्रेणियाँ। विकल्प देश के अनुसार बदल सकते हैं।`,
                `Peli- ja vedonlyöntiluokat kasinolla ${brandName}. Tarjonta voi vaihdella maittain.`
              )
          )}
        </p>
  
        <div class="availability-tabs" data-tabs>
          <div class="availability-tab-list" role="tablist" aria-label="${escapeHtml(snapshotTitle)}">
            ${tabsMarkup.buttons.join('')}
          </div>
          ${tabsMarkup.panels.join('')}
        </div>
      </div>
    `;
  
    anchor.insertAdjacentElement('afterend', section);
  };
  
  const applyBrandInfoPairLayout = () => {
    const countriesBlock = document.querySelector('body[data-brand] .brand-countries');
    const paymentsBlock = document.querySelector('body[data-brand] .brand-payments');
    if (!countriesBlock || !paymentsBlock) return;
  
    if (
      countriesBlock.closest('.brand-info-pair') &&
      paymentsBlock.closest('.brand-info-pair')
    ) {
      return;
    }
  
    const countriesSection = countriesBlock.closest('section.container');
    const paymentsSection = paymentsBlock.closest('section.container');
    if (!countriesSection || !paymentsSection) return;
  
    const pairSection = document.createElement('section');
    pairSection.className = 'container brand-info-pair';
  
    countriesSection.insertAdjacentElement('beforebegin', pairSection);
    pairSection.append(countriesBlock, paymentsBlock);
  
    if (countriesSection !== pairSection && !countriesSection.children.length) {
      countriesSection.remove();
    }
  
    if (
      paymentsSection !== countriesSection &&
      paymentsSection !== pairSection &&
      !paymentsSection.children.length
    ) {
      paymentsSection.remove();
    }
  };
  
  const initBrandCountryCollapse = () => {
    const block = document.querySelector('body[data-brand] .brand-countries');
    const countriesEl = document.getElementById('brand-countries');
    if (!block || !countriesEl) return;
  
    const rowsToShow = 3;
    let toggle = block.querySelector('.brand-country-toggle');
  
    const syncToggleReference = () => {
      const toggles = Array.from(block.querySelectorAll('.brand-country-toggle'));
      toggle = toggles[0] || null;
      toggles.slice(1).forEach(extraToggle => extraToggle.remove());
      return toggle;
    };
  
    const updateToggleLabel = () => {
      syncToggleReference();
      if (!toggle) return;
      const isExpanded = block.classList.contains('is-country-expanded');
      toggle.setAttribute('aria-expanded', isExpanded ? 'true' : 'false');
      const label = toggle.querySelector('.brand-country-toggle__text');
      if (label) {
        label.textContent = isExpanded
          ? localeText('Show fewer countries', 'Weniger Länder anzeigen', 'Mostrar menos países')
          : localeText('Show all countries', 'Alle Länder anzeigen', 'Mostrar todos los países');
      }
    };
  
    const ensureToggle = () => {
      syncToggleReference();
      if (toggle) return toggle;
  
      toggle = document.createElement('button');
      toggle.type = 'button';
      toggle.className = 'brand-country-toggle';
      toggle.setAttribute('aria-controls', 'brand-countries');
      toggle.innerHTML = `
        <span class="brand-country-toggle__text">${localeText('Show all countries', 'Alle Länder anzeigen', 'Mostrar todos los países')}</span>
        <span class="brand-country-toggle__icon" aria-hidden="true"></span>
      `;
  
      toggle.addEventListener('click', () => {
        block.classList.toggle('is-country-expanded');
        updateToggleLabel();
      });
  
      countriesEl.insertAdjacentElement('afterend', toggle);
      return toggle;
    };
  
    const reset = () => {
      block.classList.remove('is-country-collapsible', 'is-country-expanded');
      countriesEl.style.removeProperty('--brand-countries-collapsed-height');
      countriesEl.style.removeProperty('--brand-countries-expanded-height');
      block.querySelectorAll('.brand-country-toggle').forEach(countryToggle => countryToggle.remove());
      toggle = null;
    };
  
    const sync = () => {
      const countryItems = Array.from(countriesEl.querySelectorAll('.flag-container')).filter(
        item => item.offsetParent !== null
      );
  
      if (!countryItems.length) {
        reset();
        return;
      }
  
      const rowTops = countryItems
        .map(item => Math.round(item.offsetTop))
        .reduce((tops, top) => {
          if (!tops.some(existingTop => Math.abs(existingTop - top) <= 1)) {
            tops.push(top);
          }
          return tops;
        }, [])
        .sort((a, b) => a - b);
  
      const expandedHeight = Math.ceil(countriesEl.scrollHeight);
      let collapsedHeight = 0;
  
      if (rowTops.length > rowsToShow) {
        const visibleRows = rowTops.slice(0, rowsToShow);
        const visibleBottom = countryItems
          .filter(item => visibleRows.some(top => Math.abs(top - Math.round(item.offsetTop)) <= 1))
          .reduce((bottom, item) => Math.max(bottom, item.offsetTop + item.offsetHeight), 0);
  
        collapsedHeight = Math.ceil(visibleBottom - rowTops[0] + 2);
      } else if (countryItems.length > rowsToShow * 6) {
        const itemHeight = countryItems
          .slice(0, Math.min(countryItems.length, 6))
          .reduce((height, item) => Math.max(height, item.offsetHeight), 0);
        const rowGap = Number.parseFloat(window.getComputedStyle(countriesEl).rowGap) || 12;
        collapsedHeight = Math.ceil(itemHeight * rowsToShow + rowGap * (rowsToShow - 1) + 2);
      } else {
        reset();
        return;
      }
  
      if (collapsedHeight <= 0 || expandedHeight <= collapsedHeight + 8) {
        reset();
        return;
      }
  
      countriesEl.style.setProperty('--brand-countries-collapsed-height', `${collapsedHeight}px`);
      countriesEl.style.setProperty('--brand-countries-expanded-height', `${expandedHeight}px`);
      block.classList.add('is-country-collapsible');
      ensureToggle();
      updateToggleLabel();
    };
  
    const scheduleSync = () => window.requestAnimationFrame(sync);
  
    scheduleSync();
    window.setTimeout(scheduleSync, 250);
  
    if (block.dataset.countryCollapseBound === 'true') return;
    block.dataset.countryCollapseBound = 'true';
  
    if ('ResizeObserver' in window) {
      const observer = new ResizeObserver(scheduleSync);
      observer.observe(block);
      observer.observe(countriesEl);
    }
  
    window.addEventListener('resize', scheduleSync, { passive: true });
  };
  
  const enhanceBrandProsCons = () => {
    document.querySelectorAll('body[data-brand] .feature-card > strong').forEach(heading => {
      const label = normalizeText(heading.textContent).trim().toLowerCase();
      const kind =
        label === 'pros' || label === 'prós' || label === 'vorteile' || label === 'ventajas' || label === 'pro' || label === 'vantaggi' || label === 'zalety' || label === 'plusy' || label === 'переваги' || label === 'плюси' || label === 'avantages' || label === 'फायदे' || label === 'plussat'
          ? 'pros'
          : label === 'cons' || label === 'nachteile' || label === 'contras' || label === 'desventajas' || label === 'contro' || label === 'svantaggi' || label === 'wady' || label === 'minusy' || label === 'недоліки' || label === 'мінуси' || label === 'inconvénients' || label === 'नुकसान' || label === 'miinukset'
            ? 'cons'
            : '';
      if (!kind) return;
      if (heading.querySelector('.pros-cons-icon')) return;
  
      const card = heading.closest('.feature-card');
      if (card) {
        card.classList.add(kind === 'pros' ? 'is-pros-card' : 'is-cons-card');
        card.closest('.features-grid')?.classList.add('pros-cons-grid');
      }
  
      heading.classList.add('pros-cons-heading', kind === 'pros' ? 'is-pros' : 'is-cons');
  
      const icon = document.createElement('img');
      icon.className = 'pros-cons-icon';
      icon.src =
        kind === 'pros' ? '/icons/ui/addition-color-icon.svg' : '/icons/ui/subtract-color-icon.svg';
      icon.alt = '';
      icon.setAttribute('aria-hidden', 'true');
  
      heading.prepend(icon);
    });
  };

  const brandKey = context.brandKey;
  normalizeFinalBrandCtaLabels();
  initStickyBrandTitle();
  removeFinalBrandCtas();
  enhanceBrandProsCons();
  applyBrandInfoPairLayout();
  renderBrandAvailabilityWidget(brandKey);
  splitSportsbookCards();
  insertBrandProviderSection({
    article: document.querySelector('.brand-sticky-main :is(.content-review, .content-article)'),
    brand: findBrandByPageKey(brandKey),
    localeText,
  });
  normalizeBrandReviewBlocks();
  initBrandReviewStrips(document.querySelector('.brand-sticky-main'), localeText);
  initBrandSectionNav();
  initBrandHeroPanels();
  initReviewerByline();
  initMobileTableDisclosures();
  styleReviewTables();
  initBrandReviewDetails();
  initBrandProviderStrips();
  initBrandCountryCollapse();
  window.requestAnimationFrame(initBrandCountryCollapse);
  window.addEventListener('load', initBrandCountryCollapse, { once: true });
};
