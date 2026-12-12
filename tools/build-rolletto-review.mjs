import { existsSync, readFileSync, writeFileSync } from 'node:fs';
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
import { rollettoCopy } from './rolletto-review-copy.mjs';

const slug = 'rolletto';
const brand = BRANDS.find(entry => entry.urlDetail === `brands/${slug}.html`);
const screenshot = BRAND_HOMEPAGE_SCREENSHOTS[slug];
const games = BRAND_NEW_GAMES[slug];
const providers = getReviewProviders(slug);
const date = brand.reviewUpdatedAt.slice(0, 10);
const origin = 'https://spincresta.com';
const oldHeadlines = new Set([
  'Welcome Bonus - Sports 150% + 200 Free Bets',
  'Sports welcome: 150% up to £/€/$1,500 and up to £/€/$200 in free bets',
]);
const desc = [
  'Rolletto review: casino bonus terms, sportsbook and FreeBet rules, withdrawal limits, payment methods, and the status of the Curaçao license.',
  'Rolletto im Test: Casino- und Sportbonus, Gratiswetten, Auszahlungslimits, Zahlungsmethoden und der Stand der Curaçao-Lizenz.',
  'Reseña de Rolletto: bonos de casino y apuestas, condiciones de la apuesta gratis, límites de retiro y estado de la licencia de Curazao.',
  'Recensione Rolletto: bonus casinò e sport, condizioni delle scommesse gratuite, limiti di prelievo e stato della licenza di Curaçao.',
  'Recenzja Rolletto: warunki bonusów w kasynie i zakładach, darmowy zakład, limity wypłat i status licencji Curaçao.',
  'Огляд Rolletto: бонуси казино й ставок, умови фрібету, ліміти виплат, способи оплати та статус ліцензії Кюрасао.',
  'Análise da Rolletto: bónus de casino e desporto, regras da aposta grátis, limites de levantamento e estado da licença de Curaçau.',
  'Avis Rolletto : conditions des bonus casino et sport, pari gratuit, plafonds de retrait et état de la licence de Curaçao.',
  'Rolletto की समीक्षा: कैसीनो और खेल बोनस की शर्तें, मुफ़्त दाँव, निकासी की सीमाएँ और कुरासाओ लाइसेंस की स्थिति।',
  'Rolletto-arvostelu: kasino- ja vedonlyöntibonuksen ehdot, ilmaisveto, kotiutusrajat ja Curaçaon lisenssin tila.',
];

const read = file => readFileSync(file, 'utf8');
const save = (file, before, after) => {
  if (before === after) return;
  if (!process.argv.includes('--apply')) {
    console.error(`Stale Rolletto artifact: ${file}`);
    process.exitCode = 1;
    return;
  }
  writeFileSync(file, after);
};
const prefix = lang => lang === 'en' ? '/' : `/${lang}/`;
const p = value => `<p class="section-intro">${esc(value)}</p>`;
const table = (headers, rows) => reviewTable(headers, rows, { rowHeaders: true });

if (brand.bonus !== rollettoCopy.en.headline || !brand.urlCasino ||
  !existsSync(brand.image) || !screenshot || games.length !== 6 || providers.length < 10 ||
  !/^\d{4}-\d{2}-\d{2}$/.test(date)) throw Error('Incomplete Rolletto review inputs');

const oldSitemap = read('sitemap.xml');
let sitemap = oldSitemap;

for (const [i, lang] of locales.entries()) {
  const c = rollettoCopy[lang];
  const loc = (...values) => values[i];
  const label = key => reviewSectionLabel(key, loc);
  const [reviewed, , , , , wagering, , , , , , , , , , , , , , , topic, detail, , , , , pros, cons, checklist] = labels[lang][3].split('|');
  const directory = prefix(lang);
  const route = `${directory}brands/${slug}/`;
  const file = '.' + route + 'index.html';
  const source = read(file);
  const template = read(`.${directory}brands/mafia/index.html`);
  const codeLocale = { en: 'en-US', pt: 'pt-PT' }[lang] || lang;
  const dateText = new Intl.DateTimeFormat(codeLocale, { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(date));
  const h1 = c.title.split(' 2026')[0];
  const currencies = '£/€/$';
  const percentage = new Intl.NumberFormat(codeLocale, { style: 'percent' });
  const number = new Intl.NumberFormat(codeLocale);
  const upTo = loc('up to', 'bis', 'hasta', 'fino a', 'do', 'до', 'até', 'jusqu’à', 'तक', 'enintään');
  const formatStage = ([percent, amount]) => lang === 'hi'
    ? `${percentage.format(percent)}, ${number.format(amount)} ${currencies} ${upTo}`
    : `${percentage.format(percent)} ${upTo} ${number.format(amount)} ${currencies}`;
  const deposit = loc('Deposit', 'Einzahlung', 'Depósito', 'Deposito', 'Wpłata', 'Депозит', 'Depósito', 'Dépôt', 'जमा', 'Talletus');
  const cashMin = loc('Cashier minimum', 'Mindestbetrag an der Kasse', 'Mínimo de caja', 'Minimo in cassa', 'Minimum w kasjerze', 'Мінімум у касі', 'Mínimo de caixa', 'Minimum en caisse', 'कैशियर की न्यूनतम रकम', 'Kassan vähimmäissumma');
  const casinoPackage = loc('Casino welcome package', 'Casino-Willkommenspaket', 'Paquete de bienvenida de casino', 'Pacchetto di benvenuto casinò', 'Pakiet powitalny kasyna', 'Вітальний пакет казино', 'Pacote de boas-vindas de casino', 'Offre de bienvenue casino', 'कैसीनो का स्वागत पैकेज', 'Kasinon tervetuliaispaketti');
  const license = loc('Curaçao registry', 'Register Curaçao', 'Registro de Curazao', 'Registro di Curaçao', 'Rejestr Curaçao', 'Реєстр Кюрасао', 'Registo de Curaçau', 'Registre de Curaçao', 'कुरासाओ का रजिस्टर', 'Curaçaon rekisteri');
  const galleryAlt = loc('Rolletto casino and sportsbook homepage', 'Startseite von Rolletto', 'Página de inicio de Rolletto', 'Pagina iniziale di Rolletto', 'Strona główna Rolletto', 'Головна сторінка Rolletto', 'Página inicial da Rolletto', 'Page d’accueil de Rolletto', 'Rolletto का होमपेज', 'Rolleton etusivu');
  const enlarge = loc('Enlarge screenshot', 'Screenshot vergrößern', 'Ampliar captura', 'Ingrandisci lo screenshot', 'Powiększ zrzut ekranu', 'Збільшити знімок екрана', 'Ampliar a captura de ecrã', 'Agrandir la capture', 'स्क्रीनशॉट बड़ा करें', 'Suurenna kuvakaappaus');
  const sportsCatalog = loc(
    'The public sportsbook lists Premier League and Champions League soccer, NBA basketball, tennis, ice hockey, Formula 1, and MMA. Esports includes Counter-Strike and Dota 2. Racing covers both horses and greyhounds.',
    'Das öffentliche Wettprogramm umfasst Fußball aus der Premier League und Champions League, NBA-Basketball, Tennis, Eishockey, Formel 1 und MMA. Im E-Sport stehen Counter-Strike und Dota 2 zur Auswahl. Pferde- und Windhundrennen haben einen eigenen Bereich.',
    'La oferta pública incluye fútbol de la Premier League y la Champions League, baloncesto de la NBA, tenis, hockey sobre hielo, Fórmula 1 y MMA. En esports figuran Counter-Strike y Dota 2. Hay carreras de caballos y galgos.',
    'Il palinsesto pubblico comprende Premier League e Champions League, basket NBA, tennis, hockey su ghiaccio, Formula 1 e MMA. Tra gli eSport figurano Counter-Strike e Dota 2. Le corse includono cavalli e levrieri.',
    'Publiczna oferta obejmuje Premier League i Ligę Mistrzów, koszykówkę NBA, tenis, hokej na lodzie, Formułę 1 i MMA. W esporcie są Counter-Strike i Dota 2. W osobnej sekcji znajdziesz wyścigi konne i wyścigi chartów.',
    'У відкритій лінії є футбол Прем’єр-ліги й Ліги чемпіонів, баскетбол NBA, теніс, хокей, Формула-1 та MMA. У кіберспорті є Counter-Strike і Dota 2, а в окремому розділі — кінні та собачі перегони.',
    'A oferta pública inclui futebol da Premier League e da Liga dos Campeões, basquetebol da NBA, ténis, hóquei no gelo, Fórmula 1 e MMA. Nos esports há Counter-Strike e Dota 2. A secção de corridas inclui cavalos e galgos.',
    'L’offre publique comprend la Premier League et la Ligue des champions, le basket NBA, le tennis, le hockey sur glace, la Formule 1 et le MMA. L’esport inclut Counter-Strike et Dota 2. La rubrique courses couvre les chevaux et les lévriers.',
    'सार्वजनिक स्पोर्ट्सबुक में प्रीमियर लीग और चैंपियंस लीग फ़ुटबॉल, NBA बास्केटबॉल, टेनिस, आइस हॉकी, फ़ॉर्मूला 1 और MMA हैं। ईस्पोर्ट्स में Counter-Strike और Dota 2 हैं। रेसिंग में घुड़दौड़ और ग्रेहाउंड रेसिंग हैं।',
    'Julkisessa vedonlyönnissä on Valioliigan ja Mestarien liigan jalkapalloa, NBA-koripalloa, tennistä, jääkiekkoa, Formula 1:tä ja MMA:ta. E-urheilussa ovat mukana Counter-Strike ja Dota 2. Kilpailuosiossa on hevos- ja vinttikoirakilpailuja.',
  );
  const cryptoEligibility = loc(
    'The crypto offer applies only to the first deposit on the account, using BTC, BCH, ETH, LTC, XRP, DASH, XMR, or XLM. The spins expire after 72 hours.',
    'Das Kryptoangebot gilt nur bei der allerersten Einzahlung mit BTC, BCH, ETH, LTC, XRP, DASH, XMR oder XLM. Die Freispiele verfallen nach 72 Stunden.',
    'El bono cripto solo se aplica al primer depósito de la cuenta en BTC, BCH, ETH, LTC, XRP, DASH, XMR o XLM. Los giros caducan a las 72 horas.',
    'L’offerta vale solo per il primo deposito sul conto in BTC, BCH, ETH, LTC, XRP, DASH, XMR o XLM. I giri scadono dopo 72 ore.',
    'Bonus krypto dotyczy tylko pierwszej wpłaty na konto w BTC, BCH, ETH, LTC, XRP, DASH, XMR lub XLM. Obroty wygasają po 72 godzinach.',
    'Криптобонус діє лише на перше поповнення рахунку в BTC, BCH, ETH, LTC, XRP, DASH, XMR або XLM. Оберти діють 72 години.',
    'O bónus em criptomoedas só se aplica ao primeiro depósito na conta em BTC, BCH, ETH, LTC, XRP, DASH, XMR ou XLM. As jogadas grátis expiram após 72 horas.',
    'L’offre crypto s’applique uniquement au tout premier dépôt du compte en BTC, BCH, ETH, LTC, XRP, DASH, XMR ou XLM. Les tours expirent après 72 heures.',
    'क्रिप्टो ऑफ़र खाते में पहली बार BTC, BCH, ETH, LTC, XRP, DASH, XMR या XLM जमा करने पर ही लागू है। स्पिन 72 घंटे तक मान्य हैं।',
    'Kryptotarjous koskee vain tilin ensimmäistä talletusta valuutoilla BTC, BCH, ETH, LTC, XRP, DASH, XMR tai XLM. Kierrokset vanhenevat 72 tunnissa.',
  );
  const facts = [[casinoPackage, `${number.format(5500)} ${currencies}`], [wagering, '30×'], [cashMin, '20 EUR'], [license, 'OGL/2024/1798/1048']];
  const countryNames = new Intl.DisplayNames(codeLocale, { type: 'region' });
  const countries = brand.countries.map(code => {
    const country = COUNTRIES.find(entry => entry.code.toUpperCase() === code);
    if (!country) throw Error(`Unknown Rolletto market: ${code}`);
    const flag = `/icons/${country.slug}-flag-icon.svg`;
    const href = `${directory}online-casinos/${country.slug}/`;
    if (!existsSync('.' + href + 'index.html') || !existsSync('.' + flag)) throw Error(`Missing Rolletto country asset: ${code}`);
    return { name: countryNames.of(code === 'UK' ? 'GB' : code), href, flag };
  });
  const answers = [c.casino + ' ' + c.spins, c.terms, c.sports + ' ' + c.sportsTerms, c.freeBet,
    c.limits, c.verification, c.trust, c.safer];
  const faq = c.questions.map((name, q) => ({ name, answer: answers[q] }));
  const section = (key, body, tab = false) => `<section class="container" id="${key === 'faq' ? 'faq' : `${slug}-${key}`}" data-review-section="${key}"${tab ? ' data-review-details' : ''}><h2 class="title">${esc(label(key))}</h2>${body}</section>`;
  const sections = [
    section('summary', table([topic, detail], facts)),
    section('bonuses', p(c.casino) + table([deposit, label('bonuses')], [[1.5, 500], [1, 2000], [.5, 3000]].map((stage, n) => [number.format(n + 1), formatStage(stage)])) + p(c.spins) + p(c.crypto) + p(cryptoEligibility), true),
    section('bonus-terms', p(c.terms), true),
    section('games', p(c.games), true),
    section('sports', p(sportsCatalog) + p(c.sports) + p(c.sportsTerms) + p(c.freeBet) + p(c.esports), true),
    section('rewards', p(c.race), true),
    section('cashier', p(c.limits) + p(c.banking) + p(c.verification), true),
    section('trust', p(c.trust) + p(c.safer), true),
    reviewProviderStrip({ id: `${slug}-providers`, heading: label('providers'), providers,
      previous: loc('Previous providers', 'Vorherige Anbieter', 'Proveedores anteriores', 'Fornitori precedenti', 'Poprzedni dostawcy', 'Попередні провайдери', 'Fornecedores anteriores', 'Fournisseurs précédents', 'पिछले गेम प्रदाता', 'Edelliset pelintarjoajat'),
      next: loc('Next providers', 'Nächste Anbieter', 'Proveedores siguientes', 'Fornitori successivi', 'Następni dostawcy', 'Наступні провайдери', 'Fornecedores seguintes', 'Fournisseurs suivants', 'अगले गेम प्रदाता', 'Seuraavat pelintarjoajat') }),
    section('pros', reviewCards([[pros, [c.games, c.sports]], [cons, [c.terms, c.limits]]], { comparison: true })),
    section('suitability', reviewCards([[label('overview'), c.fit], [checklist, c.banking]])),
    section('faq', '<div class="timeline">' + faq.map(({ name, answer }) => `<h3>${esc(name)}</h3><p>${esc(answer)}</p>`).join('') + '</div>'),
  ];

  const hero = template.match(/<section class="hero container">[\s\S]*?<\/section>/)?.[0]
    ?.replace('/images/mafia.svg', '/' + brand.image)
    .replace('#141923', brand.bgColor)
    .replace('alt="Mafia"', 'alt="Rolletto"')
    .replace(/<h1>.*?<\/h1>/, `<h1>${esc(h1)}</h1>`)
    .replace(/<p class="hero-subtitle">[\s\S]*?<\/p>/, `<p class="hero-subtitle">${esc(c.intro)}</p>`)
    .replace(/<p class="hero-subtitle editorial-meta">[\s\S]*?<\/p>/, `<p class="hero-subtitle editorial-meta">${esc(reviewed)}: <time datetime="${date}">${esc(dateText)}</time></p>`)
    .replace(/(<a href=")[^"]+(" class="cta-brands")/, (_, start, end) => start + esc(brand.urlCasino) + end);
  const bodyPattern = /<section class="hero container">[\s\S]*?<main class="content-review">[\s\S]*?<\/main>/;
  const graphPattern = /(<script type="application\/ld\+json">)([\s\S]*?)(<\/script>)/;
  if (!hero || !bodyPattern.test(source) || !graphPattern.test(source) || [...desc[i]].length > 160) throw Error(`Invalid Rolletto review source: ${lang}`);
  const gallery = renderBrandNewGamesPanel({ games, pageBrand: brand, brandName: brand.name, escapeHtml: esc, localeText: loc });
  const features = `<section class="container features-section glass-section brand-highlights--compact" id="brand-why-section"><div class="brand-why-heading"><h2 class="title">${esc(label('highlights'))}</h2><button class="brand-why-media" type="button" aria-expanded="false" aria-controls="brand-why-section" aria-label="${esc(enlarge)}"><img src="${esc(screenshot)}" alt="${esc(galleryAlt)}" width="3024" height="1574" loading="eager" fetchpriority="high" decoding="async" /></button></div><div class="features-grid premium-grid">` +
    facts.map(([key, value], n) => `<div class="feature-card glass-card">${siteIconMarkup(['bonus', 'bonus', 'wallet', 'shield'][n], 'site-icon brand-highlight-icon', 18)}<strong>${esc(key)}</strong><span>${esc(value)}</span></div>`).join('') + '</div></section>';
  const markets = reviewCountries({ heading: label('countries'), countries, payments: { heading: label('methods'), methods: brand.payments, locale: lang } });
  const meta = { description: desc[i], 'og:title': c.title, 'og:description': desc[i], 'og:image': screenshot,
    'twitter:title': c.title, 'twitter:description': desc[i], 'twitter:image': screenshot, 'brand-snapshot-intro': c.intro };
  const patched = source.replace(graphPattern, (_, start, data, end) => {
    const json = JSON.parse(data);
    const page = json['@graph'].find(node => node['@type'] === 'WebPage');
    Object.assign(page, { name: c.title, description: desc[i], dateModified: date, image: screenshot });
    json['@graph'].find(node => node['@type'] === 'BreadcrumbList').itemListElement.at(-1).name = h1;
    json['@graph'].find(node => node['@type'] === 'FAQPage').mainEntity = faq.map(({ name, answer }) => ({ '@type': 'Question', name, acceptedAnswer: { '@type': 'Answer', text: answer } }));
    return start + JSON.stringify(json).replaceAll('<', '\\u003c') + end;
  }).replace(/<title>[\s\S]*?<\/title>/, () => `<title>${esc(c.title)}</title>`)
    .replace(/(<meta\s+(?:name|property)="([^"]+)"\s+content=")[^"]*(")/g, (old, start, key, end) => Object.hasOwn(meta, key) ? start + esc(meta[key]) + end : old)
    .replace(bodyPattern, () => [hero, gallery, features, markets, '<main class="content-review">\n      ' + sections.join('\n      ') + '\n    </main>'].join('\n\n    '));
  const html = patched.includes('name="brand-snapshot-intro"') ? patched : patched.replace('</head>', `  <meta name="brand-snapshot-intro" content="${esc(c.intro)}" />\n  </head>`);
  save(file, source, html);

  const directoryPath = '.' + directory + 'casinos-and-betting/index.html';
  const directoryHtml = read(directoryPath);
  const row = [...directoryHtml.matchAll(/<article class="casino-list-row"[^>]*>[\s\S]*?<\/article>/g)]
    .find(([article]) => article.includes(`href="${route}"`))?.[0];
  if (!row) throw Error(`Missing Rolletto directory row: ${lang}`);
  let field = 0;
  const updated = row.replace(/(<p class="casino-bonus">\s*<strong>[^<]+<\/strong>\s*)[\s\S]*?(\s*<\/p>)/g,
    (old, start, end) => ++field === 2 ? start + esc(c.headline) + end : old);
  if (field !== 3) throw Error(`Incomplete Rolletto directory row: ${lang}`);
  save(directoryPath, directoryHtml, directoryHtml.replace(row, () => updated));

  if (lang !== 'en') {
    const mapPath = `scripts/brand-bonus-translations/${lang}.js`;
    const current = read(mapPath);
    const map = JSON.parse(current.match(/export default (\{[\s\S]*\});/)[1]);
    const next = Object.fromEntries(Object.entries(map).map(([key, value]) => oldHeadlines.has(key)
      ? [brand.bonus, c.headline] : [key, value]));
    next[brand.bonus] = c.headline;
    save(mapPath, current, current.replace(/export default \{[\s\S]*\};/, () => `export default ${JSON.stringify(next, null, 2)};`));
  }

  const sitemapEntry = [...sitemap.matchAll(/  <url>\n[\s\S]*?  <\/url>/g)].find(([entry]) => entry.includes(`<loc>${origin + route}</loc>`))?.[0];
  if (!sitemapEntry || !sitemapEntry.includes('<lastmod>')) throw Error(`Missing Rolletto sitemap entry: ${lang}`);
  sitemap = sitemap.replace(sitemapEntry, () => sitemapEntry.replace(/<lastmod>[^<]+<\/lastmod>/, `<lastmod>${date}</lastmod>`));
}
save('sitemap.xml', oldSitemap, sitemap);
