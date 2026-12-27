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
import { tigerwin8Copy } from './tigerwin8-sg-review-copy.mjs';
import { tigerwin8MyCopy } from './tigerwin8-my-review-copy.mjs';
import { copy as labels } from './slotsandcasino-review-copy.mjs';

const malaysia = process.argv.includes('--market=my');
const slug = malaysia ? 'tigerwin8-my' : 'tigerwin8-sg';
const marketCopy = malaysia ? tigerwin8MyCopy : tigerwin8Copy;
const templateSlug = 'mafia';
const origin = 'https://spincresta.com';
const find = key => BRANDS.find(entry => entry.urlDetail === `brands/${key}.html`);
const brand = find(slug);
const template = find(templateSlug);
const screenshot = BRAND_HOMEPAGE_SCREENSHOTS[slug];
const games = BRAND_NEW_GAMES[slug];
const providers = getReviewProviders(slug);
const date = brand.reviewUpdatedAt.slice(0, 10);
const read = path => readFileSync(path, 'utf8');
const prefix = lang => lang === 'en' ? '/' : `/${lang}/`;
const route = (lang, key = slug) => `${prefix(lang)}brands/${key}/`;
const table = (headers, rows) => reviewTable(headers, rows, { rowHeaders: true });
const h3 = value => `<h3>${esc(value)}</h3>`;
const p = value => `<p class="section-intro">${esc(value)}</p>`;
const asTigerWin8 = html => html.replaceAll(template.image, brand.image)
  .replaceAll(esc(template.urlCasino), esc(brand.urlCasino)).replaceAll(template.urlCasino, esc(brand.urlCasino))
  .replaceAll(templateSlug, slug).replaceAll(template.name, brand.name);

function save(path, html) {
  if (existsSync(path) && read(path) === html) return;
  if (process.argv.includes('--check')) {
    console.error(`Stale TigerWin8 artifact: ${path}`);
    process.exitCode = 1;
  } else {
    mkdirSync(path.slice(0, path.lastIndexOf('/') + 1) || '.', { recursive: true });
    writeFileSync(path, html);
  }
}

if (brand.reviewComingSoon || brand.bonus !== marketCopy.en[2] || !brand.urlCasino ||
  !existsSync(brand.image) || !screenshot || games.length !== 6 || providers.length < 6 || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
  throw Error('Incomplete TigerWin8 review inputs');
}

let sitemap = read('sitemap.xml');
for (const [i, lang] of locales.entries()) {
  const loc = (...values) => values[i];
  const t = key => reviewSectionLabel(key, loc);
  const [title, description, bonus, intro, trust, welcome, terms, gamesText, live, sports, rewards, banking, limits, safer, fit, suitability, advantages, disadvantages, questions] = marketCopy[lang];
  const snapshot = loc('The snapshot covers games identified in the public lobby. A gray label means we did not confirm that category, not that the casino never offers it.',
    'Die Übersicht erfasst Spiele in der öffentlichen Lobby. Grau markierte Kategorien konnten wir dort nicht bestätigen.',
    'El resumen recoge los juegos identificados en el catálogo público. En gris figuran las categorías que no pudimos confirmar.',
    'La panoramica si basa sul catalogo pubblico. Le categorie in grigio sono quelle che non abbiamo potuto verificare.',
    'Zestawienie obejmuje gry z publicznego katalogu. Szary kolor oznacza, że nie udało się potwierdzić danej kategorii.',
    'В огляді — ігри з відкритого каталогу. Сірим позначено категорії, яких ми не підтвердили, а не ті, яких у казино точно немає.',
    'O resumo baseia-se no catálogo público. A cinzento aparecem as categorias que não conseguimos confirmar.',
    'Cet aperçu repose sur le catalogue public. Les catégories en gris sont celles que nous n’avons pas pu confirmer.',
    'यह सूची सार्वजनिक गेम लॉबी पर आधारित है। धूसर रंग का मतलब है कि हम उस श्रेणी की पुष्टि नहीं कर पाए, न कि वह कैसीनो में कभी उपलब्ध नहीं होती।',
    'Yhteenveto perustuu julkiseen peliaulaan. Harmaa merkintä tarkoittaa, ettei peliryhmää voitu vahvistaa.');
  const h1 = read('.' + route(lang, 'longfu88') + 'index.html').match(/<h1[^>]*>([^<]+)<\/h1>/)[1].replace('Longfu88', brand.name);
  const c = {title, h1, intro: intro + ' ' + trust.split(/(?<=[.!?।])\s+/u).at(-1), bonus, snapshot, welcome, terms, rewards, banking, limits, trust, safer};
  const screenshotAlt = malaysia ? loc('TigerWin8 promotional artwork','Werbegrafik von TigerWin8','Imagen promocional de TigerWin8','Immagine promozionale di TigerWin8','Grafika promocyjna TigerWin8','Промоілюстрація TigerWin8','Imagem promocional da TigerWin8','Visuel promotionnel de TigerWin8','TigerWin8 का प्रचार चित्र','TigerWin8in mainoskuva') : loc('TigerWin8 casino lobby','Spiellobby von TigerWin8','Catálogo de TigerWin8','Catalogo di TigerWin8','Katalog gier TigerWin8','Каталог ігор TigerWin8','Catálogo do TigerWin8','Catalogue de TigerWin8','TigerWin8 का गेम कैटलॉग','TigerWin8in pelivalikoima');
  if ([...description].length < 25 || [...description].length > 160 || !screenshotAlt) {
    throw Error(`Invalid TigerWin8 search metadata: ${lang}`);
  }
  const [reviewed, , , , , wagering, , , , , , , , , , deposits, withdrawals, , , , topic, detail, , , , , pros, cons, checklist] = labels[lang][3].split('|');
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
  const categories = loc('Products', 'Angebot', 'Productos', 'Prodotti', 'Oferta', 'Продукти', 'Produtos', 'Produits', 'सेवाएँ', 'Tuotteet');
  const processing = loc('Withdrawal processing', 'Auszahlungsbearbeitung', 'Tramitación de retirada', 'Elaborazione del prelievo', 'Obsługa wypłaty', 'Обробка виплати', 'Processamento de levantamento', 'Traitement du retrait', 'निकासी प्रक्रिया', 'Kotiutuksen käsittely');
  const time = loc('Up to 72 hours (terms)', 'Bis zu 72 Stunden (AGB)', 'Hasta 72 horas (reglamento)', 'Fino a 72 ore (regolamento)', 'Do 72 godzin (regulamin)', 'До 72 годин (за правилами)', 'Até 72 horas (regulamento)', 'Jusqu’à 72 heures (conditions)', '72 घंटे तक (नियम)', 'Enintään 72 tuntia (ehdot)');
  const unconfirmed = countries[0].name;
  const guides = t('countries');
  const facts = [[t('bonuses'), bonus], [categories, t('games')+' · '+t('sports')], [guides, countries[0].name], [processing, time]];
  const qa = questions.split('|').map((name, j) => ({name, answer: [trust, welcome, terms, live, sports, banking, limits, safer][j]}));
  const section = (key, html, tab = false) => `<section class="container" id="${key === 'faq' ? 'faq' : `${slug}-${key}`}" data-review-section="${key}"${tab ? ' data-review-details' : ''}><h2 class="title">${esc(t(key))}</h2>${html}</section>`;
  const sections = [
    section('summary', table([topic, detail], facts)),
    section('bonuses', p(welcome), true),
    section('bonus-terms', p(terms), true),
    section('games', p(gamesText) + h3(loc('Live casino', 'Live-Casino', 'Casino en vivo', 'Casinò dal vivo', 'Kasyno na żywo', 'Казино з живими дилерами', 'Casino ao vivo', 'Casino en direct', 'लाइव कैसीनो', 'Livekasino')) + p(live), true),
    section('sports', p(sports), true),
    section('rewards', p(rewards), true),
    section('cashier', p(banking) + p(limits), true),
    section('trust', p(c.trust) + p(c.safer), true),
    reviewProviderStrip({ id: `${slug}-providers`, heading: t('providers'), providers,
      previous: loc('Previous providers', 'Vorherige Anbieter', 'Proveedores anteriores', 'Fornitori precedenti', 'Poprzedni dostawcy', 'Попередні провайдери', 'Fornecedores anteriores', 'Fournisseurs précédents', 'पिछले गेम प्रदाता', 'Edelliset pelintarjoajat'),
      next: loc('Next providers', 'Nächste Anbieter', 'Proveedores siguientes', 'Fornitori successivi', 'Następni dostawcy', 'Наступні провайдери', 'Fornecedores seguintes', 'Fournisseurs suivants', 'अगले गेम प्रदाता', 'Seuraavat pelintarjoajat') }),
    section('pros', reviewCards([[pros, advantages.split('|')], [cons, disadvantages.split('|')]], { comparison: true })),
    section('suitability', reviewCards([[t('overview'), fit], [checklist, suitability]])),
    section('faq', '<div class="timeline">' + qa.map(({ name, answer }) => h3(name) + `<p>${esc(answer)}</p>`).join('') + '</div>'),
  ];
  const source = asTigerWin8(read('.' + route(lang, templateSlug) + 'index.html'));
  const heroPattern = /<section class="hero container">[\s\S]*?<\/section>/;
  const bodyPattern = /<section class="hero container">[\s\S]*?<main class="content-review">[\s\S]*?<\/main>/;
  const graphPattern = /(<script type="application\/ld\+json">)([\s\S]*?)(<\/script>)/;
  if (!bodyPattern.test(source) || !graphPattern.test(source)) throw Error(`Invalid review template: ${lang}`);
  const hero = source.match(heroPattern)[0].replaceAll(template.bgColor, brand.bgColor)
    .replace(/<h1[^>]*>[\s\S]*?<\/h1>/, () => `<h1>${esc(c.h1)}</h1>`)
    .replace(/<p class="hero-subtitle">[\s\S]*?<\/p>/, () => `<p class="hero-subtitle">${esc(c.intro)}</p>`)
    .replace(/<p class="hero-subtitle editorial-meta">[\s\S]*?<\/p>/, () => `<p class="hero-subtitle editorial-meta">${esc(reviewed)}: <time datetime="${date}">${esc(dateText)}</time></p>`);
  const gallery = renderBrandNewGamesPanel({ games, pageBrand: brand, brandName: brand.name, escapeHtml: esc, localeText: loc });
  const enlarge = loc('Enlarge screenshot', 'Screenshot vergrößern', 'Ampliar captura', 'Ingrandisci lo screenshot', 'Powiększ zrzut ekranu', 'Збільшити знімок екрана', 'Ampliar a captura de ecrã', 'Agrandir la capture', 'स्क्रीनशॉट बड़ा करें', 'Suurenna kuvakaappaus');
  const features = `<section class="container features-section glass-section brand-highlights--compact" id="brand-why-section"><div class="brand-why-heading"><h2 class="title">${esc(t('highlights'))}</h2><button class="brand-why-media" type="button" aria-expanded="false" aria-controls="brand-why-section" aria-label="${esc(enlarge)}"><img src="${esc(screenshot)}" alt="${esc(screenshotAlt)}" loading="eager" fetchpriority="high" decoding="async" /></button></div><div class="features-grid premium-grid">` +
    facts.map(([name, value], f) => `<div class="feature-card glass-card">${siteIconMarkup(['bonus', 'bonus', 'wallet', 'wallet'][f], 'site-icon brand-highlight-icon', 18)}<strong>${esc(name)}</strong><span>${esc(value)}</span></div>`).join('') + '</div></section>';
  const markets = reviewCountries({ heading: guides, countries, payments: { heading: t('methods'), methods: brand.payments, locale: lang } })
    .replace('data-review-section="countries"', `data-review-section="countries" data-review-tab-label="${esc(guides)}"`);
  const meta = { description, 'og:title': c.title, 'og:description': description, 'og:image': screenshot,
    'twitter:title': c.title, 'twitter:description': description, 'twitter:image': screenshot, 'brand-snapshot-intro': c.snapshot };
  const html = source.replace('<body data-brand="TigerWin8"', `<body data-brand="${slug}"`).replace(graphPattern, (_, start, data, end) => {
    const graph = JSON.parse(data)['@graph'];
    const webpage = graph.find(node => node['@type'] === 'WebPage');
    Object.assign(webpage, { name: c.title, description, datePublished: date, dateModified: date, image: screenshot });
    graph.find(node => node['@type'] === 'BreadcrumbList').itemListElement.at(-1).name = c.h1;
    graph.find(node => node['@type'] === 'FAQPage').mainEntity = qa.map(({ name, answer }) => ({ '@type': 'Question', name, acceptedAnswer: { '@type': 'Answer', text: answer } }));
    return start + JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replaceAll('<', '\\u003c') + end;
  }).replace(/<title>[\s\S]*?<\/title>/, () => `<title>${esc(c.title)}</title>`)
    .replace(/(<meta\s+(?:name|property)="([^"]+)"\s+content=")[^"]*(")/g, (old, a, key, b) => Object.hasOwn(meta, key) ? a + esc(meta[key]) + b : old)
    .replace(bodyPattern, () => [hero, gallery, features, markets, '<main class="content-review">\n      ' + sections.join('\n      ') + '\n    </main>'].join('\n\n    '));
  save('.' + route(lang) + 'index.html', html.trimEnd() + '\n');

  const directoryPath = '.' + prefix(lang) + 'casinos-and-betting/index.html';
  const directory = read(directoryPath);
  const articles = [...directory.matchAll(/<article class="casino-list-row"[^>]*>[\s\S]*?<\/article>/g)].map(m => m[0]);
  const article = key => articles.find(row => row.includes(`href="${route(lang, key)}"`));
  const existingRow = article(slug);
  const reference = article(templateSlug);
  const values = [loc('Casino + betting','Casino + Sportwetten','Casino y apuestas','Casinò e scommesse','Kasyno i zakłady','Казино та ставки','Casino e apostas','Casino et paris','कैसीनो और सट्टेबाज़ी','Kasino ja vedonlyönti'), c.bonus, unconfirmed];
  let field = 0;
  const updated = asTigerWin8(reference).replace(template.bgColor, brand.bgColor).replace('data-type="casino"','data-type="casino-betting"')
    .replace(/(<p class="casino-bonus">\s*<strong>[^<]+<\/strong>\s*)[\s\S]*?(\s*<\/p>)/g,
      (old, a, b) => a + esc(values[field++]) + b);
  if (field !== 3) throw Error(`Invalid directory template: ${lang}`);
  const anchor = articles.find(row => (row.match(/href="[^" ]*\/brands\/([^/" ]+)\//)?.[1] || '') > slug);
  save(directoryPath, directory.replace(existingRow || anchor, () => existingRow ? updated : updated + '\n\n            ' + anchor));

  if (lang !== 'en') {
    const mapPath = `scripts/brand-bonus-translations/${lang}.js`;
    const current = read(mapPath);
    const map = JSON.parse(current.match(/export default (\{[\s\S]*\});/)[1]);
    map[brand.bonus] = c.bonus;
    save(mapPath, current.replace(/export default \{[\s\S]*\};/, () => `export default ${JSON.stringify(map, null, 2)};`));
  }
  const url = origin + route(lang);
  const entries = [...sitemap.matchAll(/  <url>\n[\s\S]*?  <\/url>/g)].map(m => m[0]);
  const sample = entries.find(x => x.includes(`<loc>${origin + route(lang, templateSlug)}</loc>`));
  const existing = entries.find(x => x.includes(`<loc>${url}</loc>`));
  const next = entries.find(x => x.match(/<loc>([^<]+)/)?.[1].localeCompare(url, 'en') > 0);
  if (!sample || !(existing || next)) throw Error(`Missing TigerWin8 sitemap inputs: ${lang}`);
  const entry = sample.replaceAll(`/brands/${templateSlug}/`, `/brands/${slug}/`).replace(/<lastmod>[^<]+<\/lastmod>/, `<lastmod>${date}</lastmod>`);
  sitemap = sitemap.replace(existing || next, () => existing ? entry : entry + '\n' + next);
}
save('sitemap.xml', sitemap);
