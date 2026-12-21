#!/usr/bin/env node

import fs from 'node:fs';
import path from 'node:path';
import { BRANDS } from '../scripts/brands.js';
import { socialSweepsCopy } from './social-sweeps-review-copy.mjs';
import { PINUP_COPY } from './pin-up-advertiser-copy.mjs';
import { PAMPAS_COPY } from './pampas-welcome-copy.mjs';
import { accountHeadline } from './betonwin-review-copy.mjs';
import { magneticHeadlines } from './magneticslots-review-copy.mjs';
import { kingmakerHeadlines } from './kingmaker-review-copy.mjs';
import betrepublicReview from './betrepublic-review-copy.mjs';
import { headlines as coldbetHeadlines } from './coldbet-review-copy.mjs';
import { headlines as britsinoHeadlines } from './britsino-review-copy.mjs';
import { duckyluckHeadlines } from './duckyluck-review-copy.mjs';
import { headlines as slotsAndCasinoHeadlines } from './slotsandcasino-review-copy.mjs';
import { headlines as jacksPayHeadlines } from './jackspay-review-copy.mjs';
import { localeCopy as luckyRedCopy } from './luckyred-review-copy.mjs';
import { allStarHeadline } from './allstarslots-review-copy.mjs';
import { manhattanCopy } from './manhattanslots-review-copy.mjs';
import { ripperHeadline } from './ripper-review-copy.mjs';
import { buzzluckCopy } from './buzzluck-review-copy.mjs';
import { highNoonCopy } from './highnooncasino-review-copy.mjs';
import { rollettoCopy } from './rolletto-review-copy.mjs';
import { luckywaveCopy } from './luckywave-review-copy.mjs';
import { cryptoReelsHeadline } from './cryptoreels-review-copy.mjs';
import { aladdinsGoldHeadline } from './aladdinsgold-review-copy.mjs';
import { clubWorldHeadline } from './clubworld-review-copy.mjs';
import { hadesbetCopy } from './hadesbet-review-copy.mjs';
import { mafiaCopy } from './mafia-review-copy.mjs';
import { goldenminaCopy } from './goldenmina-review-copy.mjs';
import { rioaceCopy } from './rioace-review-copy.mjs';
import { casinosoCopy } from './casinoso-review-copy.mjs';
import { tigrebetCopy } from './tigrebet-review-copy.mjs';
import { betflareCopy } from './betflare-review-copy.mjs';
import { casabetCopy } from './casabet-review-copy.mjs';
import { lollyspinsCopy } from './lollyspins-review-copy.mjs';
import { spinkoCopy } from './spinko-2-review-copy.mjs';

const ROOT = process.cwd();
const LOCALES = ['de', 'es', 'it', 'pl', 'uk', 'pt', 'fr', 'hi', 'fi'];
const FRAGA_AR_BONUS_TRANSLATIONS = {
  de: 'Willkommensbonus 860.000 ARS + 500 Freispiele',
  es: 'Bono de bienvenida de 860.000 ARS + 500 giros gratis',
  it: 'Bonus di benvenuto di 860.000 ARS + 500 giri gratuiti',
  pl: 'Bonus powitalny 860 000 ARS + 500 darmowych spinów',
  uk: 'Вітальний бонус 860 000 ARS + 500 безкоштовних обертань',
  pt: 'Bónus de boas-vindas de 860.000 ARS + 500 jogadas grátis',
  fr: 'Bonus de bienvenue de 860 000 ARS + 500 tours gratuits',
  hi: 'स्वागत बोनस 860,000 ARS + 500 मुफ़्त स्पिन',
  fi: 'Tervetuliaisbonus 860 000 ARS + 500 ilmaiskierrosta',
};
const OUTPUT_DIRECTORY = path.join(ROOT, 'scripts', 'brand-bonus-translations');
const GOLDPARI_BONUS = '100% First-Deposit Bonus + 30 Free Spins in Selected Markets';
const SILVERPLAY_BONUS = '300% up to EUR 2,500 + 250 Free Spins';
const CASINOVA_BONUS = 'Up to €2,000 + 350 Free Spins';
const GOLDENBET_UK_BONUS = '200 Free Spins + 20% Sports Cashback';
const GOLDENBET_AU_BONUS = 'A$100 Cash Gift + 300 Weekly Free Spins';
const BCGAME_BONUS = 'Up to $1,600 + 400 Free Spins';
const CASINOBOSSY_BONUS = 'Welcome Package up to EUR 2,500 + 250 Free Spins';
const WINOLOT_BONUS = '125% up to €1,000 + 200 Free Spins';
const FELICEBET_BONUS = 'Welcome Package up to €2,600 + 300 Free Spins';
const VIPERWIN_BONUS = '100% up to €500 + 200 Free Spins';
const VIPERWIN_BONUS_TRANSLATIONS = {
  de:'100 % bis zu 500 € + 200 Freispiele',
  es:'100 % hasta 500 € + 200 giros gratis',
  it:'100% fino a 500 € + 200 giri gratis',
  pl:'100% do 500 € + 200 darmowych spinów',
  uk:'100% до 500 € + 200 фріспінів',
  pt:'100% até 500 € + 200 jogadas grátis',
  fr:'100 % jusqu’à 500 € + 200 tours gratuits',
  hi:'€500 तक 100% + 200 मुफ़्त स्पिन',
  fi:'100 % enintään 500 € + 200 ilmaiskierrosta',
};
const BONUS_TRANSLATION_OVERRIDES = {
  de: { [GOLDPARI_BONUS]: '100 % Ersteinzahlungsbonus + 30 Freispiele in ausgewählten Märkten', [SILVERPLAY_BONUS]: '300 % bis zu 2.500 EUR + 250 Freispiele', [CASINOVA_BONUS]: 'Bis zu 2.000 € + 350 Freispiele', [GOLDENBET_UK_BONUS]: '200 Freispiele + 20 % Sportwetten-Cashback', [GOLDENBET_AU_BONUS]: 'A$100 Bargeldbonus + 300 Freispiele pro Woche', [BCGAME_BONUS]: 'Bis zu 1.600 $ + 400 Freispiele', [CASINOBOSSY_BONUS]: 'Willkommenspaket bis zu 2.500 EUR + 250 Freispiele', [WINOLOT_BONUS]: '125 % bis zu 1.000 € + 200 Freispiele', [FELICEBET_BONUS]: 'Willkommenspaket bis zu 2.600 € + 300 Freispiele' },
  es: { [GOLDPARI_BONUS]: 'Bono del 100 % en el primer depósito + 30 giros gratis en mercados seleccionados', [SILVERPLAY_BONUS]: '300 % hasta 2.500 EUR + 250 giros gratis', [CASINOVA_BONUS]: 'Hasta 2.000 € + 350 giros gratis', [GOLDENBET_UK_BONUS]: '200 giros gratis + 20 % de cashback deportivo', [GOLDENBET_AU_BONUS]: 'A$100 en efectivo + 300 giros gratis semanales', [BCGAME_BONUS]: 'Hasta 1.600 $ + 400 giros gratis', [CASINOBOSSY_BONUS]: 'Paquete de bienvenida de hasta 2.500 EUR + 250 giros gratis', [WINOLOT_BONUS]: '125 % hasta 1.000 € + 200 giros gratis', [FELICEBET_BONUS]: 'Paquete de bienvenida de hasta 2.600 € + 300 giros gratis' },
  it: { [GOLDPARI_BONUS]: 'Bonus del 100% sul primo deposito + 30 giri gratis nei mercati selezionati', [SILVERPLAY_BONUS]: '300% fino a 2.500 EUR + 250 giri gratuiti', [CASINOVA_BONUS]: 'Fino a 2.000 € + 350 giri gratis', [GOLDENBET_UK_BONUS]: '200 giri gratis + 20% cashback sportivo', [GOLDENBET_AU_BONUS]: 'A$100 in denaro + 300 giri gratis settimanali', [BCGAME_BONUS]: 'Fino a 1.600 $ + 400 giri gratis', [CASINOBOSSY_BONUS]: 'Pacchetto di benvenuto fino a 2.500 EUR + 250 giri gratis', [WINOLOT_BONUS]: '125% fino a 1.000 € + 200 giri gratis', [FELICEBET_BONUS]: 'Pacchetto di benvenuto fino a 2.600 € + 300 giri gratis' },
  pl: { [GOLDPARI_BONUS]: '100% bonusu od pierwszej wpłaty + 30 darmowych spinów na wybranych rynkach', [SILVERPLAY_BONUS]: '300% do 2 500 EUR + 250 darmowych spinów', [CASINOVA_BONUS]: 'Do 2 000 € + 350 darmowych spinów', [GOLDENBET_UK_BONUS]: '200 darmowych spinów + 20% cashbacku sportowego', [GOLDENBET_AU_BONUS]: 'A$100 bonusu gotówkowego + 300 darmowych spinów tygodniowo', [BCGAME_BONUS]: 'Do 1 600 $ + 400 darmowych spinów', [CASINOBOSSY_BONUS]: 'Pakiet powitalny do 2 500 EUR + 250 darmowych spinów', [WINOLOT_BONUS]: '125% do 1 000 € + 200 darmowych spinów', [FELICEBET_BONUS]: 'Pakiet powitalny do 2 600 € + 300 darmowych spinów' },
  uk: { [GOLDPARI_BONUS]: '100% бонус на перший депозит + 30 фріспінів на вибраних ринках', [SILVERPLAY_BONUS]: '300% до 2 500 EUR + 250 безкоштовних обертань', [CASINOVA_BONUS]: 'До 2 000 € + 350 фріспінів', [GOLDENBET_UK_BONUS]: '200 фріспінів + 20% кешбеку на спортивні ставки', [GOLDENBET_AU_BONUS]: 'A$100 грошового бонусу + 300 фріспінів щотижня', [BCGAME_BONUS]: 'До 1 600 $ + 400 фріспінів', [CASINOBOSSY_BONUS]: 'Вітальний пакет до 2 500 EUR + 250 фріспінів', [WINOLOT_BONUS]: '125% до 1 000 € + 200 фріспінів', [FELICEBET_BONUS]: 'Вітальний пакет до 2 600 € + 300 фріспінів' },
  pt: { [GOLDPARI_BONUS]: 'Bónus de 100% no primeiro depósito + 30 jogadas grátis em mercados selecionados', [SILVERPLAY_BONUS]: '300% até 2 500 EUR + 250 jogadas grátis', [CASINOVA_BONUS]: 'Até 2 000 € + 350 jogadas grátis', [GOLDENBET_UK_BONUS]: '200 jogadas grátis + 20% de cashback desportivo', [GOLDENBET_AU_BONUS]: 'A$100 em dinheiro + 300 jogadas grátis por semana', [BCGAME_BONUS]: 'Até 1 600 $ + 400 jogadas grátis', [CASINOBOSSY_BONUS]: 'Pacote de boas-vindas até 2 500 EUR + 250 jogadas grátis', [WINOLOT_BONUS]: '125% até 1 000 € + 200 jogadas grátis', [FELICEBET_BONUS]: 'Pacote de boas-vindas até 2 600 € + 300 jogadas grátis' },
  fr: { [GOLDPARI_BONUS]: 'Bonus de 100 % sur le premier dépôt + 30 tours gratuits dans certains marchés', [SILVERPLAY_BONUS]: '300 % jusqu’à 2 500 EUR + 250 tours gratuits', [CASINOVA_BONUS]: 'Jusqu’à 2 000 € + 350 tours gratuits', [GOLDENBET_UK_BONUS]: '200 tours gratuits + 20 % de cashback sportif', [GOLDENBET_AU_BONUS]: 'A$100 en espèces + 300 tours gratuits par semaine', [BCGAME_BONUS]: 'Jusqu’à 1 600 $ + 400 tours gratuits', [CASINOBOSSY_BONUS]: 'Pack de bienvenue jusqu’à 2 500 EUR + 250 tours gratuits', [WINOLOT_BONUS]: '125 % jusqu’à 1 000 € + 200 tours gratuits', [FELICEBET_BONUS]: 'Pack de bienvenue jusqu’à 2 600 € + 300 tours gratuits' },
  hi: { [GOLDPARI_BONUS]: 'चुनिंदा बाज़ारों में पहले जमा पर 100% बोनस + 30 फ्री स्पिन', [SILVERPLAY_BONUS]: '300% में 2,500 EUR तक + 250 मुफ़्त स्पिन', [CASINOVA_BONUS]: '€2,000 तक + 350 मुफ़्त स्पिन', [GOLDENBET_UK_BONUS]: '200 मुफ़्त स्पिन + 20% स्पोर्ट्स कैशबैक', [GOLDENBET_AU_BONUS]: 'A$100 नकद बोनस + हर सप्ताह 300 मुफ़्त स्पिन', [BCGAME_BONUS]: '1,600 $ तक + 400 मुफ़्त स्पिन', [CASINOBOSSY_BONUS]: '2,500 EUR तक का वेलकम पैकेज + 250 मुफ़्त स्पिन', [WINOLOT_BONUS]: '€1,000 तक 125% + 200 फ्री स्पिन', [FELICEBET_BONUS]: '€2,600 तक का वेलकम पैकेज + 300 मुफ़्त स्पिन' },
  fi: { [GOLDPARI_BONUS]: '100 % ensitalletusbonus + 30 ilmaiskierrosta valituilla markkinoilla', [SILVERPLAY_BONUS]: '300 % enintään 2 500 EUR + 250 ilmaiskierrosta', [CASINOVA_BONUS]: 'Enintään 2 000 € + 350 ilmaiskierrosta', [GOLDENBET_UK_BONUS]: '200 ilmaiskierrosta + 20 % cashback urheiluvedoista', [GOLDENBET_AU_BONUS]: 'A$100 käteisbonus + 300 ilmaiskierrosta viikossa', [BCGAME_BONUS]: 'Jopa 1 600 $ + 400 ilmaiskierrosta', [CASINOBOSSY_BONUS]: 'Tervetuliaispaketti enintään 2 500 EUR + 250 ilmaiskierrosta', [WINOLOT_BONUS]: '125 % enintään 1 000 € + 200 ilmaiskierrosta', [FELICEBET_BONUS]: 'Tervetuliaispaketti enintään 2 600 € + 300 ilmaiskierrosta' },
};
// Keep the manually reviewed Vegas Now terminology when regenerating maps.
const PINUP_BONUS = BRANDS.find(brand => brand.name === 'Pin-Up').bonus;
for (const locale of LOCALES) BONUS_TRANSLATION_OVERRIDES[locale][PINUP_BONUS] = PINUP_COPY[locale].short;
const PAMPAS_BONUS = BRANDS.find(brand => brand.name === 'Pampas').bonus;
for (const locale of LOCALES) BONUS_TRANSLATION_OVERRIDES[locale][accountHeadline.en] = accountHeadline[locale];
for (const locale of LOCALES) BONUS_TRANSLATION_OVERRIDES[locale][magneticHeadlines.en] = magneticHeadlines[locale];
for (const locale of LOCALES) BONUS_TRANSLATION_OVERRIDES[locale][kingmakerHeadlines.en] = kingmakerHeadlines[locale];
for (const locale of LOCALES) BONUS_TRANSLATION_OVERRIDES[locale][betrepublicReview.en[2]] = betrepublicReview[locale][2];
for (const locale of LOCALES) BONUS_TRANSLATION_OVERRIDES[locale][coldbetHeadlines.en] = coldbetHeadlines[locale];
for (const locale of LOCALES) BONUS_TRANSLATION_OVERRIDES[locale][britsinoHeadlines.en] = britsinoHeadlines[locale];
for (const locale of LOCALES) BONUS_TRANSLATION_OVERRIDES[locale][duckyluckHeadlines.en] = duckyluckHeadlines[locale];
for (const locale of LOCALES) BONUS_TRANSLATION_OVERRIDES[locale][slotsAndCasinoHeadlines.en] = slotsAndCasinoHeadlines[locale];
for (const locale of LOCALES) BONUS_TRANSLATION_OVERRIDES[locale][jacksPayHeadlines.en] = jacksPayHeadlines[locale];
const luckyRedBonus = locale => luckyRedCopy[locale][0].split('|')[2];
for (const locale of LOCALES) BONUS_TRANSLATION_OVERRIDES[locale][luckyRedBonus('en')] = luckyRedBonus(locale);
for (const locale of LOCALES) BONUS_TRANSLATION_OVERRIDES[locale][allStarHeadline('en')] = allStarHeadline(locale);
for (const locale of LOCALES) BONUS_TRANSLATION_OVERRIDES[locale][manhattanCopy.en[0][3]] = manhattanCopy[locale][0][3];
for (const locale of LOCALES) BONUS_TRANSLATION_OVERRIDES[locale][ripperHeadline.en] = ripperHeadline[locale];
for (const locale of LOCALES) BONUS_TRANSLATION_OVERRIDES[locale][buzzluckCopy.en[0][3]] = buzzluckCopy[locale][0][3];
for (const locale of LOCALES) BONUS_TRANSLATION_OVERRIDES[locale][highNoonCopy.en[0][3]] = highNoonCopy[locale][0][3];
for (const locale of LOCALES) BONUS_TRANSLATION_OVERRIDES[locale][rollettoCopy.en.headline] = rollettoCopy[locale].headline;
for (const locale of LOCALES) BONUS_TRANSLATION_OVERRIDES[locale][luckywaveCopy.en[0][3]] = luckywaveCopy[locale][0][3];
for (const locale of LOCALES) BONUS_TRANSLATION_OVERRIDES[locale][cryptoReelsHeadline('en')] = cryptoReelsHeadline(locale);
for (const locale of LOCALES) BONUS_TRANSLATION_OVERRIDES[locale][clubWorldHeadline('en')] = clubWorldHeadline(locale);
for (const locale of LOCALES) BONUS_TRANSLATION_OVERRIDES[locale][hadesbetCopy.en.bonus] = hadesbetCopy[locale].bonus;
for (const locale of LOCALES) BONUS_TRANSLATION_OVERRIDES[locale][mafiaCopy.en.bonus] = mafiaCopy[locale].bonus;
for (const locale of LOCALES) BONUS_TRANSLATION_OVERRIDES[locale][goldenminaCopy.en.bonus] = goldenminaCopy[locale].bonus;
for (const locale of LOCALES) BONUS_TRANSLATION_OVERRIDES[locale][rioaceCopy.en.bonus] = rioaceCopy[locale].bonus;
for (const locale of LOCALES) BONUS_TRANSLATION_OVERRIDES[locale][casinosoCopy.en.bonus] = casinosoCopy[locale].bonus;
for (const locale of LOCALES) BONUS_TRANSLATION_OVERRIDES[locale][tigrebetCopy.en.bonus] = tigrebetCopy[locale].bonus;
for (const locale of LOCALES) BONUS_TRANSLATION_OVERRIDES[locale][betflareCopy.en.bonus] = betflareCopy[locale].bonus;
for (const locale of LOCALES) BONUS_TRANSLATION_OVERRIDES[locale][casabetCopy.en.bonus] = casabetCopy[locale].bonus;
for (const locale of LOCALES) BONUS_TRANSLATION_OVERRIDES[locale][lollyspinsCopy.en.bonus] = lollyspinsCopy[locale].bonus;
for (const locale of LOCALES) BONUS_TRANSLATION_OVERRIDES[locale][spinkoCopy.en.bonus] = spinkoCopy[locale].bonus;
for (const locale of LOCALES) BONUS_TRANSLATION_OVERRIDES[locale][socialSweepsCopy.en.bonus] = socialSweepsCopy[locale].bonus;
for (const locale of LOCALES) BONUS_TRANSLATION_OVERRIDES[locale][PAMPAS_BONUS] = PAMPAS_COPY[locale].short;
BONUS_TRANSLATION_OVERRIDES.uk['Up to 8,000 €/$ + 500 free spins'] = 'До 8 000 €/$ + 500 фриспінів';
const decodeHtml = value =>
  value
    .replace(/&euro;/gi, '€')
    .replace(/&pound;/gi, '£')
    .replace(/&dollar;/gi, '$')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&apos;|&#39;/gi, "'")
    .replace(/&nbsp;/gi, ' ')
    .replace(/&#x([0-9a-f]+);/gi, (_, code) => String.fromCodePoint(Number.parseInt(code, 16)))
    .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code)))
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const readBonusRows = locale => {
  const file = path.join(ROOT, locale, 'casinos-and-betting', 'index.html');
  const html = fs.readFileSync(file, 'utf8');
  return [...html.matchAll(/<article class="casino-list-row"[\s\S]*?<\/article>/g)].map(match => {
    const href = match[0].match(/href="(?:\/[a-z]{2})?\/brands\/([^"/]+)\/?"/)?.[1] || '';
    const paragraphs = [...match[0].matchAll(/<p class="casino-bonus">([\s\S]*?)<\/p>/g)];
    return {
      slug: href,
      bonus: paragraphs.length < 2 ? '' : decodeHtml(paragraphs[1][1].replace(/<strong>[\s\S]*?<\/strong>/, '')),
    };
  });
};

const writeDirectoryBonus = (locale, slug, bonus) => {
  const file = path.join(ROOT, locale, 'casinos-and-betting', 'index.html');
  const html = fs.readFileSync(file, 'utf8');
  const reviewUrl = `/${locale ? `${locale}/` : ''}brands/${slug}/`;
  let found = false;
  const updated = html.replace(
    /<article class="casino-list-row"[\s\S]*?<\/article>/g,
    row => {
      if (!row.includes(`data-brand-slug="${slug}"`) && !row.includes(`href="${reviewUrl}"`)) return row;
      found = true;
      let index = 0;
      return row.replace(
        /(<p class="casino-bonus">\s*<strong>[^<]+<\/strong>)(\s*)([\s\S]*?)(\s*<\/p>)/g,
        (paragraph, start, space, current, end) => {
          const value = index === 1 ? bonus : null;
          index += 1;
          return value === null || value === current ? paragraph : `${start}${space || ' '}${value}${end}`;
        },
      );
    },
  );

  if (!found) {
    throw new Error(`${locale || 'en'}: could not find the ${slug} directory row`);
  }

  if (updated !== html) fs.writeFileSync(file, updated);
};

const english = readBonusRows('');
const sourceBySlug = new Map(
  BRANDS.map(brand => {
    const slug = brand.urlDetail
      ?.replace(/^\/?brands\//, '')
      .replace(/\.html$/, '')
      .replace(/^\/+|\/+$/g, '');
    return [slug, brand.bonus?.replace(/\s+/g, ' ').trim()];
  }),
);

fs.mkdirSync(OUTPUT_DIRECTORY, { recursive: true });
const fragaArBonus = sourceBySlug.get('fraga-ar');
writeDirectoryBonus('', 'fraga-ar', fragaArBonus);
writeDirectoryBonus('', 'silverplay', SILVERPLAY_BONUS);
writeDirectoryBonus('', 'casinova', CASINOVA_BONUS);
writeDirectoryBonus('', 'winolot', WINOLOT_BONUS);
writeDirectoryBonus('', 'felicebet', FELICEBET_BONUS);
writeDirectoryBonus('', 'viperwin', VIPERWIN_BONUS);
// VikingLuck has the same verified headline; reuse the existing translations.
writeDirectoryBonus('', 'vikingluck', VIPERWIN_BONUS);
writeDirectoryBonus('', 'casinado', VIPERWIN_BONUS);
writeDirectoryBonus('', 'duckyluck', duckyluckHeadlines.en);
writeDirectoryBonus('', 'slotsandcasino', slotsAndCasinoHeadlines.en);
writeDirectoryBonus('', 'luckyred', luckyRedBonus('en'));
writeDirectoryBonus('', 'allstarslots', allStarHeadline('en'));
writeDirectoryBonus('', 'ripper', ripperHeadline.en);
writeDirectoryBonus('', 'rolletto', rollettoCopy.en.headline);
writeDirectoryBonus('', 'cryptoreels', cryptoReelsHeadline('en'));
writeDirectoryBonus('', 'aladdinsgold', aladdinsGoldHeadline('en'));

for (const locale of LOCALES) {
  const rows = readBonusRows(locale);
  if (rows.length !== english.length) {
    throw new Error(`${locale}: expected ${english.length} catalog rows, found ${rows.length}`);
  }

  const entries = rows
    .map(row => [sourceBySlug.get(row.slug), row.bonus])
    .filter(([source, translated]) => source && translated);
  const output = { ...Object.fromEntries(entries), ...BONUS_TRANSLATION_OVERRIDES[locale], [VIPERWIN_BONUS]: VIPERWIN_BONUS_TRANSLATIONS[locale], [fragaArBonus]: FRAGA_AR_BONUS_TRANSLATIONS[locale], [aladdinsGoldHeadline('en')]: aladdinsGoldHeadline(locale) };
  const banner = '// Generated by tools/sync-brand-bonus-translations.mjs. Do not edit manually.\n';
  const source = `${banner}export default ${JSON.stringify(output, null, 2)};\n`;
  fs.writeFileSync(path.join(OUTPUT_DIRECTORY, `${locale}.js`), source);
  writeDirectoryBonus(locale, 'fraga-ar', FRAGA_AR_BONUS_TRANSLATIONS[locale]);
  writeDirectoryBonus(locale, 'silverplay', BONUS_TRANSLATION_OVERRIDES[locale][SILVERPLAY_BONUS]);
  writeDirectoryBonus(locale, 'casinova', BONUS_TRANSLATION_OVERRIDES[locale][CASINOVA_BONUS]);
  writeDirectoryBonus(locale, 'winolot', BONUS_TRANSLATION_OVERRIDES[locale][WINOLOT_BONUS]);
  writeDirectoryBonus(locale, 'felicebet', BONUS_TRANSLATION_OVERRIDES[locale][FELICEBET_BONUS]);
  writeDirectoryBonus(locale, 'viperwin', VIPERWIN_BONUS_TRANSLATIONS[locale]);
  writeDirectoryBonus(locale, 'vikingluck', VIPERWIN_BONUS_TRANSLATIONS[locale]);
  writeDirectoryBonus(locale, 'casinado', VIPERWIN_BONUS_TRANSLATIONS[locale]);
  writeDirectoryBonus(locale, 'duckyluck', duckyluckHeadlines[locale]);
  writeDirectoryBonus(locale, 'slotsandcasino', slotsAndCasinoHeadlines[locale]);
  writeDirectoryBonus(locale, 'luckyred', luckyRedBonus(locale));
  writeDirectoryBonus(locale, 'allstarslots', allStarHeadline(locale));
  writeDirectoryBonus(locale, 'ripper', ripperHeadline[locale]);
  writeDirectoryBonus(locale, 'rolletto', rollettoCopy[locale].headline);
  writeDirectoryBonus(locale, 'cryptoreels', cryptoReelsHeadline(locale));
  writeDirectoryBonus(locale, 'aladdinsgold', aladdinsGoldHeadline(locale));
}

console.log(`Brand bonus translations synced into ${LOCALES.length} locale-specific files.`);
