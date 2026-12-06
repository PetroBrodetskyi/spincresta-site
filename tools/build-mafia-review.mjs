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
import { mafiaCopy, mafiaSearch } from './mafia-review-copy.mjs';
import { copy as labels } from './slotsandcasino-review-copy.mjs';

const slug = 'mafia';
const templateSlug = 'winplace';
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
const asMafia = html => html.replaceAll(template.image, brand.image)
  .replaceAll(esc(template.urlCasino), esc(brand.urlCasino)).replaceAll(template.urlCasino, esc(brand.urlCasino))
  .replaceAll(templateSlug, slug).replaceAll(template.name, brand.name);

function save(path, html) {
  if (read(path) === html) return;
  if (process.argv.includes('--check')) {
    console.error(`Stale Mafia artifact: ${path}`);
    process.exitCode = 1;
  } else writeFileSync(path, html);
}

if (brand.reviewComingSoon || brand.bonus !== mafiaCopy.en.bonus || !brand.urlCasino ||
  !existsSync(brand.image) || !screenshot || games.length !== 6 || providers.length !== 12 || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
  throw Error('Incomplete Mafia review inputs');
}

let sitemap = read('sitemap.xml');
for (const [i, lang] of locales.entries()) {
  const loc = (...values) => values[i];
  const t = key => reviewSectionLabel(key, loc);
  const c = mafiaCopy[lang];
  const [description, screenshotAlt] = mafiaSearch[lang];
  if ([...description].length < 25 || [...description].length > 160 || !screenshotAlt) {
    throw Error(`Invalid Mafia search metadata: ${lang}`);
  }
  const [reviewed, , , , , wagering, , , , , , method, , , , deposits, withdrawals, , , , topic, detail, , , , , pros, cons, checklist] = labels[lang][3].split('|');
  const minimum = loc('Minimum deposit', 'Mindesteinzahlung', 'Depósito mínimo', 'Deposito minimo', 'Minimalna wpłata', 'Мінімальний депозит', 'Depósito mínimo', 'Dépôt minimum', 'न्यूनतम जमा', 'Vähimmäistalletus');
  const tier = loc('VIP tier', 'VIP-Stufe', 'Nivel VIP', 'Livello VIP', 'Poziom VIP', 'Рівень VIP', 'Nível VIP', 'Niveau VIP', 'VIP स्तर', 'VIP-taso');
  const daily = loc('Daily cap', 'Tageslimit', 'Límite diario', 'Limite giornaliero', 'Limit dzienny', 'Ліміт на день', 'Limite diário', 'Plafond quotidien', 'दैनिक सीमा', 'Päiväraja');
  const monthly = loc('Monthly cap', 'Monatslimit', 'Límite mensual', 'Limite mensile', 'Limit miesięczny', 'Ліміт на місяць', 'Limite mensal', 'Plafond mensuel', 'मासिक सीमा', 'Kuukausiraja');
  const currencyLocale = { en: 'en-US', pt: 'pt-PT' }[lang] || lang;
  const fmt = new Intl.NumberFormat(currencyLocale, { currency: 'EUR', style: 'currency', maximumFractionDigits: 0 });
  const eur = value => fmt.format(value);
  const range = (min, max) => `${eur(min)}–${eur(max)}`;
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
  const contribution = loc(
    'Eligible slots, scratch cards, and keno count 100%. Live games, video poker, and Plinko count 10%. Table and card games count 0%. Jackpot slots, Slingo, and bingo are not eligible with bonus funds.',
    'Zulässige Spielautomaten, Rubbellose und Keno zählen zu 100 %. Live-Spiele, Videopoker und Plinko zählen zu 10 %. Tisch- und Kartenspiele zählen nicht. Jackpot-Slots, Slingo und Bingo sind mit Bonusgeld ausgeschlossen.',
    'Las tragaperras elegibles, los rasca y gana y el keno cuentan al 100 %. Los juegos en vivo, el video póquer y Plinko cuentan al 10 %. Los juegos de mesa y de cartas no cuentan. El saldo del bono no se puede usar en tragaperras con bote, Slingo ni bingo.',
    'Slot idonee, gratta e vinci e keno contribuiscono al 100%. Giochi dal vivo, video poker e Plinko contribuiscono al 10%. I giochi da tavolo e di carte non contribuiscono. Slot con jackpot, Slingo e bingo non sono ammessi con fondi bonus.',
    'Kwalifikujące się automaty, zdrapki i keno liczą się w 100%, a gry na żywo, wideo poker i Plinko w 10%. Gry stołowe i karciane nie liczą się do obrotu. Środków z bonusu nie można używać w automatach z jackpotem, Slingo ani bingo.',
    'Слоти, скретч-картки й кено, що відповідають умовам, зараховуються на 100%. Ігри з дилерами, відеопокер і Plinko — на 10%. Настільні й карткові ігри не зараховуються. Бонусними коштами не можна грати в джекпот-слоти, Slingo та бінго.',
    'As slots elegíveis, as raspadinhas e o keno contam a 100%. Os jogos ao vivo, o vídeo póquer e o Plinko contam a 10%. Os jogos de mesa e de cartas não contam. O saldo de bónus não pode ser usado em slots com jackpot, Slingo ou bingo.',
    'Les machines à sous éligibles, les jeux à gratter et le keno comptent à 100 %. Les jeux en direct, le vidéo poker et Plinko comptent à 10 %. Les jeux de table et de cartes ne comptent pas. Le solde bonus ne peut pas servir sur les machines à jackpot, à Slingo ou au bingo.',
    'पात्र स्लॉट, स्क्रैच कार्ड और कीनो के दाँव 100% गिने जाते हैं। लाइव गेम, वीडियो पोकर और Plinko के दाँव 10% गिने जाते हैं। टेबल और कार्ड गेम नहीं गिने जाते। जैकपॉट स्लॉट, Slingo और बिंगो में बोनस की रकम इस्तेमाल नहीं की जा सकती।',
    'Ehdot täyttävät kolikkopelit, arvat ja keno kerryttävät kierrätystä 100 %. Livepelit, videopokeri ja Plinko kerryttävät sitä 10 %. Pöytä- ja korttipelit eivät kerrytä kierrätystä. Jättipottipelejä, Slingoa ja bingoa ei voi pelata bonusvaroilla.',
  );
  const paymentRows = [
    ['Skrill · Neteller', range(10, 5000), '—'],
    ['Litecoin · TRON · Dogecoin · Cardano', range(10, 5000), range(20, 5000)],
    ['Uniload', range(10, 2000), range(20, 1500)],
  ];
  const vipRows = [[500, 7000], [500, 10000], [800, 12000], [1000, 15000], [1500, 20000]]
    .map(([day, month], n) => [n + 1, eur(day), eur(month)]);
  const facts = [[t('bonuses'), c.bonus], [wagering, '35×'], [minimum, eur(20)], [tier, '1–5']];
  const selfExclusion = loc(
    'Contact support to request a break or self-exclusion.',
    'Wende dich für eine Spielpause oder eine Selbstsperre an den Kundendienst.',
    'Contacta con atención al cliente para pedir una pausa o la autoexclusión.',
    'Contatta l’assistenza per chiedere una pausa o l’autoesclusione.',
    'Skontaktuj się z obsługą, aby poprosić o przerwę w grze lub samowykluczenie.',
    'Зверніться до підтримки, щоб оформити перерву в грі або самовиключення.',
    'Contacte o apoio para pedir uma pausa ou a autoexclusão.',
    'Contactez l’assistance pour demander une pause ou une auto-exclusion.',
    'ब्रेक लेने या खुद को खेलने से रोकने का अनुरोध करने के लिए सहायता टीम से संपर्क करें।',
    'Pyydä pelitaukoa tai omaehtoista pelikieltoa asiakaspalvelusta.',
  );
  const answers = [c.bonus + '. ' + c.terms, contribution, c.sports + ' ' + c.sportsTerms,
    paymentRows.map(([name, incoming, outgoing]) => `${name}: ${deposits} ${incoming}${outgoing === '—' ? '' : `, ${withdrawals} ${outgoing}`}`).join('; ') + '.',
    c.banking, c.rewards + ` ${daily}: ${eur(500)}–${eur(1500)}. ${monthly}: ${eur(7000)}–${eur(20000)}.`, c.trust, selfExclusion];
  if (c.questions.length !== answers.length || c.comparison.length !== 8) throw Error(`Incomplete Mafia copy: ${lang}`);
  const qa = c.questions.map((name, q) => ({ name, answer: answers[q] }));
  const section = (key, html, tab = false) => `<section class="container" id="${key === 'faq' ? 'faq' : `${slug}-${key}`}" data-review-section="${key}"${tab ? ' data-review-details' : ''}><h2 class="title">${esc(t(key))}</h2>${html}</section>`;
  const sections = [
    section('summary', table([topic, detail], facts)),
    section('bonuses', p(c.bonus + '.'), true),
    section('bonus-terms', p(c.terms) + p(contribution), true),
    section('games', p(c.games), true),
    section('sports', p(c.sports) + p(c.sportsTerms), true),
    section('rewards', p(c.rewards) + table([tier, daily, monthly], vipRows), true),
    section('cashier', table([method, deposits + ' (EUR)', withdrawals + ' (EUR)'], paymentRows) + p(c.banking), true),
    section('trust', p(c.trust), true),
    reviewProviderStrip({ id: `${slug}-providers`, heading: t('providers'), providers,
      previous: loc('Previous providers', 'Vorherige Anbieter', 'Proveedores anteriores', 'Fornitori precedenti', 'Poprzedni dostawcy', 'Попередні провайдери', 'Fornecedores anteriores', 'Fournisseurs précédents', 'पिछले गेम प्रदाता', 'Edelliset pelintarjoajat'),
      next: loc('Next providers', 'Nächste Anbieter', 'Proveedores siguientes', 'Fornitori successivi', 'Następni dostawcy', 'Наступні провайдери', 'Fornecedores seguintes', 'Fournisseurs suivants', 'अगले गेम प्रदाता', 'Seuraavat pelintarjoajat') }),
    section('pros', reviewCards([[pros, c.comparison.slice(0, 4)], [cons, c.comparison.slice(4)]], { comparison: true })),
    section('suitability', reviewCards([[t('overview'), c.fit], [checklist, selfExclusion]])),
    section('faq', '<div class="timeline">' + qa.map(({ name, answer }) => h3(name) + `<p>${esc(answer)}</p>`).join('') + '</div>'),
  ];
  const source = asMafia(read('.' + route(lang, templateSlug) + 'index.html'));
  const heroPattern = /<section class="hero container">[\s\S]*?<\/section>/;
  const bodyPattern = /<section class="hero container">[\s\S]*?<main class="content-review">[\s\S]*?<\/main>/;
  const graphPattern = /(<script type="application\/ld\+json">)([\s\S]*?)(<\/script>)/;
  if (!bodyPattern.test(source) || !graphPattern.test(source)) throw Error(`Invalid WinPlace template: ${lang}`);
  const hero = source.match(heroPattern)[0].replaceAll(template.bgColor, brand.bgColor)
    .replace(/<h1[^>]*>[\s\S]*?<\/h1>/, () => `<h1>${esc(c.h1)}</h1>`)
    .replace(/<p class="hero-subtitle">[\s\S]*?<\/p>/, () => `<p class="hero-subtitle">${esc(c.intro)}</p>`)
    .replace(/<p class="hero-subtitle editorial-meta">[\s\S]*?<\/p>/, () => `<p class="hero-subtitle editorial-meta">${esc(reviewed)}: <time datetime="${date}">${esc(dateText)}</time></p>`);
  const gallery = renderBrandNewGamesPanel({ games, pageBrand: brand, brandName: brand.name, escapeHtml: esc, localeText: loc });
  const enlarge = loc('Enlarge screenshot', 'Screenshot vergrößern', 'Ampliar captura', 'Ingrandisci lo screenshot', 'Powiększ zrzut ekranu', 'Збільшити знімок екрана', 'Ampliar a captura de ecrã', 'Agrandir la capture', 'स्क्रीनशॉट बड़ा करें', 'Suurenna kuvakaappaus');
  const features = `<section class="container features-section glass-section brand-highlights--compact" id="brand-why-section"><div class="brand-why-heading"><h2 class="title">${esc(t('highlights'))}</h2><button class="brand-why-media" type="button" aria-expanded="false" aria-controls="brand-why-section" aria-label="${esc(enlarge)}"><img src="${esc(screenshot)}" alt="${esc(screenshotAlt)}" loading="eager" fetchpriority="high" decoding="async" /></button></div><div class="features-grid premium-grid">` +
    facts.map(([name, value], f) => `<div class="feature-card glass-card">${siteIconMarkup(['bonus', 'bonus', 'wallet', 'trophy'][f], 'site-icon brand-highlight-icon', 18)}<strong>${esc(name)}</strong><span>${esc(value)}</span></div>`).join('') + '</div></section>';
  const markets = reviewCountries({ heading: t('countries'), countries, payments: { heading: t('methods'), methods: brand.payments, locale: lang } });
  const meta = { description, 'og:title': c.title, 'og:description': description, 'og:image': screenshot,
    'twitter:title': c.title, 'twitter:description': description, 'twitter:image': screenshot, 'brand-snapshot-intro': c.intro };
  const html = source.replace(graphPattern, (_, start, data, end) => {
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
  const row = [...directory.matchAll(/<article class="casino-list-row"[^>]*>[\s\S]*?<\/article>/g)]
    .find(([article]) => article.includes(`href="${route(lang)}"`))?.[0];
  if (!row) throw Error(`Missing Mafia directory row: ${lang}`);
  let field = 0;
  const updated = row.replace(/(<p class="casino-bonus">\s*<strong>[^<]+<\/strong>\s*)[\s\S]*?(\s*<\/p>)/g,
    (old, a, b) => ++field === 2 ? a + esc(c.bonus) + b : old);
  if (field !== 3) throw Error(`Incomplete Mafia directory row: ${lang}`);
  save(directoryPath, directory.replace(row, () => updated));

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
  if (!sample || !(existing || next)) throw Error(`Missing Mafia sitemap inputs: ${lang}`);
  const entry = sample.replaceAll(`/brands/${templateSlug}/`, `/brands/${slug}/`).replace(/<lastmod>[^<]+<\/lastmod>/, `<lastmod>${date}</lastmod>`);
  sitemap = sitemap.replace(existing || next, () => existing ? entry : entry + '\n' + next);
}
save('sitemap.xml', sitemap);
