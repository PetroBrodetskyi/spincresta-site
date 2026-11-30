import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { BRANDS } from '../scripts/brands.js';
import { BRAND_HOMEPAGE_SCREENSHOTS } from '../scripts/brand-homepage-screenshots.js';
import { BRAND_NEW_GAMES } from '../scripts/brand-new-games.js';
import { getReviewProviders } from '../scripts/brand-review-providers.js';
import { paymentMethodLabel } from '../scripts/payment-method-labels.js';
import { renderBrandNewGamesPanel } from '../scripts/pages/brand-layout.js';
import { reviewSectionLabel } from '../scripts/pages/brand-review-order.js';
import { siteIconMarkup } from '../scripts/site-icons.js';
import { escapeReview as esc, reviewCards, reviewCountries, reviewProviderStrip, reviewTable } from './brand-review-template.mjs';
import { hadesbetCashierAnswers, hadesbetCopy, hadesbetFit } from './hadesbet-review-copy.mjs';
import { locales } from './jackspay-review-copy.mjs';
import { copy as labels } from './slotsandcasino-review-copy.mjs';
import { syncDefaultTheme } from './sync-default-theme.mjs';

const slug = 'hadesbet';
const templateSlug = 'winplace';
const origin = 'https://spincresta.com';
const brandFor = key => BRANDS.find(entry => entry.urlDetail === `brands/${key}.html`);
const brand = brandFor(slug);
const template = brandFor(templateSlug);
const screenshot = BRAND_HOMEPAGE_SCREENSHOTS[slug];
const games = BRAND_NEW_GAMES[slug];
const providers = getReviewProviders(slug);
const date = brand.reviewUpdatedAt.slice(0, 10);
const read = path => readFileSync(path, 'utf8');
const prefix = lang => lang === 'en' ? '/' : `/${lang}/`;
const route = (lang, key = slug) => `${prefix(lang)}brands/${key}/`;
const asHadesbet = html => html.replaceAll(template.image, brand.image)
  .replaceAll(esc(template.urlCasino), esc(brand.urlCasino)).replaceAll(template.urlCasino, esc(brand.urlCasino))
  .replaceAll(templateSlug, slug).replaceAll(template.name, brand.name);
const table = (headers, rows) => reviewTable(headers, rows, { rowHeaders: true });
const heading = text => `<h3>${esc(text)}</h3>`;
const prose = text => `<p class="section-intro">${esc(text)}</p>`;

function save(path, content) {
  if (existsSync(path) && read(path) === content) return;
  if (process.argv.includes('--check')) {
    console.error(`Stale Hadesbet artifact: ${path}`);
    process.exitCode = 1;
    return;
  }
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, content);
}

if (brand.countries.join() !== 'CH' || !brand.urlCasino || brand.bonus !== hadesbetCopy.en.bonus ||
    !existsSync(brand.image) || !screenshot || games.length !== 6 || providers.length < 2 || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
  throw Error('Incomplete Hadesbet review inputs');
}

let sitemap = read('sitemap.xml');
for (const [i, lang] of locales.entries()) {
  const loc = (...values) => values[i];
  const t = key => reviewSectionLabel(key, loc);
  const { title, intro, h1, bonus, terms, alternative, sports, rewards, banking, limits, trust, checklist, comparison, questions, games: gamesCopy } = hadesbetCopy[lang];
  const [reviewed, , , , , wagering, , , , , , method, , , , deposits, withdrawals, , , , topic, detail, , , , , pros, cons, checklistLabel] = labels[lang][3].split('|');
  const deposit = loc('Deposit', 'Einzahlung', 'Depósito', 'Deposito', 'Wpłata', 'Депозит', 'Depósito', 'Dépôt', 'जमा', 'Talletus');
  const amount = loc('Amount', 'Betrag', 'Importe', 'Importo', 'Kwota', 'Сума', 'Montante', 'Montant', 'रकम', 'Summa');
  const timing = loc('Listed processing time', 'Bearbeitungszeit laut Anbieter', 'Plazo orientativo', 'Tempi indicativi', 'Orientacyjny czas realizacji', 'Орієнтовний строк', 'Prazo indicativo', 'Délai indicatif', 'अनुमानित समय', 'Arvioitu käsittelyaika');
  const match = loc('Match and cap', 'Bonus und Höchstbetrag', 'Porcentaje y máximo', 'Percentuale e massimo', 'Procent i limit', 'Відсоток і ліміт', 'Percentagem e limite', 'Taux et plafond', 'बोनस और अधिकतम रकम', 'Prosentti ja enimmäisbonus');
  const spins = loc('Free spins', 'Freispiele', 'Giros gratis', 'Giri gratis', 'Darmowe spiny', 'Фріспіни', 'Jogadas grátis', 'Tours gratuits', 'फ़्री स्पिन', 'Ilmaiskierrokset');
  const minimum = loc('Minimum deposit', 'Mindesteinzahlung', 'Depósito mínimo', 'Deposito minimo', 'Minimalna wpłata', 'Мінімальний депозит', 'Depósito mínimo', 'Dépôt minimum', 'न्यूनतम जमा', 'Vähimmäistalletus');
  const caps = loc('Withdrawal limits', 'Auszahlungslimiten', 'Límites de retiro', 'Limiti di prelievo', 'Limity wypłat', 'Ліміти виплат', 'Limites de levantamento', 'Plafonds de retrait', 'निकासी की सीमाएँ', 'Kotiutusrajat');
  const tier = loc('VIP tier', 'VIP-Stufe', 'Nivel VIP', 'Livello VIP', 'Poziom VIP', 'Рівень VIP', 'Nível VIP', 'Niveau VIP', 'VIP स्तर', 'VIP-taso');
  const weekly = loc('Weekly cap', 'Wochenlimit', 'Límite semanal', 'Limite settimanale', 'Limit tygodniowy', 'Ліміт на тиждень', 'Limite semanal', 'Plafond hebdomadaire', 'साप्ताहिक सीमा', 'Viikkoraja');
  const monthly = loc('Monthly cap', 'Monatslimit', 'Límite mensual', 'Limite mensile', 'Limit miesięczny', 'Ліміт на місяць', 'Limite mensal', 'Plafond mensuel', 'मासिक सीमा', 'Kuukausiraja');
  const instant = loc('Instant', 'Sofort', 'Inmediato', 'Immediato', 'Natychmiast', 'Миттєво', 'Imediato', 'Immédiat', 'तुरंत', 'Heti');
  const days = loc('days', 'Tage', 'días', 'giorni', 'dni', 'днів', 'dias', 'jours', 'दिन', 'päivää');
  const enlarge = loc('Enlarge screenshot', 'Screenshot vergrössern', 'Ampliar captura', 'Ingrandisci lo screenshot', 'Powiększ zrzut ekranu', 'Збільшити знімок екрана', 'Ampliar a captura de ecrã', 'Agrandir la capture', 'स्क्रीनशॉट बड़ा करें', 'Suurenna kuvakaappaus');
  const locale = { de: 'de-CH', pt: 'pt-PT', en: 'en-US' }[lang] || lang;
  const fmt = new Intl.NumberFormat(locale, { maximumFractionDigits: 4, useGrouping: 'always' });
  const chf = v => ['en', 'de'].includes(lang) ? `CHF ${v}` : `${v} CHF`;
  const range = (min, max) => chf(`${fmt.format(min)}–${fmt.format(max)}`);
  const dateText = new Intl.DateTimeFormat(locale, { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(date));
  const market = new Intl.DisplayNames(locale, { type: 'region' }).of('CH');
  const offers = [[2000, 150], [3000, 0], [6000, 150], [4000, 0]].map(([cap, count], n) => [
    `${n + 1} · ${n + 1}HB`, `100% · ≤ ${chf(fmt.format(cap))}`, count || '—',
  ]);
  const facts = [[t('countries'), market], [t('bonuses'), bonus], [wagering, '40×'], [minimum, chf('20')]];
  const cards = 'Visa · Mastercard';
  const bank = paymentMethodLabel('banktransfer', lang);
  const cardDays = `1–3 ${days}`;
  const bankDays = `5–7 ${days}`;
  const coins = [
    ['Bitcoin', 'BTC', 0.0001, 0.002], ['Ethereum', 'ETH', 0.01, 0.1], ['Litecoin', 'LTC', 0.01, 0.3],
    ['Dogecoin', 'DOGE', 1, 0.1], ['Tether', 'USDT', 5, 20],
  ];
  const crypto = n => coins.map(c => [c[0], `${fmt.format(c[n])} ${c[1]}`, instant]);
  const [depositAnswer, withdrawalAnswer] = hadesbetCashierAnswers[lang](chf('20'), cardDays, bankDays);
  const answers = [bonus + '. ' + offers.map(row => row.slice(0, 2).join(': ')).join('; ') + '.', terms, alternative,
    depositAnswer, `${withdrawalAnswer} ${banking}`, limits, sports, rewards, trust];
  if (answers.length !== questions.length || comparison.length !== 8) throw Error(`Incomplete ${lang} Hadesbet copy`);
  const qa = questions.map((name, q) => ({ name, answer: answers[q] }));
  const section = (key, html, tab = false) => `<section class="container" id="${key === 'faq' ? 'faq' : `${slug}-${key}`}" data-review-section="${key}"${tab ? ' data-review-details' : ''}><h2 class="title">${esc(t(key))}</h2>${html}</section>`;
  const sections = [
    section('summary', table([topic, detail], facts)),
    section('bonuses', prose(bonus + '.') + table([deposit, match, spins], offers) + prose(alternative), true),
    section('bonus-terms', prose(terms), true), section('games', prose(gamesCopy), true), section('sports', prose(sports), true),
    section('rewards', prose(rewards) + table([tier, weekly, monthly], [
      ['Bronze · Silver · Gold', 5000, 20000], ['Platinum', 7500, 30000], ['Black', 20000, 120000],
    ].map(([level, week, month]) => [level, chf(fmt.format(week)), chf(fmt.format(month))])), true),
    section('cashier', heading(deposits) + table([method, amount, timing], [[cards, range(20, 5000), instant], [bank, range(20, 4000), instant], ...crypto(2)]) +
      heading(withdrawals) + table([method, amount, timing], [[cards, range(20, 4000), cardDays], [bank, range(50, 4000), bankDays], ...crypto(3)]) +
      prose(banking) + heading(caps) + prose(limits), true),
    section('trust', prose(trust), true),
    reviewProviderStrip({ id: `${slug}-providers`, heading: t('providers'), providers,
      previous: loc('Previous providers', 'Vorherige Anbieter', 'Proveedores anteriores', 'Fornitori precedenti', 'Poprzedni dostawcy', 'Попередні провайдери', 'Fornecedores anteriores', 'Fournisseurs précédents', 'पिछले गेम प्रदाता', 'Edelliset pelintarjoajat'),
      next: loc('Next providers', 'Nächste Anbieter', 'Proveedores siguientes', 'Fornitori successivi', 'Następni dostawcy', 'Наступні провайдери', 'Fornecedores seguintes', 'Fournisseurs suivants', 'अगले गेम प्रदाता', 'Seuraavat pelintarjoajat') }),
    section('pros', reviewCards([[pros, comparison.slice(0, 4)], [cons, comparison.slice(4)]], { comparison: true })),
    section('suitability', reviewCards([[t('overview'), hadesbetFit[lang]], [checklistLabel, checklist]])),
    section('faq', '<div class="timeline">' + qa.map(({ name, answer }) => heading(name) + `<p>${esc(answer)}</p>`).join('') + '</div>'),
  ];
  const source = asHadesbet(read('.' + route(lang, templateSlug) + 'index.html'));
  const heroPattern = /<section class="hero container">[\s\S]*?<\/section>/;
  const bodyPattern = /<section class="hero container">[\s\S]*?<main class="content-review">[\s\S]*?<\/main>/;
  const graphPattern = /(<script type="application\/ld\+json">)([\s\S]*?)(<\/script>)/;
  if (!bodyPattern.test(source) || !graphPattern.test(source)) throw Error(`Invalid WinPlace template: ${lang}`);
  const hero = source.match(heroPattern)[0].replaceAll(template.bgColor, brand.bgColor)
    .replace(/<h1[^>]*>[\s\S]*?<\/h1>/, () => `<h1>${esc(h1)}</h1>`)
    .replace(/<p class="hero-subtitle">[\s\S]*?<\/p>/, () => `<p class="hero-subtitle">${esc(intro)}</p>`)
    .replace(/<p class="hero-subtitle editorial-meta">[\s\S]*?<\/p>/, () => `<p class="hero-subtitle editorial-meta">${esc(reviewed)}: <time datetime="${date}">${esc(dateText)}</time></p>`);
  const gallery = renderBrandNewGamesPanel({ games, pageBrand: brand, brandName: brand.name, escapeHtml: esc, localeText: loc });
  const features = `<section class="container features-section glass-section brand-highlights--compact" id="brand-why-section"><div class="brand-why-heading"><h2 class="title">${esc(t('highlights'))}</h2><button class="brand-why-media" type="button" aria-expanded="false" aria-controls="brand-why-section" aria-label="${esc(enlarge)}"><img src="${esc(screenshot)}" alt="" width="3024" height="1564" loading="eager" fetchpriority="high" decoding="async" /></button></div><div class="features-grid premium-grid">` +
    facts.map(([name, value], f) => `<div class="feature-card glass-card">${siteIconMarkup(['countries', 'bonus', 'bonus', 'wallet'][f], 'site-icon brand-highlight-icon', 18)}<strong>${esc(name)}</strong><span>${esc(value)}</span></div>`).join('') + '</div></section>';
  const countries = reviewCountries({ heading: t('countries'), countries: [{ name: market, href: `${prefix(lang)}online-casinos/switzerland/`, flag: '/icons/switzerland-flag-icon.svg' }],
    payments: { heading: t('methods'), methods: brand.payments, locale: lang } });
  const meta = { description: intro, 'og:title': title, 'og:description': intro, 'og:image': screenshot,
    'twitter:title': title, 'twitter:description': intro, 'twitter:image': screenshot, 'brand-snapshot-intro': intro };
  const html = source.replace(graphPattern, (_, start, data, end) => {
    const graph = JSON.parse(data)['@graph'];
    Object.assign(graph.find(node => node['@type'] === 'WebPage'), { name: title, description: intro, datePublished: date, dateModified: date, image: screenshot });
    graph.find(node => node['@type'] === 'BreadcrumbList').itemListElement.at(-1).name = h1;
    graph.find(node => node['@type'] === 'FAQPage').mainEntity = qa.map(({ name, answer }) => ({ '@type': 'Question', name, acceptedAnswer: { '@type': 'Answer', text: answer } }));
    return start + JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replaceAll('<', '\\u003c') + end;
  }).replace(/<title>[\s\S]*?<\/title>/, () => `<title>${esc(title)}</title>`)
    .replace(/(src="\/scripts\/main\.js\?v=)[^"]+/, (_, start) => start + '20261130-hadesbet-copy')
    .replace(/(<meta\s+(?:name|property)="([^"]+)"\s+content=")[^"]*(")/g, (old, a, key, b) => Object.hasOwn(meta, key) ? a + esc(meta[key]) + b : old)
    .replace(bodyPattern, () => [hero, gallery, features, countries, '<main class="content-review">\n      ' + sections.join('\n      ') + '\n    </main>'].join('\n\n    '));
  save('.' + route(lang) + 'index.html', syncDefaultTheme(html).trimEnd() + '\n');

  const directoryPath = '.' + prefix(lang) + 'casinos-and-betting/index.html';
  const directory = read(directoryPath);
  const articles = str => [...str.matchAll(/<article class="casino-list-row"[^>]*>[\s\S]*?<\/article>/g)].map(m => m[0]);
  const sampleRow = articles(directory).find(row => row.includes(`href="${route(lang, templateSlug)}"`));
  const group = directory.match(/<section class="content" id="letter-H">[\s\S]*?<\/section>/)?.[0];
  if (!sampleRow || !group) throw Error(`Missing Hadesbet directory inputs: ${lang}`);
  const rows = articles(group);
  const existingRow = rows.find(row => row.includes(`href="${route(lang)}"`));
  let field = 0;
  const row = asHadesbet(sampleRow).replaceAll(template.bgColor, brand.bgColor).replace(/(<p class="casino-bonus">\s*<strong>[^<]+<\/strong>\s*)[\s\S]*?(\s*<\/p>)/g,
    (whole, a, b) => [null, bonus, market][field++] ? a + esc([null, bonus, market][field - 1]) + b : whole);
  if (field !== 3) throw Error(`Incomplete Hadesbet directory row: ${lang}`);
  const nextRow = rows.find(r => r.match(/<strong class="casino-name">([^<]+)/)?.[1].localeCompare(brand.name, 'en') > 0);
  const anchor = existingRow || nextRow || rows.at(-1);
  if (!anchor) throw Error(`Empty Hadesbet directory group: ${lang}`);
  save(directoryPath, directory.replace(group, () => group.replace(anchor, () => existingRow ? row : nextRow ? row + '\n            ' + anchor : anchor + '\n            ' + row)));

  if (lang !== 'en') {
    const mapPath = `scripts/brand-bonus-translations/${lang}.js`;
    const current = read(mapPath);
    const map = JSON.parse(current.match(/export default (\{[\s\S]*\});/)[1]);
    map[brand.bonus] = bonus;
    save(mapPath, current.replace(/export default \{[\s\S]*\};/, () => `export default ${JSON.stringify(map, null, 2)};`));
  }
  const url = origin + route(lang);
  const entries = [...sitemap.matchAll(/  <url>\n[\s\S]*?  <\/url>/g)].map(m => m[0]);
  const sample = entries.find(x => x.includes(`<loc>${origin + route(lang, templateSlug)}</loc>`));
  const existing = entries.find(x => x.includes(`<loc>${url}</loc>`));
  const next = entries.find(x => x.match(/<loc>([^<]+)/)?.[1].localeCompare(url, 'en') > 0);
  if (!sample || !(existing || next)) throw Error(`Missing Hadesbet sitemap inputs: ${lang}`);
  const entry = sample.replaceAll(`/brands/${templateSlug}/`, `/brands/${slug}/`).replace(/<lastmod>[^<]+<\/lastmod>/, `<lastmod>${date}</lastmod>`);
  sitemap = sitemap.replace(existing || next, () => existing ? entry : entry + '\n' + next);
}
save('sitemap.xml', sitemap);
