// Editorial search summaries for the four recent U.S.-market reviews.
// Order: Aladdin’s Gold, Crypto Reels, All Star Slots, Lucky Red.
const slugs = ['aladdinsgold', 'cryptoreels', 'allstarslots', 'luckyred'];
const copy = {
  en: [
    'Aladdin’s Gold: compare the slots and table-game welcome bonuses, review the $75 crypto chip terms, and check deposit and withdrawal limits.',
    'Crypto Reels: read the terms of the 450% welcome bonus and the $75 crypto chip. Published Bitcoin withdrawals range from $50 to $5,001.',
    'All Star Slots: compare first-deposit bonus tiers, see which live tables are listed, and check withdrawal fees and the $5,001 weekly limit.',
    'Lucky Red: compare the first-deposit bonuses and the $75 crypto chip. Includes 50× wagering terms, eligible games, and the $5,001 weekly limit.',
  ],
  de: [
    'Aladdin’s Gold: Willkommensboni für Slots und Tischspiele im Vergleich, dazu die Bedingungen für 75 USD Spielguthaben und die Zahlungslimits.',
    'Crypto Reels: Bedingungen für den 450-%-Bonus und die 75 USD Gratisguthaben. Bitcoin-Auszahlungen sind laut Anbieter ab 50 und bis 5.001 USD möglich.',
    'All Star Slots: Bonusstufen zur ersten Einzahlung, Blackjack, Roulette und Baccarat live sowie Auszahlungsgebühren und Wochenlimit.',
    'Lucky Red: Zwei Boni zur ersten Einzahlung, 75 USD Gratisguthaben bei Einzahlung in Krypto und 50-facher Umsatz. Das Wochenlimit liegt bei 5.001 USD.',
  ],
  es: [
    'Aladdin’s Gold: compara los cupones para tragamonedas y mesas y consulta las condiciones de la ficha de 75 USD y los límites de pago.',
    'Crypto Reels: condiciones del bono del 450 % y de la ficha de 75 USD por depósito en cripto. Los retiros publicados en Bitcoin van de 50 a 5.001 USD.',
    'All Star Slots: compara los tramos del bono de primer depósito, los juegos en vivo y las comisiones y límites de retiro.',
    'Lucky Red: compara los bonos de primer depósito, la ficha de 75 USD por depósito en cripto, el requisito de apuesta de 50× y los límites de retiro.',
  ],
  it: [
    'Aladdin’s Gold: confronta i bonus per slot e giochi da tavolo e scopri le condizioni del gettone da 75 USD e i limiti dei pagamenti.',
    'Crypto Reels: condizioni del bonus del 450% e della fiche da 75 USD con deposito in cripto. I prelievi in Bitcoin vanno da 50 a 5.001 USD.',
    'All Star Slots: confronta le fasce del bonus sul primo deposito, i tavoli dal vivo, le commissioni e i limiti di prelievo.',
    'Lucky Red: confronta i bonus sul primo deposito e la fiche da 75 USD con deposito in cripto. Requisito di puntata: 50×. Limite settimanale: 5.001 USD.',
  ],
  pl: [
    'Aladdin’s Gold: porównaj kupony na automaty i gry stołowe. Sprawdź warunki żetonu o wartości 75 USD i limity wypłat.',
    'Crypto Reels: warunki bonusu 450% i żetonu o wartości 75 USD za wpłatę krypto. Opublikowany zakres wypłat w Bitcoinie to 50–5 001 USD.',
    'All Star Slots: sprawdź progi bonusu na pierwszą wpłatę, ofertę gier z krupierem na żywo oraz opłaty i limity wypłat.',
    'Lucky Red: porównaj bonusy na pierwszą wpłatę i warunki żetonu o wartości 75 USD. Wymóg obrotu to 50×, a tygodniowy limit wypłat to 5 001 USD.',
  ],
  uk: [
    'Aladdin’s Gold: порівняйте бонуси для слотів і настільних ігор, умови фішки на 75 доларів, способи депозиту та ліміти виплат.',
    'Crypto Reels: умови бонусу 450% і фішки на 75 доларів за криптодепозит. Опубліковані ліміти виплат у біткоїнах — від 50 до 5 001 долара.',
    'All Star Slots: рівні бонусу за перший депозит, ігри з живими дилерами, комісії та тижневий ліміт виплат.',
    'Lucky Red: два бонуси за перший депозит і фішка на 75 доларів за криптодепозит. Відіграш — 50×, тижневий ліміт виплат — 5 001 долар.',
  ],
  pt: [
    'Aladdin’s Gold: compara os cupões para slots e jogos de mesa. Consulta as condições da ficha de 75 USD e os limites de pagamento.',
    'Crypto Reels: condições do bónus de 450% e da ficha de 75 USD com depósito em cripto. Os levantamentos em Bitcoin vão de 50 a 5 001 USD.',
    'All Star Slots: compara os escalões do bónus de primeiro depósito, os jogos ao vivo e as comissões e limites de levantamento.',
    'Lucky Red: compara os bónus de primeiro depósito e as condições da ficha de 75 USD. O requisito de aposta é de 50× e o limite semanal é de 5 001 USD.',
  ],
  fr: [
    'Aladdin’s Gold : comparez les bonus pour machines à sous et jeux de table. Consultez les conditions du jeton de 75 USD et les limites de paiement.',
    'Crypto Reels : conditions du bonus de 450 % et du jeton de 75 USD après un dépôt en crypto. Retraits en Bitcoin : de 50 à 5 001 USD.',
    'All Star Slots : comparez les paliers du bonus de premier dépôt, les jeux avec croupier en direct et les frais et plafonds de retrait.',
    'Lucky Red : comparez les bonus de premier dépôt et le jeton de 75 USD. Volume de mises de 50× et plafond de retrait hebdomadaire de 5 001 USD.',
  ],
  hi: [
    'Aladdin’s Gold: स्लॉट और टेबल गेम के स्वागत बोनस, 75 USD की चिप की शर्तें, और जमा व निकासी की सीमाएँ देखें।',
    'Crypto Reels: 450% बोनस और क्रिप्टो जमा पर 75 USD की चिप की शर्तें। Bitcoin निकासी की प्रकाशित सीमा 50 से 5,001 USD है।',
    'All Star Slots: पहली जमा पर मिलने वाले बोनस के स्तर, लाइव टेबल, निकासी शुल्क और साप्ताहिक सीमा की तुलना करें।',
    'Lucky Red: पहली जमा के बोनस और 75 USD की चिप की तुलना करें। दाँव की शर्त 50× है और साप्ताहिक निकासी सीमा 5,001 USD है।',
  ],
  fi: [
    'Aladdin’s Gold: vertaa kolikko- ja pöytäpelien tervetuliaisbonuksia. Katso 75 dollarin pelimerkin ehdot sekä talletus- ja kotiutusrajat.',
    'Crypto Reels: 450 %:n tervetuliaisbonuksen ja 75 dollarin kryptopelimerkin ehdot. Bitcoin-kotiutukset ovat 50–5 001 dollaria.',
    'All Star Slots: vertaa ensitalletusbonuksen portaita ja livepelejä. Katso myös kotiutusmaksut ja viikoittainen kotiutusraja.',
    'Lucky Red: vertaa ensitalletusbonuksia ja 75 dollarin pelimerkin ehtoja. Kierrätysvaatimus on 50× ja viikoittainen kotiutusraja 5 001 dollaria.',
  ],
};

export function usReviewMetaDescription(slug, locale) {
  const description = copy[locale]?.[slugs.indexOf(slug)];
  if (!description) throw Error('Missing editorial review description: ' + slug + '/' + locale);
  return description;
}
