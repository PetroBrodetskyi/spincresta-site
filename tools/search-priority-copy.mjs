// Editorial overrides for URLs with observed search demand. See the SEO audit
// in tools/research/ for the report windows and why these URLs were selected.
const payments = '<a href="/payment-methods/">compare payment methods</a>';
const saferPlay = '<a href="/responsible-gambling/">Find safer-play tools and support</a>.';
const adm = '<a href="https://www.adm.gov.it/portale/faq-giochi" target="_blank" rel="noopener noreferrer">ADM’s guide to authorized sites</a>';
const kazakhstanLaw = '<a href="https://adilet.zan.kz/eng/docs/Z070000219_" target="_blank" rel="noopener noreferrer">Article 6 of Kazakhstan’s gambling law</a>';
const ontario = '<a href="https://www.igamingontario.ca/en/player/regulated-igaming-market" target="_blank" rel="noopener noreferrer">iGaming Ontario’s regulated-site directory</a>';
const bmf = '<a href="https://www.bmf.gv.at/en/topics/taxation/regulation-of-games-of-chance.html" target="_blank" rel="noopener noreferrer">Austrian Ministry of Finance</a>';
const michigan = '<a href="https://www.michigan.gov/mgcb/resources/legal-vs-illegal-gaming" target="_blank" rel="noopener noreferrer">registro y avisos del regulador de Michigan</a>';

export const searchPriority = {
  '/brands/fortunica-uk/': {
    title: 'Fortunica Casino Review: UK License Checks & Withdrawals',
    description: 'Check Fortunica’s domain in the Gambling Commission register and compare slot filters, bonus exclusions, verification and withdrawal terms.',
    h1: 'Fortunica Casino Review for UK Readers',
    faq: {
      'What can you play at Fortunica?': ['What games does Fortunica list?', 'Fortunica lists slots, live dealer tables, roulette, blackjack, baccarat, Plinko and crash games. The sportsbook has a separate live betting section.'],
      'Which casino filters are useful before you deposit?': ['How do I find Megaways slots at Fortunica?', 'Use the Megaways category for that slot format. The Buy Feature filter groups games by a different feature: the option to pay for a bonus round.'],
      'Does Fortunica include live betting and live casino?': ['Does live betting include live casino games?', 'No. Live betting covers sporting events in progress. Live casino games involve dealer-led tables such as roulette and blackjack.'],
      'How do Wheel of Fortune, Hall of Fame, tournaments, and VIP Club affect repeat play?': ['Which rewards are separate from the welcome offer?', 'Fortunica lists Wheel of Fortune, Hall of Fame, tournaments and VIP Club separately. Check the entry requirements and prize rules for each event.'],
      'What should you check in the Fortunica bonus terms?': ['Do all games count toward Fortunica bonus wagering?', 'Do not assume they count equally. Check the contribution rate for each game, any restrictions on buying bonus rounds, the maximum bet and the expiration date.'],
      'Does Fortunica show licensing and trust information?': ['How can I check whether Fortunica is licensed in Great Britain?', 'Search the Gambling Commission’s public register by the exact domain and compare the operator, license status and permitted activities. This review does not confirm a British license.'],
      'How can you contact Fortunica support?': ['What should I ask about a Fortunica withdrawal?', 'Ask support@fortunica.casino which documents are required, whether your deposit method supports withdrawals and whether any bonus conditions remain unmet.'],
    },
  },
  '/pl/online-casinos/belgium/': {
    title: 'Kasyna online w Belgii: jak sprawdzić licencję | SpinCresta',
    description: 'Sprawdź domenę i rodzaj licencji w belgijskim rejestrze. Wyjaśniamy zasady 21+, zakaz bonusów online oraz działanie systemu EPIS.',
    h1: 'Kasyna online w Belgii: licencje i zasady gry',
    cards: {
      'Gry hazardowe online w Belgii': ['Czy kasyna online w Belgii są legalne?', 'Kasyno online może działać legalnie tylko w zakresie belgijskiej licencji obejmującej jego ofertę internetową. Zgodnie z <a href="https://www.ejustice.just.fgov.be/eli/loi/1999/05/07/1999010222/justel" target="_blank" rel="noopener noreferrer">art. 43/8 i 54 belgijskiej ustawy o grach hazardowych</a> operator potrzebuje odpowiedniego zezwolenia, a gracz musi mieć ukończone 21 lat.'],
      'Regulacje i licencje w Belgii': ['Jak sprawdzić domenę w belgijskim rejestrze?', 'Porównaj dokładną domenę i nazwę spółki z rejestrem belgijskiej Komisji ds. Gier Hazardowych: <a href="https://data.gamingcommission.be/licenses/APLUS/latest/table.html?lang=fr" target="_blank" rel="noopener noreferrer">A+</a> dotyczy kasyn online, <a href="https://data.gamingcommission.be/licenses/BPLUS/latest/table.html?lang=fr" target="_blank" rel="noopener noreferrer">B+</a> gier oferowanych online przez operatorów salonów gier, a <a href="https://data.gamingcommission.be/licenses/FAPLUS/latest/table.html?lang=fr" target="_blank" rel="noopener noreferrer">F1+</a> zakładów online. Lista recenzji na tej stronie nie jest rejestrem licencji.'],
      'Popularne gry i rynki zakładów': ['Czy licencja bukmachera obejmuje kasyno?', 'Nie. Licencja F1+ dotyczy zakładów online i nie potwierdza uprawnień do prowadzenia kasyna online. Sprawdź kategorię zezwolenia i domenę osobno dla każdej usługi.'],
      'Bonusy i promocje': ['Czy belgijskie kasyna online mogą oferować bonusy?', 'Nie. <a href="https://www.ejustice.just.fgov.be/eli/loi/1999/05/07/1999010222/justel" target="_blank" rel="noopener noreferrer">Art. 60 belgijskiej ustawy o grach hazardowych</a> zakazuje m.in. darmowego udziału w grach, kredytów do gry oraz zachęt do rozpoczęcia lub kontynuowania gry. Wyjątek dotyczący niektórych świadczeń w kasynach stacjonarnych nie dotyczy bonusów online.'],
      'Metody płatności dla graczy belgijskich': ['Co sprawdzić przy wpłatach i wypłatach w EUR?', 'Sprawdź osobno metody wpłaty i wypłaty, walutę konta, opłaty oraz wymagania dotyczące weryfikacji. Możliwość płatności w euro nie potwierdza belgijskiej licencji.'],
      'Odpowiedzialny hazard i bezpieczeństwo': ['Jak działa samowykluczenie w Belgii?', 'Belgijski system EPIS umożliwia operatorom sprawdzenie, czy dana osoba jest wykluczona z udziału w grach. O dobrowolne wykluczenie można wystąpić do Komisji ds. Gier Hazardowych. <a href="/pl/responsible-gambling/">Zobacz narzędzia ograniczania gry i źródła pomocy</a>.'],
    },
    faq: {
      'Czy hazard online jest legalny w Belgii?': ['Czy hazard online jest legalny w Belgii?', 'Tak, jeśli operator posiada odpowiednią belgijską licencję obejmującą konkretną domenę i usługę. Minimalny wiek udziału w grach hazardowych online to 21 lat. Licencja zagraniczna nie zastępuje belgijskiej.'],
      'Jakie metody płatności są najlepsze dla belgijskich graczy?': ['Gdzie sprawdzić metody wpłaty i wypłaty?', 'Sprawdź obie listy w warunkach płatności operatora. Metoda dostępna przy wpłacie nie musi być dostępna przy wypłacie.'],
      'Czy mogę grać w euro (EUR)?': ['Czy płatność w euro potwierdza belgijską licencję?', 'Nie. O uprawnieniach operatora decyduje wpis domeny w odpowiednim rejestrze belgijskiej Komisji ds. Gier Hazardowych.'],
      'Jaki jest najlepszy bonus kasynowy w Belgii?': ['Czy kasyno online z belgijską licencją może oferować bonus powitalny?', 'Nie. Art. 60 belgijskiej ustawy o grach hazardowych zakazuje zachęt do rozpoczęcia lub kontynuowania gry, w tym darmowego udziału i kredytów do gry.'],
      'Czy zakłady piłkarskie są popularne w Belgii?': ['Jakiej licencji wymaga bukmacher online?', 'Bukmacher musi mieć licencję F1+ na zakłady online. Licencje A+ i B+ dotyczą innych kategorii gier.'],
      'Jak wybrać bezpieczne kasyno online w Belgii?': ['Jak zweryfikować licencję kasyna online w Belgii?', 'Znajdź dokładną domenę w rejestrze właściwej kategorii, porównaj nazwę spółki i sprawdź termin ważności licencji.'],
    },
  },
  '/de/online-casinos/germany/': {
    title: 'Online-Casinos in Deutschland: GGL-Lizenz prüfen | SpinCresta',
    description: 'So prüfen Sie Domain und Glücksspielart in der GGL-Whitelist und erkennen, ob eine Erlaubnis virtuelle Automatenspiele, Online-Poker oder Sportwetten umfasst.',
    cards: {
      'Online-Glücksspiel in Deutschland': ['Welche Glücksspiele sind zugelassen?', 'Eine Erlaubnis für Sportwetten gilt nicht automatisch für virtuelle Automatenspiele oder Online-Poker. Prüfen Sie die Zulassung für das konkrete Angebot.'],
      'Regulierung und Lizenzierung in Deutschland': ['Domain und Spielform in der GGL-Whitelist prüfen', 'Suchen Sie in der <a href="https://gluecksspiel-behoerde.de/de/fuer-spielende/uebersicht-erlaubter-anbieter-whitelist" target="_blank" rel="noopener noreferrer">amtlichen GGL-Whitelist</a> nach dem Betreiber. Vergleichen Sie die dort eingetragene Domain und die erlaubte Glücksspielart mit dem Angebot. Eine ausländische Lizenz oder eine deutschsprachige Website ersetzt diese Prüfung nicht.'],
      'Beliebte Spiele- und Wettmärkte': ['Slots, Online-Casinospiele und Sportwetten unterscheiden', 'Virtuelle Automatenspiele, Online-Poker, Online-Casinospiele und Sportwetten sind unterschiedliche Kategorien. Ein Eintrag für eine Kategorie belegt keine Erlaubnis für eine andere.'],
      'Boni und Aktionen': ['Bonusbedingungen vor einer Einzahlung prüfen', 'Lesen Sie Mindestbetrag, Umsatzanforderung, Gültigkeit und Auszahlungsgrenzen für das konkrete Angebot. Ein angezeigter Bonus ist kein Nachweis einer deutschen Erlaubnis.'],
    },
  },
  '/online-casinos/germany/': {
    title: 'Online Gambling in Germany: Check a GGL License | SpinCresta',
    description: 'Use Germany’s official GGL whitelist to match a gambling website to its operator and permitted product: virtual slots, poker, casino games, or sports betting.',
    cards: {
      'Online Gambling in Germany': ['What Does a German Gambling License Cover?', 'Authorization for sports betting does not automatically cover virtual slots or online poker. Check the specific product and website before evaluating any offer.'],
      'Regulation and Licensing in Germany': ['How to Check a Domain on the GGL Whitelist', 'Find the operator on the <a href="https://gluecksspiel-behoerde.de/de/fuer-spielende/uebersicht-erlaubter-anbieter-whitelist" target="_blank" rel="noopener noreferrer">official GGL whitelist</a>. Compare the listed website and permitted gambling category with the service you are checking. An offshore license or a German-language website is not a substitute.'],
      'Popular Games & Betting Markets': ['Slots, Casino Games, and Sports Betting Are Separate Categories', 'Virtual slots, online poker, online casino games, and sports betting are separate categories in the official whitelist. Check the category that covers the service in question.'],
      'Bonuses and Promotions': ['What to Check in Bonus Terms', 'Check the qualifying deposit, wagering requirement, expiry, and any withdrawal cap in the offer terms. A bonus on display does not establish that the website is authorized in Germany.'],
    },
  },
  '/online-casinos/czech-republic/': {
    title: 'Online Casinos in the Czech Republic: Licenses & CZK',
    h1: 'Online Casinos in the Czech Republic',
    description: 'Find the Czech Ministry of Finance’s operator list, compare CZK withdrawal costs with a worked example, and see how the 48-hour gambling break works.',
    cards: {
      'Online Gambling in Czech Republic': ['Which Online Gambling Operators Are Authorized?', 'Start with the <a href="https://mf.gov.cz/cs/kontrola-a-regulace/hazardni-hry/prehledy-a-statistiky/prehledy-legalnich-provozovatelu-whiteli" target="_blank" rel="noopener noreferrer">Czech Ministry of Finance’s list of legal gambling operators</a>. The website’s language, use of Czech koruna, or a foreign license does not tell you whether it has local authorization.'],
      'Regulation and Licensing in Czech Republic': ['How to Check the Operator and License', 'Open the most recent list marked “Seznam legálních provozovatelů hazardních her.” Match the company in the site’s terms to the operator in the list. Check the game type separately: authorization for sports betting does not establish permission to offer online slots.'],
      'Popular Games & Betting Markets': ['Online Casino Games vs. Sports Betting', 'Roulette and slots are casino games. A bet on the outcome of a hockey game is a sports wager. Check which service the operator provides online, even if both appear under one brand.'],
      'Bonuses and Promotions': ['What Counts Toward Wagering?', 'For example, a 10× requirement on a CZK 200 bonus means CZK 2,000 in qualifying bets. If it applies to the bonus plus a CZK 500 deposit, the total is CZK 7,000. Neither amount predicts winnings.'],
      'Responsible Gambling & Safety': ['How the 48-Hour Break Works', 'The <a href="https://mf.gov.cz/cs/kontrola-a-regulace/hazardni-hry/rejstrik-vyloucenych-osob-rvo/pro-verejnost/dulezite-informace-k-panic-button" target="_blank" rel="noopener noreferrer">Czech Ministry of Finance’s panic button guide</a> explains how to stop play immediately for 48 hours across Czech operators, including online. Longer-term exclusion requires a separate request.'],
      'Payment Methods for Czech Players': ['How to Compare CZK Deposits and Withdrawals', 'Check whether the account is held in CZK and whether your payment method supports both deposits and withdrawals. Look for minimum amounts, identity checks, processing times, and any currency conversion fees before depositing.'],
    },
    faq: {
      'Is online gambling legal in Czech Republic?': ['How do I check a Czech online casino license?', 'Use the Czech Ministry of Finance’s latest list of legal operators. Match the company, not just the brand, and verify that the authorization covers the online game you are checking.'],
      'What payment methods are best for Czech players?': ['How much would a CZK 1,000 withdrawal cost?', 'With a hypothetical 2% fee, you would pay CZK 20 and receive CZK 980. A flat CZK 30 fee would leave CZK 970. Check for minimum fees and currency conversion costs as well.'],
      'Can I play in Czech Koruna (CZK)?': ['Does a CZK deposit mean the account holds koruna?', 'No. The cashier can accept Czech koruna and convert the deposit into another currency. Check the account currency and the currency sent to your bank at withdrawal.'],
      'What is the best casino bonus in Czech Republic?': ['Does the wagering requirement include my deposit?', 'Only if the terms include the deposit in the calculation. Check the wagering base, eligible games, time limit and maximum permitted bet.'],
      'Is football betting popular in Czech Republic?': ['Can I withdraw a sports bet using the cash-out button?', 'Cash out settles an eligible bet before the event ends. A withdrawal is a separate request to transfer funds out of the account.'],
      'How to choose a safe online casino in Czech Republic?': ['Does the Czech panic button cover other sites?', 'Yes. The 48-hour break applies across Czech gambling operators, not just the account where you activated it.'],
    },
  },
  '/online-casinos/south-korea/': {
    title: 'Online Slots in South Korea: Gambling Laws & KRW',
    h1: 'Online Slots and Gambling in South Korea',
    description: 'What does South Korean law say about real-money online slots? Read the rules on gambling, virtual items, offshore licenses and payments in won.',
    cards: {
      'Online Gambling in South Korea': ['Are Real-Money Online Slots Legal in South Korea?', 'South Korea generally prohibits gambling. <a href="https://elaw.klri.re.kr/eng_service/lawViewContent.do?hseq=55948" target="_blank" rel="noopener noreferrer">Article 246 of the Criminal Act</a> makes an exception for gambling as a mere pastime. That exception does not give offshore casinos permission to offer real-money slots in South Korea.'],
      'Legal Framework': ['What Counts as a Stake?', 'The <a href="https://www.korea.kr/news/policyNewsView.do?newsId=148927529" target="_blank" rel="noopener noreferrer">Korean National Police Agency’s guidance on online gambling</a> covers money and items of financial value. Using virtual currency or tradable game items instead of cash does not automatically take a game outside gambling rules.'],
      'Popular Games & Betting Options': ['Korean-Themed Slots vs. Local Authorization', 'A Korean theme describes the symbols, music or language of a game. It says nothing about where a casino may legally offer that game. The same distinction applies to a Korean-language live table.'],
      'Bonuses & Promotions': ['Free Spins and Deposits', 'A free spin can be part of a paid promotion. If the terms require a deposit or additional wagers to unlock winnings, the offer differs from a demo with no stake or redeemable prize.'],
      'Mobile Experience': ['Demo Credits and Real Money', 'Check whether credits can be sold, transferred for value or exchanged for a prize. An app labeled “free to download” may still allow players to risk money.'],
      'Payment Methods': ['What a KRW Balance Means', 'KRW is the currency code for the South Korean won. A price in won does not tell you which currency a payment provider settles in, what fees apply or whether the site is authorized.'],
      'Responsible Gambling': ['Reporting Illegal Gambling', `The police guidance above identifies the National Gambling Control Commission’s reporting center for suspected illegal gambling. ${saferPlay}`],
    },
    faq: {
      'Is online gambling legal in South Korea?': ['Can I play online slots for money in South Korea?', 'South Korea generally prohibits gambling under Article 246 of the Criminal Act. Do not assume its exception for a mere pastime covers real-money online slots.'],
      'What are the best payment methods for Korean players?': ['Can virtual items count as a gambling stake?', 'Yes. South Korean police guidance includes online bets involving items with financial value, even when no cash changes hands directly.'],
      'Which games are popular in South Korea?': ['What does “Korean casino slots” mean?', 'It can refer to slots with Korean themes or Korean-language menus. Neither description establishes permission to offer real-money games in South Korea.'],
      'Are bonuses available for Korean players?': ['Is a free spin the same as a demo spin?', 'No. A demo may use credits with no cash value. Promotional spins can require a deposit or further bets before any winnings can be withdrawn.'],
      'How to choose a safe online casino in South Korea?': ['Does an offshore license establish local authorization in South Korea?', 'No. A license issued abroad does not authorize an operator to offer its games in South Korea. SpinCresta’s review directory is not a list of locally approved casinos.'],
      'Can I play using KRW?': ['Does a KRW price guarantee payment in won?', 'No. The displayed amount may be a conversion. The settlement currency and any exchange fees are separate from the price shown.'],
    },
  },
  '/fi/blog/how-to-choose-an-online-casino/': {title:'Näin arvioit nettikasinoa: tarkistuslista', description:'Tarkista toimilupa, bonuksen kierrätysehto, tunnistautuminen ja kotiutusrajat. Katso myös, miten pelirajat ja asiakastuki toimivat.'},
  '/fr/blog/how-to-choose-an-online-casino/': {title:'Comment choisir un casino en ligne : les points à vérifier', description:'Vérifiez la licence, les conditions des bonus et les limites de retrait. Voyez aussi quels justificatifs sont demandés et comment fixer vos limites de jeu.'},
  '/it/blog/how-to-choose-an-online-casino/': {title:'Come valutare un casinò online prima di iscriversi', description:'Verifica licenza, requisiti dei bonus, documenti richiesti e limiti di prelievo. Controlla anche come contattare l’assistenza e impostare i limiti di gioco.'},
  '/pl/blog/how-to-choose-an-online-casino/': {title:'Jak sprawdzić kasyno internetowe przed rejestracją', description:'Sprawdź licencję, warunki obrotu bonusem, wymagane dokumenty i limity wypłat. Dowiedz się też, gdzie szukać ustawień limitów gry i kontaktu z obsługą.'},
  '/pt/blog/how-to-choose-an-online-casino/': {title:'Como avaliar um casino online antes de criar conta', description:'Verifique a licença, os requisitos de aposta do bónus e os limites de levantamento. Saiba que documentos podem ser pedidos e onde definir limites de jogo.'},
  '/uk/blog/how-to-choose-an-online-casino/': {title:'Як перевірити онлайн-казино перед реєстрацією', description:'Перевірте ліцензію, умови відіграшу бонусу, документи для підтвердження особи й ліміти виплат. Дізнайтеся, де встановити обмеження на гру.'},
  '/it/top-casinos/': {title:'Casinò online a confronto per paese | SpinCresta', description:'Scegli il paese e confronta i casinò per metodi di pagamento, condizioni dei bonus e regole di prelievo. Apri la recensione per i dettagli.'},
  '/uk/top-casinos/': {title:'Порівняння онлайн-казино за країнами | SpinCresta', description:'Оберіть країну й порівняйте казино за способами оплати, умовами бонусів і правилами виведення коштів. Докладні умови наведено в оглядах.'},
  '/pl/authors/odri-chambers/': {title:'Odri Chambers, ekspertka SpinCresta', description:'Odri Chambers pracuje w branży gier hazardowych od 2020 roku. Poznaj jej doświadczenie i sposób przygotowywania przewodników po rynkach krajowych.'},
  '/fi/brands/fortunica-uk/': {title:'Fortunica Isossa-Britanniassa: bonus ja kotiutukset', description:'Lue Fortunican Ison-Britannian arviosta, mitä bonusehdoissa, maksutavoissa ja kotiutuksissa kannattaa tarkistaa.'},
  '/online-casinos/kazakhstan/': {
    title: 'Kazakhstan Online Casino Ban: Bonuses & Cash Out',
    description: 'Kazakhstan prohibits online casinos. Learn why a welcome bonus does not change that rule and how a sportsbook cash out differs from a KZT withdrawal.',
    h1: 'Online Casino and Sports Betting Rules in Kazakhstan',
    cards: {
      'Online Gambling in Kazakhstan': ['Are Online Casinos Legal in Kazakhstan?', `${kazakhstanLaw} prohibits electronic and internet casinos. Licensed bookmakers and totalizators are separate categories. An accessible website or a foreign license does not make an online casino legal in Kazakhstan.`],
      'Regulation and Licensing in Kazakhstan': ['How to Check a Sportsbook’s License', 'Check the legal name of the bookmaker and its license in Kazakhstan. Look for authorization that covers the service and website you are considering. The <a href="https://www.gov.kz/org/tsm/documents/details/1041133?lang=ru" target="_blank" rel="noopener noreferrer">gambling regulator’s list of flagged sites</a> is not a list of approved operators.'],
      'Popular Games & Betting Markets': ['Casino Games and Sports Bets Are Not the Same', 'Slots and live casino tables are casino products. A football bet with a licensed bookmaker is a sports bet. The presence of both tabs on the same website does not make both products legal.'],
      'Bonuses and Promotions': ['Welcome Bonuses and Free Spins', 'Free spins are casino offers, not sportsbook bonuses. A bonus shown in tenge does not establish that the casino can operate in Kazakhstan. For a licensed bookmaker’s offer, check the deposit threshold, minimum odds, expiry, and whether winnings are capped.'],
      'Secure Payment Methods for Kazakhstan': ['KZT Payments and Currency Conversion', `Check whether the payment account actually holds KZT or converts it to another currency. Read the deposit and withdrawal fees separately. A logo or a KZT balance does not prove that the payment method is available or the operator is authorized. You can also ${payments} by type.`],
      'Responsible Gambling &amp; Safety': ['Responsible Gambling and Support', `Do not treat a foreign license, a local payment logo, or a recommendation as proof that a site is authorized. ${saferPlay}`],
    },
    faq: {
      'Is online gambling legal in Kazakhstan?': ['Are online casinos legal in Kazakhstan?', 'Kazakhstan prohibits electronic and internet casinos. Sports betting is a separate activity and a bookmaker needs authorization in Kazakhstan. An offshore license does not permit an online casino to operate there.'],
      'What payment methods are best for Kazakh players?': ['Is a sportsbook cash out the same as a KZT withdrawal?', 'No. A sportsbook cash out settles a bet before an event ends. A withdrawal transfers money out of the account. A bonus balance may have separate restrictions on withdrawal.'],
      'Can I play in Kazakhstani Tenge (KZT)?': ['Does a KZT balance mean a site is licensed?', 'No. The currency displayed in the cashier says nothing about local authorization. Check the operator and its license separately.'],
      'What is the best casino bonus for Kazakh players?': ['Does a welcome bonus make an online casino legal in Kazakhstan?', 'No. Free spins, cashback, and KZT-denominated offers do not change the prohibition on online casinos. A sportsbook offer from a licensed bookmaker is a separate product.'],
      'Is football betting popular in Kazakhstan?': ['Is a football bet the same as an online casino game?', 'No. A football bet is a sportsbook product, while slots and live-dealer games are casino products. Check local authorization for the exact service.'],
      'How to choose a safe online casino in Kazakhstan?': ['Does a foreign license authorize an online casino in Kazakhstan?', 'No. An offshore license does not override Kazakhstan’s prohibition of electronic and internet casinos.'],
    },
    faqAliases: { 'What should I check about KZT payments?': 'What payment methods are best for Kazakh players?' },
  },
  '/online-casinos/italy/': {
    title: 'Online Casinos in Italy: ADM Licenses, Bonuses & EUR',
    description: 'Check whether an online casino is authorized in Italy, then compare euro payments, withdrawal rules and the terms of welcome bonuses.',
    h1: 'Online Casinos in Italy: ADM Licenses and EUR Payments',
    cards: {
      'Online Gambling in Italy': ['Online Casino Rules in Italy', 'Italy allows remote gambling with the appropriate Italian concession. An international license or a site translated into Italian does not substitute for that concession.'],
      'Regulation and Licensing in Italy': ['How to Check an ADM Concession', `Start with ${adm}. Check the exact domain and the type of gambling covered, not just the brand or a logo. The same brand can use different websites for different markets.`],
      'Bonuses and Promotions': ['Bonus Conditions in Italy', 'Compare the minimum deposit, the amount that counts toward wagering, eligible games, and the deadline. A free-spin headline is not enough to tell whether winnings can be withdrawn.'],
      'Payment Methods for Italian Players': ['EUR Deposits and Withdrawals', `Check which methods work for withdrawals as well as deposits. Compare minimums, fees and processing windows in euros. Our guide lets you ${payments} by type.`],
    },
    faq: {
      'Is online gambling legal in Italy?': ['How can I verify an online casino in Italy?', 'Check the exact site and its permitted products in the authorized channels published by the Agenzia delle Dogane e dei Monopoli (ADM). A foreign license alone does not establish an Italian concession.'],
      'Can I play in Euros (EUR)?': ['What should I check about euro payments?', 'Check that the account currency is EUR. Compare deposit and withdrawal fees, payment limits and processing times, and do not assume every method works in both directions.'],
      'How to choose a safe online casino in Italy?': ['Does an international license replace an ADM concession?', 'No. Verify the exact website in ADM’s authorized channels. A foreign license, an Italian interface or euro payments are not evidence of local authorization.'],
    },
  },
  '/online-casinos/canada/': {
    title: 'How to Verify Online Casinos in Canada | CAD & Interac',
    description: 'Check an Ontario casino domain in the official directory, see why your province matters and compare Interac deposits, CAD withdrawals and conversion fees.',
    h1: 'Online Casinos in Canada',
    cards: {
      'Online Gambling in Canada': ['Online Casinos by Province', 'Start with the gaming authority or official program in your province. An operator approved for one province is not necessarily authorized in another. Check the casino and sportsbook separately.'],
      'Regulation and Licensing in Canada': ['How to Verify a Casino in Ontario', `Search ${ontario} by site or operator. Match the exact domain and check whether the entry lists casino games, sports betting or both. The provincial lottery, OLG, operates separately from the private operators in this directory.`],
      'Popular Games & Betting Markets': ['Casino Games vs. Sports Betting', 'A site that lists hockey odds may not offer casino games. In Ontario, check the products listed for the specific site, not just the other sites run by the same company.'],
      'Bonuses and Promotions': ['Welcome Bonus Terms', 'Check the province, qualifying deposit method, wagering base and withdrawal cap. If an offer excludes your payment method or location, the headline amount does not apply.'],
      'Payment Methods for Canadian Players': ['CAD Payments and Interac', `Check whether Interac is listed for deposits, withdrawals or both. Confirm the currency of your account and compare fees, processing times and withdrawal limits separately. Use our guide to ${payments} by type.`],
    },
    faq: {
      'Is online gambling legal in Canada?': ['How can I verify an online casino in Canada?', 'Check the official gaming authority for your province. In Ontario, match the exact website to iGaming Ontario’s regulated-site directory or the provincial lottery’s official website. A CAD balance and Interac availability do not establish local authorization.'],
      'What payment methods are best for Canadian players?': ['Does every casino that accepts Interac support Interac withdrawals?', 'No. Check the withdrawal table as well as the deposit table. Confirm CAD settlement, the minimum withdrawal and any fees for the exact method.'],
      'Can I play in Canadian Dollars (CAD)?': ['What does a CAD balance tell me?', 'It indicates the displayed currency, not which methods can settle in Canadian dollars. Confirm the currency at deposit and withdrawal and check whether your provider charges a conversion fee.'],
      'What is the best casino bonus in Canada?': ['Can a CAD withdrawal still involve a conversion fee?', 'Yes. For example, if the operator sends CAD to a bank account held in US dollars, the bank may convert the funds. Check the exchange rate and the amount the bank will credit.'],
      'Is hockey betting popular in Canada?': ['Why is OLG separate from iGaming Ontario’s site list?', 'The directory covers private operators contracted by iGaming Ontario. The Ontario Lottery and Gaming Corporation runs the provincial lottery’s gaming site separately.'],
      'How to choose a safe online casino in Canada?': ['Does authorization in one province apply throughout Canada?', 'No. Verify the exact website with your own province’s gaming authority. Do not rely on an approval for another province or an overseas license.'],
    },
  },
  '/online-casinos/vietnam/': {
    title: 'Online Casinos in Vietnam: Access, VND & Withdrawals',
    description: 'Check online casino access in Vietnam, what a VND payment option means, and how to read bonus terms, fees and withdrawal limits.',
    h1: 'Online Casinos in Vietnam: Access and VND Payments',
    cards: {
      'Online Casinos in Vietnam': ['Local Access and Authorization', 'An offshore license, a Vietnamese-language interface, and a VND cashier are not proof that a casino is authorized in Vietnam. The <a href="https://game.gov.vn/tin-tuc/bo-thong-tin-va-truyen-thong-cong-bo-danh-sach-cac-website-co-dau-hieu-vi-pham-phap-luat-cap-nhat-quy-iv2022-8mwu" target="_blank" rel="noopener noreferrer">government’s online gaming portal</a> publishes notices about websites suspected of violating local rules.'],
      'Sports Betting in Vietnam': ['Sports Betting and Casino Games', 'A sportsbook and a casino are separate products. Check the local rules for each rather than assuming a sports section authorizes slot or live-dealer play.'],
      'Popular Casino Games for Vietnamese Players': ['Game Catalogs and Regional Availability', 'A lobby may list slots, table games, and games with live dealers. The lineup displayed before signing in is not a guarantee of regional access.'],
      'Bonuses and Promotions': ['Bonus Terms to Check', 'Read what must be wagered and which games count. Compare the minimum deposit, the deadline, and any cap on the amount that can be withdrawn.'],
      'Payment Methods in Vietnam': ['VND Deposits and Withdrawal Limits', `Check whether the account holds VND or merely displays a converted price. Read the deposit and withdrawal tables separately: a method may support only deposits. Check fees, exchange rates and the minimum withdrawal. You can also ${payments} by type.`],
      'Safety and Responsible Gambling': ['Account Controls and Support', `Do not use a security badge or a foreign license as evidence of local authorization. Look for readable account limits, a way to take a break and a clear self-exclusion process. ${saferPlay}`],
    },
    faq: {
      'Can I play in Vietnamese Dong (VND)?': ['Does a VND price mean the account holds VND?', 'Not necessarily. Some cashiers display a converted amount. Check the account currency, exchange rate, fees and which withdrawal methods actually support VND.'],
      'What payment methods are best for Vietnamese players?': ['What should I check about payments in Vietnam?', 'Check local authorization first, then confirm the account currency, which methods support deposit and withdrawal, relevant fees, and minimum or maximum withdrawal amounts.'],
      'How to choose a safe online casino in Vietnam?': ['Does an offshore license confirm a casino is authorized in Vietnam?', 'No. An offshore license and public access do not establish Vietnamese authorization. Check current local rules and official guidance before opening an account.'],
    },
  },
  '/online-casinos/austria/': {
    title: 'Online Casinos in Austria: Licensing and EUR Payments',
    description: 'Check which authorization applies to online casino games in Austria, how sports betting differs, and what to read in EUR withdrawal terms.',
    h1: 'Online Casino and Sports Betting Rules in Austria',
    cards: {
      'Online Gambling in Austria': ['Online Casino Rules in Austria', `The ${bmf} treats online casino games as part of the federal gambling monopoly. A site may load in Austria or offer a German-language interface without being authorized there.`],
      'Legal Status in Austria': ['Casino Concessions and Sports Betting Licenses', 'Check the Ministry of Finance’s concession list for online casino games. Traditional sports betting falls under provincial rules, so verify authorization for that product separately.'],
      'Secure Payment Methods for Austria': ['EUR Deposits and Withdrawals', `Check authorization before considering a payment. Then confirm the account currency and whether the same method works for withdrawals. Compare minimums, fees and processing times, or ${payments} by type.`],
      'Bonuses and Promotions': ['Casino Offers and Sportsbook Bonuses', 'Identify the product before comparing an offer. Check what must be wagered, eligible games or minimum odds, the expiry date and any withdrawal cap. A bonus displayed to an Austrian visitor does not prove local authorization.'],
      'Responsible Gambling &amp; Safety': ['Responsible Gambling and Support', `Check local authorization and the operator’s account limits and self-exclusion options. ${saferPlay}`],
    },
    faq: {
      'Is online gambling legal in Austria?': ['How are online casinos regulated in Austria?', 'Austria’s Federal Ministry of Finance says online casino games fall within its federal gambling monopoly. A license from another country does not authorize an online casino in Austria. Traditional sports betting is regulated by the federal states.'],
      'Can I play in Euros (EUR)?': ['Does a EUR balance mean the site is authorized in Austria?', 'No. Authorization and account currency are separate. If the site is authorized, also check whether your payment and any withdrawal settle in euros and which fees apply.'],
      'What are the best sports betting sites in Austria?': ['Do online casino rules also apply to sports betting in Austria?', 'Traditional sports betting is regulated by the federal states. Check local authorization for the bookmaker. Do not assume an online casino concession covers sports bets.'],
      'How to choose a safe online casino in Austria?': ['Does an EU license authorize an online casino in Austria?', 'No. The Austrian Ministry of Finance says a license from another EU or EEA country does not authorize the offer of online casino games in Austria.'],
    },
    faqAliases: { 'Is football betting popular in Austria?': 'What are the best sports betting sites in Austria?' },
  },
  '/es/online-casinos/united-states/': {
    title: 'Casinos en línea en EE. UU.: licencias y sorteos',
    description: 'Distingue los casinos con licencia estatal, los casinos sociales y los casinos con sorteos en EE. UU. Comprueba qué se permite en tu estado.',
    h1: 'Casinos en línea y casinos con sorteos en Estados Unidos',
    cards: {
      'Juegos de azar en línea en los Estados Unidos': ['Casinos con licencia, casinos sociales y casinos con sorteos', 'Un casino en línea con licencia ofrece juegos con dinero real conforme a la autorización de un estado. Los casinos sociales pueden usar fichas sin valor en efectivo. Algunas plataformas con sorteos ofrecen otra moneda canjeable por premios, sujeta a sus reglas y a las restricciones estatales.'],
      'Estatus legal en todos los estados': ['Cómo comprobar la autorización en tu estado', `Busca el dominio exacto en el registro del regulador estatal. Por ejemplo, el ${michigan} distingue los sitios autorizados de los operadores que han recibido órdenes de cese. Una licencia extranjera o una web en español no sustituyen la autorización estatal.`],
      'Juegos populares y opciones de apuestas': ['Juegos de casino y apuestas deportivas', 'Las tragamonedas, las mesas con crupier y el póquer son productos distintos de las apuestas deportivas. Una autorización para aceptar apuestas deportivas no implica que el sitio pueda ofrecer juegos de casino.'],
      'Bonos y Promociones': ['Bonos, monedas virtuales y premios', 'Comprueba si la oferta exige un depósito, si las fichas son canjeables y qué reglas se aplican al canje. No compares un porcentaje de bono con un saldo de fichas sin leer las condiciones.'],
      'Métodos de pago en EE. UU.': ['Pagos y canje de premios', 'Comprueba la moneda, las comisiones y si el método sirve para retirar dinero o solo para depositarlo. En un casino con sorteos, consulta las reglas de canje antes de asumir que una moneda virtual equivale a dólares.'],
    },
    faq: {
      '¿Son legales los casinos con sorteos en EE. UU.?': ['¿Están permitidos los casinos con sorteos en todos los estados?', 'No hay una regla única para todo el país. Comprueba las restricciones y la información del regulador de tu estado. Que una plataforma ofrezca fichas gratuitas o entrada sin compra no demuestra que esté autorizada.'],
      '¿Cómo elegir un casino online seguro en EE.UU.?': ['¿Cómo compruebo si un casino está autorizado en mi estado?', 'Busca el dominio y el producto exactos en el registro de tu regulador estatal. No tomes como prueba una licencia extranjera, el uso de dólares ni el hecho de que puedas abrir la página.'],
      '¿Cuáles son los mejores métodos de pago para los jugadores estadounidenses?': ['¿Qué conviene comprobar en un método de pago?', 'Comprueba si la autorización de tu estado cubre el sitio y el producto. Después compara comisiones, límites, plazos y si el mismo método admite depósitos y retiros. No asumas que los pagos con criptomonedas son anónimos.'],
      '¿Puedo jugar con dólares estadounidenses ($)?': ['¿Las fichas de un casino con sorteos equivalen a dólares?', 'No necesariamente. Comprueba qué monedas virtuales se pueden canjear, qué premios están disponibles y qué límites se aplican. En los casinos con dinero real, confirma la moneda de la cuenta y las comisiones.'],
    },
  },
  '/pt/brands/allwin/': {
    title: 'AllWin Casino e Apostas: Análise, Bónus e Levantamentos',
    description: 'Análise do AllWin: condições do bónus SPRINCRESTA1, jogos de casino, apostas desportivas e o que verificar antes de pedir um levantamento.',
  },
};

export const priorityHubLinks = {
  '/online-casinos/': '<p data-search-priority-links>To verify a site, start with the local rules: see how to <a href="/online-casinos/canada/#gambling-guide">check casino authorization by Canadian province</a>, <a href="/online-casinos/italy/#gambling-guide">verify an Italian ADM concession</a>, or <a href="/online-casinos/austria/#gambling-guide">check Austria’s online casino rules</a>. Compare <a href="/online-casinos/kazakhstan/#gambling-guide">Kazakhstan’s casino and sportsbook rules</a> and <a href="/online-casinos/vietnam/#gambling-guide">what VND payment options mean in Vietnam</a>.</p>',
  '/es/online-casinos/': '<p data-search-priority-links>En la <a href="/es/online-casinos/united-states/#gambling-guide">guía de casinos en línea y sorteos en Estados Unidos</a> explicamos cómo distinguir los productos y comprobar la autorización en cada estado.</p>',
};
