import { readFileSync, writeFileSync } from 'node:fs';
import { BRANDS } from '../scripts/brands.js';
import { BRAND_HOMEPAGE_SCREENSHOTS } from '../scripts/brand-homepage-screenshots.js';
import { BRAND_NEW_GAMES } from '../scripts/brand-new-games.js';
import { getReviewProviders } from '../scripts/brand-review-providers.js';
import { renderBrandNewGamesPanel } from '../scripts/pages/brand-layout.js';
import { reviewSectionLabel } from '../scripts/pages/brand-review-order.js';
import { siteIconMarkup } from '../scripts/site-icons.js';
import { escapeReview as esc, reviewCards, reviewCountries, reviewProviderStrip, reviewTable } from './brand-review-template.mjs';
import { locales } from './jackspay-review-copy.mjs';
import { copy as usLabels } from './slotsandcasino-review-copy.mjs';
import { ripperCopy, ripperHeadline } from './ripper-review-copy.mjs';
import { syncDefaultTheme } from './sync-default-theme.mjs';

const brand = BRANDS.find(b => b.urlDetail === 'brands/ripper.html');
const date = brand.reviewUpdatedAt.slice(0, 10);
const image = BRAND_HOMEPAGE_SCREENSHOTS.ripper;
const games = BRAND_NEW_GAMES.ripper;
const providers = getReviewProviders('ripper');
const depositsByMinimum = [
  ['Bitcoin Lightning', 5], ['Neosurf · eZeeWallet · Litecoin · Bitcoin Cash · QuickPay', 10],
  ['Visa · Mastercard · Apple Pay · Google Pay', 20], ['Bitcoin · CashtoCode eVoucher · Ether · Tether', 25],
];
const offers = [[150, 1500, 20, 30], [175, 1750, 30, 30], [200, 2000, 40, 35], [225, 2250, 50, 40]];
const check = process.argv.includes('--check');
const h = value => `<h3>${esc(value)}</h3>`;
const p = value => `<p class="section-intro">${esc(value)}</p>`;
const table = (columns, rows) => reviewTable(columns, rows, { rowHeaders: true });
const read = file => readFileSync(file, 'utf8');
function save(path, current, output) {
  if (current === output) return;
  if (check) {
    console.error(`Stale Ripper Casino output: ${path}`);
    process.exitCode = 1;
  } else writeFileSync(path, output);
}

if (brand.countries.join() !== 'US' || brand.bonus !== ripperHeadline.en || !image || games.length !== 6 || providers.length !== 20) throw Error('Incomplete Ripper review inputs');
for (const [i, lang] of locales.entries()) {
  const loc = (...options) => options[i];
  const label = key => reviewSectionLabel(key, loc);
  const prefix = lang === 'en' ? '/' : `/${lang}/`;
  const locale = lang === 'pt' ? 'pt-PT' : lang;
  const amount = n => {
    const value = new Intl.NumberFormat(locale, { useGrouping: 'always' }).format(n);
    return ['fr', 'fi'].includes(lang) ? `${value}\u00a0$` : `$${value}`;
  };
  const pct = n => new Intl.NumberFormat(locale, { style: 'percent' }).format(n / 100);
  const [title, heading, description] = ripperCopy[lang].seo;
  const [overview, terms, catalog, cashback, points, timing, verification, protection, licensing, comparison, suitability, questions] = ripperCopy[lang].body;
  const [reviewed, market, , , , wagering, , , , , , method, , , , deposits, withdrawals,
    , , , topic, details, license, , , support, pros, cons, beforeSignup] = usLabels[lang][3].split('|');
  const cta = loc('Play Now', 'Jetzt spielen', 'Jugar ahora', 'Gioca ora', 'Zagraj teraz', 'Грати зараз', 'Jogar agora', 'Jouer', 'अभी खेलें', 'Pelaa');
  const screenshot = loc('Enlarge casino screenshot', 'Casino-Screenshot vergrößern', 'Ampliar la captura del casino', 'Ingrandisci la schermata del casinò', 'Powiększ zrzut ekranu kasyna', 'Збільшити знімок екрана казино', 'Ampliar a captura de ecrã do casino', 'Agrandir la capture d’écran du casino', 'कैसीनो का स्क्रीनशॉट बड़ा करें', 'Suurenna kasinon kuvakaappaus');
  const welcome = loc('Welcome package', 'Willkommenspaket', 'Paquete de bienvenida', 'Pacchetto di benvenuto', 'Pakiet powitalny', 'Вітальний пакет', 'Pacote de boas-vindas', 'Pack de bienvenue', 'स्वागत पैकेज', 'Tervetulopaketti');
  const free = loc('20 free spins without a deposit on Wrath of Medusa', '20 Freispiele ohne Einzahlung für Wrath of Medusa', '20 giros gratis sin depósito en Wrath of Medusa', '20 giri gratis senza deposito su Wrath of Medusa', '20 darmowych spinów bez wpłaty w Wrath of Medusa', '20 фріспінів без депозиту в Wrath of Medusa', '20 jogadas grátis sem depósito em Wrath of Medusa', '20 tours gratuits sans dépôt sur Wrath of Medusa', 'Wrath of Medusa पर बिना जमा किए 20 फ़्री स्पिन', '20 ilmaiskierrosta ilman talletusta Wrath of Medusaan');
  const minimum = loc('Minimum', 'Mindestbetrag', 'Mínimo', 'Minimo', 'Minimum', 'Мінімум', 'Mínimo', 'Minimum', 'न्यूनतम राशि', 'Vähintään');
  const payoutRange = loc('Minimum or range', 'Mindestbetrag oder Spanne', 'Mínimo o rango', 'Minimo o intervallo', 'Minimum lub zakres', 'Мінімум або діапазон', 'Mínimo ou intervalo', 'Minimum ou fourchette', 'न्यूनतम राशि या सीमा', 'Vähimmäissumma tai vaihteluväli');
  const fee = loc('Operator fee', 'Betreibergebühr', 'Comisión del operador', 'Commissione del casinò', 'Opłata operatora', 'Комісія казино', 'Comissão do operador', 'Frais du casino', 'कैसीनो की फ़ीस', 'Kasinon perimä kulu');
  const bank = loc('Bank transfer', 'Banküberweisung', 'Transferencia bancaria', 'Bonifico bancario', 'Przelew bankowy', 'Банківський переказ', 'Transferência bancária', 'Virement bancaire', 'बैंक ट्रांसफ़र', 'Pankkisiirto');
  const courier = loc('Courier check', 'Kurierscheck', 'Cheque por mensajería', 'Assegno tramite corriere', 'Czek kurierski', 'Чек із доставкою кур’єром', 'Cheque por correio expresso', 'Chèque par coursier', 'कूरियर चेक', 'Kuriirisekki');
  const region = loc('U.S. and Canada', 'USA und Kanada', 'EE. UU. y Canadá', 'Stati Uniti e Canada', 'USA i Kanada', 'США й Канада', 'EUA e Canadá', 'États-Unis et Canada', 'अमेरिका और कनाडा', 'Yhdysvallat ja Kanada');
  const perWeek = loc('one per week', 'einer pro Woche', 'uno por semana', 'uno a settimana', 'jeden tygodniowo', 'один на тиждень', 'um por semana', 'un par semaine', 'हफ़्ते में एक', 'yksi viikossa');
  const id = loc('Identity verification', 'Identitätsprüfung', 'Verificación de identidad', 'Verifica dell’identità', 'Weryfikacja tożsamości', 'Перевірка особи', 'Verificação de identidade', 'Vérification d’identité', 'पहचान की जाँच', 'Henkilöllisyyden vahvistaminen');
  const loyalty = loc('Loyalty points', 'Treuepunkte', 'Puntos de fidelidad', 'Punti fedeltà', 'Punkty lojalnościowe', 'Бали лояльності', 'Pontos de fidelização', 'Points de fidélité', 'लॉयल्टी पॉइंट', 'Kanta-asiakaspisteet');
  const cashbackHeading = loc('Cashback', 'Cashback', 'Devolución de pérdidas', 'Cashback', 'Zwrot strat', 'Кешбек', 'Cashback', 'Cashback', 'कैशबैक', 'Tappiohyvitys');
  const upTo = loc('up to', 'bis zu', 'hasta', 'fino a', 'do', 'до', 'até', 'jusqu’à', 'तक', 'enintään');
  const cap = n => lang === 'hi' ? `${amount(n)} ${upTo}` : `${upTo}${lang === 'fr' ? '' : ' '}${amount(n)}`;
  const offerRows = offers.map(([rate, max, floor, multiplier]) => [
    `RIPPER${rate}`, `${pct(rate)} · ${cap(max)}`, `${amount(floor)} · ${multiplier}×`,
  ]);
  const payoutRows = [
    ['Bitcoin · eZeeWallet', amount(100), amount(0)],
    [bank, amount(100), amount(50)],
    [`${courier} (${region}; ${perWeek})`, `${amount(210)}–${amount(2000)}`, amount(60)],
  ];
  const [lightning, floor] = depositsByMinimum[0];
  const lowestDeposit = `${lightning}: ${amount(floor)}`;
  const facts = [[welcome, cap(7500)], ['TOOEASY', free], [deposits, lowestDeposit], [withdrawals, `${minimum}: ${amount(100)}`]];
  const faq = questions.split('|');
  const sentenceEnd = lang === 'hi' ? '।' : '.';
  const answers = [
    offerRows.map(([code, match], n) => `${code}: ${match} (${deposits}: ${minimum.toLowerCase()} ${amount(offers[n][2])}; ${wagering}: ${offers[n][3]}×)`).join('; ') + sentenceEnd,
    free + sentenceEnd,
    lowestDeposit + sentenceEnd,
    payoutRows.map(([name, , cost]) => `${name}: ${cost}`).join('; ') + sentenceEnd,
    timing, verification, licensing,
  ];
  const fit = suitability.split('|');
  const prosCons = comparison.split('|');
  if (faq.length !== answers.length || fit.length !== 2 || prosCons.length !== 8) throw Error(`Incomplete Ripper copy: ${lang}`);
  const section = (key, content, tab = false) => `<section class="container" id="${key === 'faq' ? 'faq' : 'ripper-' + key}" data-review-section="${key}"${tab ? ' data-review-details' : ''}><h2 class="title">${esc(label(key))}</h2>${content}</section>`;
  const sections = [
    section('summary', table([topic, details], facts)),
    section('bonuses', h(welcome) + table([loc('Code', 'Code', 'Código', 'Codice', 'Kod', 'Код', 'Código', 'Code', 'कोड', 'Koodi'),
      label('bonuses'), `${deposits}: ${minimum} · ${wagering}`], offerRows) + table([topic, details], [['TOOEASY', free]]), true),
    section('bonus-terms', p(terms), true),
    section('games', p(catalog), true),
    section('rewards', h(cashbackHeading) + p(cashback) + h(loyalty) + p(points), true),
    section('cashier', h(deposits) + table([method, minimum], depositsByMinimum.map(([name, floor]) => [name, amount(floor)])) +
      h(withdrawals) + table([method, payoutRange, fee], payoutRows) + p(timing) + h(id) + p(verification), true),
    section('trust', table([topic, details], [[license, licensing], [support, protection]]), true),
    reviewProviderStrip({ id: 'ripper-providers', heading: label('providers'), providers,
      previous: loc('Previous providers', 'Vorherige Anbieter', 'Proveedores anteriores', 'Fornitori precedenti', 'Poprzedni dostawcy', 'Попередні провайдери', 'Fornecedores anteriores', 'Fournisseurs précédents', 'पिछले प्रदाता', 'Edelliset pelintarjoajat'),
      next: loc('Next providers', 'Nächste Anbieter', 'Proveedores siguientes', 'Fornitori successivi', 'Następni dostawcy', 'Наступні провайдери', 'Fornecedores seguintes', 'Fournisseurs suivants', 'अगले प्रदाता', 'Seuraavat pelintarjoajat'),
    }),
    section('pros', reviewCards([[pros, prosCons.slice(0, 4)], [cons, prosCons.slice(4)]], { comparison: true })),
    section('suitability', reviewCards([[label('games'), fit[0]], [beforeSignup, fit[1]]])),
    section('faq', '<div class="timeline">' + faq.map((q, n) => h(q) + `<p>${esc(answers[n])}</p>`).join('') + '</div>'),
  ];
  const path = `.${prefix}brands/ripper/index.html`;
  const html = read(path);
  const hero = html.match(/<section class="hero container">[\s\S]*?<\/section>/)?.[0];
  const json = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)?.[1];
  if (!hero || !json) throw Error(`Missing Ripper review shell: ${lang}`);
  const stamp = new Intl.DateTimeFormat(locale, { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(date));
  const heroMarkup = hero.replace(/(<h1\b[^>]*>)[\s\S]*?(<\/h1>)/, (_, a, b) => a + esc(heading) + b)
    .replace(/(<img class="brand-logo"[^>]*\balt=")[^"]*(")/, (_, a, b) => a + esc(brand.name) + b)
    .replace(/<p class="hero-subtitle">[\s\S]*?<\/p>/, () => `<p class="hero-subtitle">${esc(overview)}</p>`)
    .replace(/<p class="hero-subtitle editorial-meta">[\s\S]*?<\/p>/, () => `<p class="hero-subtitle editorial-meta">${esc(reviewed)}: <time datetime="${date}">${esc(stamp)}</time></p>`)
    .replace(/(<div class="hero-cta-wrapper">)[\s\S]*?(<\/div>)/, (_, a, b) =>
      `${a}<a href="${esc(brand.urlCasino)}" class="cta-brands" target="_blank" rel="noopener noreferrer nofollow sponsored">${esc(cta)}</a>${b}`);
  const features = `<section class="container features-section glass-section brand-highlights--compact" id="brand-why-section"><div class="brand-why-heading"><h2 class="title">${esc(label('highlights'))}</h2><button class="brand-why-media" type="button" aria-expanded="false" aria-controls="brand-why-section" aria-label="${esc(screenshot)}"><img src="${esc(image)}" alt="" width="3024" height="1586" loading="eager" fetchpriority="high" decoding="async" /></button></div><div class="features-grid premium-grid">` +
    facts.map(([name, value], n) => `<div class="feature-card glass-card">${siteIconMarkup(['bonus', 'bonus', 'wallet', 'payments'][n], 'site-icon brand-highlight-icon', 18)}<strong>${esc(name)}</strong><span>${esc(value)}</span></div>`).join('') + '</div></section>';
  const geo = reviewCountries({
    heading: label('countries'), countries: [{ name: market, href: `${prefix}online-casinos/united-states/`, flag: '/icons/united-states-flag-icon.svg' }],
    payments: { heading: label('methods'), methods: brand.payments, locale: lang },
  });
  const gallery = renderBrandNewGamesPanel({ games, pageBrand: brand, brandName: brand.name, escapeHtml: esc, localeText: loc });
  const graph = JSON.parse(json);
  Object.assign(graph['@graph'].find(n => n['@type'] === 'WebPage'), { name: title, description, dateModified: date, image });
  graph['@graph'].find(n => n['@type'] === 'BreadcrumbList').itemListElement.at(-1).name = heading;
  graph['@graph'].find(n => n['@type'] === 'FAQPage').mainEntity = faq.map((name, n) => ({
    '@type': 'Question', name, acceptedAnswer: { '@type': 'Answer', text: answers[n] },
  }));
  const metadata = {
    description, 'og:description': description, 'twitter:description': description,
    'og:title': title, 'twitter:title': title, 'og:image': image, 'twitter:image': image,
  };
  const output = html.replace(/(<script type="application\/ld\+json">)[\s\S]*?(<\/script>)/, (_, a, b) => a + JSON.stringify(graph).replaceAll('<', '\\u003c') + b)
    .replace(/<title>[\s\S]*?<\/title>/, () => `<title>${esc(title)}</title>`)
    .replace(/(<meta\s+(?:name|property)="([^"]+)"\s+content=")[^"]*(")/g, (all, a, key, b) => Object.hasOwn(metadata, key) ? a + esc(metadata[key]) + b : all)
    .replace(/^\s*<meta name="brand-snapshot-intro"[^>]*>\n/m, '')
    .replace(/^([ \t]*)<\/head>/m, (_, indent) => `${indent}  <meta name="brand-snapshot-intro" content="${esc(overview)}" />\n${indent}</head>`)
    .replace(/<section class="hero container">[\s\S]*?<main class="content-review">[\s\S]*?<\/main>/, () =>
      [heroMarkup, gallery, features, geo, '<main class="content-review">\n      ' + sections.join('\n      ') + '\n    </main>'].join('\n\n    '));
  save(path, html, syncDefaultTheme(output));

  // Patch only the Ripper row and reviewed runtime translation. Other casino
  // data may not belong to the same release.
  const directoryPath = `.${prefix}casinos-and-betting/index.html`;
  const directory = read(directoryPath);
  let updatedRow = false;
  const nextDirectory = directory.replace(/<article class="casino-list-row"[\s\S]*?<\/article>/g, row => {
    if (!row.includes(`href="${prefix}brands/ripper/"`)) return row;
    let count = 0;
    return row.replace(/(<p class="casino-bonus">\s*<strong>[^<]+<\/strong>\s*)[\s\S]*?(\s*<\/p>)/g, (line, a, b) => {
      if (++count !== 2) return line;
      updatedRow = true;
      return a + esc(ripperHeadline[lang]) + b;
    });
  });
  if (!updatedRow) throw Error(`Missing Ripper directory bonus row: ${lang}`);
  save(directoryPath, directory, nextDirectory);

  if (lang !== 'en') {
    const mapPath = `scripts/brand-bonus-translations/${lang}.js`;
    const source = read(mapPath);
    const entries = JSON.parse(source.match(/export default (\{[\s\S]*\});/)?.[1] || '{}');
    if (!Object.keys(entries).length) throw Error(`Missing localized bonus map: ${lang}`);
    entries[ripperHeadline.en] = ripperHeadline[lang];
    save(mapPath, source, source.replace(/export default \{[\s\S]*\};/, () => `export default ${JSON.stringify(entries, null, 2)};`));
  }
}

const sitemap = read('sitemap.xml');
let hits = 0;
const revised = sitemap.replace(/  <url>\n[\s\S]*?  <\/url>/g, row => {
  if (!/<loc>https:\/\/spincresta\.com\/(?:[a-z]{2}\/)?brands\/ripper\/<\/loc>/.test(row)) return row;
  hits++;
  return row.includes('<lastmod>') ? row.replace(/<lastmod>[^<]*<\/lastmod>/, `<lastmod>${date}</lastmod>`)
    : row.replace('  </url>', `    <lastmod>${date}</lastmod>\n  </url>`);
});
if (hits !== locales.length) throw Error('Missing Ripper entries in sitemap');
save('sitemap.xml', sitemap, revised);
