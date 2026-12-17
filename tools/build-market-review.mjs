import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { BRANDS } from '../scripts/brands.js';
import { COUNTRIES } from '../scripts/countries.js';
import { BRAND_HOMEPAGE_SCREENSHOTS } from '../scripts/brand-homepage-screenshots.js';
import { BRAND_NEW_GAMES } from '../scripts/brand-new-games.js';
import { getReviewProviders } from '../scripts/brand-review-providers.js';
import { renderBrandNewGamesPanel } from '../scripts/pages/brand-layout.js';
import { reviewSectionLabel } from '../scripts/pages/brand-review-order.js';
import { siteIconMarkup } from '../scripts/site-icons.js';
import { escapeReview as esc, reviewCards, reviewCountries, reviewProviderStrip, reviewTable } from './brand-review-template.mjs';
import { locales } from './jackspay-review-copy.mjs';
import { copy as labels } from './slotsandcasino-review-copy.mjs';

const templateSlug = 'mafia';
const origin = 'https://spincresta.com';
const find = key => BRANDS.find(entry => entry.urlDetail === `brands/${key}.html`);
const read = path => readFileSync(path, 'utf8');
const prefix = lang => lang === 'en' ? '/' : `/${lang}/`;
const route = (lang, key) => `${prefix(lang)}brands/${key}/`;
const table = (headers, rows) => reviewTable(headers, rows, { rowHeaders: true });
const h3 = value => `<h3>${esc(value)}</h3>`;
const p = value => `<p class="section-intro">${esc(value)}</p>`;

function save(path, html) {
  if (existsSync(path) && read(path) === html) return;
  if (process.argv.includes('--check')) {
    console.error(`Stale review artifact: ${path}`);
    process.exitCode = 1;
  } else {
    mkdirSync(path.slice(0, path.lastIndexOf('/') + 1) || '.', { recursive: true });
    writeFileSync(path, html);
  }
}

// Share the approved Mafia layout, directory entry and SEO output across market reviews.
export function buildMarketReview({ slug, copy, insertBefore, editorial, published }) {
  const brand = find(slug);
  const template = find(templateSlug);
  const screenshot = BRAND_HOMEPAGE_SCREENSHOTS[slug];
  const games = BRAND_NEW_GAMES[slug];
  const providers = getReviewProviders(slug);
  const date = brand.reviewUpdatedAt.slice(0, 10);
  const forBrand = html => html.replaceAll(template.image, brand.image)
    .replaceAll(esc(template.urlCasino), esc(brand.urlCasino)).replaceAll(template.urlCasino, esc(brand.urlCasino))
    .replaceAll(templateSlug, slug).replaceAll(template.name, brand.name);

  if (brand.reviewComingSoon || brand.bonus !== copy.en.bonus || !brand.urlCasino ||
    !existsSync(brand.image) || !screenshot || games.length !== 6 || !providers.length || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    throw Error(`Incomplete ${slug} review inputs`);
  }

  let sitemap = read('sitemap.xml');
  for (const [i, lang] of locales.entries()) {
    const loc = (...values) => values[i];
    const t = key => reviewSectionLabel(key, loc);
    const c = copy[lang];
    const {description, screenshotAlt} = c;
    if ([...description].length < 25 || [...description].length > 160 || !screenshotAlt) {
      throw Error(`Invalid ${slug} search metadata: ${lang}`);
    }
    const [reviewed, , , , , , , , , , , method, , , , deposits, withdrawals, , , , topic, detail, , , , , pros, cons, checklist] = labels[lang][3].split('|');
    const minimum = loc('Minimum deposit', 'Mindesteinzahlung', 'Depósito mínimo', 'Deposito minimo', 'Minimalna wpłata', 'Мінімальний депозит', 'Depósito mínimo', 'Dépôt minimum', 'न्यूनतम जमा', 'Vähimmäistalletus');
    const currencyLocale = { en: 'en-US', pt: 'pt-PT' }[lang] || lang;
    const dateText = new Intl.DateTimeFormat(currencyLocale, { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(date));
    const names = new Intl.DisplayNames(currencyLocale, { type: 'region' });
    const countries = brand.countries.map(code => {
      const country = COUNTRIES.find(entry => entry.code === code.toLowerCase());
      const flag = `/icons/${country.slug}-flag-icon.svg`;
      const localized = `${prefix(lang)}online-casinos/${country.slug}/`;
      const href = existsSync('.' + localized + 'index.html') ? localized : `/online-casinos/${country.slug}/`;
      if (!existsSync('.' + flag) || !existsSync('.' + href + 'index.html')) throw Error(`Missing assets for ${code}`);
      return { name: names.of(code), href, flag };
    });
    const section = (key, html, tab = false) => `<section class="container" id="${key === 'faq' ? 'faq' : `${slug}-${key}`}" data-review-section="${key}"${tab ? ' data-review-details' : ''}><h2 class="title">${esc(t(key))}</h2>${html}</section>`;
    const { facts, answers, details } = editorial({
      c, t, loc, section, table, p, h3, minimum, currencyLocale, method, deposits, withdrawals, topic, detail,
    });
    if (c.questions.length !== answers.length || !answers.every(Boolean)) throw Error('Incomplete FAQ: ' + lang);
    const qa = c.questions.map((name, q) => ({ name, answer: answers[q] }));
    const sections = [
      section('summary', table([topic, detail], facts)),
      ...details,
      reviewProviderStrip({ id: `${slug}-providers`, heading: t('providers'), providers,
        previous: loc('Previous providers', 'Vorherige Anbieter', 'Proveedores anteriores', 'Fornitori precedenti', 'Poprzedni dostawcy', 'Попередні провайдери', 'Fornecedores anteriores', 'Fournisseurs précédents', 'पिछले गेम प्रदाता', 'Edelliset pelintarjoajat'),
        next: loc('Next providers', 'Nächste Anbieter', 'Proveedores siguientes', 'Fornitori successivi', 'Następni dostawcy', 'Наступні провайдери', 'Fornecedores seguintes', 'Fournisseurs suivants', 'अगले गेम प्रदाता', 'Seuraavat pelintarjoajat') }),
      section('pros', reviewCards([[pros, c.comparison.slice(0, 3)], [cons, c.comparison.slice(3)]], { comparison: true })),
      section('suitability', reviewCards([[t('overview'), c.fit], [checklist, c.before]])),
      section('faq', '<div class="timeline">' + qa.map(({ name, answer }) => h3(name) + `<p>${esc(answer)}</p>`).join('') + '</div>'),
    ];
    // Two offers can share a display name. Resolve the page by slug in that case.
    const pageKey = BRANDS.some(item => item !== brand && item.name === brand.name) ? slug : brand.name;
    const source = forBrand(read('.' + route(lang, templateSlug) + 'index.html'))
      .replace(/(<body\b[^>]*\bdata-brand=")[^"]+"/, (_, start) => start + esc(pageKey) + '"');
    const heroPattern = /<section class="hero container">[\s\S]*?<\/section>/;
    const bodyPattern = /<section class="hero container">[\s\S]*?<main class="content-review">[\s\S]*?<\/main>/;
    const graphPattern = /(<script type="application\/ld\+json">)([\s\S]*?)(<\/script>)/;
    if (!bodyPattern.test(source) || !graphPattern.test(source)) throw Error(`Invalid Mafia template: ${lang}`);
    const hero = source.match(heroPattern)[0].replaceAll(template.bgColor, brand.bgColor)
      .replace(/<h1[^>]*>[\s\S]*?<\/h1>/, () => `<h1>${esc(c.h1)}</h1>`)
      .replace(/<p class="hero-subtitle">[\s\S]*?<\/p>/, () => `<p class="hero-subtitle">${esc(c.intro)}</p>`)
      .replace(/<p class="hero-subtitle editorial-meta">[\s\S]*?<\/p>/, () => `<p class="hero-subtitle editorial-meta">${esc(reviewed)}: <time datetime="${date}">${esc(dateText)}</time></p>`);
    const gallery = renderBrandNewGamesPanel({ games, pageBrand: brand, brandName: brand.name, escapeHtml: esc, localeText: loc });
    const enlarge = loc('Enlarge screenshot', 'Screenshot vergrößern', 'Ampliar captura', 'Ingrandisci lo screenshot', 'Powiększ zrzut ekranu', 'Збільшити знімок екрана', 'Ampliar a captura de ecrã', 'Agrandir la capture', 'स्क्रीनशॉट बड़ा करें', 'Suurenna kuvakaappaus');
    const features = `<section class="container features-section glass-section brand-highlights--compact" id="brand-why-section"><div class="brand-why-heading"><h2 class="title">${esc(t('highlights'))}</h2><button class="brand-why-media" type="button" aria-expanded="false" aria-controls="brand-why-section" aria-label="${esc(enlarge)}"><img src="${esc(screenshot)}" alt="${esc(screenshotAlt)}" loading="eager" fetchpriority="high" decoding="async" /></button></div><div class="features-grid premium-grid">` +
      facts.map(([name, value], f) => `<div class="feature-card glass-card">${siteIconMarkup(['bonus', 'wallet', 'payments', 'review'][f], 'site-icon brand-highlight-icon', 18)}<strong>${esc(name)}</strong><span>${esc(value)}</span></div>`).join('') + '</div></section>';
    const markets = reviewCountries({ heading: t('countries'), countries, payments: { heading: t('methods'), methods: brand.payments, locale: lang } });
    const meta = { description, 'og:title': c.title, 'og:description': description, 'og:image': screenshot,
      'twitter:title': c.title, 'twitter:description': description, 'twitter:image': screenshot, 'brand-snapshot-intro': c.intro };
    const html = source.replace(graphPattern, (_, start, data, end) => {
      const graph = JSON.parse(data)['@graph'];
      const webpage = graph.find(node => node['@type'] === 'WebPage');
      Object.assign(webpage, { name: c.title, description, datePublished: published || date, dateModified: date, image: screenshot });
      graph.find(node => node['@type'] === 'BreadcrumbList').itemListElement.at(-1).name = c.h1;
      graph.find(node => node['@type'] === 'FAQPage').mainEntity = qa.map(({ name, answer }) => ({ '@type': 'Question', name, acceptedAnswer: { '@type': 'Answer', text: answer } }));
      return start + JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replaceAll('<', '\\u003c') + end;
    }).replace(/<title>[\s\S]*?<\/title>/, () => `<title>${esc(c.title)}</title>`)
      .replace(/(<meta\s+(?:name|property)="([^"]+)"\s+content=")[^"]*(")/g, (old, a, key, b) => Object.hasOwn(meta, key) ? a + esc(meta[key]) + b : old)
      .replace(bodyPattern, () => [hero, gallery, features, markets, '<main class="content-review">\n      ' + sections.join('\n      ') + '\n    </main>'].join('\n\n    '));
    save('.' + route(lang, slug) + 'index.html', html.trimEnd() + '\n');

    const directoryPath = '.' + prefix(lang) + 'casinos-and-betting/index.html';
    const directory = read(directoryPath);
    const articles = [...directory.matchAll(/<article class="casino-list-row"[^>]*>[\s\S]*?<\/article>/g)].map(m => m[0]);
    const article = key => articles.find(row => row.includes(`href="${route(lang, key)}"`));
    const existingRow = article(slug);
    const reference = article(templateSlug);
    const listingType = details.some(html => html.includes('data-review-section="sports"')) ? 'casino-betting' : 'casino';
    const type = articles.find(row => row.includes(`data-type="${listingType}"`)).match(/<p class="casino-bonus">[\s\S]*?<\/p>/)[0];
    const values = [null, c.bonus, countries.map(x => x.name).join(', ')];
    let field = 0;
    const updated = forBrand(reference).replace(template.bgColor, brand.bgColor).replace('data-type="casino"', `data-type="${listingType}"`)
      .replace(/(<p class="casino-bonus">\s*<strong>[^<]+<\/strong>\s*)[\s\S]*?(\s*<\/p>)/g,
        (_, a, b) => field++ === 0 ? type : a + esc(values[field - 1]) + b);
    if (field !== 3) throw Error(`Invalid directory template: ${lang}`);
    const anchor = article(insertBefore);
    if (!anchor && !existingRow) throw Error(`Missing ${insertBefore} in ${directoryPath}`);
    save(directoryPath, directory.replace(existingRow || anchor, () => existingRow ? updated : updated + '\n\n            ' + anchor));

    if (lang !== 'en') {
      const mapPath = `scripts/brand-bonus-translations/${lang}.js`;
      const current = read(mapPath);
      const map = JSON.parse(current.match(/export default (\{[\s\S]*\});/)[1]);
      map[brand.bonus] = c.bonus;
      save(mapPath, current.replace(/export default \{[\s\S]*\};/, () => `export default ${JSON.stringify(map, null, 2)};`));
    }
    const url = origin + route(lang, slug);
    const entries = [...sitemap.matchAll(/  <url>\n[\s\S]*?  <\/url>/g)].map(m => m[0]);
    const sample = entries.find(x => x.includes(`<loc>${origin + route(lang, templateSlug)}</loc>`));
    const existing = entries.find(x => x.includes(`<loc>${url}</loc>`));
    const next = entries.find(x => x.match(/<loc>([^<]+)/)?.[1].localeCompare(url, 'en') > 0);
    if (!sample || !(existing || next)) throw Error(`Missing ${slug} sitemap inputs: ${lang}`);
    const entry = sample.replaceAll(`/brands/${templateSlug}/`, `/brands/${slug}/`).replace(/<lastmod>[^<]+<\/lastmod>/, `<lastmod>${date}</lastmod>`);
    sitemap = sitemap.replace(existing || next, () => existing ? entry : entry + '\n' + next);
  }
  save('sitemap.xml', sitemap);
}
