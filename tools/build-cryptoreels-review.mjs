import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { BRANDS } from '../scripts/brands.js';
import { BRAND_HOMEPAGE_SCREENSHOTS } from '../scripts/brand-homepage-screenshots.js';
import { BRAND_NEW_GAMES } from '../scripts/brand-new-games.js';
import { getReviewProviders } from '../scripts/brand-review-providers.js';
import { renderBrandNewGamesPanel } from '../scripts/pages/brand-layout.js';
import { reviewSectionLabel } from '../scripts/pages/brand-review-order.js';
import { siteIconMarkup } from '../scripts/site-icons.js';
import { escapeReview as esc, reviewCards, reviewCountries, reviewProviderStrip, reviewTable } from './brand-review-template.mjs';
import { locales, money } from './jackspay-review-copy.mjs';
import { copy as usLabels } from './slotsandcasino-review-copy.mjs';
import { allStarCopy, allStarHeadline } from './allstarslots-review-copy.mjs';
import { cryptoReelsCopy, cryptoReelsHeadline } from './cryptoreels-review-copy.mjs';
import { syncDefaultTheme } from './sync-default-theme.mjs';
import { usReviewMetaDescription } from './us-review-meta-copy.mjs';

const slug = 'cryptoreels', template = 'allstarslots', date = '2026-11-27', origin = 'https://spincresta.com';
const check = process.argv.includes('--check');
const prefix = lang => lang === 'en' ? '/' : '/' + lang + '/';
const route = (lang, key = slug) => prefix(lang) + 'brands/' + key + '/';
const registered = key => BRANDS.find(b => b.urlDetail === 'brands/' + key + '.html');
const brand = registered(slug), from = registered(template);
const image = BRAND_HOMEPAGE_SCREENSHOTS[slug], games = BRAND_NEW_GAMES[slug], providers = getReviewProviders(slug);
const read = path => readFileSync(path, 'utf8');
const p = text => '<p class="section-intro">' + esc(text) + '</p>';
const h = text => '<h3>' + esc(text) + '</h3>';
const table = (labels, rows) => reviewTable(labels, rows, { rowHeaders: true });
const rename = text => text.replaceAll(from.image, brand.image).replaceAll(template, slug)
  .replaceAll(esc(from.urlCasino), esc(brand.urlCasino)).replaceAll(from.name, brand.name).replaceAll(from.bgColor, brand.bgColor);
const meta = (html, key, value) => html.replace(new RegExp('(<meta\\s+(?:name|property)="' + key + '"\\s+content=")[^"]*(")'), (_, a, b) => a + esc(value) + b);
function save(path, contents) {
  if (existsSync(path) && read(path) === contents) return;
  if (check) { console.error('Stale Crypto Reels output: ' + path); process.exitCode = 1; return; }
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, contents);
}
if (brand?.countries.join() !== 'US' || brand.reviewComingSoon || !existsSync(brand.image) ||
    brand.bonus !== cryptoReelsHeadline('en') || !image || games?.length !== 6 || !providers.length) throw Error('Incomplete Crypto Reels registry');
const bitcoin = Object.freeze({ deposit: [35, 50000], withdrawal: [50, 5001] });
const advertised = ['Visa · Mastercard · American Express · Interac', 'Bitcoin Lightning · Bitcoin Cash · Ethereum · Litecoin · Tether (USDT) · Binance · USD Coin (USDC)'];

for (const [i, lang] of locales.entries()) {
  const [names, overview, offerLabels, offer, chip, gameCopy, rewards, depositCopy, payout, safety, comments, suitability, questions] = cryptoReelsCopy[lang];
  const [reviewTitle, title, headline] = names.split('|');
  const [match, cryptoChip, minDeposit, maxBet, eligible, slotsOnly, noCap, capChip] = offerLabels.split('|');
  const [reviewed, market, , , , wagering, payoutCap, , , , , method, , , , deposits, withdrawals,
    , , , topic, details, license, , , support, pros, cons, beforeSignup] = usLabels[lang][3].split('|');
  const loc = (...values) => values[i];
  const label = key => reviewSectionLabel(key, loc);
  const usd = amount => money(lang, amount);
  const rate = new Intl.NumberFormat(lang, { style: 'percent' }).format(4.5);
  const range = ([lo, hi]) => usd(lo) + '–' + usd(hi);
  // Both brands document the same identity checks and are listed on the same license.
  const kyc = allStarCopy[lang][8];
  const licenseCopy = allStarCopy[lang][9].replaceAll('All Star Slots', 'Crypto Reels');
  const advertisedLabel = loc('Methods shown on the site', 'Auf der Website angezeigte Methoden', 'Métodos que muestra el sitio',
    'Metodi mostrati sul sito', 'Metody widoczne na stronie', 'Способи, які показує сайт', 'Métodos apresentados no site',
    'Moyens affichés sur le site', 'साइट पर दिखाए गए तरीके', 'Sivustolla näkyvät maksutavat');
  const cardsLabel = loc('Cards and Interac', 'Karten und Interac', 'Tarjetas e Interac', 'Carte e Interac', 'Karty i Interac',
    'Картки та Interac', 'Cartões e Interac', 'Cartes et Interac', 'कार्ड और Interac', 'Kortit ja Interac');
  const otherCrypto = loc('Other crypto options', 'Weitere Krypto-Optionen', 'Otras opciones cripto', 'Altre opzioni in criptovaluta',
    'Inne opcje kryptowalutowe', 'Інші криптовалютні способи', 'Outras opções cripto', 'Autres options crypto',
    'अन्य क्रिप्टो विकल्प', 'Muut kryptovaihtoehdot');
  const advertisedNote = loc('Availability and limits for these methods depend on the account and region.',
    'Verfügbarkeit und Limits hängen bei diesen Methoden vom Konto und der Region ab.',
    'La disponibilidad y los límites de estos métodos dependen de la cuenta y la región.',
    'Disponibilità e limiti di questi metodi dipendono dal conto e dalla zona.',
    'Dostępność i limity tych metod zależą od konta i regionu.',
    'Доступність і ліміти цих способів залежать від акаунта та регіону.',
    'A disponibilidade e os limites destes métodos dependem da conta e da região.',
    'La disponibilité et les limites de ces moyens dépendent du compte et de la région.',
    'इन तरीकों की उपलब्धता और सीमाएँ खाते और क्षेत्र पर निर्भर हैं।',
    'Näiden tapojen saatavuus ja rajat riippuvat tilistä ja alueesta.');
  const facts = [[match, rate + ' · ' + usd(4500)], [cryptoChip, usd(75)], [deposits + ' · Bitcoin', range(bitcoin.deposit)],
    [withdrawals + ' · Bitcoin', range(bitcoin.withdrawal)], [label('games'), 'Realtime Gaming (RTG)'], [label('countries'), market]];
  const faq = questions.split('|').map((question, j) => [question, [offer, chip, gameCopy, rewards, payout, kyc, licenseCopy, safety][j]]);
  const section = (key, content, tab = false) => '<section class="container" id="' + (key === 'faq' ? 'faq' : slug + '-' + key) +
    '" data-review-section="' + key + '"' + (tab ? ' data-review-details' : '') + '><h2 class="title">' + esc(label(key)) + '</h2>' + content + '</section>';
  const comparisons = comments.split('|'), fit = suitability.split('|');
  if (faq.length !== 8 || comparisons.length !== 8 || fit.length !== 2) throw Error('Incomplete copy for ' + lang);
  const sections = [
    section('summary', table([topic, details], facts)),
    section('bonuses', table([topic, details], [[match, 'WELCOMECRYPTO · ' + rate + ' · ' + usd(4500)], [cryptoChip, usd(75)]]) + p(offer) + p(chip), true),
    section('bonus-terms', table([topic, match, cryptoChip], [
      [wagering, '50×', '50×'], [maxBet, usd(10), usd(10)], [eligible, slotsOnly, slotsOnly], [minDeposit, usd(35), usd(35)],
      [payoutCap, noCap, capChip + ' (' + usd(750) + ')'],
    ]), true),
    section('games', p(gameCopy), true),
    section('rewards', p(rewards), true),
    section('cashier', table([method, deposits, withdrawals], [['Bitcoin (BTC)', range(bitcoin.deposit), range(bitcoin.withdrawal)]]) +
      p(depositCopy) + p(payout) + h(advertisedLabel) + table([method, details], [[cardsLabel, advertised[0]], [otherCrypto, advertised[1]]]) +
      p(advertisedNote) + h('KYC') + p(kyc), true),
    section('trust', table([topic, details], [[license, licenseCopy], [support, safety]]), true),
    reviewProviderStrip({ id: slug + '-providers', heading: label('providers'), providers,
      previous: loc('Previous providers', 'Vorherige Anbieter', 'Proveedores anteriores', 'Fornitori precedenti', 'Poprzedni dostawcy', 'Попередні провайдери', 'Fornecedores anteriores', 'Fournisseurs précédents', 'पिछले प्रदाता', 'Edelliset pelintarjoajat'),
      next: loc('Next providers', 'Nächste Anbieter', 'Siguientes proveedores', 'Fornitori successivi', 'Następni dostawcy', 'Наступні провайдери', 'Fornecedores seguintes', 'Fournisseurs suivants', 'अगले प्रदाता', 'Seuraavat pelintarjoajat'),
    }),
    section('pros', reviewCards([[pros, comparisons.slice(0, 4)], [cons, comparisons.slice(4)]], { comparison: true })),
    section('suitability', reviewCards([[label('games'), fit[0]], [beforeSignup, fit[1]]])),
    section('faq', '<div class="timeline">' + faq.map(([q, a]) => h(q) + '<p>' + esc(a) + '</p>').join('') + '</div>'),
  ];
  const geo = reviewCountries({ heading: label('countries'),
    countries: [{ name: market, href: prefix(lang) + 'online-casinos/united-states/', flag: '/icons/united-states-flag-icon.svg' }],
    payments: { heading: label('methods'), methods: [...new Set([...brand.advertisedPayments, ...brand.payments])] },
  });
  const gallery = renderBrandNewGamesPanel({ games, pageBrand: brand, brandName: brand.name, escapeHtml: esc, localeText: loc });
  const html = read('.' + route(lang, template) + 'index.html');
  const hero = html.match(/<section class="hero container">[\s\S]*?<\/section>/)?.[0];
  const zoom = html.match(/<button\b[^>]*class="brand-why-media"[\s\S]*?<\/button>/)?.[0];
  const schema = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)?.[1];
  if (!hero || !zoom || !schema) throw Error('Incomplete template for ' + lang);
  const stamp = new Intl.DateTimeFormat(lang, { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(date));
  const heroMarkup = rename(hero)
    .replace(/<h1[^>]*>[\s\S]*?<\/h1>/, () => '<h1>' + esc(reviewTitle) + '</h1>')
    .replace(/<p class="hero-subtitle">[\s\S]*?<\/p>/, () => '<p class="hero-subtitle">' + esc(overview) + '</p>')
    .replace(/<p class="hero-subtitle editorial-meta">[\s\S]*?<\/p>/, () =>
      '<p class="hero-subtitle editorial-meta">' + esc(reviewed) + ': <time datetime="' + date + '">' + esc(stamp) + '</time></p>');
  const preview = zoom.replace(/<img\b[^>]*>/, () => '<img src="' + esc(image) + '" alt="' + esc(brand.name + ' — ' + label('games')) +
    '" loading="eager" fetchpriority="high" decoding="async" />');
  const features = '<section class="container features-section glass-section brand-highlights--compact" id="brand-why-section"><div class="brand-why-heading"><h2 class="title">' +
    esc(label('highlights')) + '</h2>' + preview + '</div><div class="features-grid premium-grid">' + facts.map(([key, value], j) =>
    '<div class="feature-card glass-card">' + siteIconMarkup(['bonus', 'wallet', 'payments', 'payments', 'games', 'globe'][j], 'site-icon brand-highlight-icon', 18) +
    '<strong>' + esc(key) + '</strong><span>' + esc(value) + '</span></div>').join('') + '</div></section>';
  const description = usReviewMetaDescription(slug, lang);
  const graph = JSON.parse(rename(schema));
  Object.assign(graph['@graph'].find(n => n['@type'] === 'WebPage'), { name: title, description, datePublished: date, dateModified: date, image });
  graph['@graph'].find(n => n['@type'] === 'BreadcrumbList').itemListElement[2].name = reviewTitle;
  graph['@graph'].find(n => n['@type'] === 'FAQPage').mainEntity = faq.map(([name, text]) =>
    ({ '@type': 'Question', name, acceptedAnswer: { '@type': 'Answer', text } }));
  let output = rename(html)
    .replace(/(<script type="application\/ld\+json">)[\s\S]*?(<\/script>)/, (_, a, b) => a + JSON.stringify(graph).replaceAll('<', '\\u003c') + b)
    .replace(/<title>[\s\S]*?<\/title>/, () => '<title>' + esc(title) + '</title>')
    .replace(/<section class="hero container">[\s\S]*?<main class="content-review">[\s\S]*?<\/main>/, () =>
      [heroMarkup, gallery, features, geo, '<main class="content-review">\n      ' + sections.join('\n      ') + '\n    </main>'].join('\n\n    '))
    .replace(/(src="\/scripts\/main\.js\?v=)[^"]+/, (_, start) => start + '20261127-cryptoreels-review');
  for (const key of ['og:title', 'twitter:title']) output = meta(output, key, title);
  for (const key of ['description', 'og:description', 'twitter:description']) output = meta(output, key, description);
  for (const key of ['og:image', 'twitter:image']) output = meta(output, key, image);
  output = meta(output, 'brand-snapshot-intro', loc('The public catalog groups slots, table games and jackpots.',
    'Der öffentliche Katalog gliedert Slots, Tischspiele und Jackpots.', 'El catálogo público agrupa tragamonedas, mesas y jackpots.',
    'Il catalogo pubblico raggruppa slot, giochi da tavolo e jackpot.', 'Katalog dzieli gry na automaty, gry stołowe i jackpoty.',
    'У відкритому каталозі слоти, настільні ігри й джекпоти мають окремі категорії.',
    'O catálogo público separa slots, jogos de mesa e jackpots.', 'Le catalogue public distingue machines à sous, tables et jackpots.',
    'सार्वजनिक कैटलॉग स्लॉट, टेबल गेम और जैकपॉट अलग दिखाता है।', 'Julkinen luettelo erottelee kolikkopelit, pöytäpelit ja jättipotit.'));
  save('.' + route(lang) + 'index.html', syncDefaultTheme(output).trimEnd() + '\n');

  const catalogPath = '.' + prefix(lang) + 'casinos-and-betting/index.html';
  const catalog = read(catalogPath);
  const rows = [...catalog.matchAll(/<article class="casino-list-row"[^>]*>[\s\S]*?<\/article>/g)].map(([row]) => row);
  const base = rows.find(row => row.includes('href="' + route(lang, template) + '"'));
  const current = rows.find(row => row.includes('href="' + route(lang) + '"'));
  const next = rows.find(row => row.match(/<strong class="casino-name">([^<]+)<\/strong>/)?.[1].localeCompare(brand.name, 'en') > 0);
  if (!base || (!current && !next)) throw Error('Incomplete catalog for ' + lang);
  const row = rename(base).replace(esc(allStarHeadline(lang)), () => esc(headline))
    .replace(/(<a\s+class="cta"\s+href=")https?:[^"]+/, (_, start) => start + esc(brand.urlCasino));
  if (!row.includes(esc(headline)) || !row.includes(esc(brand.urlCasino))) throw Error('Incomplete catalog row: ' + lang);
  save(catalogPath, current ? catalog.replace(current, () => row) : catalog.replace(next, () => row + '\n            ' + next));
}

const sitemap = read('sitemap.xml');
let updated = sitemap;
for (const lang of locales) {
  const url = origin + route(lang), baseUrl = origin + route(lang, template);
  const entries = [...updated.matchAll(/  <url>\n[\s\S]*?  <\/url>/g)].map(([entry]) => entry);
  const base = entries.find(entry => entry.includes('<loc>' + baseUrl + '</loc>'));
  const current = entries.find(entry => entry.includes('<loc>' + url + '</loc>'));
  const next = entries.find(entry => entry.match(/<loc>([^<]+)<\/loc>/)?.[1].localeCompare(url, 'en') > 0);
  if (!base || (!current && !next)) throw Error('Incomplete sitemap for ' + lang);
  const row = base.replace(baseUrl, url).replace(/<lastmod>[^<]+<\/lastmod>/, '<lastmod>' + date + '</lastmod>');
  updated = current ? updated.replace(current, () => row) : updated.replace(next, () => row + '\n' + next);
}
save('sitemap.xml', updated);
