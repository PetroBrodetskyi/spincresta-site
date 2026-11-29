import { readFileSync, writeFileSync } from 'node:fs';
import { BRANDS } from '../scripts/brands.js';
import { BRAND_HOMEPAGE_SCREENSHOTS } from '../scripts/brand-homepage-screenshots.js';
import { BRAND_NEW_GAMES } from '../scripts/brand-new-games.js';
import { getReviewProviders } from '../scripts/brand-review-providers.js';
import { paymentMethodLabel } from '../scripts/payment-method-labels.js';
import { renderBrandNewGamesPanel } from '../scripts/pages/brand-layout.js';
import { reviewSectionLabel } from '../scripts/pages/brand-review-order.js';
import { siteIconMarkup } from '../scripts/site-icons.js';
import { escapeReview as esc, reviewCards, reviewCountries, reviewProviderStrip, reviewTable } from './brand-review-template.mjs';
import { locales } from './jackspay-review-copy.mjs';
import { copy as labels } from './slotsandcasino-review-copy.mjs';
import { slotlairCopy } from './slotlair-review-copy.mjs';
import { syncDefaultTheme } from './sync-default-theme.mjs';
import { syncUnavailableBrandMarkup } from './sync-brand-availability.mjs';

const key = 'slotlair';
const origin = 'https://spincresta.com';
const brand = BRANDS.find(b => b.urlDetail === `brands/${key}.html`);
const date = brand.reviewUpdatedAt.slice(0, 10);
const capture = BRAND_HOMEPAGE_SCREENSHOTS[key];
const games = BRAND_NEW_GAMES[key];
const previousBonus = 'Welcome Package - Up to € / £10,000 + 300 FS';
const read = file => readFileSync(file, 'utf8');
const prefix = lang => lang === 'en' ? '/' : `/${lang}/`;
const prose = text => `<p class="section-intro">${esc(text)}</p>`;
const heading = text => `<h3>${esc(text)}</h3>`;
const table = (headers, rows) => reviewTable(headers, rows, { rowHeaders: true });
function save(file, next) {
  if (read(file) === next) return;
  if (process.argv.includes('--check')) {
    console.error('Stale SlotLair artifact: ' + file);
    process.exitCode = 1;
  } else writeFileSync(file, next);
}
if (brand.countries.join() !== 'CH' || brand.bonus !== slotlairCopy.en[3] || !capture || games?.length !== 6) {
  throw new Error('Incomplete SlotLair review inputs');
}

let sitemap = read('sitemap.xml');
for (const [i, lang] of locales.entries()) {
  const loc = (...values) => values[i];
  const t = kind => reviewSectionLabel(kind, loc);
  const [title, h1, intro, bonus, terms, gamesCopy, sports, rewards, banking, trust, limits, comparison, suitability, questions] = slotlairCopy[lang];
  const [reviewed, , , , , , , , , , , method, , , , deposits, withdrawals, , , , topic, detail, , , , , pros, cons, checklist] = labels[lang][3].split('|');
  const labelDeposit = loc('Deposit', 'Einzahlung', 'Depósito', 'Deposito', 'Wpłata', 'Депозит', 'Depósito', 'Dépôt', 'जमा', 'Talletus');
  const labelMatch = loc('Match and cap', 'Bonus und Höchstbetrag', 'Porcentaje y máximo', 'Percentuale e massimo', 'Procent i limit', 'Відсоток і ліміт', 'Percentagem e limite', 'Taux et plafond', 'बोनस और अधिकतम रकम', 'Prosentti ja enimmäisbonus');
  const spins = loc('Free spins', 'Freispiele', 'Giros gratis', 'Giri gratis', 'Darmowe spiny', 'Фріспіни', 'Jogadas grátis', 'Tours gratuits', 'फ़्री स्पिन', 'Ilmaiskierrokset');
  const min = loc('Listed minimum', 'Angegebener Mindestbetrag', 'Mínimo indicado', 'Minimo indicato', 'Podane minimum', 'Зазначений мінімум', 'Mínimo indicado', 'Minimum indiqué', 'बताई गई न्यूनतम रकम', 'Ilmoitettu vähimmäismäärä');
  const estimated = loc('Listed timing', 'Angegebene Dauer', 'Plazo indicado', 'Tempi indicati', 'Podany czas', 'Орієнтовний строк', 'Prazo indicado', 'Délai indiqué', 'बताया गया समय', 'Ilmoitettu käsittelyaika');
  const instant = loc('Instant', 'Sofort', 'Inmediato', 'Immediato', 'Natychmiast', 'Миттєво', 'Imediato', 'Immédiat', 'तुरंत', 'Heti');
  const days = loc('days', 'Tage', 'días', 'giorni', 'dni', 'днів', 'dias', 'jours', 'दिन', 'päivää');
  const crypto = loc('Crypto', 'Kryptowährungen', 'Criptomonedas', 'Criptovalute', 'Kryptowaluty', 'Криптовалюти', 'Criptomoedas', 'Cryptomonnaies', 'क्रिप्टो', 'Kryptovaluutat');
  const wallets = loc('E-wallets', 'E-Wallets', 'Monederos electrónicos', 'Portafogli elettronici', 'Portfele elektroniczne', 'Електронні гаманці', 'Carteiras eletrónicas', 'Portefeuilles électroniques', 'ई-वॉलेट', 'Verkkolompakot');
  const labelCaps = loc('Withdrawal limits', 'Auszahlungslimiten', 'Límites de retiro', 'Limiti di prelievo', 'Limity wypłat', 'Ліміти виплат', 'Limites de levantamento', 'Plafonds de retrait', 'निकासी की सीमाएँ', 'Kotiutusrajat');
  const threshold = loc('Total deposited', 'Gesamteinzahlungen', 'Total depositado', 'Totale depositato', 'Suma wpłat', 'Сума всіх депозитів', 'Total depositado', 'Total des dépôts', 'कुल जमा', 'Talletukset yhteensä');
  const standard = loc('Standard', 'Standard', 'Estándar', 'Standard', 'Standardowy', 'Стандартний', 'Normal', 'Standard', 'सामान्य', 'Tavallinen');
  const weekly = loc('Weekly', 'Pro Woche', 'Semanal', 'Settimanale', 'Tygodniowo', 'На тиждень', 'Por semana', 'Par semaine', 'प्रति सप्ताह', 'Viikossa');
  const monthly = loc('Monthly', 'Pro Monat', 'Mensual', 'Mensile', 'Miesięcznie', 'На місяць', 'Por mês', 'Par mois', 'प्रति माह', 'Kuukaudessa');
  const open = loc('Enlarge screenshot', 'Screenshot vergrössern', 'Ampliar captura', 'Ingrandisci lo screenshot', 'Powiększ zrzut ekranu', 'Збільшити знімок екрана', 'Ampliar a captura de ecrã', 'Agrandir la capture', 'स्क्रीनशॉट बड़ा करें', 'Suurenna kuvakaappaus');
  const locale = { de: 'de-CH', pt: 'pt-PT', en: 'en-US' }[lang] || lang;
  const num = new Intl.NumberFormat(locale, { maximumFractionDigits: 5 });
  const chf = amount => ['en', 'de'].includes(lang) ? 'CHF ' + num.format(amount) : num.format(amount) + ' CHF';
  const market = new Intl.DisplayNames(locale, { type: 'region' }).of(brand.countries[0]);
  const showMethod = value => paymentMethodLabel(value, lang);
  const rows = [[100, 100], [150, 150], [50, 200]].map(([match, count], n) =>
    [`${n + 1} · SL${n + 1}`, `${match}% · ≤ ${chf(1000)}`, n === 2 ? count + ' + Lucky Box' : String(count)]);
  const facts = [[t('countries'), market], [t('bonuses'), bonus], [deposits, `${min}: ${chf(20)}`], [labelCaps, `${chf(3000)} · ${weekly.toLowerCase()}`]];
  const coins = [
    ['Bitcoin', 'BTC', 0.0001, 0.003], ['Ethereum', 'ETH', 0.01, 0.035],
    ['Litecoin', 'LTC', 0.01, 1], ['Bitcoin Cash', 'BCH', 0.001, 0.4],
    ['Dogecoin', 'DOGE', 1, 650], ['Tether', 'USDT', 0.01, 50],
  ];
  const depositRows = [
    ['Visa · Mastercard · Maestro', chf(20), instant], [showMethod('banktransfer'), chf(20), instant],
    [wallets, chf(20), instant], ...coins.map(([name, unit, d]) => [name, num.format(d) + ' ' + unit, instant]),
  ];
  const payoutRows = [
    ['Visa · Mastercard', chf(20), '3–5 ' + days], [showMethod('banktransfer'), chf(100), '7 ' + days],
    [wallets, chf(20), instant], ...coins.map(([name, unit, , w]) => [name, num.format(w) + ' ' + unit, instant]),
  ];
  const capRows = [[standard, chf(3000), chf(15000)], ...[[2500, 5000, 20000], [50000, 7500, 30000], [100000, 20000, 120000]].map(
    ([base, week, month]) => ['> ' + chf(base), chf(week), chf(month)])];
  const answers = [market + ' (CH).', bonus + '. ' + rows.map(r => r.join(' · ')).join('; ') + '.', terms,
    depositRows[0][0] + ': ' + chf(20) + '. ' + crypto + ': ' + depositRows.slice(3).map(r => r[1]).join(' · ') + '.',
    limits, banking, sports, trust];
  const qa = questions.split('|').map((name, n) => ({ name, answer: answers[n] }));
  const [fit, check] = suitability.split('|');
  const sides = comparison.split('|');
  if (qa.length !== answers.length || sides.length !== 8 || !check) throw new Error('Incomplete SlotLair copy: ' + lang);
  const section = (kind, body, tab = false) => `<section class="container" id="${kind === 'faq' ? 'faq' : key + '-' + kind}" data-review-section="${kind}"${tab ? ' data-review-details' : ''}><h2 class="title">${esc(t(kind))}</h2>${body}</section>`;
  const content = [
    section('summary', table([topic, detail], facts)),
    section('bonuses', prose(bonus + '.') + table([labelDeposit, labelMatch, spins], rows), true),
    section('bonus-terms', prose(terms), true),
    section('games', prose(gamesCopy), true),
    section('sports', prose(sports), true),
    section('rewards', prose(rewards), true),
    section('cashier', heading(deposits) + table([method, min, estimated], depositRows) + heading(withdrawals) +
      table([method, min, estimated], payoutRows) + prose(banking) + heading(labelCaps) + table([threshold, weekly, monthly], capRows) + prose(limits), true),
    section('trust', prose(trust), true),
    reviewProviderStrip({ id: key + '-providers', heading: t('providers'), providers: getReviewProviders(key),
      previous: loc('Previous providers', 'Vorherige Anbieter', 'Proveedores anteriores', 'Fornitori precedenti', 'Poprzedni dostawcy', 'Попередні провайдери', 'Fornecedores anteriores', 'Fournisseurs précédents', 'पिछले गेम प्रदाता', 'Edelliset pelintarjoajat'),
      next: loc('Next providers', 'Nächste Anbieter', 'Proveedores siguientes', 'Fornitori successivi', 'Następni dostawcy', 'Наступні провайдери', 'Fornecedores seguintes', 'Fournisseurs suivants', 'अगले गेम प्रदाता', 'Seuraavat pelintarjoajat'),
    }),
    section('pros', reviewCards([[pros, sides.slice(0, 4)], [cons, sides.slice(4)]], { comparison: true })),
    section('suitability', reviewCards([[t('overview'), fit], [checklist, check]])),
    section('faq', '<div class="timeline">' + qa.map(({ name, answer }) => heading(name) + `<p>${esc(answer)}</p>`).join('') + '</div>'),
  ];
  const route = prefix(lang) + `brands/${key}/`;
  const file = '.' + route + 'index.html';
  const html = read(file);
  const heroPattern = /<section class="hero container">[\s\S]*?<\/section>/;
  const reviewBody = /<section class="hero container">[\s\S]*?<main class="content-review">[\s\S]*?<\/main>/;
  const json = /(<script type="application\/ld\+json">)([\s\S]*?)(<\/script>)/;
  if (!reviewBody.test(html) || !json.test(html)) throw Error('Incomplete SlotLair review shell: ' + lang);
  const dateText = new Intl.DateTimeFormat(locale, { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(date));
  const hero = html.match(heroPattern)[0]
    .replace(/<h1[^>]*>[\s\S]*?<\/h1>/, () => `<h1>${esc(h1)}</h1>`)
    .replace(/<p class="hero-subtitle">[\s\S]*?<\/p>/, () => `<p class="hero-subtitle">${esc(intro)}</p>`)
    .replace(/<p class="hero-subtitle editorial-meta">[\s\S]*?<\/p>/, () => `<p class="hero-subtitle editorial-meta">${esc(reviewed)}: <time datetime="${date}">${esc(dateText)}</time></p>`)
    .replace(/<div class="brand-logo-container hero-logo"[^>]*>/, () => `<div class="brand-logo-container hero-logo" style="background-color: ${esc(brand.bgColor)};">`)
    .replace(/<img class="brand-logo"[^>]*>/, () => `<img class="brand-logo" src="/${esc(brand.image)}" alt="${esc(brand.name)}" loading="eager" decoding="async" />`)
    .replace(/href="[^"]+"(?=\s+class="cta-brands")/, () => `href="${esc(brand.urlCasino)}"`);
  const gallery = renderBrandNewGamesPanel({ games, pageBrand: brand, brandName: brand.name, escapeHtml: esc, localeText: loc });
  const features = `<section class="container features-section glass-section brand-highlights--compact" id="brand-why-section"><div class="brand-why-heading"><h2 class="title">${esc(t('highlights'))}</h2><button class="brand-why-media" type="button" aria-expanded="false" aria-controls="brand-why-section" aria-label="${esc(open)}"><img src="${esc(capture)}" alt="" width="3024" height="1566" loading="eager" fetchpriority="high" decoding="async" /></button></div><div class="features-grid premium-grid">` +
    facts.map(([name, value], n) => `<div class="feature-card glass-card">${siteIconMarkup(['countries','bonus','wallet','payments'][n], 'site-icon brand-highlight-icon', 18)}<strong>${esc(name)}</strong><span>${esc(value)}</span></div>`).join('') + '</div></section>';
  const countries = reviewCountries({ heading: t('countries'), countries: [{ name: market, href: prefix(lang) + 'online-casinos/switzerland/', flag: '/icons/switzerland-flag-icon.svg' }],
    payments: { heading: t('methods'), methods: brand.payments, locale: lang } });
  const meta = { description: intro, 'og:title': title, 'og:description': intro, 'twitter:title': title,
    'twitter:description': intro, 'brand-snapshot-intro': intro, 'og:image': capture, 'twitter:image': capture, 'article:modified_time': brand.reviewUpdatedAt };
  const output = html.replace(json, (_, start, source, end) => {
    const graph = JSON.parse(source);
    Object.assign(graph['@graph'].find(n => n['@type'] === 'WebPage'), { name: title, description: intro, dateModified: date, image: capture });
    graph['@graph'].find(n => n['@type'] === 'BreadcrumbList').itemListElement.at(-1).name = h1;
    graph['@graph'].find(n => n['@type'] === 'FAQPage').mainEntity = qa.map(({ name, answer }) =>
      ({ '@type': 'Question', name, acceptedAnswer: { '@type': 'Answer', text: answer } }));
    return start + JSON.stringify(graph).replaceAll('<', '\\u003c') + end;
  }).replace(/<title>[\s\S]*?<\/title>/, () => `<title>${esc(title)}</title>`)
    .replace(/(<meta\s+(?:name|property)="([^"]+)"\s+content=")[^"]*(")/g, (all, start, name, end) => Object.hasOwn(meta, name) ? start + esc(meta[name]) + end : all)
    .replace(reviewBody, () => [hero, gallery, features, countries, '<main class="content-review">\n      ' + content.join('\n      ') + '\n    </main>'].join('\n\n    '));
  save(file, syncUnavailableBrandMarkup(syncDefaultTheme(output), brand, lang).trimEnd() + '\n');
  const directoryPath = '.' + prefix(lang) + 'casinos-and-betting/index.html';
  const directory = read(directoryPath);
  const row = [...directory.matchAll(/<article class="casino-list-row"[^>]*>[\s\S]*?<\/article>/g)].find(m => m[0].includes(`href="${route}"`))?.[0];
  if (!row) throw Error('Missing SlotLair directory row: ' + lang);
  let current = 0;
  const values = [null, bonus, market];
  const next = row.replace(/(<p class="casino-bonus">\s*<strong>[^<]+<\/strong>\s*)[\s\S]*?(\s*<\/p>)/g,
    (full, start, end) => values[current++] ? start + esc(values[current - 1]) + end : full);
  if (current !== values.length) throw Error('Unexpected SlotLair catalog fields: ' + lang);
  save(directoryPath, syncUnavailableBrandMarkup(directory.replace(row, () => next), brand, lang));
  if (lang !== 'en') {
    const mapFile = `scripts/brand-bonus-translations/${lang}.js`;
    const map = read(mapFile);
    const entries = JSON.parse(map.match(/export default (\{[\s\S]*\});/)[1]);
    delete entries[previousBonus];
    entries[brand.bonus] = bonus;
    save(mapFile, map.replace(/export default \{[\s\S]*\};/, () => `export default ${JSON.stringify(entries, null, 2)};`));
  }
  const entry = [...sitemap.matchAll(/<url>[\s\S]*?<\/url>/g)].find(m => m[0].includes(`<loc>${origin + route}</loc>`))?.[0];
  if (!entry) throw Error('Missing SlotLair sitemap entry: ' + lang);
  sitemap = sitemap.replace(entry, () => /<lastmod>/.test(entry) ? entry.replace(/<lastmod>[^<]+<\/lastmod>/, `<lastmod>${date}</lastmod>`) :
    entry.replace('</url>', `  <lastmod>${date}</lastmod>\n  </url>`));
}
save('sitemap.xml', sitemap);
