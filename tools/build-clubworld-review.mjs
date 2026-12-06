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
import { aladdinsGoldCopy, aladdinsGoldHeadline } from './aladdinsgold-review-copy.mjs';
import { clubWorldCopy, clubWorldHeadline } from './clubworld-review-copy.mjs';
import { syncDefaultTheme } from './sync-default-theme.mjs';
import { syncSpincrestaFavicon } from './sync-spincresta-favicon.mjs';

const slug = 'clubworld';
const template = 'aladdinsgold';
const origin = 'https://spincresta.com';
const check = process.argv.includes('--check');
const prefix = lang => lang === 'en' ? '/' : `/${lang}/`;
const route = (lang, key = slug) => `${prefix(lang)}brands/${key}/`;
const registered = key => BRANDS.find(b => b.urlDetail === `brands/${key}.html`);
const brand = registered(slug), from = registered(template);
const date = brand.reviewUpdatedAt.slice(0, 10);
const image = BRAND_HOMEPAGE_SCREENSHOTS[slug], games = BRAND_NEW_GAMES[slug], providers = getReviewProviders(slug);
const read = file => readFileSync(file, 'utf8');
const rename = text => text.replaceAll(from.image, brand.image).replaceAll(template, slug)
  .replaceAll(esc(from.urlCasino), esc(brand.urlCasino)).replaceAll(from.name, brand.name).replaceAll(from.bgColor, brand.bgColor);
const p = text => `<p class="section-intro">${esc(text)}</p>`;
const h = text => `<h3>${esc(text)}</h3>`;
const table = (labels, rows) => reviewTable(labels, rows, { rowHeaders: true });
function save(path, contents) {
  if (existsSync(path) && read(path) === contents) return;
  if (check) { console.error(`Stale Club World output: ${path}`); process.exitCode = 1; return; }
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, contents);
}
function meta(html, key, value) {
  return html.replace(new RegExp(`(<meta\\s+(?:name|property)="${key}"\\s+content=")[^"]*(")`), (_, a, b) => a + esc(value) + b);
}
if (brand.countries.join() !== 'US' || brand.reviewComingSoon || !existsSync(brand.image) ||
    brand.bonus !== clubWorldHeadline('en') || !image || games?.length !== 6 || !providers.length ||
    !Number.isFinite(Date.parse(brand.reviewUpdatedAt)) ||
    brand.advertisedPayments.some(method => !existsSync(`icons/payments/${method}.svg`))) throw Error('Incomplete Club World registry');

for (const [i, lang] of locales.entries()) {
  const loc = (...options) => options[i];
  const label = key => reviewSectionLabel(key, loc);
  const [titles, overview, offer, gameCopy, depositCopy, payout, comparison, suitability, description] = clubWorldCopy[lang];
  const [reviewTitle, title, headline] = titles.split('|');
  const [reviewed, market, , , , wagering, payoutCap, , , , , method, , , , deposits, withdrawals,
    , , , topic, details, license, , , support, pros, cons, beforeSignup] = usLabels[lang][3].split('|');
  const usd = value => money(lang, value);
  const pct = value => new Intl.NumberFormat(lang, { style: 'percent' }).format(value / 100);
  const slots = loc('Slots coupon', 'Bonuscode für Slots', 'Cupón para tragamonedas', 'Coupon per le slot', 'Kupon na automaty', 'Купон для слотів', 'Cupão de slots', 'Code machines à sous', 'स्लॉट कूपन', 'Kolikkopelikoodi');
  const tables = loc('Table-game coupon', 'Tischspiel-Coupon', 'Cupón para juegos de mesa', 'Coupon per giochi da tavolo', 'Kupon na gry stołowe', 'Купон для настільних ігор', 'Cupão de jogos de mesa', 'Code jeux de table', 'टेबल गेम कूपन', 'Pöytäpelikoodi');
  const cryptoChip = loc('Crypto deposit chip', 'Spielguthaben bei Krypto-Einzahlung', 'Ficha por depósito en cripto', 'Gettone con deposito in cripto', 'Żeton za wpłatę krypto', 'Фішка за криптодепозит', 'Ficha com depósito em cripto', 'Jeton avec dépôt en crypto', 'क्रिप्टो जमा पर चिप', 'Pelimerkki kryptotalletuksella');
  const min = loc('Minimum', 'Minimum', 'Mínimo', 'Minimo', 'Minimum', 'Мінімум', 'Mínimo', 'Minimum', 'न्यूनतम', 'Vähintään');
  const bank = loc('Bank transfer', 'Banküberweisung', 'Transferencia bancaria', 'Bonifico bancario', 'Przelew bankowy', 'Банківський переказ', 'Transferência bancária', 'Virement bancaire', 'बैंक ट्रांसफ़र', 'Pankkisiirto');
  const checkByCourier = loc('Courier check', 'Scheck per Kurier', 'Cheque por mensajería', 'Assegno tramite corriere', 'Czek kurierski', 'Чек з доставкою кур’єром', 'Cheque por correio expresso', 'Chèque par coursier', 'कूरियर से चेक', 'Sekki kuriirilla');
  const wire = loc('Wire transfer', 'Wire-Überweisung', 'Transferencia wire', 'Bonifico wire', 'Przelew typu wire', 'Переказ Wire Transfer', 'Transferência wire', 'Virement wire', 'वायर ट्रांसफ़र', 'Wire-siirto');
  const safer = loc(
    'Club World lists daily, weekly, and monthly deposit limits, cooling-off periods, and self-exclusion. The terms require age 21 or the higher local minimum. Support is available 24/7 by live chat, email, and phone.',
    'Club World bietet tägliche, wöchentliche und monatliche Einzahlungslimits, Spielpausen und Selbstausschluss. Laut Bedingungen gilt ein Mindestalter von 21 Jahren oder die höhere örtliche Altersgrenze. Der Support ist rund um die Uhr per Live-Chat, E-Mail und Telefon erreichbar.',
    'Club World ofrece límites de depósito diarios, semanales y mensuales, pausas y autoexclusión. El reglamento exige 21 años o la edad mínima local, si es mayor. La atención por chat, correo y teléfono está disponible las 24 horas.',
    'Club World mette a disposizione limiti di deposito giornalieri, settimanali e mensili, pause e autoesclusione. Le condizioni richiedono 21 anni o l’età minima locale, se superiore. Chat, email e telefono sono disponibili 24 ore su 24.',
    'Club World oferuje dzienne, tygodniowe i miesięczne limity wpłat, przerwy i samowykluczenie. Regulamin wymaga ukończenia 21 lat lub spełnienia wyższego lokalnego progu wiekowego. Obsługa przez czat, e-mail i telefon działa całą dobę.',
    'Club World пропонує денні, тижневі й місячні ліміти депозитів, перерви та самовиключення. За правилами мінімальний вік — 21 рік або вищий, якщо цього вимагають місцеві норми. Підтримка в чаті, електронною поштою й телефоном працює цілодобово.',
    'O Club World disponibiliza limites de depósito diários, semanais e mensais, pausas e autoexclusão. Os termos exigem 21 anos, ou a idade local se for superior. O apoio por chat, e-mail e telefone funciona 24 horas por dia.',
    'Club World propose des plafonds de dépôt quotidiens, hebdomadaires et mensuels, des pauses et l’auto-exclusion. Les conditions exigent au moins 21 ans ou l’âge légal local s’il est supérieur. L’assistance répond par chat, e-mail et téléphone 24 h sur 24.',
    'Club World में रोज़ाना, साप्ताहिक और मासिक जमा सीमाएँ, खेलने से ब्रेक और स्व-बहिष्करण के विकल्प हैं। शर्तों में न्यूनतम उम्र 21 वर्ष है या उससे अधिक, यदि स्थानीय नियम ऐसा कहते हैं। चैट, ईमेल और फ़ोन पर चौबीसों घंटे सहायता मिलती है।',
    'Club World tarjoaa päivä-, viikko- ja kuukausikohtaiset talletusrajat, pelitauot ja pelikiellon. Ehtojen ikäraja on 21 vuotta tai paikallinen ikäraja, jos se on korkeampi. Chat-, sähköposti- ja puhelintuki palvelevat ympäri vuorokauden.',
  );
  const chip = aladdinsGoldCopy[lang][3];
  const rewards = aladdinsGoldCopy[lang][5];
  const kyc = allStarCopy[lang][8];
  const licenseText = allStarCopy[lang][9].replaceAll('All Star Slots', brand.name);
  const slotValue = `${pct(300)} · ${usd(3000)}`, tableValue = `${pct(100)} · ${usd(1000)}`;
  const bonusRows = [[slots, `BIGSLOT · ${slotValue}`], [tables, `NEW100 · ${tableValue}`], [cryptoChip, usd(75)]];
  const facts = [[slots, slotValue], [tables, tableValue], [cryptoChip, usd(75)], [deposits, `${min}: ${usd(35)}`],
    [withdrawals, `${usd(35)}–${usd(5001)}`], [label('providers'), 'Realtime Gaming (RTG)']];
  const faqAnswers = [offer, chip, gameCopy, rewards, payout, kyc, licenseText, safer];
  const questions = aladdinsGoldCopy[lang][10].replaceAll(from.name, brand.name).split('|');
  const faq = questions.map((question, j) => [question, faqAnswers[j]]);
  const points = comparison.split('|'), fit = suitability.split('|');
  if (faq.length !== 8 || points.length !== 8 || fit.length !== 2) throw Error('Incomplete Club World copy for ' + lang);
  const section = (key, content, tab = false) => `<section class="container" id="${key === 'faq' ? 'faq' : slug + '-' + key}"` +
    ` data-review-section="${key}"${tab ? ' data-review-details' : ''}><h2 class="title">${esc(label(key))}</h2>${content}</section>`;
  const sections = [
    section('summary', table([topic, details], facts)),
    section('bonuses', table([topic, details], bonusRows) + p(chip), true),
    section('bonus-terms', table([topic, details], [[min, usd(35)], [wagering, '50×'],
      [allStarCopy[lang][2].split('|')[4], usd(10)], [`${payoutCap} · ${cryptoChip}`, usd(750)]]) + p(offer), true),
    section('games', p(gameCopy), true),
    section('rewards', p(rewards) + table([topic, details], [
      ['CRYPTO80', `${pct(80)} · ${wagering}: 35×`],
      [loc('Separate $70 chip', 'Separates Guthaben von 70 USD', 'Ficha adicional de 70 USD', 'Gettone separato da 70 USD', 'Osobny żeton 70 USD', 'Окрема фішка на 70 доларів', 'Ficha adicional de 70 USD', 'Jeton distinct de 70 USD', '70 USD की अलग चिप', 'Erillinen 70 dollarin pelimerkki'),
        `${wagering}: 50× · ${payoutCap}: ${usd(700)} · ${allStarCopy[lang][2].split('|')[4]}: ${usd(10)}`],
    ]), true),
    section('cashier', h(deposits) + table([method, min], [
      ['Visa · Mastercard · American Express · Discover · Interac', usd(35)],
      ['Bitcoin · Bitcoin Lightning · Bitcoin Cash · Ethereum · Litecoin · Tether (USDT) · USD Coin (USDC) · Binance Coin (BNB)', usd(35)],
    ]) + p(depositCopy) + h(withdrawals) + table([method, min], ['Bitcoin', 'Litecoin', bank, checkByCourier, 'Interac', wire].map(name => [name, usd(35)])) +
      p(payout) + h('KYC') + p(kyc), true),
    section('trust', table([topic, details], [[license, licenseText], [support, '+1 888 671 2855']]) + p(safer), true),
    reviewProviderStrip({ id: `${slug}-providers`, heading: label('providers'), providers,
      previous: loc('Previous providers', 'Vorherige Anbieter', 'Proveedores anteriores', 'Fornitori precedenti', 'Poprzedni dostawcy', 'Попередні провайдери', 'Fornecedores anteriores', 'Fournisseurs précédents', 'पिछले प्रदाता', 'Edelliset pelintarjoajat'),
      next: loc('Next providers', 'Nächste Anbieter', 'Proveedores siguientes', 'Fornitori successivi', 'Następni dostawcy', 'Наступні провайдери', 'Fornecedores seguintes', 'Fournisseurs suivants', 'अगले प्रदाता', 'Seuraavat pelintarjoajat'),
    }),
    section('pros', reviewCards([[pros, points.slice(0, 4)], [cons, points.slice(4)]], { comparison: true })),
    section('suitability', reviewCards([[label('games'), fit[0]], [beforeSignup, fit[1]]])),
    section('faq', '<div class="timeline">' + faq.map(([q, a]) => h(q) + '<p>' + esc(a) + '</p>').join('') + '</div>'),
  ];
  const geo = reviewCountries({ heading: label('countries'),
    countries: [{ name: market, href: `${prefix(lang)}online-casinos/united-states/`, flag: '/icons/united-states-flag-icon.svg' }],
    payments: { heading: label('methods'), methods: brand.advertisedPayments },
  });
  const gallery = renderBrandNewGamesPanel({ games, pageBrand: brand, brandName: brand.name, escapeHtml: esc, localeText: loc });
  const html = read('.' + route(lang, template) + 'index.html');
  const hero = html.match(/<section class="hero container">[\s\S]*?<\/section>/)?.[0];
  const zoom = html.match(/<button\b[^>]*class="brand-why-media"[\s\S]*?<\/button>/)?.[0];
  const schema = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)?.[1];
  if (!hero || !zoom || !schema) throw Error('Incomplete approved template for ' + lang);
  const stamp = new Intl.DateTimeFormat(lang, { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(date));
  const heroMarkup = rename(hero)
    .replace(/<h1[^>]*>[\s\S]*?<\/h1>/, () => `<h1>${esc(reviewTitle)}</h1>`)
    .replace(/<p class="hero-subtitle">[\s\S]*?<\/p>/, () => `<p class="hero-subtitle">${esc(overview)}</p>`)
    .replace(/<p class="hero-subtitle editorial-meta">[\s\S]*?<\/p>/, () =>
      `<p class="hero-subtitle editorial-meta">${esc(reviewed)}: <time datetime="${date}">${esc(stamp)}</time></p>`);
  const preview = zoom.replace(/<img\b[^>]*>/, () => `<img src="${esc(image)}" alt="${esc(brand.name + ' — ' + label('games'))}" loading="eager" fetchpriority="high" decoding="async" />`);
  const features = '<section class="container features-section glass-section brand-highlights--compact" id="brand-why-section"><div class="brand-why-heading"><h2 class="title">' +
    esc(label('highlights')) + '</h2>' + preview + '</div><div class="features-grid premium-grid">' + facts.map(([key, value], j) =>
    '<div class="feature-card glass-card">' + siteIconMarkup(['bonus', 'bonus', 'wallet', 'payments', 'payments', 'games'][j], 'site-icon brand-highlight-icon', 18) +
    `<strong>${esc(key)}</strong><span>${esc(value)}</span></div>`).join('') + '</div></section>';
  const graph = JSON.parse(rename(schema));
  const originalPublication = existsSync('.' + route(lang) + 'index.html')
    ? read('.' + route(lang) + 'index.html').match(/"datePublished":"(\d{4}-\d{2}-\d{2})"/)?.[1] : null;
  Object.assign(graph['@graph'].find(n => n['@type'] === 'WebPage'), { name: title, description, datePublished: originalPublication || date, dateModified: date, image });
  graph['@graph'].find(n => n['@type'] === 'BreadcrumbList').itemListElement[2].name = reviewTitle;
  graph['@graph'].find(n => n['@type'] === 'FAQPage').mainEntity = faq.map(([name, text]) =>
    ({ '@type': 'Question', name, acceptedAnswer: { '@type': 'Answer', text } }));
  let output = rename(html)
    .replace(/(<script type="application\/ld\+json">)[\s\S]*?(<\/script>)/, (_, a, b) => a + JSON.stringify(graph).replaceAll('<', '\\u003c') + b)
    .replace(/<title>[\s\S]*?<\/title>/, () => `<title>${esc(title)}</title>`)
    .replace(/<section class="hero container">[\s\S]*?<main class="content-review">[\s\S]*?<\/main>/, () =>
      [heroMarkup, gallery, features, geo, '<main class="content-review">\n      ' + sections.join('\n      ') + '\n    </main>'].join('\n\n    '))
    .replace(/(src="\/scripts\/main\.js\?v=)[^"]+/, (_, start) => `${start}20261128-clubworld-review`);
  for (const key of ['og:title', 'twitter:title']) output = meta(output, key, title);
  for (const key of ['description', 'og:description', 'twitter:description']) output = meta(output, key, description);
  for (const key of ['og:image', 'twitter:image']) output = meta(output, key, image);
  output = meta(output, 'brand-snapshot-intro', overview);
  save('.' + route(lang) + 'index.html', syncSpincrestaFavicon(syncDefaultTheme(output)).trimEnd() + '\n');

  const catalogPath = '.' + prefix(lang) + 'casinos-and-betting/index.html';
  const catalog = read(catalogPath);
  const rows = [...catalog.matchAll(/<article class="casino-list-row"[^>]*>[\s\S]*?<\/article>/g)].map(([row]) => row);
  const base = rows.find(row => row.includes(`href="${route(lang, template)}"`));
  const current = rows.find(row => row.includes(`href="${route(lang)}"`));
  if (!base) throw Error('Missing catalog template for ' + lang);
  const row = rename(base).replace(esc(aladdinsGoldHeadline(lang)), () => esc(headline))
    .replace(/(<a\s+class="cta"\s+href=")https?:[^"]+/, (_, start) => start + esc(brand.urlCasino));
  if (!row.includes(esc(headline)) || !row.includes(esc(brand.urlCasino))) throw Error('Incomplete catalog row for ' + lang);
  save(catalogPath, current ? catalog.replace(current, () => row) : catalog.replace(base, () => base + '\n            ' + row));
}

let sitemap = read('sitemap.xml');
for (const lang of locales) {
  const url = origin + route(lang), baseUrl = origin + route(lang, template);
  const entries = [...sitemap.matchAll(/  <url>\n[\s\S]*?  <\/url>/g)].map(([entry]) => entry);
  const base = entries.find(entry => entry.includes(`<loc>${baseUrl}</loc>`));
  const current = entries.find(entry => entry.includes(`<loc>${url}</loc>`));
  const next = entries.find(entry => entry.match(/<loc>([^<]+)<\/loc>/)?.[1].localeCompare(url, 'en') > 0);
  if (!base || (!current && !next)) throw Error('Incomplete sitemap for ' + lang);
  const row = base.replace(baseUrl, url).replace(/<lastmod>[^<]+<\/lastmod>/, `<lastmod>${date}</lastmod>`);
  sitemap = current ? sitemap.replace(current, () => row) : sitemap.replace(next, () => row + '\n' + next);
}
save('sitemap.xml', sitemap);
