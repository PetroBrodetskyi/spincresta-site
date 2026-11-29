import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { BRANDS } from '../scripts/brands.js';
import { BRAND_HOMEPAGE_SCREENSHOTS } from '../scripts/brand-homepage-screenshots.js';
import { BRAND_NEW_GAMES } from '../scripts/brand-new-games.js';
import { resolveReviewProviders } from '../scripts/provider-logo-library.js';
import { paymentMethodLabel } from '../scripts/payment-method-labels.js';
import { renderBrandNewGamesPanel } from '../scripts/pages/brand-layout.js';
import { reviewSectionLabel } from '../scripts/pages/brand-review-order.js';
import { siteIconMarkup } from '../scripts/site-icons.js';
import { escapeReview as esc, reviewCards, reviewCountries, reviewProviderStrip, reviewTable } from './brand-review-template.mjs';
import { locales } from './jackspay-review-copy.mjs';
import { copy as labels } from './slotsandcasino-review-copy.mjs';
import { winplaceCopy } from './winplace-review-copy.mjs';
import { syncDefaultTheme } from './sync-default-theme.mjs';
import { syncUnavailableBrandMarkup } from './sync-brand-availability.mjs';

const slug = 'winplace';
const templateSlug = 'slotlair';
const origin = 'https://spincresta.com';
const findBrand = key => BRANDS.find(x => x.urlDetail === `brands/${key}.html`);
// Keep the public review editorial. An explicit local draft can still use the
// supplied registry entry, but is never a fallback in the public build.
const affiliateDraft = process.argv.includes('--affiliate-draft');
const brand = affiliateDraft ? findBrand(slug) : {
  name: 'WinPlace',
  image: 'images/winplace.svg',
  bgColor: '#1A1A22',
  countries: ['CH'],
  payments: ['visa', 'mastercard', 'banktransfer', 'bitcoin', 'ethereum', 'litecoin', 'dogecoin', 'tether'],
  bonus: winplaceCopy.en[3],
  reviewUpdatedAt: '2026-11-29T16:21:00Z',
};
if (!brand) throw Error('Missing WinPlace affiliate draft registry record');
const template = findBrand(templateSlug);
const date = brand.reviewUpdatedAt.slice(0, 10);
const capture = BRAND_HOMEPAGE_SCREENSHOTS[slug];
const games = BRAND_NEW_GAMES[slug];
const providers = resolveReviewProviders('pragmatic-play evolution bgaming gamebeat hacksaw-gaming endorphina 1spin4win belatra netgame netent spinomenal playson yggdrasil felix-gaming fugaso red-tiger nolimit-city amatic big-time-gaming voltent popiplay gamzix ruby-play'.split(' '));
const read = path => readFileSync(path, 'utf8');
const prefix = lang => lang === 'en' ? '/' : `/${lang}/`;
const route = (lang, key = slug) => prefix(lang) + `brands/${key}/`;
const heading = text => `<h3>${esc(text)}</h3>`;
const prose = text => `<p class="section-intro">${esc(text)}</p>`;
const table = (headers, rows) => reviewTable(headers, rows, { rowHeaders: true });
const rename = input => {
  const text = !affiliateDraft ? input.replace(/<div class="hero-cta-wrapper">[\s\S]*?<\/div>/, '')
    : input.replaceAll(esc(template.urlCasino), esc(brand.urlCasino)).replaceAll(template.urlCasino, esc(brand.urlCasino));
  return text.replaceAll(template.image, brand.image).replaceAll(templateSlug, slug).replaceAll(template.name, brand.name);
};
function save(file, output) {
  if (existsSync(file) && read(file) === output) return;
  if (process.argv.includes('--check')) {
    console.error('Stale WinPlace artifact: ' + file);
    process.exitCode = 1;
  } else {
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, output);
  }
}
if (brand.countries.join() !== 'CH' || brand.bonus !== winplaceCopy.en[3] || !existsSync(brand.image) || !capture ||
    games?.length !== 6 || providers.length < 5 || !/^\d{4}-\d{2}-\d{2}$/.test(date)) throw Error('Incomplete WinPlace review inputs');

let sitemap = read('sitemap.xml');
for (const [i, lang] of locales.entries()) {
  const loc = (...values) => values[i];
  const t = kind => reviewSectionLabel(kind, loc);
  const [title, h1, intro, bonus, terms, alternative, gamesCopy, sports, rewards, banking, limits, trust, comparison, suitability, questions] = winplaceCopy[lang];
  const [reviewed, , , , , wagering, , , , , , method, , , , deposits, withdrawals, , , , topic, detail, , , , , pros, cons, checklist] = labels[lang][3].split('|');
  const deposit = loc('Deposit', 'Einzahlung', 'Depósito', 'Deposito', 'Wpłata', 'Депозит', 'Depósito', 'Dépôt', 'जमा', 'Talletus');
  const match = loc('Match and cap', 'Bonus und Höchstbetrag', 'Porcentaje y máximo', 'Percentuale e massimo', 'Procent i limit', 'Відсоток і ліміт', 'Percentagem e limite', 'Taux et plafond', 'बोनस और अधिकतम रकम', 'Prosentti ja enimmäisbonus');
  const spins = loc('Free spins', 'Freispiele', 'Giros gratis', 'Giri gratis', 'Darmowe spiny', 'Фріспіни', 'Jogadas grátis', 'Tours gratuits', 'फ़्री स्पिन', 'Ilmaiskierrokset');
  const minimum = loc('Minimum', 'Mindestbetrag', 'Mínimo', 'Minimo', 'Minimum', 'Мінімум', 'Mínimo', 'Minimum', 'न्यूनतम रकम', 'Vähintään');
  const amounts = loc('Listed amount', 'Angegebener Betrag', 'Importe publicado', 'Importo indicato', 'Podana kwota', 'Зазначена сума', 'Montante indicado', 'Montant indiqué', 'बताई गई रकम', 'Ilmoitettu määrä');
  const timing = loc('Listed timing', 'Angegebene Dauer', 'Plazo indicado', 'Tempo indicato', 'Podany czas', 'Орієнтовний строк', 'Prazo indicado', 'Délai indiqué', 'बताया गया समय', 'Ilmoitettu käsittelyaika');
  const instant = loc('Instant', 'Sofort', 'Inmediato', 'Immediato', 'Natychmiast', 'Миттєво', 'Imediato', 'Immédiat', 'तुरंत', 'Heti');
  const days = loc('days', 'Tage', 'días', 'giorni', 'dni', 'днів', 'dias', 'jours', 'दिन', 'päivää');
  const caps = loc('Withdrawal limits', 'Auszahlungslimiten', 'Límites de retiro', 'Limiti di prelievo', 'Limity wypłat', 'Ліміти виплат', 'Limites de levantamento', 'Plafonds de retrait', 'निकासी की सीमाएँ', 'Kotiutusrajat');
  const open = loc('Enlarge screenshot', 'Screenshot vergrössern', 'Ampliar captura', 'Ingrandisci lo screenshot', 'Powiększ zrzut ekranu', 'Збільшити знімок екрана', 'Ampliar a captura de ecrã', 'Agrandir la capture', 'स्क्रीनशॉट बड़ा करें', 'Suurenna kuvakaappaus');
  const locale = { de: 'de-CH', pt: 'pt-PT', en: 'en-US' }[lang] || lang;
  const num = new Intl.NumberFormat(locale, { maximumFractionDigits: 5 });
  const chf = amount => ['en', 'de'].includes(lang) ? 'CHF ' + num.format(amount) : num.format(amount) + ' CHF';
  const range = (from, to) => ['en', 'de'].includes(lang) ? `CHF ${num.format(from)}–${num.format(to)}` : `${num.format(from)}–${num.format(to)} CHF`;
  const market = new Intl.DisplayNames(locale, { type: 'region' }).of('CH');
  const bank = paymentMethodLabel('banktransfer', lang);
  const cards = 'Visa · Mastercard';
  const offers = [[100, 4000], [50, 4000], [100, 6000]].map(([rate, cap], n) => [
    `${n + 1} · ${n + 1}WP`, `${rate}% · ≤ ${chf(cap)}`, '100',
  ]);
  const facts = [[t('countries'), market], [t('bonuses'), bonus], [wagering, '40×'], [deposits, minimum + ': ' + chf(20)]];
  const coins = [
    ['Bitcoin', 'BTC', 0.0001, 0.003], ['Ethereum', 'ETH', 0.01, 0.035], ['Litecoin', 'LTC', 0.01, 1],
    ['Dogecoin', 'DOGE', 1, 650], ['Tether', 'USDT', 5, 50],
  ];
  const coinRows = n => coins.map(r => [r[0], num.format(r[n]) + ' ' + r[1], instant]);
  const depositsTable = [[cards, range(20, 4000), instant], [bank, range(20, 4000), instant], ...coinRows(2)];
  const payoutsTable = [[cards, range(20, 4000), '1–3 ' + days], [bank, range(50, 4000), '5–7 ' + days], ...coinRows(3)];
  const answers = [
    bonus + '. ' + offers.map(r => r.join(' · ')).join('; ') + '.', terms, alternative,
    `${cards} · ${bank}: ${chf(20)}. ${coinRows(2).map(r => r[1]).join(' · ')}.`,
    `${cards}: 1–3 ${days}; ${bank}: 5–7 ${days}. ${banking}`, limits, sports, trust,
  ];
  const qa = questions.split('|').map((name, n) => ({ name, answer: answers[n] }));
  const sides = comparison.split('|');
  const fit = suitability.split('|');
  if (qa.length !== answers.length || sides.length !== 8 || fit.length !== 2) throw Error('Incomplete WinPlace copy: ' + lang);
  const section = (kind, body, tab = false) => `<section class="container" id="${kind === 'faq' ? 'faq' : slug + '-' + kind}" data-review-section="${kind}"${tab ? ' data-review-details' : ''}><h2 class="title">${esc(t(kind))}</h2>${body}</section>`;
  const sections = [
    section('summary', table([topic, detail], facts)),
    section('bonuses', prose(bonus + '.') + table([deposit, match, spins], offers) + prose(alternative), true),
    section('bonus-terms', prose(terms), true),
    section('games', prose(gamesCopy), true),
    section('sports', prose(sports), true),
    section('rewards', prose(rewards), true),
    section('cashier', heading(deposits) + table([method, amounts, timing], depositsTable) +
      heading(withdrawals) + table([method, amounts, timing], payoutsTable) + prose(banking) + heading(caps) + prose(limits), true),
    section('trust', prose(trust), true),
    reviewProviderStrip({ id: slug + '-providers', heading: t('providers'), providers,
      previous: loc('Previous providers', 'Vorherige Anbieter', 'Proveedores anteriores', 'Fornitori precedenti', 'Poprzedni dostawcy', 'Попередні провайдери', 'Fornecedores anteriores', 'Fournisseurs précédents', 'पिछले गेम प्रदाता', 'Edelliset pelintarjoajat'),
      next: loc('Next providers', 'Nächste Anbieter', 'Proveedores siguientes', 'Fornitori successivi', 'Następni dostawcy', 'Наступні провайдери', 'Fornecedores seguintes', 'Fournisseurs suivants', 'अगले गेम प्रदाता', 'Seuraavat pelintarjoajat'),
    }),
    section('pros', reviewCards([[pros, sides.slice(0, 4)], [cons, sides.slice(4)]], { comparison: true })),
    section('suitability', reviewCards([[t('overview'), fit[0]], [checklist, fit[1]]])),
    section('faq', '<div class="timeline">' + qa.map(({ name, answer }) => heading(name) + `<p>${esc(answer)}</p>`).join('') + '</div>'),
  ];
  const source = rename(read('.' + route(lang, templateSlug) + 'index.html'));
  const heroPattern = /<section class="hero container">[\s\S]*?<\/section>/;
  const bodyPattern = /<section class="hero container">[\s\S]*?<main class="content-review">[\s\S]*?<\/main>/;
  const graphPattern = /(<script type="application\/ld\+json">)([\s\S]*?)(<\/script>)/;
  if (!bodyPattern.test(source) || !graphPattern.test(source)) throw Error('Incomplete approved review shell: ' + lang);
  const stamp = new Intl.DateTimeFormat(locale, { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(date));
  const hero = source.match(heroPattern)[0]
    .replace(/<h1[^>]*>[\s\S]*?<\/h1>/, () => `<h1>${esc(h1)}</h1>`)
    .replace(/<p class="hero-subtitle">[\s\S]*?<\/p>/, () => `<p class="hero-subtitle">${esc(intro)}</p>`)
    .replace(/<p class="hero-subtitle editorial-meta">[\s\S]*?<\/p>/, () => `<p class="hero-subtitle editorial-meta">${esc(reviewed)}: <time datetime="${date}">${esc(stamp)}</time></p>`)
    .replace(/<div class="brand-logo-container hero-logo"[^>]*>/, () => `<div class="brand-logo-container hero-logo" style="background-color: ${esc(brand.bgColor)};">`)
    .replace(/<img class="brand-logo"[^>]*>/, () => `<img class="brand-logo" src="/${esc(brand.image)}" alt="${esc(brand.name)}" loading="eager" decoding="async" />`)
    .replace(/href="[^"]+"(?=\s+class="cta-brands")/, () => `href="${esc(brand.urlCasino)}"`);
  const gallery = renderBrandNewGamesPanel({ games, pageBrand: affiliateDraft ? brand : null, brandName: brand.name, escapeHtml: esc, localeText: loc });
  const features = `<section class="container features-section glass-section brand-highlights--compact" id="brand-why-section"><div class="brand-why-heading"><h2 class="title">${esc(t('highlights'))}</h2><button class="brand-why-media" type="button" aria-expanded="false" aria-controls="brand-why-section" aria-label="${esc(open)}"><img src="${esc(capture)}" alt="" width="3024" height="1574" loading="eager" fetchpriority="high" decoding="async" /></button></div><div class="features-grid premium-grid">` +
    facts.map(([name, value], n) => `<div class="feature-card glass-card">${siteIconMarkup(['countries','bonus','bonus','wallet'][n], 'site-icon brand-highlight-icon', 18)}<strong>${esc(name)}</strong><span>${esc(value)}</span></div>`).join('') + '</div></section>';
  const countries = reviewCountries({ heading: t('countries'),
    countries: [{ name: market, href: prefix(lang) + 'online-casinos/switzerland/', flag: '/icons/switzerland-flag-icon.svg' }],
    payments: { heading: t('methods'), methods: brand.payments, locale: lang } });
  const meta = { description: intro, 'og:title': title, 'og:description': intro, 'og:image': capture,
    'twitter:title': title, 'twitter:description': intro, 'twitter:image': capture, 'brand-snapshot-intro': intro };
  const html = source.replace(graphPattern, (_, start, data, end) => {
    const graph = JSON.parse(data)['@graph'];
    Object.assign(graph.find(n => n['@type'] === 'WebPage'), { name: title, description: intro, datePublished: date, dateModified: date, image: capture });
    graph.find(n => n['@type'] === 'BreadcrumbList').itemListElement.at(-1).name = h1;
    graph.find(n => n['@type'] === 'FAQPage').mainEntity = qa.map(({ name, answer }) =>
      ({ '@type': 'Question', name, acceptedAnswer: { '@type': 'Answer', text: answer } }));
    return start + JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replaceAll('<', '\\u003c') + end;
  }).replace(/<title>[\s\S]*?<\/title>/, () => `<title>${esc(title)}</title>`)
    .replace(/(src="\/scripts\/main\.js\?v=)[^"]+/, (_, start) => start + '20261129-editorial-winplace')
    .replace(/(<meta name=")brand-[^"]+-intro(")/, '$1brand-snapshot-intro$2')
    .replace(/(<meta\s+(?:name|property)="([^"]+)"\s+content=")[^"]*(")/g, (all, a, key, b) => Object.hasOwn(meta, key) ? a + esc(meta[key]) + b : all)
    .replace(bodyPattern, () => [hero, gallery, features, countries, '<main class="content-review">\n      ' + sections.join('\n      ') + '\n    </main>'].join('\n\n    '));
  const page = affiliateDraft ? syncUnavailableBrandMarkup(html, brand, lang)
    : html.replace(/<body(?=\s)/, '<body data-editorial-only="true"');
  if (!affiliateDraft && /offer_id=128842|class="cta-brands"|href="https?:\/\/[^"]*winplace11\.com/i.test(page)) {
    throw Error('Unexpected play link in editorial WinPlace review: ' + lang);
  }
  save('.' + route(lang) + 'index.html', syncDefaultTheme(page).trimEnd() + '\n');

  if (affiliateDraft) {
  const directoryPath = '.' + prefix(lang) + 'casinos-and-betting/index.html';
  const directory = read(directoryPath);
  const articles = text => [...text.matchAll(/<article class="casino-list-row"[^>]*>[\s\S]*?<\/article>/g)].map(m => m[0]);
  const all = articles(directory);
  const prototype = all.find(row => row.includes(`href="${route(lang, templateSlug)}"`));
  const existing = all.find(row => row.includes(`href="${route(lang)}"`));
  if (!prototype) throw Error('Missing WinPlace directory template: ' + lang);
  let field = 0;
  const values = [null, bonus, market];
  const row = rename(prototype).replaceAll(template.bgColor, brand.bgColor)
    .replace(/(<p class="casino-bonus">\s*<strong>[^<]+<\/strong>\s*)[\s\S]*?(\s*<\/p>)/g, (full, a, b) => {
      const value = values[field++];
      return value ? a + esc(value) + b : full;
    });
  if (field !== 3) throw Error('Missing WinPlace directory fields: ' + lang);
  let nextDirectory;
  if (existing) nextDirectory = directory.replace(existing, () => row);
  else {
    const group = directory.match(/<section class="content" id="letter-W">[\s\S]*?<\/section>/)?.[0];
    const rows = articles(group || '');
    const next = rows.find(item => item.match(/<strong class="casino-name">([^<]+)/)?.[1].localeCompare(brand.name, 'en') > 0);
    const anchor = next || rows.at(-1);
    if (!anchor) throw Error('Missing WinPlace alphabetical directory section: ' + lang);
    nextDirectory = directory.replace(group, () => group.replace(anchor, () => next ? row + '\n            ' + anchor : anchor + '\n            ' + row));
  }
  save(directoryPath, syncUnavailableBrandMarkup(nextDirectory, brand, lang));
  if (lang !== 'en') {
    const mapPath = `scripts/brand-bonus-translations/${lang}.js`;
    const data = read(mapPath);
    const map = JSON.parse(data.match(/export default (\{[\s\S]*\});/)[1]);
    map[brand.bonus] = bonus;
    save(mapPath, data.replace(/export default \{[\s\S]*\};/, () => `export default ${JSON.stringify(map, null, 2)};`));
  }
  }
  const url = origin + route(lang);
  const sitemapRows = [...sitemap.matchAll(/  <url>\n[\s\S]*?  <\/url>/g)].map(m => m[0]);
  const sample = sitemapRows.find(x => x.includes(`<loc>${origin + route(lang, templateSlug)}</loc>`));
  const entry = sitemapRows.find(x => x.includes(`<loc>${url}</loc>`));
  const afterward = sitemapRows.find(x => x.match(/<loc>([^<]+)/)?.[1].localeCompare(url, 'en') > 0);
  if (!sample || (!entry && !afterward)) throw Error('Missing WinPlace sitemap template: ' + lang);
  const newEntry = sample.replaceAll(`/brands/${templateSlug}/`, `/brands/${slug}/`).replace(/<lastmod>[^<]+<\/lastmod>/, `<lastmod>${date}</lastmod>`);
  sitemap = entry ? sitemap.replace(entry, () => newEntry) : sitemap.replace(afterward, () => newEntry + '\n' + afterward);
}
save('sitemap.xml', sitemap);
