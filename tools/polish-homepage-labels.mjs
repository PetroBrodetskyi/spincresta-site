import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { siteIconMarkup } from '../scripts/site-icons.js';

// Reviewed homepage headings. Keep these after locale/page regeneration.
// Order: recommendations region label, then reviews, games, method headings.
export const HOME_LABELS = {
  en: ['Casino recommendations', 'Latest casino reviews', 'New games', 'How we review casinos'],
  de: ['Casino-Empfehlungen', 'Neue Casino-Bewertungen', 'Neue Spiele', 'So prüfen wir Casinos'],
  es: ['Casinos recomendados', 'Últimas reseñas de casinos', 'Nuevos juegos', 'Cómo analizamos los casinos'],
  it: ['Casinò consigliati', 'Nuove recensioni di casinò', 'Nuovi giochi', 'Come valutiamo i casinò'],
  pl: ['Polecane kasyna', 'Najnowsze recenzje kasyn', 'Nowe gry', 'Jak oceniamy kasyna'],
  uk: ['Рекомендовані казино', 'Нові огляди казино', 'Нові ігри', 'Як ми перевіряємо казино'],
  pt: ['Casinos recomendados', 'Novas avaliações de casinos', 'Novos jogos', 'Como avaliamos os casinos'],
  fr: ['Casinos recommandés', 'Avis récents sur les casinos', 'Nouveaux jeux', 'Comment nous évaluons les casinos'],
  hi: ['सुझाए गए कैसीनो', 'नई कैसीनो समीक्षाएँ', 'नए गेम', 'हम कैसीनो की समीक्षा कैसे करते हैं'],
  fi: ['Suositellut kasinot', 'Uudet kasinoarvostelut', 'Uudet pelit', 'Näin arvioimme kasinot'],
};

const escapeHtml = text => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const methodIcons = ['safety', 'bonus', 'payments', 'games'];
// Specific editorial checks, not claims that every casino has been tested with real money.
// The first two cards contain the relevant localized editorial resource links.
export const HOME_METHOD_COPY = {
  en: [
    ['Licensing and player protection', 'We check operator details, license disclosures and public registers where available, along with age restrictions, deposit limits and self-exclusion. Our {link} explain local rules; a listed market does not itself establish local licensing.', 'country guides'],
    ['Bonus terms and wagering', 'We compare qualifying deposits, wagering on bonus funds or deposit plus bonus, game contribution, maximum bets, expiry and cash-out caps. Our {link} explains how to assess these terms before accepting an offer.', 'casino checklist'],
    ['Payments and withdrawals', 'We review payment methods, account currencies, deposit and withdrawal limits, fees and identity verification (KYC). We distinguish published processing times from actual test results and note cashier details that require account access.'],
    ['Games, sportsbook and usability', 'We check slot and live casino selections, game providers, demo availability, sportsbook markets, mobile navigation and support channels. Reviews distinguish confirmed features from those we could not verify; player ratings are separate from our editorial assessment.'],
  ],
  de: [
    ['Lizenz und Spielerschutz', 'Wir prüfen Betreiberangaben, Lizenzinformationen und verfügbare öffentliche Register sowie Altersgrenzen, Einzahlungslimits und Selbstausschluss. Unsere {link} erklären die örtlichen Vorschriften; die Auflistung eines Landes ist kein Nachweis einer lokalen Zulassung.', 'Länderübersichten'],
    ['Bonus- und Umsatzbedingungen', 'Wir vergleichen erforderliche Einzahlungen, den Umsatz auf Bonus oder Einzahlung plus Bonus, Spielgewichtung, Höchsteinsatz, Fristen und Auszahlungslimits. Unsere {link} erklärt, worauf es vor der Bonusannahme ankommt.', 'Casino-Checkliste'],
    ['Zahlungen und Auszahlungen', 'Wir prüfen Zahlungsmethoden, Kontowährungen, Ein- und Auszahlungslimits, Gebühren sowie Identitätsprüfungen (KYC). Wir unterscheiden veröffentlichte Bearbeitungszeiten von tatsächlichen Testergebnissen und benennen Angaben, die erst im Kundenkonto ersichtlich sind.'],
    ['Spiele, Sportwetten und Bedienung', 'Wir prüfen Slots, Live-Casino, Spielanbieter, Demoversionen, Sportwettenmärkte, die mobile Bedienung und Kontaktmöglichkeiten. Wir kennzeichnen nicht überprüfbare Angebote; Spielerbewertungen stehen getrennt von unserer redaktionellen Einschätzung.'],
  ],
  es: [
    ['Licencias y protección del jugador', 'Comprobamos los datos del operador, la información sobre licencias, los registros públicos disponibles, la edad mínima, los límites de depósito y la autoexclusión. Nuestras {link} explican la normativa local; incluir un país no acredita una licencia local.', 'guías por país'],
    ['Bonos y requisitos de apuesta', 'Comparamos depósitos exigidos, requisitos de apuesta sobre el bono o el depósito más el bono, contribución de cada juego, apuesta máxima, caducidad y límites de retiro. Nuestra {link} explica cómo evaluar estas condiciones antes de aceptar una promoción.', 'lista de comprobación de casinos'],
    ['Pagos y retiros', 'Revisamos métodos de pago, monedas de cuenta, límites de depósito y retiro, comisiones y verificación de identidad (KYC). Distinguimos los plazos publicados de los resultados de pruebas reales e indicamos qué datos solo se consultan desde la cuenta.'],
    ['Juegos, apuestas y facilidad de uso', 'Comprobamos tragamonedas, casino en vivo, proveedores, demos, mercados deportivos, navegación móvil y canales de atención. Diferenciamos las funciones confirmadas de las que no pudimos verificar; las valoraciones de jugadores son independientes de nuestra evaluación editorial.'],
  ],
  it: [
    ['Licenze e tutela del giocatore', 'Verifichiamo le informazioni sul gestore, sulle licenze e sui registri pubblici disponibili, oltre ai requisiti di età, ai limiti di deposito e alle opzioni di autoesclusione. Le nostre {link} spiegano le regole locali; l’inclusione di un paese non attesta un’autorizzazione locale.', 'guide per paese'],
    ['Bonus e requisiti di puntata', 'Confrontiamo i depositi richiesti, il volume di gioco sul bonus o sul deposito più il bonus, il contributo dei giochi, la puntata massima, le scadenze e i limiti di prelievo. La nostra {link} spiega come valutare queste condizioni prima di accettare un’offerta.', 'lista di controllo dei casinò'],
    ['Pagamenti e prelievi', 'Esaminiamo metodi di pagamento, valute del conto, limiti di deposito e prelievo, commissioni e verifica dell’identità (KYC). Distinguiamo i tempi dichiarati dai risultati delle prove effettive e segnaliamo quali informazioni richiedono l’accesso al conto.'],
    ['Giochi, scommesse e facilità d’uso', 'Esaminiamo slot, casinò live, fornitori, modalità demo, mercati delle scommesse, navigazione su smartphone e canali di assistenza. Distinguiamo le funzioni confermate da quelle non verificate; le valutazioni dei giocatori sono separate dal giudizio editoriale.'],
  ],
  pl: [
    ['Licencje i ochrona graczy', 'Sprawdzamy dane operatora, informacje o licencji, dostępne rejestry publiczne, limity wieku i wpłat oraz samowykluczenie. Nasze {link} wyjaśniają lokalne przepisy; obecność kraju na liście nie potwierdza uzyskania miejscowej licencji.', 'przewodniki po krajach'],
    ['Bonusy i warunki obrotu', 'Porównujemy wymagane wpłaty, obrót bonusem lub wpłatą i bonusem, udział gier w obrocie, maksymalne stawki, terminy i limity wypłat. Nasza {link} pomaga ocenić te warunki przed skorzystaniem z promocji.', 'lista kontrolna kasyn'],
    ['Płatności i wypłaty', 'Analizujemy metody płatności, waluty kont, limity wpłat i wypłat, opłaty oraz weryfikację tożsamości (KYC). Odróżniamy deklarowany czas realizacji od wyników rzeczywistych testów i wskazujemy informacje dostępne dopiero po zalogowaniu.'],
    ['Gry, zakłady i wygoda obsługi', 'Sprawdzamy automaty, kasyno na żywo, dostawców, tryb demo, rynki zakładów, nawigację mobilną i kanały kontaktu. Odróżniamy potwierdzone funkcje od niezweryfikowanych; oceny graczy prezentujemy niezależnie od oceny redakcyjnej.'],
  ],
  uk: [
    ['Ліцензування та захист гравців', 'Перевіряємо дані оператора, інформацію про ліцензію, доступні публічні реєстри, вікові обмеження, ліміти депозитів і самовиключення. У наших {link} пояснюємо місцеві правила: наявність країни в переліку не підтверджує місцевої ліцензії.', 'довідниках за країнами'],
    ['Умови бонусів та відіграш', 'З’ясовуємо, який депозит потрібен, що саме треба відіграти — бонус чи депозит разом із бонусом, як зараховують ставки в різних іграх, а також максимальну ставку, строк дії й ліміти виведення. У {link} пояснюємо, як оцінити ці умови.', 'чеклісті вибору казино'],
    ['Платежі та виведення коштів', 'Аналізуємо платіжні методи, валюти рахунку, ліміти депозитів і виплат, комісії та перевірку особи (KYC). Відрізняємо заявлені строки обробки від результатів фактичної перевірки й зазначаємо, які дані доступні лише в акаунті.'],
    ['Ігри, ставки та зручність користування', 'Перевіряємо слоти, лайв-казино, провайдерів, наявність деморежиму, вибір спортивних ставок, мобільну навігацію та канали підтримки. Позначаємо, які можливості не вдалося перевірити; оцінки гравців відокремлюємо від редакційної оцінки.'],
  ],
  pt: [
    ['Licenças e proteção dos jogadores', 'Verificamos os dados do operador, a informação sobre licenças, os registos públicos disponíveis, as restrições de idade, os limites de depósito e a autoexclusão. Os nossos {link} explicam as regras locais; incluir um país não comprova uma licença local.', 'guias por país'],
    ['Bónus e requisitos de apostas', 'Comparamos os depósitos exigidos, a obrigação de apostar o bónus ou o depósito mais o bónus, a contribuição dos jogos, a aposta máxima, a validade e os limites de levantamento. A nossa {link} explica como avaliar estas condições antes de aceitar uma oferta.', 'lista de verificação de casinos'],
    ['Pagamentos e levantamentos', 'Analisamos métodos de pagamento, moedas de conta, limites de depósito e levantamento, comissões e verificação de identidade (KYC). Distinguimos os prazos anunciados dos resultados de testes reais e indicamos os dados disponíveis apenas na conta.'],
    ['Jogos, apostas e facilidade de utilização', 'Verificamos slots, casino ao vivo, fornecedores, modos de demonstração, mercados desportivos, navegação móvel e canais de apoio. Distinguimos as funcionalidades confirmadas das que não conseguimos verificar; as avaliações dos jogadores são separadas da avaliação editorial.'],
  ],
  fr: [
    ['Licences et protection des joueurs', 'Nous vérifions les informations sur l’opérateur, les licences, les registres publics disponibles, les conditions d’âge, les limites de dépôt et l’auto-exclusion. Nos {link} expliquent les règles locales ; la présence d’un pays ne prouve pas une autorisation locale.', 'guides par pays'],
    ['Bonus et conditions de mise', 'Nous comparons les dépôts requis, les conditions de mise sur le bonus ou sur le dépôt plus le bonus, la contribution des jeux, la mise maximale, les délais et les plafonds de retrait. Notre {link} aide à évaluer ces conditions avant d’accepter une offre.', 'liste de vérification des casinos'],
    ['Paiements et retraits', 'Nous examinons les moyens de paiement, les devises du compte, les limites de dépôt et retrait, les frais et la vérification d’identité (KYC). Nous distinguons les délais annoncés des résultats de tests réels et signalons les informations réservées aux titulaires de compte.'],
    ['Jeux, paris et facilité d’utilisation', 'Nous examinons les machines à sous, le casino en direct, les fournisseurs, les modes démo, les marchés sportifs, la navigation mobile et les canaux d’assistance. Nous signalons les fonctionnalités que nous n’avons pas pu vérifier ; les notes des joueurs sont séparées de notre évaluation éditoriale.'],
  ],
  hi: [
    ['लाइसेंस और खिलाड़ियों की सुरक्षा', 'हम ऑपरेटर की जानकारी, लाइसेंस, उपलब्ध सार्वजनिक रजिस्टर, आयु सीमा, जमा की सीमा और खुद को खेलने से रोकने के विकल्पों की जाँच करते हैं। हमारी {link} स्थानीय नियम बताती हैं। किसी देश का सूची में होना स्थानीय लाइसेंस का प्रमाण नहीं है।', 'देशवार गाइड'],
    ['बोनस और दांव लगाने की शर्तें', 'हम आवश्यक जमा, बोनस या जमा और बोनस दोनों पर दांव की शर्त, हर गेम का योगदान, अधिकतम दांव, समय सीमा और निकासी की सीमा की तुलना करते हैं। हमारी {link} बताती है कि बोनस लेने से पहले इन शर्तों को कैसे समझें।', 'कैसीनो की जाँच सूची'],
    ['भुगतान और निकासी', 'हम भुगतान के तरीके, खाते की मुद्रा, जमा और निकासी की सीमा, शुल्क और पहचान सत्यापन (KYC) की समीक्षा करते हैं। ऑपरेटर के बताए समय और वास्तविक परीक्षण के नतीजों में अंतर बताते हैं तथा खाते में जाकर जाँची जाने वाली जानकारी का उल्लेख करते हैं।'],
    ['गेम, स्पोर्ट्स बेटिंग और उपयोग की सुविधा', 'हम स्लॉट, लाइव कैसीनो, गेम प्रदाताओं, डेमो, खेलों के बेटिंग मार्केट, मोबाइल नेविगेशन और सहायता के विकल्पों की जाँच करते हैं। पुष्टि की गई सुविधाओं और अपुष्ट सुविधाओं में अंतर करते हैं। खिलाड़ियों की रेटिंग हमारी संपादकीय समीक्षा से अलग होती हैं।'],
  ],
  fi: [
    ['Lisenssit ja pelaajansuoja', 'Tarkistamme operaattorin tiedot, lisenssit, saatavilla olevat julkiset rekisterit, ikärajat, talletusrajat ja pelikiellot. {link} selittävät paikallisia sääntöjä; maan mainitseminen ei osoita paikallista toimilupaa.', 'Maakohtaiset oppaamme'],
    ['Bonukset ja kierrätysehdot', 'Vertailemme vaadittuja talletuksia, bonuksen tai talletuksen ja bonuksen kierrätystä, pelien vaikutusta kierrätykseen, enimmäispanoksia, määräaikoja ja kotiutusrajoja. {link} auttaa arvioimaan ehtoja ennen edun hyväksymistä.', 'Kasinon tarkistuslistamme'],
    ['Maksut ja kotiutukset', 'Tarkistamme maksutavat, tilivaluutat, talletus- ja kotiutusrajat, maksut sekä henkilöllisyyden todentamisen (KYC). Erotamme ilmoitetut käsittelyajat todellisista testituloksista ja kerromme, mitkä tiedot edellyttävät kirjautumista.'],
    ['Pelit, vedonlyönti ja käytettävyys', 'Tarkistamme kolikkopelit, livekasinopelit, pelintarjoajat, demot, vedonlyöntikohteet, mobiilinavigoinnin ja tukikanavat. Erotamme todennetut ominaisuudet niistä, joita emme voineet vahvistaa; pelaaja-arviot ovat erillään toimituksellisesta arviosta.'],
  ],
};
const topCasinoLabels = {
  en: 'Show top casinos', de: 'Top-Casinos anzeigen', es: 'Ver los mejores casinos',
  it: 'Mostra i migliori casinò', pl: 'Pokaż najlepsze kasyna', uk: 'Показати топ казино',
  pt: 'Ver os melhores casinos', fr: 'Voir les meilleurs casinos', hi: 'टॉप कैसीनो दिखाएँ',
  fi: 'Näytä parhaat kasinot',
};
const replaceOne = (html, pattern, replacement, label) => {
  if ([...html.matchAll(new RegExp(pattern.source, 'g'))].length !== 1) {
    throw new Error(`Expected one homepage ${label}`);
  }
  return html.replace(pattern, replacement);
};

export function polishHomepageLabels(html, locale) {
  const copy = HOME_LABELS[locale];
  if (!copy) throw new Error(`Unsupported homepage locale: ${locale}`);
  if (!/<body\b[^>]*class="home-page"/.test(html) || /<body\b[^>]*data-page=/.test(html)) {
    throw new Error('Expected the homepage, not another page sharing its components');
  }

  // The h2 already explains the section. Remove redundant promotional eyebrows
  // from the published markup rather than merely hiding them with CSS.
  let result = html.replace(/^[ \t]*<section class="home-stats"[^>]*>[\s\S]*?<\/section>\r?\n(?:\r?\n)?/gm, '');
  result = result.replace(/^[ \t]*<section class="home-showcase-section home-casino-gallery"[^>]*>[\s\S]*?<\/section>\r?\n(?:\r?\n)?/gm, '');
  result = result.replace(/^[ \t]*<a class="home-primary-action" href="#recommended-brands">[^<]*<\/a>\r?\n/gm, '');
  result = result.replace(/^[ \t]*<a class="home-secondary-action" href="\/(?:[a-z]{2}\/)?top-casinos\/">[^<]*<\/a>\r?\n/gm, '');
  result = result.replace(/^[ \t]*<div class="home-country-hero-actions">\s*<\/div>\r?\n/gm, '');
  result = result.replace(/^[ \t]*<span class="home-section-kicker">[^<]*<\/span>\r?\n/gm, '');
  result = result.replace(/<span class="home-section-kicker">[^<]*<\/span>/g, '');
  const root = locale === 'en' ? '/' : `/${locale}/`;
  const title = escapeHtml(copy[0]);
  const rankingLabel = escapeHtml(topCasinoLabels[locale]);
  // Ship the same toolbar and mobile link that the country filter updates.
  result = replaceOne(result,
    /<section class="home-showcase-section home-recommendations" id="recommended-brands"[^>]*>(?:(?!<\/section>)[\s\S])*?<div class="casino-grid home-featured-casino-grid home-recommendation-grid"[^>]*>\s*<\/div>[\s\S]*?<\/section>/,
    () => `<section class="home-showcase-section home-recommendations" id="recommended-brands" aria-label="${title}">
          <div class="home-market-bar home-brand-toolbar">
            <h2 id="home-brand-carousel-title" tabindex="-1" aria-live="polite">${title}</h2>
            <div class="home-brand-toolbar-actions">
              <a class="home-brand-view-all" href="${root}top-casinos/">${rankingLabel}</a>
            </div>
          </div>
          <div class="casino-grid home-featured-casino-grid home-recommendation-grid" id="home-brand-carousel" role="group" aria-labelledby="home-brand-carousel-title"></div>
          <div class="home-market-catalog-footer home-market-catalog-footer--mobile-default">
            <a class="home-brand-view-all home-market-catalog-link" href="${root}top-casinos/">${rankingLabel}</a>
          </div>
        </section>`, 'recommendations grid');
  for (const [index, id] of ['new-reviews-title', 'new-games-title', 'editorial-method-title'].entries()) {
    result = replaceOne(result, new RegExp(`(<h2 id="${id}">)[^<]*(<\\/h2>)`),
      (_, start, end) => start + escapeHtml(copy[index + 1]) + end, id);
  }
  const methodCards = HOME_METHOD_COPY[locale].map(([heading, body, linkLabel], index) => {
    const url = index === 0 ? `${root}online-casinos/` : `${root}blog/how-to-choose-an-online-casino/`;
    const text = escapeHtml(body).replace('{link}', () => `<a href="${url}">${escapeHtml(linkLabel)}</a>`);
    return `            <article>${siteIconMarkup(methodIcons[index], 'home-method-icon', 40)}<h3>${escapeHtml(heading)}</h3><p>${text}</p></article>`;
  }).join('\n');
  result = replaceOne(result,
    /<section class="home-showcase-section home-editorial-method"[^>]*>[\s\S]*?<\/section>/,
    () => `<section class="home-showcase-section home-editorial-method" aria-labelledby="editorial-method-title">
          <div class="home-showcase-heading">
            <div><h2 id="editorial-method-title">${escapeHtml(copy[3])}</h2></div>
          </div>
          <div class="home-method-grid">
${methodCards}
          </div>
        </section>`,
    'editorial method section');
  if (locale === 'en') {
    result = result.replace('lobby is organised', 'lobby is organized')
      .replace('licence information', 'license information');
  }
  return result;
}

function main() {
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
  const apply = process.argv.includes('--apply');
  let changed = 0;
  for (const locale of Object.keys(HOME_LABELS)) {
    const file = path.join(root, locale === 'en' ? 'index.html' : `${locale}/index.html`);
    const html = fs.readFileSync(file, 'utf8');
    const next = polishHomepageLabels(html, locale);
    if (next === html) continue;
    changed++;
    if (apply) fs.writeFileSync(file, next);
  }
  console.log(`Homepage labels: ${changed} ${apply ? 'updated' : 'need updating'}; 10 locales checked.`);
  if (!apply && changed) process.exitCode = 1;
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) main();
