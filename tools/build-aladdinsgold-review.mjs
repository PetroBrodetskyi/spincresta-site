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
import { allStarCopy } from './allstarslots-review-copy.mjs';
import { cryptoReelsHeadline } from './cryptoreels-review-copy.mjs';
import { aladdinsGoldCopy, aladdinsGoldHeadline } from './aladdinsgold-review-copy.mjs';
import { syncDefaultTheme } from './sync-default-theme.mjs';
import { syncSpincrestaFavicon } from './sync-spincresta-favicon.mjs';
import { usReviewMetaDescription } from './us-review-meta-copy.mjs';

const slug = 'aladdinsgold', template = 'cryptoreels', date = '2026-11-27', origin = 'https://spincresta.com';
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
  if (check) { console.error('Stale Aladdin’s Gold output: ' + path); process.exitCode = 1; return; }
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, contents);
}
if (brand?.countries.join() !== 'US' || brand.reviewComingSoon || !existsSync(brand.image) ||
    brand.bonus !== aladdinsGoldHeadline('en') || !image || games?.length !== 6 || !providers.length ||
    brand.advertisedPayments?.some(method => !existsSync('icons/payments/' + method + '.svg')))
  throw Error('Incomplete Aladdin’s Gold registry');

for (const [i, lang] of locales.entries()) {
  const [titles, overview, offer, chip, gameCopy, rewardCopy, depositCopy, payout, comments, suitability, questions] = aladdinsGoldCopy[lang];
  const [reviewTitle, title, headline] = titles.split('|');
  const [reviewed, market, , , , wagering, payoutCap, , , , , method, , , , deposits, withdrawals,
    , , , topic, details, license, , , support, pros, cons, beforeSignup] = usLabels[lang][3].split('|');
  const loc = (...values) => values[i];
  const label = key => reviewSectionLabel(key, loc);
  const usd = amount => money(lang, amount);
  const percent = amount => new Intl.NumberFormat(lang, { style: 'percent' }).format(amount / 100);
  const slots = loc('Slots coupon', 'Bonuscode für Slots', 'Cupón para tragamonedas', 'Coupon per le slot', 'Kupon na automaty', 'Купон для слотів', 'Cupão de slots', 'Code machines à sous', 'स्लॉट कूपन', 'Kolikkopelikoodi');
  const tables = loc('Table-game coupon', 'Tischspiel-Coupon', 'Cupón para juegos de mesa', 'Coupon per giochi da tavolo', 'Kupon na gry stołowe', 'Купон для настільних ігор', 'Cupão de jogos de mesa', 'Code jeux de table', 'टेबल गेम कूपन', 'Pöytäpelikoodi');
  const cryptoChip = loc('Crypto deposit chip', 'Spielguthaben bei Krypto-Einzahlung', 'Ficha por depósito en cripto', 'Gettone con deposito in cripto', 'Żeton za wpłatę krypto', 'Фішка за криптодепозит', 'Ficha com depósito em cripto', 'Jeton avec dépôt en crypto', 'क्रिप्टो जमा पर चिप', 'Pelimerkki kryptotalletuksella');
  const minimum = loc('Minimum', 'Minimum', 'Mínimo', 'Minimo', 'Minimum', 'Мінімум', 'Mínimo', 'Minimum', 'न्यूनतम', 'Vähintään');
  const estimate = loc('Estimated time', 'Geschätzte Dauer', 'Plazo estimado', 'Tempo stimato', 'Szacowany czas', 'Орієнтовний строк', 'Prazo estimado', 'Délai estimé', 'अनुमानित समय', 'Arvioitu aika');
  const bank = loc('Bank transfer', 'Banküberweisung', 'Transferencia bancaria', 'Bonifico bancario', 'Przelew bankowy', 'Банківський переказ', 'Transferência bancária', 'Virement bancaire', 'बैंक ट्रांसफ़र', 'Pankkisiirto');
  const checkByCourier = loc('Courier check', 'Scheck per Kurier', 'Cheque por mensajería', 'Assegno tramite corriere', 'Czek kurierski', 'Чек з доставкою кур’єром', 'Cheque por correio expresso', 'Chèque par coursier', 'कूरियर से चेक', 'Sekki kuriirilla');
  const wire = loc('Wire transfer', 'Wire-Überweisung', 'Transferencia por cable', 'Bonifico wire', 'Przelew typu wire', 'Переказ Wire Transfer', 'Transferência wire', 'Transfert bancaire wire', 'वायर ट्रांसफ़र', 'Wire-siirto');
  const days = n => loc(n + (n === 1 ? ' day' : ' days'), n + (n === 1 ? ' Tag' : ' Tage'), n + (n === 1 ? ' día' : ' días'),
    n + (n === 1 ? ' giorno' : ' giorni'), n + (n === 1 ? ' dzień' : ' dni'), ['','1 день','2 дні','','4 дні','5 днів'][n],
    n + (n === 1 ? ' dia' : ' dias'), n + (n === 1 ? ' jour' : ' jours'), n + ' दिन', n + (n === 1 ? ' päivä' : ' päivää'));
  const kyc = allStarCopy[lang][8];
  const licenseText = allStarCopy[lang][9].replaceAll('All Star Slots', brand.name);
  const safety = loc(
    'Aladdin’s Gold provides daily, weekly, and monthly deposit limits, cooling-off periods, and self-exclusion. You must be at least 21, or older if local rules require it. Support is available 24/7 by live chat and phone.',
    'Aladdin’s Gold bietet tägliche, wöchentliche und monatliche Einzahlungslimits, Spielpausen und Selbstausschluss. Das Mindestalter beträgt 21 Jahre, sofern vor Ort keine höhere Altersgrenze gilt. Der Support ist rund um die Uhr per Live-Chat und Telefon erreichbar.',
    'Aladdin’s Gold ofrece límites de depósito diarios, semanales y mensuales, pausas y autoexclusión. La edad mínima es de 21 años o la que exijan las normas locales si es mayor. Hay atención por chat y teléfono las 24 horas.',
    'Aladdin’s Gold offre limiti di deposito giornalieri, settimanali e mensili, pause e autoesclusione. L’età minima è di 21 anni o quella locale, se superiore. L’assistenza via chat e telefono è disponibile 24 ore su 24.',
    'Aladdin’s Gold oferuje dzienne, tygodniowe i miesięczne limity wpłat, przerwy i samowykluczenie. Minimalny wiek to 21 lat, chyba że lokalne zasady wymagają więcej. Obsługa przez czat i telefon działa całą dobę.',
    'Aladdin’s Gold пропонує денні, тижневі й місячні ліміти депозитів, перерви та самовиключення. Мінімальний вік — 21 рік або вищий, якщо цього вимагають місцеві правила. Чат і телефон підтримки працюють цілодобово.',
    'O Aladdin’s Gold oferece limites de depósito diários, semanais e mensais, pausas e autoexclusão. A idade mínima é de 21 anos ou a idade local, se for superior. O apoio por chat e telefone funciona 24 horas por dia.',
    'Aladdin’s Gold propose des plafonds de dépôt quotidiens, hebdomadaires et mensuels, des pauses et l’auto-exclusion. L’âge minimum est de 21 ans, ou plus si les règles locales l’exigent. L’assistance est joignable 24 h sur 24 par chat et par téléphone.',
    'Aladdin’s Gold में रोज़ाना, साप्ताहिक और मासिक जमा सीमाएँ, खेलने से ब्रेक और स्व-बहिष्करण के विकल्प हैं। न्यूनतम उम्र 21 वर्ष है, या स्थानीय नियम इससे अधिक उम्र की माँग करें तो वह सीमा लागू होती है। चैट और फ़ोन पर चौबीसों घंटे सहायता मिलती है।',
    'Aladdin’s Gold tarjoaa päivä-, viikko- ja kuukausikohtaiset talletusrajat, pelitauot ja pelikiellon. Ikäraja on 21 vuotta tai paikallinen ikäraja, jos se on korkeampi. Chat- ja puhelintuki palvelevat ympäri vuorokauden.',
  );
  const rewards = rewardCopy + ' ' + loc(
    'The $70 chip requires 50× wagering and caps total bets at $10 and withdrawals at $700.',
    'Für das Guthaben von 70 US-Dollar gelten 50× Umsatz, höchstens 10 US-Dollar Gesamteinsatz und eine Auszahlungsgrenze von 700 US-Dollar.',
    'La ficha de 70 USD exige apostar 50×, con una apuesta total máxima de 10 USD y un límite de retiro de 700 USD.',
    'Il gettone da 70 USD richiede puntate per 50×, con un massimo di 10 USD per puntata totale e di 700 USD di prelievo.',
    'Żeton 70 USD ma wymóg obrotu 50×, maksymalną łączną stawkę 10 USD i limit wypłaty 700 USD.',
    'Для фішки на 70 доларів діє відіграш 50×, максимальна сумарна ставка 10 доларів і ліміт виплати 700 доларів.',
    'A ficha de 70 USD tem um requisito de aposta de 50×, uma aposta total máxima de 10 USD e um limite de levantamento de 700 USD.',
    'Le jeton de 70 USD exige un volume de mises de 50×, avec une mise totale maximale de 10 USD et un plafond de retrait de 700 USD.',
    '70 USD की चिप पर दाँव की शर्त 50× है। अधिकतम कुल दाँव 10 USD और निकासी की सीमा 700 USD है।',
    '70 USD:n pelimerkin kierrätysvaatimus on 50×, enimmäiskokonaispanos 10 USD ja kotiutusraja 700 USD.',
  );
  const slotValue = percent(200) + ' · ' + usd(2000), tableValue = percent(100) + ' · ' + usd(1000);
  const bonusRows = [[slots, '7DAYWELCOME200 · ' + slotValue], [tables, 'WELCOMEOTHERGAMES · ' + tableValue], [cryptoChip, usd(75)]];
  const facts = [[slots, slotValue], [tables, tableValue], [cryptoChip, usd(75)], [deposits, minimum + ': ' + usd(35)],
    [withdrawals + ' · Bitcoin', usd(50) + '–' + usd(5001)], [label('games'), 'Realtime Gaming (RTG)']];
  const withdrawRows = [['Bitcoin', 50, 2], ['Litecoin', 50, 2], ['Interac', 50, 1], [bank, 200, 5], [checkByCourier, 200, 4], [wire, 300, 5]]
    .map(([name, amount, time]) => [name, usd(amount), days(time)]);
  const faqAnswers = [
    bonusRows.slice(0, 2).map(([name, value]) => name + ': ' + value).join('; ') + '. ' + offer,
    chip, gameCopy, rewards, 'Bitcoin: ' + usd(50) + '–' + usd(5001) + '. ' + payout, kyc, licenseText, safety,
  ];
  const faq = questions.split('|').map((question, j) => [question, faqAnswers[j]]);
  const comparison = comments.split('|'), fit = suitability.split('|');
  if (faq.length !== 8 || comparison.length !== 8 || fit.length !== 2) throw Error('Incomplete copy for ' + lang);
  const section = (key, content, tab = false) => '<section class="container" id="' + (key === 'faq' ? 'faq' : slug + '-' + key) +
    '" data-review-section="' + key + '"' + (tab ? ' data-review-details' : '') + '><h2 class="title">' + esc(label(key)) + '</h2>' + content + '</section>';
  const sections = [
    section('summary', table([topic, details], facts)),
    section('bonuses', table([topic, details], bonusRows) + p(chip), true),
    section('bonus-terms', table([topic, details], [[minimum, usd(35)], [wagering, '50×'],
      [allStarCopy[lang][2].split('|')[4], usd(10)], [payoutCap + ' · ' + cryptoChip, usd(750)]]) + p(offer), true),
    section('games', p(gameCopy), true),
    section('rewards', p(rewards), true),
    section('cashier', h(deposits) + table([method, minimum], [
      ['Visa · Mastercard · American Express · Discover · Interac', usd(35)],
      ['Bitcoin · Bitcoin Lightning · Bitcoin Cash · Ethereum · Litecoin · Tether (USDT) · USD Coin (USDC) · Binance Coin (BNB)', usd(35)],
    ]) + p(depositCopy) + h(withdrawals) + table([method, minimum, estimate], withdrawRows) + p(payout) + h('KYC') + p(kyc), true),
    section('trust', table([topic, details], [[license, licenseText], [support, safety]]), true),
    reviewProviderStrip({ id: slug + '-providers', heading: label('providers'), providers,
      previous: loc('Previous providers', 'Vorherige Anbieter', 'Proveedores anteriores', 'Fornitori precedenti', 'Poprzedni dostawcy', 'Попередні провайдери', 'Fornecedores anteriores', 'Fournisseurs précédents', 'पिछले प्रदाता', 'Edelliset pelintarjoajat'),
      next: loc('Next providers', 'Nächste Anbieter', 'Proveedores siguientes', 'Fornitori successivi', 'Następni dostawcy', 'Наступні провайдери', 'Fornecedores seguintes', 'Fournisseurs suivants', 'अगले प्रदाता', 'Seuraavat pelintarjoajat'),
    }),
    section('pros', reviewCards([[pros, comparison.slice(0, 4)], [cons, comparison.slice(4)]], { comparison: true })),
    section('suitability', reviewCards([[label('games'), fit[0]], [beforeSignup, fit[1]]])),
    section('faq', '<div class="timeline">' + faq.map(([q, a]) => h(q) + '<p>' + esc(a) + '</p>').join('') + '</div>'),
  ];
  const geo = reviewCountries({
    heading: label('countries'),
    countries: [{ name: market, href: prefix(lang) + 'online-casinos/united-states/', flag: '/icons/united-states-flag-icon.svg' }],
    payments: { heading: label('methods'), methods: brand.advertisedPayments },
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
    '<div class="feature-card glass-card">' + siteIconMarkup(['bonus', 'bonus', 'wallet', 'payments', 'payments', 'games'][j], 'site-icon brand-highlight-icon', 18) +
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
    .replace(/(src="\/scripts\/main\.js\?v=)[^"]+/, (_, start) => start + '20261127-aladdinsgold-review');
  for (const key of ['og:title', 'twitter:title']) output = meta(output, key, title);
  for (const key of ['description', 'og:description', 'twitter:description']) output = meta(output, key, description);
  for (const key of ['og:image', 'twitter:image']) output = meta(output, key, image);
  output = meta(output, 'brand-snapshot-intro', overview);
  save('.' + route(lang) + 'index.html', syncSpincrestaFavicon(syncDefaultTheme(output)).trimEnd() + '\n');

  const catalogPath = '.' + prefix(lang) + 'casinos-and-betting/index.html';
  const catalog = read(catalogPath);
  const rows = [...catalog.matchAll(/<article class="casino-list-row"[^>]*>[\s\S]*?<\/article>/g)].map(([row]) => row);
  const base = rows.find(row => row.includes('href="' + route(lang, template) + '"'));
  const current = rows.find(row => row.includes('href="' + route(lang) + '"'));
  if (!base) throw Error('Missing catalog template for ' + lang);
  const row = rename(base).replace(esc(cryptoReelsHeadline(lang)), () => esc(headline))
    .replace(/(<a\s+class="cta"\s+href=")https?:[^"]+/, (_, start) => start + esc(brand.urlCasino));
  if (!row.includes(esc(headline)) || !row.includes(esc(brand.urlCasino))) throw Error('Incomplete catalog row for ' + lang);
  save(catalogPath, current ? catalog.replace(current, () => row) : catalog.replace(base, () => base + '\n            ' + row));
}

let sitemap = read('sitemap.xml');
for (const lang of locales) {
  const url = origin + route(lang), baseUrl = origin + route(lang, template);
  const entries = [...sitemap.matchAll(/  <url>\n[\s\S]*?  <\/url>/g)].map(([entry]) => entry);
  const base = entries.find(entry => entry.includes('<loc>' + baseUrl + '</loc>'));
  const current = entries.find(entry => entry.includes('<loc>' + url + '</loc>'));
  const next = entries.find(entry => entry.match(/<loc>([^<]+)<\/loc>/)?.[1].localeCompare(url, 'en') > 0);
  if (!base || (!current && !next)) throw Error('Incomplete sitemap for ' + lang);
  const row = base.replace(baseUrl, url).replace(/<lastmod>[^<]+<\/lastmod>/, '<lastmod>' + date + '</lastmod>');
  sitemap = current ? sitemap.replace(current, () => row) : sitemap.replace(next, () => row + '\n' + next);
}
save('sitemap.xml', sitemap);
