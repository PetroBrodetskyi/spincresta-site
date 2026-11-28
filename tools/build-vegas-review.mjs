import { readFileSync, writeFileSync } from 'node:fs';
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
import { vegasCopy } from './vegas-review-copy.mjs';
import { syncDefaultTheme } from './sync-default-theme.mjs';

const slug = 'vegas';
const check = process.argv.includes('--check');
const brand = BRANDS.find(b => b.urlDetail === 'brands/vegas.html');
const date = brand.reviewUpdatedAt.slice(0, 10);
const image = BRAND_HOMEPAGE_SCREENSHOTS[slug];
const games = BRAND_NEW_GAMES[slug];
const providers = getReviewProviders(slug);
const prefix = lang => lang === 'en' ? '/' : `/${lang}/`;
const read = file => readFileSync(file, 'utf8');
const h = value => `<h3>${esc(value)}</h3>`;
const p = value => `<p class="section-intro">${esc(value)}</p>`;
const table = (headers, rows) => reviewTable(headers, rows, { rowHeaders: true });

const depositAmounts = [
  ['Bitcoin Lightning', 5],
  ['Google Pay · Apple Pay · Cash App', 10],
  ['Bitcoin Cash · Litecoin', 10],
  ['Visa · Mastercard · Discover', 25],
  ['Bitcoin · Ethereum', 25],
];

function save(path, before, after) {
  if (before === after) return;
  if (!check) return writeFileSync(path, after);
  console.error(`Stale Vegas Casino Online output: ${path}`);
  process.exitCode = 1;
}

if (brand.countries.join() !== 'US' || brand.payments.length !== 13 || !image || games.length !== 6 || !providers.length) {
  throw Error('Incomplete Vegas Casino Online data');
}

for (const [i, lang] of locales.entries()) {
  const loc = (...options) => options[i];
  const label = key => reviewSectionLabel(key, loc);
  const c = vegasCopy[lang];
  const cta = loc('Play Now', 'Jetzt spielen', 'Jugar ahora', 'Gioca ora', 'Zagraj teraz', 'Грати зараз', 'Jogar agora', 'Jouer', 'अभी खेलें', 'Pelaa');
  const usd = value => money(lang, value);
  const pct = value => new Intl.NumberFormat(lang === 'pt' ? 'pt-PT' : lang, { style: 'percent' }).format(value / 100);
  const [reviewed, market, , , , wagering, , , , , , method, , , , deposits, withdrawals,
    , , , topic, details, license, , , support, positive, negative, beforeSignup] = usLabels[lang][3].split('|');
  const screenshot = loc('Enlarge casino screenshot', 'Casino-Screenshot vergrößern', 'Ampliar la captura del casino', 'Ingrandisci la schermata del casinò', 'Powiększ zrzut ekranu kasyna', 'Збільшити знімок екрана казино', 'Ampliar a captura de ecrã do casino', 'Agrandir la capture d’écran du casino', 'कैसीनो का स्क्रीनशॉट बड़ा करें', 'Suurenna kasinon kuvakaappaus');
  const minimum = loc('Minimum', 'Mindestbetrag', 'Mínimo', 'Minimo', 'Minimum', 'Мінімум', 'Mínimo', 'Minimum', 'न्यूनतम राशि', 'Vähintään');
  const processing = loc('Published processing time', 'Angegebene Bearbeitungszeit', 'Plazo de tramitación publicado', 'Tempi di elaborazione dichiarati', 'Podany czas realizacji', 'Заявлений строк обробки', 'Prazo de processamento indicado', 'Délai de traitement annoncé', 'बताया गया समय', 'Ilmoitettu käsittelyaika');
  const instant = loc('Instant', 'Sofort', 'Al instante', 'Immediato', 'Od razu', 'Миттєво', 'Imediato', 'Immédiat', 'तुरंत', 'Heti');
  const twoDays = loc('2 business days', '2 Werktage', '2 días hábiles', '2 giorni lavorativi', '2 dni robocze', '2 робочі дні', '2 dias úteis', '2 jours ouvrés', '2 कार्यदिवस', '2 arkipäivää');
  const bank = loc('Bank wire', 'Banküberweisung', 'Transferencia bancaria', 'Bonifico bancario', 'Przelew bankowy', 'Банківський переказ', 'Transferência bancária', 'Virement bancaire', 'बैंक ट्रांसफ़र', 'Pankkisiirto');
  const courier = loc('Courier check', 'Kurierscheck', 'Cheque por mensajería', 'Assegno tramite corriere', 'Czek kurierski', 'Чек із доставкою кур’єром', 'Cheque por correio expresso', 'Chèque par coursier', 'कूरियर चेक', 'Kuriirisekki');
  const verification = loc('Identity verification', 'Identitätsprüfung', 'Verificación de identidad', 'Verifica dell’identità', 'Weryfikacja tożsamości', 'Перевірка особи', 'Verificação de identidade', 'Vérification d’identité', 'पहचान की जाँच', 'Henkilöllisyyden vahvistaminen');
  const payoutAmounts = [['Bitcoin', 100], [bank, 100], [courier, 150]];
  const list = rows => rows.map(([name, amount]) => `${name}: ${usd(amount)}`).join('; ') + (lang === 'hi' ? '।' : '.');
  const upTo = loc('up to', 'bis zu', 'hasta', 'fino a', 'do', 'до', 'até', 'jusqu’à', 'तक', 'enintään');
  const cap = value => lang === 'hi' ? `${value} ${upTo}` : `${upTo}${lang === 'fr' ? '' : ' '}${value}`;
  const match = (percent, amount) => `${pct(percent)} · ${cap(usd(amount))}`;
  const welcome = [
    [loc('No-deposit bonus', 'Bonus ohne Einzahlung', 'Bono sin depósito', 'Bonus senza deposito', 'Bonus bez wpłaty', 'Бездепозитний бонус', 'Bónus sem depósito', 'Bonus sans dépôt', 'बिना जमा का बोनस', 'Talletukseton bonus'), `VEGAS20 · ${usd(20)}`],
    [loc('First deposit', 'Erste Einzahlung', 'Primer depósito', 'Primo deposito', 'Pierwsza wpłata', 'Перший депозит', 'Primeiro depósito', 'Premier dépôt', 'पहली जमा', 'Ensitalletus'), `400BONUS · ${match(400, 500)}`],
  ];
  const week = loc('3 times per week', '3-mal pro Woche', '3 veces por semana', '3 volte a settimana', '3 razy w tygodniu', '3 рази на тиждень', '3 vezes por semana', '3 fois par semaine', 'हफ़्ते में 3 बार', '3 kertaa viikossa');
  const day = loc('3 deposits per day', '3 Einzahlungen pro Tag', '3 depósitos al día', '3 depositi al giorno', '3 wpłaty dziennie', '3 депозити на день', '3 depósitos por dia', '3 dépôts par jour', 'दिन में 3 बार जमा', '3 talletusta päivässä');
  const withDeposit = loc('with a $50 deposit', 'bei 50 USD Einzahlung', 'con un depósito de 50 USD', 'con un deposito di 50 USD', 'przy wpłacie 50 USD', 'за депозит 50 USD', 'com um depósito de 50 USD', 'avec un dépôt de 50 USD', '50 USD जमा करने पर', '50 USD:n talletuksella');
  const rewardRows = [
    [loc('Daily bonus', 'Tagesbonus', 'Bono diario', 'Bonus giornaliero', 'Codzienny bonus', 'Щоденний бонус', 'Bónus diário', 'Bonus quotidien', 'रोज़ाना बोनस', 'Päivittäinen bonus'), `150BONUS · ${match(150, 3000)}`],
    ['Bitcoin Lightning', `BOLT50 · ${match(50, 250)} · ${day}`],
    [loc('Crypto deposits', 'Krypto-Einzahlungen', 'Depósitos en cripto', 'Depositi in cripto', 'Wpłaty kryptowalutą', 'Криптодепозити', 'Depósitos em cripto', 'Dépôts en cryptomonnaie', 'क्रिप्टो जमा', 'Kryptotalletukset'), `CRYPTO · ${cap(pct(250))} · ${week}`],
    [loc('Weekly reward', 'Wochenbonus', 'Recompensa semanal', 'Premio settimanale', 'Nagroda tygodniowa', 'Щотижнева винагорода', 'Recompensa semanal', 'Récompense hebdomadaire', 'साप्ताहिक इनाम', 'Viikkopalkinto'), `50REWARD · ${usd(50)} · ${withDeposit}`],
    [loc('Cashback by tier', 'Cashback nach Stufe', 'Devolución según el nivel', 'Cashback in base al livello', 'Zwrot zależny od poziomu', 'Кешбек залежно від рівня', 'Cashback consoante o nível', 'Cashback selon le niveau', 'स्तर के हिसाब से कैशबैक', 'Cashback tason mukaan'), `${pct(25)}–${pct(50)}`],
  ];
  const highlights = [...welcome, [deposits, `${minimum}: ${usd(5)}`], [withdrawals, `${minimum}: ${usd(100)}`], [processing, twoDays]];
  const points = c.points.split('|');
  const fit = c.fit.split('|');
  const faqAnswers = [list(depositAmounts), list(payoutAmounts), c.payout, c.verify, c.rules, c.rewards, c.license];
  const questions = c.faq.split('|');
  if (fit.length !== 2 || points.length !== 8 || questions.length !== faqAnswers.length) throw Error(`Incomplete Vegas copy: ${lang}`);
  const faqs = questions.map((question, n) => [question, faqAnswers[n]]);
  const section = (key, content, tab = false) => `<section class="container" id="${key === 'faq' ? 'faq' : `${slug}-${key}`}" data-review-section="${key}"${tab ? ' data-review-details' : ''}><h2 class="title">${esc(label(key))}</h2>${content}</section>`;
  const sections = [
    section('summary', table([topic, details], highlights)),
    section('bonuses', table([topic, details], welcome), true),
    section('bonus-terms', table([topic, details], [[`${deposits} · ${wagering}`, '1×']]) + p(c.rules), true),
    section('games', p(c.games), true),
    section('rewards', table([topic, details], rewardRows) + h('Comp Points') + p(c.rewards), true),
    section('cashier', h(deposits) + table([method, minimum, processing], depositAmounts.map(([name, amount]) => [name, usd(amount), instant])) + p(c.deposit) +
      h(withdrawals) + table([method, minimum, processing], payoutAmounts.map(([name, amount]) => [name, usd(amount), twoDays])) + p(c.payout) + h(verification) + p(c.verify), true),
    section('trust', table([topic, details], [[license, c.license], [support, c.protection]]), true),
    reviewProviderStrip({
      id: 'vegas-providers', heading: label('providers'), providers,
      previous: loc('Previous providers', 'Vorherige Anbieter', 'Proveedores anteriores', 'Fornitori precedenti', 'Poprzedni dostawcy', 'Попередні провайдери', 'Fornecedores anteriores', 'Fournisseurs précédents', 'पिछले प्रदाता', 'Edelliset pelintarjoajat'),
      next: loc('Next providers', 'Nächste Anbieter', 'Proveedores siguientes', 'Fornitori successivi', 'Następni dostawcy', 'Наступні провайдери', 'Fornecedores seguintes', 'Fournisseurs suivants', 'अगले प्रदाता', 'Seuraavat pelintarjoajat'),
    }),
    section('pros', reviewCards([[positive, points.slice(0, 4)], [negative, points.slice(4)]], { comparison: true })),
    section('suitability', reviewCards([[label('games'), fit[0]], [beforeSignup, fit[1]]])),
    section('faq', '<div class="timeline">' + faqs.map(([q, a]) => h(q) + `<p>${esc(a)}</p>`).join('') + '</div>'),
  ];
  const path = `.${prefix(lang)}brands/vegas/index.html`;
  const html = read(path);
  const hero = html.match(/<section class="hero container">[\s\S]*?<\/section>/)?.[0];
  const zoom = html.match(/<button\b[^>]*class="brand-why-media"[\s\S]*?<\/button>/)?.[0];
  const json = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)?.[1];
  if (!hero || !zoom || !json) throw Error(`Missing Vegas review shell: ${lang}`);
  const stamp = new Intl.DateTimeFormat(lang === 'pt' ? 'pt-PT' : lang, { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(date));
  // Use the standard hero shell, normalizing older multiline CTA markup.
  const heroMarkup = hero.replace(/(<h1\b[^>]*>)[\s\S]*?(<\/h1>)/, (_, a, b) => a + esc(c.heading) + b)
    .replace(/(<img class="brand-logo"[^>]*\balt=")[^"]*(")/, (_, a, b) => a + esc(brand.name) + b)
    .replace(/<p class="hero-subtitle">[\s\S]*?<\/p>/, () => `<p class="hero-subtitle">${esc(c.hero)}</p>`)
    .replace(/<p class="hero-subtitle editorial-meta">[\s\S]*?<\/p>/, () => `<p class="hero-subtitle editorial-meta">${esc(reviewed)}: <time datetime="${date}">${esc(stamp)}</time></p>`)
    .replace(/(<div class="hero-cta-wrapper">)[\s\S]*?(<\/div>)/, (_, a, b) =>
      `${a}<a href="${esc(brand.urlCasino)}" class="cta-brands" target="_blank" rel="noopener noreferrer nofollow sponsored">${esc(cta)}</a>${b}`);
  const screenshotMarkup = zoom.replace(/aria-label="[^"]*"/, () => `aria-label="${esc(screenshot)}"`)
    .replace(/(<img\b[^>]*\balt=")[^"]*(")/, '$1$2');
  const features = `<section class="container features-section glass-section brand-highlights--compact" id="brand-why-section"><div class="brand-why-heading"><h2 class="title">${esc(label('highlights'))}</h2>${screenshotMarkup}</div><div class="features-grid premium-grid">` +
    highlights.map(([name, value], n) => `<div class="feature-card glass-card">${siteIconMarkup(['bonus','bonus','wallet','payments','clock'][n], 'site-icon brand-highlight-icon', 18)}<strong>${esc(name)}</strong><span>${esc(value)}</span></div>`).join('') + '</div></section>';
  const geo = reviewCountries({
    heading: label('countries'),
    countries: [{ name: market, href: `${prefix(lang)}online-casinos/united-states/`, flag: '/icons/united-states-flag-icon.svg' }],
    payments: { heading: label('methods'), methods: brand.payments },
  });
  const gallery = renderBrandNewGamesPanel({ games, pageBrand: brand, brandName: brand.name, escapeHtml: esc, localeText: loc });
  const graph = JSON.parse(json);
  Object.assign(graph['@graph'].find(n => n['@type'] === 'WebPage'), { name: c.title, description: c.description, dateModified: date, image });
  graph['@graph'].find(n => n['@type'] === 'BreadcrumbList').itemListElement.at(-1).name = c.heading;
  graph['@graph'].find(n => n['@type'] === 'FAQPage').mainEntity = faqs.map(([name, answer]) => ({
    '@type': 'Question', name, acceptedAnswer: { '@type': 'Answer', text: answer },
  }));
  let output = html.replace(/(<script type="application\/ld\+json">)[\s\S]*?(<\/script>)/, (_, a, b) => a + JSON.stringify(graph).replaceAll('<', '\\u003c') + b)
    .replace(/<title>[\s\S]*?<\/title>/, () => `<title>${esc(c.title)}</title>`)
    .replace(/<section class="hero container">[\s\S]*?<main class="content-review">[\s\S]*?<\/main>/, () =>
      [heroMarkup, gallery, features, geo, '<main class="content-review">\n      ' + sections.join('\n      ') + '\n    </main>'].join('\n\n    '));
  output = output.replace(/(<meta\s+(?:name|property)="(?:description|og:description|twitter:description)"\s+content=")[^"]*(")/g, (_, a, b) => a + esc(c.description) + b)
    .replace(/(<meta\s+(?:name|property)="(?:og:title|twitter:title)"\s+content=")[^"]*(")/g, (_, a, b) => a + esc(c.title) + b)
    .replace(/^\s*<meta name="brand-snapshot-intro"[^>]*>\n/m, '')
    .replace(/^  <\/head>/m, () => `    <meta name="brand-snapshot-intro" content="${esc(c.hero)}" />\n  </head>`);
  save(path, html, syncDefaultTheme(output));
}

const sitemap = read('sitemap.xml');
let count = 0;
const updated = sitemap.replace(/  <url>\n[\s\S]*?  <\/url>/g, row => {
  if (!/<loc>https:\/\/spincresta\.com\/(?:[a-z]{2}\/)?brands\/vegas\/<\/loc>/.test(row)) return row;
  count++;
  return row.includes('<lastmod>') ? row.replace(/<lastmod>[^<]*<\/lastmod>/, `<lastmod>${date}</lastmod>`)
    : row.replace('  </url>', `    <lastmod>${date}</lastmod>\n  </url>`);
});
if (count !== locales.length) throw Error('Missing Vegas Casino Online sitemap routes');
save('sitemap.xml', sitemap, updated);
