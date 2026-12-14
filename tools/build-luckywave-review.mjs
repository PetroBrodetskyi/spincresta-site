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
import { luckywaveCopy } from './luckywave-review-copy.mjs';
import { syncDefaultTheme } from './sync-default-theme.mjs';
import { syncUnavailableBrandMarkup } from './sync-brand-availability.mjs';

const key = 'luckywave';
const origin = 'https://spincresta.com';
const brand = BRANDS.find(b => b.urlDetail === `brands/${key}.html`);
const date = brand.reviewUpdatedAt.slice(0, 10);
const capture = BRAND_HOMEPAGE_SCREENSHOTS[key];
const games = BRAND_NEW_GAMES[key];
const read = file => readFileSync(file, 'utf8');
const save = (file, next) => {
  if (read(file) === next) return;
  if (process.argv.includes('--check')) {
    console.error('Stale LuckyWave artifact: ' + file);
    process.exitCode = 1;
  } else writeFileSync(file, next);
};
const prefix = locale => locale === 'en' ? '/' : `/${locale}/`;
const heading = text => `<h3>${esc(text)}</h3>`;
const prose = text => `<p class="section-intro">${esc(text)}</p>`;
const table = (columns, rows) => reviewTable(columns, rows, { rowHeaders: true });
const countriesByCode = { NL: 'netherlands', FR: 'france', BE: 'belgium', UK: 'united-kingdom', DE: 'germany' };
const oldBonus = 'First Deposit Bonus 100% Up to 2,000 € / £ + 200 FS';
if (brand.bonus !== luckywaveCopy.en[0][3] || !capture || !games?.length || brand.countries.some(code => !countriesByCode[code])) throw Error('Incomplete LuckyWave inputs');

let sitemap = read('sitemap.xml');
for (const [i, lang] of locales.entries()) {
  const loc = (...values) => values[i];
  const label = type => reviewSectionLabel(type, loc);
  const [head, intro, conditions, banking, catalog, sports, rewards, trust, compare, fit, questions] = luckywaveCopy[lang];
  const [title, h1, description, bonus] = head;
  const [reviewed, , , , , wagering, , , , , , method, , , , deposits, withdrawals, , , , topic, detail, , , , , pros, cons, checklist] = labels[lang][3].split('|');
  const weekly = loc('Weekly limit', 'Wochenlimit', 'Límite semanal', 'Limite settimanale', 'Limit tygodniowy', 'Тижневий ліміт', 'Limite semanal', 'Plafond hebdomadaire', 'साप्ताहिक सीमा', 'Viikkoraja');
  const monthly = loc('Monthly limit', 'Monatslimit', 'Límite mensual', 'Limite mensile', 'Limit miesięczny', 'Місячний ліміт', 'Limite mensal', 'Plafond mensuel', 'मासिक सीमा', 'Kuukausiraja');
  const locale = lang === 'pt' ? 'pt-PT' : lang === 'en' ? 'en-US' : lang;
  const num = new Intl.NumberFormat(locale, { maximumFractionDigits: 5 });
  const amt = amount => num.format(amount) + ' €/£';
  const labelMinimum = loc('Minimum', 'Mindestbetrag', 'Mínimo', 'Minimo', 'Minimum', 'Мінімум', 'Mínimo', 'Minimum', 'न्यूनतम राशि', 'Vähintään');
  const labelRanges = loc('Published amount or range', 'Angegebener Betrag oder Bereich', 'Importe publicado', 'Importi indicati', 'Podany zakres lub kwota', 'Оприлюднена сума або діапазон', 'Montante publicado', 'Montant indiqué', 'बताई गई राशि', 'Ilmoitettu määrä');
  const labelTime = loc('Processing time', 'Bearbeitungszeit', 'Plazo de tramitación', 'Tempo di elaborazione', 'Czas przetwarzania', 'Строк обробки', 'Prazo de processamento', 'Délai de traitement', 'प्रक्रिया का समय', 'Käsittelyaika');
  const instant = loc('Listed as instant', 'Laut Tabelle sofort', 'Indicado como inmediato', 'Indicato come immediato', 'Według tabeli: natychmiast', 'За таблицею — миттєво', 'Indicado como imediato', 'Indiqué comme immédiat', 'तालिका के अनुसार तुरंत', 'Taulukon mukaan heti');
  const bankingDays = loc('banking days', 'Bankarbeitstage', 'días hábiles bancarios', 'giorni bancari', 'dni roboczych banku', 'банківських днів', 'dias úteis bancários', 'jours ouvrés bancaires', 'बैंक के कार्यदिवस', 'pankkipäivää');
  const freeBets = loc('Free bets', 'Freiwetten', 'Apuestas gratis', 'Scommesse gratuite', 'Darmowe zakłady', 'Фрибети', 'Apostas grátis', 'Paris gratuits', 'फ़्री बेट', 'Ilmaisvedot');
  const offer = loc('Welcome offer', 'Willkommensangebot', 'Oferta de bienvenida', 'Offerta di benvenuto', 'Oferta powitalna', 'Вітальна пропозиція', 'Oferta de boas-vindas', 'Offre de bienvenue', 'स्वागत ऑफ़र', 'Tervetulotarjous');
  const depositNumber = loc('Deposit number', 'Einzahlung', 'Número de depósito', 'Numero del deposito', 'Numer wpłaty', 'Номер депозиту', 'Número do depósito', 'Numéro du dépôt', 'जमा का क्रम', 'Talletuksen järjestys');
  const amount = loc('Match and cap', 'Bonus und Höchstbetrag', 'Porcentaje y tope', 'Percentuale e tetto', 'Bonus i limit', 'Відсоток і ліміт бонусу', 'Percentagem e limite', 'Taux et plafond', 'बोनस और अधिकतम राशि', 'Prosentti ja enimmäisbonus');
  const freeSpins = loc('Free spins', 'Freispiele', 'Giros gratis', 'Giri gratis', 'Darmowe spiny', 'Фріспіни', 'Jogadas grátis', 'Tours gratuits', 'फ़्री स्पिन', 'Ilmaiskierrokset');
  const life = loc('Lifetime deposits', 'Bisherige Einzahlungen', 'Total de depósitos', 'Depositi complessivi', 'Łączna suma wpłat', 'Загальна сума депозитів', 'Total de depósitos', 'Total des dépôts', 'अब तक की कुल जमा', 'Talletukset yhteensä');
  const standard = loc('Standard limit', 'Standardlimit', 'Límite estándar', 'Limite standard', 'Limit standardowy', 'Стандартний ліміт', 'Limite normal', 'Plafond standard', 'सामान्य सीमा', 'Normaali raja');
  const reviewLimits = loc('Withdrawal limits','Auszahlungslimits','Límites de retiro','Limiti di prelievo','Limity wypłat','Ліміти виплат','Limites de levantamento','Plafonds de retrait','निकासी की सीमाएँ','Kotiutusrajat');
  const openImage = loc('Enlarge screenshot', 'Screenshot vergrößern', 'Ampliar captura', 'Ingrandisci lo screenshot', 'Powiększ zrzut ekranu', 'Збільшити знімок екрана', 'Ampliar a captura de ecrã', 'Agrandir la capture', 'स्क्रीनशॉट बड़ा करें', 'Suurenna kuvakaappaus');
  const generalLimits = loc(
    'The terms also allow reductions to 1,000 €/£ weekly and 5,000 €/£ monthly if weekly bets are below 5,000 €/£ and monthly bets below 20,000 €/£. Monthly limits may be halved if the balance is at least ten times total deposits. The terms say progressive jackpot winnings are paid in full.',
    'Bei weniger als 5.000 €/£ Einsatz pro Woche und 20.000 €/£ pro Monat kann das Casino die Limits auf 1.000 €/£ pro Woche und 5.000 €/£ pro Monat senken. Ab dem Zehnfachen der Gesamteinzahlungen als Guthaben kann es das Monatslimit halbieren. Progressive Jackpotgewinne werden laut Bedingungen vollständig ausgezahlt.',
    'Si las apuestas son inferiores a 5.000 €/£ semanales y a 20.000 €/£ mensuales, el casino puede bajar los límites a 1.000 €/£ por semana y 5.000 €/£ al mes. Si el saldo alcanza diez veces el total depositado, puede reducir a la mitad el tope mensual. Las condiciones indican que los premios progresivos se pagan íntegramente.',
    'Con puntate inferiori a 5.000 €/£ a settimana e 20.000 €/£ al mese, il casinò può ridurre i limiti a 1.000 €/£ settimanali e 5.000 €/£ mensili. Se il saldo è almeno dieci volte il totale dei depositi, può dimezzare il limite mensile. Le condizioni prevedono il pagamento integrale dei jackpot progressivi.',
    'Przy stawkach poniżej 5 000 €/£ tygodniowo i 20 000 €/£ miesięcznie limity mogą spaść do 1 000 €/£ na tydzień i 5 000 €/£ na miesiąc. Gdy saldo jest co najmniej dziesięciokrotnością wpłat, limit miesięczny może zostać obniżony o połowę. Regulamin przewiduje pełną wypłatę wygranych z progresywnych jackpotów.',
    'Якщо сума ставок нижча за 5 000 €/£ на тиждень і 20 000 €/£ на місяць, казино може знизити ліміти до 1 000 €/£ на тиждень і 5 000 €/£ на місяць. Якщо баланс сягає десятикратної суми всіх депозитів, місячний ліміт можуть зменшити вдвічі. За правилами прогресивні джекпоти виплачують повністю.',
    'Com apostas inferiores a 5 000 €/£ por semana e 20 000 €/£ por mês, os limites podem descer para 1 000 €/£ semanais e 5 000 €/£ mensais. Se o saldo for pelo menos dez vezes o total depositado, o limite mensal pode ser reduzido a metade. Os termos preveem o pagamento integral dos jackpots progressivos.',
    'Si les mises restent sous 5 000 €/£ par semaine et 20 000 €/£ par mois, les plafonds peuvent tomber à 1 000 €/£ par semaine et 5 000 €/£ par mois. Si le solde atteint dix fois le total déposé, le plafond mensuel peut être réduit de moitié. Les conditions prévoient le versement intégral des jackpots progressifs.',
    'साप्ताहिक दाँव 5,000 €/£ और मासिक दाँव 20,000 €/£ से कम होने पर सीमा घटकर 1,000 €/£ प्रति सप्ताह और 5,000 €/£ प्रति माह हो सकती है। खाते की रकम कुल जमा की कम से कम दस गुनी होने पर मासिक सीमा आधी हो सकती है। शर्तों के मुताबिक प्रोग्रेसिव जैकपॉट पूरे चुकाए जाते हैं।',
    'Jos panoksia kertyy alle 5 000 €/£ viikossa ja 20 000 €/£ kuussa, rajat voidaan laskea 1 000 €/£:oon viikossa ja 5 000 €/£:oon kuussa. Kuukausiraja voidaan puolittaa, jos saldo on vähintään kymmenen kertaa talletukset yhteensä. Ehtojen mukaan progressiiviset jättipotit maksetaan kokonaan.');
  const kyc = loc(
    'LuckyWave can ask for ID, proof of address, or payment records and pause payouts during verification.',
    'LuckyWave kann einen Ausweis, einen Adressnachweis oder Zahlungsbelege verlangen und Auszahlungen während der Prüfung anhalten.',
    'LuckyWave puede pedir identificación, un comprobante de domicilio o datos de pago y pausar retiros durante la verificación.',
    'LuckyWave può chiedere un documento, una prova di residenza o dati di pagamento e sospendere i prelievi durante la verifica.',
    'LuckyWave może poprosić o dokument, potwierdzenie adresu lub dane płatności i wstrzymać wypłatę na czas weryfikacji.',
    'LuckyWave може попросити посвідчення особи, підтвердження адреси чи дані про платіж і призупинити виплату до завершення перевірки.',
    'O LuckyWave pode pedir identificação, comprovativo de morada ou dados do pagamento e suspender levantamentos durante a verificação.',
    'LuckyWave peut demander une pièce d’identité, un justificatif de domicile ou des justificatifs de paiement et suspendre les retraits pendant la vérification.',
    'LuckyWave पहचान पत्र, पते का प्रमाण या भुगतान का रिकॉर्ड माँग सकता है और जाँच के दौरान निकासी रोक सकता है।',
    'LuckyWave voi pyytää henkilötodistuksen, osoitetodistuksen tai maksutositteita ja keskeyttää kotiutukset tarkistuksen ajaksi.');
  const restrictions = loc(
    'The general terms exclude real-money play from the U.S., Malta, Georgia, Poland, Belarus, and Russia. One account per player is allowed. After 90 days without a deposit, bet, or withdrawal, the terms allow closure of a dormant account and retention of its cash balance.',
    'Geldspiele sind laut Bedingungen aus den USA, Malta, Georgien, Polen, Belarus und Russland ausgeschlossen. Pro Spieler ist ein Konto erlaubt. Nach 90 Tagen ohne Einzahlung, Einsatz oder Auszahlung kann das Casino das Konto schließen und das Guthaben einbehalten.',
    'Las condiciones excluyen el juego con dinero real desde EE. UU., Malta, Georgia, Polonia, Bielorrusia y Rusia. Se permite una cuenta por persona. Tras 90 días sin depósito, apuesta ni retiro, el casino puede cerrar la cuenta y retener el saldo.',
    'Le condizioni escludono il gioco con denaro reale da Stati Uniti, Malta, Georgia, Polonia, Bielorussia e Russia. È ammesso un conto a persona. Dopo 90 giorni senza depositi, puntate o prelievi, il casinò può chiudere il conto e trattenere il saldo.',
    'Regulamin wyklucza grę za prawdziwe pieniądze z USA, Malty, Gruzji, Polski, Białorusi i Rosji. Na gracza przypada jedno konto. Po 90 dniach bez wpłat, zakładów i wypłat kasyno może zamknąć konto i zatrzymać środki.',
    'За правилами гра на гроші недоступна зі США, Мальти, Грузії, Польщі, Білорусі й Росії. Дозволено один акаунт на гравця. Після 90 днів без депозитів, ставок і виплат казино може закрити акаунт і утримати залишок коштів.',
    'Os termos excluem jogo a dinheiro nos EUA, em Malta, na Geórgia, na Polónia, na Bielorrússia e na Rússia. É permitida uma conta por pessoa. Após 90 dias sem depósitos, apostas ou levantamentos, o casino pode encerrar a conta e reter o saldo.',
    'Les conditions excluent le jeu en argent depuis les États-Unis, Malte, la Géorgie, la Pologne, la Biélorussie et la Russie. Un seul compte est autorisé par personne. Après 90 jours sans dépôt, mise ou retrait, le casino peut fermer le compte et retenir le solde.',
    'शर्तों में अमेरिका, माल्टा, जॉर्जिया, पोलैंड, बेलारूस और रूस से असली पैसे का खेल मना है। हर खिलाड़ी का एक खाता हो सकता है। 90 दिन तक जमा, दाँव या निकासी न होने पर कैसीनो खाता बंद करके बाकी रकम रोक सकता है।',
    'Ehdot sulkevat rahapelaamisen pois Yhdysvalloista, Maltalta, Georgiasta, Puolasta, Valko-Venäjältä ja Venäjältä. Pelaajalla saa olla yksi tili. Jos tilillä ei ole talletuksia, panoksia tai kotiutuksia 90 päivään, kasino voi sulkea tilin ja pidättää saldon.');
  const rows = [
    [1, '1LW', 2000], [2, '2LW', 3000], [3, '3LW', 6000], [4, '4LW', 4000],
  ].map(([number, code, max]) => [String(number), code, '100% · ≤ ' + amt(max)]);
  const facts = [[label('bonuses'), bonus], [wagering, '40×'], [deposits, `${labelMinimum}: ${amt(20)}`], [weekly, amt(3000)]];
  const mark = a => paymentMethodLabel(a, lang);
  const depositRows = [
    ['Visa · Mastercard', '20–' + amt(5000), instant], [mark('banktransfer'), '20–' + amt(4000), instant],
    ...[['Bitcoin', 0.0001, 'BTC'], ['Ethereum', 0.002, 'ETH'], ['Tether', 5, 'USDT'], ['Dogecoin', 1, 'DOGE'], ['Litecoin', 0.01, 'LTC']]
      .map(([method, min, currency]) => [method, num.format(min) + ' ' + currency, instant]),
  ];
  const payoutRows = [
    ['Visa · Mastercard', '50–' + amt(4000), `1–3 ${bankingDays}`], [mark('banktransfer'), '50–' + amt(4000), `3–5 ${bankingDays}`],
    ...[['Bitcoin', 0.003, 'BTC'], ['Ethereum', 0.035, 'ETH'], ['Tether', 50, 'USDT'], ['Dogecoin', 650, 'DOGE'],
      ['Litecoin', 1, 'LTC'], ['Bitcoin Cash', 0.4, 'BCH']].map(([method, min, currency]) => [method, num.format(min) + ' ' + currency, instant]),
  ];
  const caps = [[standard, amt(3000), amt(15000)], ['> ' + amt(2500), amt(5000), amt(20000)],
    ['> ' + amt(50000), amt(7500), amt(30000)], ['> ' + amt(100000), amt(20000), amt(120000)]];
  const sportRows = [[`20–${num.format(29.99)} €/£`, `4 × ${amt(10)} = ${amt(40)}`], ['≥ ' + amt(30), `4 × ${amt(15)} = ${amt(60)}`]];
  const sportQualification = loc(
    'The qualifying bet must match the applicable deposit tier: 20–29.99 €/£ or 30 €/£ and above. The terms list separate free bets for any type, live, an accumulator, and soccer.',
    'Der Einsatz muss zur Einzahlungsstufe passen: 20–29,99 €/£ oder ab 30 €/£. Die vier Freiwetten gelten laut Bedingungen für beliebige Wetten, Livewetten, eine Kombination und Fußball.',
    'La apuesta válida debe corresponder al tramo del depósito: 20–29,99 €/£ o desde 30 €/£. Hay una apuesta gratis de uso general, una en vivo, una combinada y una de fútbol.',
    'La puntata deve rispettare la fascia di deposito: 20–29,99 €/£ o almeno 30 €/£. Le quattro scommesse gratuite sono per qualsiasi tipo, live, una multipla e il calcio.',
    'Stawka musi odpowiadać progowi wpłaty: 20–29,99 €/£ albo od 30 €/£. Darmowe zakłady są na dowolny typ, zakład na żywo, kupon AKO i piłkę nożną.',
    'Сума кваліфікаційної ставки має відповідати діапазону депозиту: 20–29,99 €/£ або від 30 €/£. Окремі фрибети діють на будь-яку ставку, live, експрес і футбол.',
    'A aposta elegível tem de corresponder ao escalão do depósito: 20–29,99 €/£ ou a partir de 30 €/£. As quatro apostas grátis destinam-se a qualquer tipo, a uma aposta ao vivo, a uma múltipla e a futebol.',
    'Le montant du pari doit correspondre au palier du dépôt : de 20 à 29,99 €/£ ou à partir de 30 €/£. Les quatre paris gratuits sont réservés à un pari libre, au direct, à un combiné et au football.',
    'पात्र दाँव जमा की श्रेणी के मुताबिक होना चाहिए: 20–29.99 €/£ या 30 €/£ से ज़्यादा या बराबर। चार फ़्री बेट किसी भी प्रकार, लाइव, कॉम्बो और फ़ुटबॉल के लिए अलग हैं।',
    'Hyväksyttävän vedon pitää vastata talletusporrasta: 20–29,99 €/£ tai vähintään 30 €/£. Ilmaisvedot on jaettu vapaaseen vetoon, livevetoon, yhdistelmävetoon ja jalkapallovetoon.');
  const qa = questions.split('|');
  const answers = [rows.map(x => x[1] + ': ' + x[2]).join(' · ') + '. ' + wagering + ': 40×.', conditions, banking,
    `${weekly}: ${amt(3000)}. ${monthly}: ${amt(15000)}. ${generalLimits}`, sports, sportRows.map(r => r.join(' → ')).join(' · ') + '. ' + sportQualification, kyc, trust + ' ' + restrictions];
  const comparison = compare.split('|'), fitCards = fit.split('|');
  if (qa.length !== answers.length || comparison.length !== 8 || fitCards.length !== 2) throw Error('Missing LuckyWave copy: ' + lang);
  const section = (type, body, tab = false) => `<section class="container" id="${type === 'faq' ? 'faq' : key + '-' + type}" data-review-section="${type}"${tab ? ' data-review-details' : ''}><h2 class="title">${esc(label(type))}</h2>${body}</section>`;
  const content = [
    section('summary', table([topic, detail], facts)),
    section('bonuses', table([depositNumber, offer, amount], rows) + prose(`4LW · ${labelMinimum}: ${amt(40)}.`), true),
    section('bonus-terms', table([topic, detail], [[wagering, '40×'], [freeSpins, 'Fruit Million (BGaming)']]) +
      table([offer, deposits, freeSpins], [20, 100, 150, 200].map((min, n) => [n < 3 ? '1LW / 3LW' : '1LW', '≥ ' + amt(min), String(50 * (n + 1))])) +
      prose(conditions), true),
    section('games', prose(catalog), true),
    section('sports', prose(sports) + table([deposits, freeBets], sportRows) + prose(sportQualification), true),
    section('rewards', prose(rewards), true),
    section('cashier', heading(deposits) + table([method, labelRanges, labelTime], depositRows) + heading(withdrawals) +
      table([method, labelRanges, labelTime], payoutRows) + prose(banking) + heading(reviewLimits) + table([life, weekly, monthly], caps) + prose(generalLimits) + heading('KYC') + prose(kyc), true),
    section('trust', prose(trust) + prose(restrictions), true),
    reviewProviderStrip({ id: key + '-providers', heading: label('providers'), providers: getReviewProviders(key),
      previous: loc('Previous providers', 'Vorherige Anbieter', 'Proveedores anteriores', 'Fornitori precedenti', 'Poprzedni dostawcy', 'Попередні провайдери', 'Fornecedores anteriores', 'Fournisseurs précédents', 'पिछले प्रदाता', 'Edelliset pelintarjoajat'),
      next: loc('Next providers', 'Nächste Anbieter', 'Proveedores siguientes', 'Fornitori successivi', 'Następni dostawcy', 'Наступні провайдери', 'Fornecedores seguintes', 'Fournisseurs suivants', 'अगले प्रदाता', 'Seuraavat pelintarjoajat'),
    }),
    section('pros', reviewCards([[pros, comparison.slice(0, 4)], [cons, comparison.slice(4)]], { comparison: true })),
    section('suitability', reviewCards([[label('overview'), fitCards[0]], [checklist, fitCards[1]]])),
    section('faq', '<div class="timeline">' + qa.map((q, n) => heading(q) + `<p>${esc(answers[n])}</p>`).join('') + '</div>'),
  ];
  const route = prefix(lang) + 'brands/luckywave/';
  const file = '.' + route + 'index.html';
  // Use this review's existing localized site shell, preserving public routes and integrations.
  const markup = read(file);
  const baselineHero = markup.match(/<section class="hero container">[\s\S]*?<\/section>/)?.[0];
  const reviewBody = /<section class="hero container">[\s\S]*?<main class="content-review">[\s\S]*?<\/main>/;
  const jsonPattern = /(<script type="application\/ld\+json">)([\s\S]*?)(<\/script>)/;
  if (!baselineHero || !reviewBody.test(markup) || !jsonPattern.test(markup)) throw Error('Incomplete review shell: ' + lang);
  const stamp = new Intl.DateTimeFormat(locale, { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(date));
  const hero = baselineHero
    .replace(/<h1[^>]*>[\s\S]*?<\/h1>/, () => `<h1>${esc(h1)}</h1>`)
    .replace(/<p class="hero-subtitle">[\s\S]*?<\/p>/, () => `<p class="hero-subtitle">${esc(intro)}</p>`)
    .replace(/<p class="hero-subtitle editorial-meta">[\s\S]*?<\/p>/, () => `<p class="hero-subtitle editorial-meta">${esc(reviewed)}: <time datetime="${date}">${esc(stamp)}</time></p>`)
    .replace(/<div class="brand-logo-container hero-logo"[^>]*>/, () => `<div class="brand-logo-container hero-logo" style="background-color: ${esc(brand.bgColor)};">`)
    .replace(/<img class="brand-logo"[^>]*>/, () => `<img class="brand-logo" src="/${esc(brand.image)}" alt="LuckyWave" loading="eager" decoding="async" />`)
    .replace(/href="[^"]+"(?=\s+class="cta-brands")/, () => `href="${esc(brand.urlCasino)}"`);
  const gallery = renderBrandNewGamesPanel({ games, pageBrand: brand, brandName: brand.name, escapeHtml: esc, localeText: loc });
  const features = `<section class="container features-section glass-section brand-highlights--compact" id="brand-why-section"><div class="brand-why-heading"><h2 class="title">${esc(label('highlights'))}</h2><button class="brand-why-media" type="button" aria-expanded="false" aria-controls="brand-why-section" aria-label="${esc(openImage)}"><img src="${esc(capture)}" alt="" width="3024" height="1572" loading="eager" fetchpriority="high" decoding="async" /></button></div><div class="features-grid premium-grid">` +
    facts.map(([name, value], n) => `<div class="feature-card glass-card">${siteIconMarkup(['bonus','bonus','wallet','payments'][n], 'site-icon brand-highlight-icon', 18)}<strong>${esc(name)}</strong><span>${esc(value)}</span></div>`).join('') + '</div></section>';
  const countryNames = new Intl.DisplayNames(locale, { type: 'region' });
  const countryBlock = reviewCountries({ heading: label('countries'),
    countries: brand.countries.map(code => {
      const slug = countriesByCode[code];
      return { name: countryNames.of(code === 'UK' ? 'GB' : code), href: prefix(lang) + 'online-casinos/' + slug + '/', flag: '/icons/' + slug + '-flag-icon.svg' };
    }),
    payments: { heading: label('methods'), methods: brand.payments, locale: lang },
  });
  const meta = { description, 'og:title': title, 'og:description': description, 'twitter:title': title, 'twitter:description': description,
    'og:image': capture, 'twitter:image': capture, 'brand-snapshot-intro': intro, 'article:modified_time': brand.reviewUpdatedAt };
  const output = markup.replace(jsonPattern, (_, start, source, end) => {
    const graph = JSON.parse(source);
    Object.assign(graph['@graph'].find(n => n['@type'] === 'WebPage'), { name: title, description, dateModified: date, image: capture });
    graph['@graph'].find(n => n['@type'] === 'BreadcrumbList').itemListElement.at(-1).name = h1;
    graph['@graph'].find(n => n['@type'] === 'FAQPage').mainEntity = qa.map((name, n) => ({ '@type': 'Question', name, acceptedAnswer: { '@type': 'Answer', text: answers[n] } }));
    return start + JSON.stringify(graph).replaceAll('<', '\\u003c') + end;
  }).replace(/<title>[\s\S]*?<\/title>/, () => `<title>${esc(title)}</title>`)
    .replace(/(<meta name=")brand-[^"]+-intro(")/, '$1brand-snapshot-intro$2')
    .replace(/(<meta\s+(?:name|property)="([^"]+)"\s+content=")[^"]*(")/g, (all, start, name, end) => Object.hasOwn(meta, name) ? start + esc(meta[name]) + end : all)
    .replace(reviewBody, () => [hero, gallery, features, countryBlock, '<main class="content-review">\n      ' + content.join('\n      ') + '\n    </main>'].join('\n\n    '));
  save(file, syncUnavailableBrandMarkup(syncDefaultTheme(output), brand, lang).trimEnd() + '\n');
  const dirPath = '.' + prefix(lang) + 'casinos-and-betting/index.html';
  const directory = read(dirPath);
  const row = [...directory.matchAll(/<article class="casino-list-row"[^>]*>[\s\S]*?<\/article>/g)].find(m => m[0].includes(`href="${route}"`))?.[0];
  if (!row) throw Error('Missing directory row: ' + lang);
  let field = 0;
  const nextRow = row.replace(/(<p class="casino-bonus">\s*<strong>[^<]+<\/strong>\s*)[\s\S]*?(\s*<\/p>)/g,
    (all, a, b) => ++field === 2 ? a + esc(bonus) + b : all);
  if (field !== 3) throw Error('Missing catalog fields: ' + lang);
  save(dirPath, syncUnavailableBrandMarkup(directory.replace(row, () => nextRow), brand, lang));
  if (lang !== 'en') {
    const mapFile = `scripts/brand-bonus-translations/${lang}.js`;
    const map = read(mapFile);
    const entries = JSON.parse(map.match(/export default (\{[\s\S]*\});/)[1]);
    delete entries[oldBonus];
    entries[brand.bonus] = bonus;
    save(mapFile, map.replace(/export default \{[\s\S]*\};/, () => `export default ${JSON.stringify(entries, null, 2)};`));
  }
  const entry = [...sitemap.matchAll(/<url>[\s\S]*?<\/url>/g)].find(m => m[0].includes(`<loc>${origin + route}</loc>`))?.[0];
  if (!entry) throw Error('Missing sitemap entry: ' + lang);
  sitemap = sitemap.replace(entry, () => /<lastmod>/.test(entry) ? entry.replace(/<lastmod>[^<]+<\/lastmod>/, `<lastmod>${date}</lastmod>`) :
    entry.replace('</url>', `  <lastmod>${date}</lastmod>\n  </url>`));
}
save('sitemap.xml', sitemap);
