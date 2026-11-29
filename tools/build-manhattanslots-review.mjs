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
import { locales, money } from './jackspay-review-copy.mjs';
import { copy as usLabels } from './slotsandcasino-review-copy.mjs';
import { manhattanCopy } from './manhattanslots-review-copy.mjs';
import { syncDefaultTheme } from './sync-default-theme.mjs';

const slug = 'manhattanslots';
const baseBrand = 'ripper';
const origin = 'https://spincresta.com';
const registered = key => BRANDS.find(b => b.urlDetail === `brands/${key}.html`);
const brand = registered(slug);
const template = registered(baseBrand);
const date = brand.reviewUpdatedAt.slice(0, 10);
const capture = BRAND_HOMEPAGE_SCREENSHOTS[slug];
const games = BRAND_NEW_GAMES[slug];
const providers = getReviewProviders(slug);
const check = process.argv.includes('--check');
const read = file => readFileSync(file, 'utf8');
const heading = text => `<h3>${esc(text)}</h3>`;
const prose = text => `<p class="section-intro">${esc(text)}</p>`;
const table = (columns, rows) => reviewTable(columns, rows, { rowHeaders: true });
const prefix = lang => lang === 'en' ? '/' : `/${lang}/`;
const route = (lang, key = slug) => `${prefix(lang)}brands/${key}/`;
const rename = text => text.replaceAll(template.image, brand.image).replaceAll(esc(template.urlCasino), esc(brand.urlCasino))
  .replaceAll(template.urlCasino, esc(brand.urlCasino))
  .replaceAll(baseBrand, slug).replaceAll(template.name, brand.name);
function save(file, output) {
  if (existsSync(file) && read(file) === output) return;
  if (check) {
    console.error(`Stale Manhattan Slots artifact: ${file}`);
    process.exitCode = 1;
    return;
  }
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, output);
}
if (brand.reviewComingSoon || brand.countries.join() !== 'US' || brand.bonus !== manhattanCopy.en[0][3] || !existsSync(brand.image) ||
    !capture || games?.length !== 6 || providers.length !== 2 || brand.payments.includes('interac')) throw Error('Incomplete Manhattan Slots registry');

for (const [i, lang] of locales.entries()) {
  const loc = (...values) => values[i];
  const label = key => reviewSectionLabel(key, loc);
  const [head, intro, terms, catalog, rewards, banking, verification, safety, licensing, comparison, suitability, questions, tableTerms] = manhattanCopy[lang];
  const [title, h1, description, bonusHeadline] = head;
  const [reviewed, market, , , , wagering, , , , , , method, , , , deposits, withdrawals, weekly, , ,
    topic, detail, license, , , support, pros, cons, beforeSignup] = usLabels[lang][3].split('|');
  const currency = n => money(lang, n);
  const offerAmount = (rate, amount) => {
    const limit = currency(amount);
    return loc(`${rate}% up to ${limit}`, `${rate} % bis zu ${limit}`, `${rate}% hasta ${limit}`, `${rate}% fino a ${limit}`,
      `${rate}% do ${limit}`, `${rate}% до ${limit}`, `${rate}% até ${limit}`, `${rate} % jusqu’à ${limit}`, `${limit} तक ${rate}%`, `${rate} % enintään ${limit}`);
  };
  const slotOffer = loc('Slots welcome offer', 'Slot-Willkommensbonus', 'Bono de tragamonedas', 'Bonus di benvenuto per le slot', 'Bonus na automaty', 'Вітальний бонус на слоти', 'Bónus de boas-vindas para slots', 'Offre de bienvenue pour les machines à sous', 'स्लॉट का स्वागत बोनस', 'Kolikkopelien tervetulobonus');
  const tableOffer = loc('Table-game welcome offer', 'Tischspiel-Willkommensbonus', 'Bono de juegos de mesa', 'Bonus di benvenuto per i tavoli', 'Bonus na gry stołowe', 'Вітальний бонус на настільні ігри', 'Bónus de boas-vindas para jogos de mesa', 'Offre de bienvenue pour les jeux de table', 'टेबल गेम का स्वागत बोनस', 'Pöytäpelien tervetulobonus');
  const chip = loc('Crypto chip', 'Krypto-Bonus', 'Ficha por depósito en cripto', 'Fiche con deposito in cripto', 'Bonus za wpłatę krypto', 'Криптофішка', 'Ficha por depósito em cripto', 'Crédit crypto', 'क्रिप्टो चिप', 'Kryptopeliraha');
  const minimum = loc('Minimum', 'Mindestbetrag', 'Mínimo', 'Minimo', 'Minimum', 'Мінімум', 'Mínimo', 'Minimum', 'न्यूनतम राशि', 'Vähintään');
  const time = loc('Published time', 'Angegebene Dauer', 'Plazo publicado', 'Tempo indicato', 'Podany czas', 'Заявлений строк', 'Prazo indicado', 'Délai annoncé', 'बताया गया समय', 'Ilmoitettu aika');
  const instant = loc('Instant', 'Sofort', 'Al instante', 'Immediato', 'Od razu', 'Миттєво', 'Imediato', 'Immédiat', 'तुरंत', 'Heti');
  const wire = loc('Wire transfer', 'Banküberweisung (Wire Transfer)', 'Transferencia bancaria (Wire Transfer)', 'Bonifico bancario (Wire Transfer)', 'Przelew bankowy (Wire Transfer)', 'Банківський переказ (Wire Transfer)', 'Transferência bancária (Wire Transfer)', 'Virement bancaire (Wire Transfer)', 'वायर ट्रांसफ़र', 'Pankkisiirto (Wire Transfer)');
  const maxBet = loc('Maximum total bet', 'Höchsteinsatz', 'Apuesta total máxima', 'Puntata totale massima', 'Maksymalna łączna stawka', 'Максимальна загальна ставка', 'Aposta total máxima', 'Mise totale maximale', 'अधिकतम कुल दाँव', 'Suurin kokonaispanos');
  const cashout = loc('Bonus cash-out cap', 'Bonus-Auszahlungslimit', 'Límite de retiro del bono', 'Tetto di prelievo sul bonus', 'Limit wypłaty z bonusu', 'Ліміт виплати за бонусом', 'Limite de levantamento do bónus', 'Plafond de retrait du bonus', 'बोनस निकासी की अधिकतम सीमा', 'Bonuksen kotiutuskatto');
  const none = loc('No offer-specific cap', 'Keine eigene Begrenzung', 'Sin límite específico de la oferta', 'Nessun tetto per l’offerta', 'Brak limitu w warunkach oferty', 'Окремого ліміту акції немає', 'Sem limite específico da oferta', 'Aucun plafond propre à l’offre', 'ऑफ़र की अलग सीमा नहीं है', 'Ei erillistä tarjouskohtaista kattoa');
  const openImage = loc('Enlarge casino screenshot', 'Casino-Screenshot vergrößern', 'Ampliar la captura del casino', 'Ingrandisci la schermata del casinò', 'Powiększ zrzut ekranu kasyna', 'Збільшити знімок екрана казино', 'Ampliar a captura de ecrã do casino', 'Agrandir la capture d’écran du casino', 'कैसीनो का स्क्रीनशॉट बड़ा करें', 'Suurenna kasinon kuvakaappaus');
  const depositMinimum = loc(
    'The minimum deposit is $35. The casino’s terms say it does not credit or refund crypto deposits below that amount.',
    'Die Mindesteinzahlung beträgt 35 USD. Laut Manhattan Slots werden Krypto-Einzahlungen unter diesem Betrag weder gutgeschrieben noch erstattet.',
    'El depósito mínimo es de 35 USD. Según las condiciones de Manhattan Slots, los depósitos en criptomonedas por un importe inferior no se abonan en la cuenta ni se devuelven.',
    'Il deposito minimo è di 35 USD. Secondo le condizioni di Manhattan Slots, i depositi in criptovaluta sotto tale importo non vengono accreditati né rimborsati.',
    'Minimalna wpłata wynosi 35 USD. Zgodnie z regulaminem Manhattan Slots niższe wpłaty kryptowalutą nie są księgowane ani zwracane.',
    'Мінімальний депозит — 35 USD. За умовами Manhattan Slots криптодепозити на меншу суму не зараховують і не повертають.',
    'O depósito mínimo é de 35 USD. Segundo os termos do Manhattan Slots, os depósitos em criptomoeda abaixo desse valor não são creditados nem devolvidos.',
    'Le dépôt minimum est de 35 USD. D’après les conditions de Manhattan Slots, les dépôts en cryptomonnaie inférieurs à ce montant ne sont ni crédités ni remboursés.',
    'न्यूनतम जमा राशि 35 USD है। Manhattan Slots की शर्तों के अनुसार, इससे कम की क्रिप्टो जमा न तो खाते में जुड़ती है और न वापस मिलती है।',
    'Vähimmäistalletus on 35 USD. Manhattan Slotsin ehtojen mukaan sitä pienempiä kryptotalletuksia ei hyvitetä tilille eikä palauteta.',
  );
  const bankRows = [
    ['Visa · Mastercard · American Express · Discover · Interac', currency(35), instant],
    ['Bitcoin · Bitcoin Lightning · Litecoin · Bitcoin Cash', currency(35), instant],
    ['Ethereum · Tether (USDT) · USD Coin (USDC) · Binance Coin (BNB)', currency(35), instant],
  ];
  const payouts = ['Bitcoin · Litecoin', paymentMethodLabel('banktransfer', lang), wire, paymentMethodLabel('couriercheck', lang), 'Interac'];
  const verifyInCashier = loc('Check in your account', 'Im Konto prüfen', 'Consulta tu cuenta', 'Verifica nel conto', 'Sprawdź na koncie', 'Перевірте в акаунті',
    'Confirme na sua conta', 'Vérifiez dans votre compte', 'अपने खाते में देखें', 'Tarkista tililtäsi');
  const eligibleSlots = loc('Slots, keno, and scratch cards, excluding network progressives',
    'Slots, Keno und Rubbellose, keine progressiven Netzwerk-Jackpots', 'Tragamonedas, keno y rasca y gana, sin jackpots progresivos de red',
    'Slot, keno e gratta e vinci, senza jackpot progressivi di rete', 'Automaty, keno i zdrapki, bez progresywnych jackpotów sieciowych',
    'Слоти, кено й скретч-картки, крім мережевих прогресивних джекпотів', 'Slots, keno e raspadinhas, sem jackpots progressivos de rede',
    'Machines à sous, keno et jeux à gratter, hors jackpots progressifs de réseau', 'स्लॉट, केनो और स्क्रैच कार्ड, नेटवर्क प्रोग्रेसिव जैकपॉट को छोड़कर',
    'Kolikkopelit, keno ja raaputusarvat, ei verkon progressiivisia jättipotteja');
  const eligibleGames = loc('Eligible games', 'Zugelassene Spiele', 'Juegos admitidos', 'Giochi ammessi', 'Gry objęte ofertą', 'Доступні ігри',
    'Jogos elegíveis', 'Jeux admissibles', 'पात्र गेम', 'Tarjoukseen kuuluvat pelit');
  const depositWindow = loc('First two deposits', 'Für die ersten zwei Einzahlungen', 'Para los dos primeros depósitos',
    'Per i primi due depositi', 'Na dwie pierwsze wpłaty', 'На перші два депозити', 'Para os dois primeiros depósitos',
    'Pour les deux premiers dépôts', 'पहली दो जमाओं पर', 'Kahdelle ensimmäiselle talletukselle');
  const slotGames = loc('Slots and keno, excluding network progressives', 'Slots und Keno, keine progressiven Netzwerk-Jackpots',
    'Tragamonedas y keno, sin jackpots progresivos de red', 'Slot e keno, senza jackpot progressivi di rete',
    'Automaty i keno, bez progresywnych jackpotów sieciowych', 'Слоти й кено, крім мережевих прогресивних джекпотів',
    'Slots e keno, sem jackpots progressivos de rede', 'Machines à sous et keno, hors jackpots progressifs de réseau',
    'स्लॉट और केनो, नेटवर्क प्रोग्रेसिव जैकपॉट को छोड़कर', 'Kolikkopelit ja keno, ei verkon progressiivisia jättipotteja');
  const facts = [[label('bonuses'), bonusHeadline], [wagering, '50×'], [deposits, `${minimum}: ${currency(35)}`], [weekly, currency(5001)]];
  const fit = suitability.split('|'), points = comparison.split('|'), faq = questions.split('|');
  const answers = [`MANHATTANSLOTS · ${offerAmount(100, 747)}. ${depositWindow}. ${slotGames}. ${wagering}: 50×.`,
    tableTerms, `${terms} ${eligibleGames}: ${eligibleSlots}. ${cashout}: 10×.`, depositMinimum,
    `${payouts.join(' · ')}. ${banking}`, verification, safety, licensing];
  if (fit.length !== 2 || points.length !== 8 || faq.length !== answers.length) throw Error(`Incomplete Manhattan Slots copy: ${lang}`);
  const section = (key, body, tab = false) => `<section class="container" id="${key === 'faq' ? 'faq' : slug + '-' + key}" data-review-section="${key}"${tab ? ' data-review-details' : ''}><h2 class="title">${esc(label(key))}</h2>${body}</section>`;
  const sections = [
    section('summary', table([topic, detail], facts)),
    section('bonuses', table([topic, detail], [[slotOffer, `MANHATTANSLOTS · ${offerAmount(100, 747)} · ${depositWindow}`],
      [tableOffer, `MANHATTANOTHER · ${offerAmount(100, 150)} · ${depositWindow}`], [chip, currency(75)]]), true),
    section('bonus-terms', table([topic, detail], [[wagering, '50×'], [maxBet, currency(10)],
      [cashout + ' — MANHATTANSLOTS / MANHATTANOTHER', none], [cashout + ' — ' + chip, '10×']]) + prose(terms) + prose(tableTerms) +
      table([topic, detail], [[chip + ' — ' + eligibleGames, eligibleSlots]]), true),
    section('games', prose(catalog), true),
    section('rewards', prose(rewards), true),
    section('cashier', heading(deposits) + table([method, minimum, time], bankRows) + heading(withdrawals) +
      table([method, detail], payouts.map(name => [name, verifyInCashier])) + prose(depositMinimum) + prose(banking) + heading('KYC') + prose(verification), true),
    section('trust', table([topic, detail], [[license, licensing], [support, safety]]), true),
    reviewProviderStrip({ id: slug + '-providers', heading: label('providers'), providers,
      previous: loc('Previous providers', 'Vorherige Anbieter', 'Proveedores anteriores', 'Fornitori precedenti', 'Poprzedni dostawcy', 'Попередні провайдери', 'Fornecedores anteriores', 'Fournisseurs précédents', 'पिछले प्रदाता', 'Edelliset pelintarjoajat'),
      next: loc('Next providers', 'Nächste Anbieter', 'Proveedores siguientes', 'Fornitori successivi', 'Następni dostawcy', 'Наступні провайдери', 'Fornecedores seguintes', 'Fournisseurs suivants', 'अगले प्रदाता', 'Seuraavat pelintarjoajat'),
    }),
    section('pros', reviewCards([[pros, points.slice(0, 4)], [cons, points.slice(4)]], { comparison: true })),
    section('suitability', reviewCards([[label('games'), fit[0]], [beforeSignup, fit[1]]])),
    section('faq', '<div class="timeline">' + faq.map((q, n) => heading(q) + `<p>${esc(answers[n])}</p>`).join('') + '</div>'),
  ];
  const html = rename(read('.' + route(lang, baseBrand) + 'index.html'));
  const oldHero = html.match(/<section class="hero container">[\s\S]*?<\/section>/)?.[0];
  const json = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)?.[1];
  if (!oldHero || !json) throw Error(`Incomplete approved review template: ${lang}`);
  const stamp = new Intl.DateTimeFormat(lang === 'pt' ? 'pt-PT' : lang, { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(date));
  const hero = oldHero.replace(/<h1[^>]*>[\s\S]*?<\/h1>/, () => `<h1>${esc(h1)}</h1>`)
    .replace(/<p class="hero-subtitle">[\s\S]*?<\/p>/, () => `<p class="hero-subtitle">${esc(intro)}</p>`)
    .replace(/<p class="hero-subtitle editorial-meta">[\s\S]*?<\/p>/, () => `<p class="hero-subtitle editorial-meta">${esc(reviewed)}: <time datetime="${date}">${esc(stamp)}</time></p>`)
    .replace(/<img class="brand-logo"[^>]*>/, () => `<img class="brand-logo" src="/${esc(brand.image)}" alt="${esc(brand.name)}" width="179" height="45" loading="eager" decoding="async" />`)
    .replace('class="brand-logo-container hero-logo"', `class="brand-logo-container hero-logo" style="background-color: ${esc(brand.bgColor)};"`);
  const features = `<section class="container features-section glass-section brand-highlights--compact" id="brand-why-section"><div class="brand-why-heading"><h2 class="title">${esc(label('highlights'))}</h2><button class="brand-why-media" type="button" aria-expanded="false" aria-controls="brand-why-section" aria-label="${esc(openImage)}"><img src="${esc(capture)}" alt="" width="3024" height="1574" loading="eager" fetchpriority="high" decoding="async" /></button></div><div class="features-grid premium-grid">` +
    facts.map(([key, value], n) => `<div class="feature-card glass-card">${siteIconMarkup(['bonus','bonus','wallet','payments'][n], 'site-icon brand-highlight-icon', 18)}<strong>${esc(key)}</strong><span>${esc(value)}</span></div>`).join('') + '</div></section>';
  const geo = reviewCountries({ heading: label('countries'), countries: [{ name: market, href: prefix(lang) + 'online-casinos/united-states/', flag: '/icons/united-states-flag-icon.svg' }],
    payments: { heading: label('methods'), methods: brand.payments, locale: lang } });
  const gallery = renderBrandNewGamesPanel({ games, pageBrand: brand, brandName: brand.name, escapeHtml: esc, localeText: loc });
  const graph = JSON.parse(json);
  Object.assign(graph['@graph'].find(n => n['@type'] === 'WebPage'), { name: title, description, datePublished: date, dateModified: date, image: capture });
  graph['@graph'].find(n => n['@type'] === 'BreadcrumbList').itemListElement.at(-1).name = h1;
  graph['@graph'].find(n => n['@type'] === 'FAQPage').mainEntity = faq.map((name, n) => ({ '@type': 'Question', name, acceptedAnswer: { '@type': 'Answer', text: answers[n] } }));
  const meta = { description, 'og:description': description, 'twitter:description': description, 'og:title': title,
    'twitter:title': title, 'og:image': capture, 'twitter:image': capture, 'brand-snapshot-intro': intro };
  const output = html.replace(/(<script type="application\/ld\+json">)[\s\S]*?(<\/script>)/, (_, a, b) => a + JSON.stringify(graph).replaceAll('<', '\\u003c') + b)
    .replace(/<title>[\s\S]*?<\/title>/, () => `<title>${esc(title)}</title>`)
    .replace(/(<meta\s+(?:name|property)="([^"]+)"\s+content=")[^"]*(")/g, (all, a, key, b) => Object.hasOwn(meta, key) ? a + esc(meta[key]) + b : all)
    .replace(/<section class="hero container">[\s\S]*?<main class="content-review">[\s\S]*?<\/main>/, () =>
      [hero, gallery, features, geo, '<main class="content-review">\n      ' + sections.join('\n      ') + '\n    </main>'].join('\n\n    '));
  save('.' + route(lang) + 'index.html', syncDefaultTheme(output).trimEnd() + '\n');

  const dirPath = '.' + prefix(lang) + 'casinos-and-betting/index.html';
  const dir = read(dirPath);
  const rows = [...dir.matchAll(/<article class="casino-list-row"[^>]*>[\s\S]*?<\/article>/g)].map(m => m[0]);
  const from = rows.find(row => row.includes(`href="${route(lang, baseBrand)}"`));
  const current = rows.find(row => row.includes(`href="${route(lang)}"`));
  if (!from) throw Error(`Missing directory template: ${lang}`);
  let ordinal = 0;
  const updated = rename(from).replaceAll(template.bgColor, brand.bgColor).replace(/(<p class="casino-bonus">\s*<strong>[^<]+<\/strong>\s*)[\s\S]*?(\s*<\/p>)/g,
    (line, a, b) => ++ordinal === 2 ? a + esc(bonusHeadline) + b : line);
  if (ordinal !== 3 || !updated.includes(esc(brand.urlCasino))) throw Error(`Incomplete directory row: ${lang}`);
  const withoutCurrent = current ? dir.replace('            ' + current + '\n', '') : dir;
  const bucket = withoutCurrent.match(/<section class="content" id="letter-M">[\s\S]*?<\/section>/)?.[0];
  const bucketRows = [...(bucket ?? '').matchAll(/<article class="casino-list-row"[^>]*>[\s\S]*?<\/article>/g)].map(m => m[0]);
  const next = bucketRows.find(row => row.match(/<strong class="casino-name">([^<]+)/)?.[1].localeCompare(brand.name, 'en') > 0);
  const anchor = next ?? bucketRows.at(-1);
  if (!anchor || withoutCurrent.includes(`href="${route(lang)}"`)) throw Error(`Invalid Manhattan Slots directory position: ${lang}`);
  const nextBucket = bucket.replace(anchor, () => next ? updated + '\n            ' + anchor : anchor + '\n            ' + updated);
  save(dirPath, withoutCurrent.replace(bucket, () => nextBucket));
  if (lang !== 'en') {
    const mapPath = `scripts/brand-bonus-translations/${lang}.js`;
    const source = read(mapPath);
    const entries = JSON.parse(source.match(/export default (\{[\s\S]*\});/)?.[1] || '{}');
    entries[brand.bonus] = bonusHeadline;
    save(mapPath, source.replace(/export default \{[\s\S]*\};/, () => `export default ${JSON.stringify(entries, null, 2)};`));
  }
}

let sitemap = read('sitemap.xml');
for (const lang of locales) {
  const url = origin + route(lang), from = origin + route(lang, baseBrand);
  const rows = [...sitemap.matchAll(/  <url>\n[\s\S]*?  <\/url>/g)].map(m => m[0]);
  const model = rows.find(row => row.includes(`<loc>${from}</loc>`));
  const current = rows.find(row => row.includes(`<loc>${url}</loc>`));
  const next = rows.find(row => row.match(/<loc>([^<]+)/)?.[1].localeCompare(url, 'en') > 0);
  if (!model || (!current && !next)) throw Error(`Missing sitemap template: ${lang}`);
  const row = model.replace(from, url).replace(/<lastmod>[^<]+<\/lastmod>/, `<lastmod>${date}</lastmod>`);
  sitemap = current ? sitemap.replace(current, () => row) : sitemap.replace(next, () => row + '\n' + next);
}
save('sitemap.xml', sitemap);
