import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { SITE_ICON_SPRITE, siteIconMarkup } from '../scripts/site-icons.js';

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
// Both resources should be reachable in the original HTML, including on mobile.
const methodLinks = {
  en: ['Use our ', 'casino checklist', ' to compare terms and our ', 'country guides', ' to check local rules.'],
  de: ['Vergleiche die Konditionen mit unserer ', 'Casino-Checkliste', '. Die Regeln vor Ort findest du in unseren ', 'Länderübersichten', '.'],
  es: ['Compara las condiciones con nuestra ', 'lista de comprobación', ' y consulta las normas locales en las ', 'guías por país', '.'],
  it: ['Confronta le condizioni con la nostra ', 'lista di controllo', ' e verifica le norme locali nelle ', 'guide per paese', '.'],
  pl: ['Porównaj warunki, korzystając z ', 'listy kontrolnej', '. Lokalne przepisy znajdziesz w ', 'przewodnikach po krajach', '.'],
  uk: ['Перегляньте, ', 'як перевірити умови казино', ', а місцеві правила знайдіть у ', 'довідниках за країнами', '.'],
  pt: ['Compare as condições com a nossa ', 'lista de verificação', ' e consulte as regras locais nos ', 'guias por país', '.'],
  fr: ['Comparez les conditions avec notre ', 'liste de vérification', ' et consultez les règles locales dans nos ', 'guides par pays', '.'],
  hi: ['शर्तों की तुलना के लिए ', 'कैसीनो की जाँच सूची', ' देखें। स्थानीय नियमों के लिए ', 'अपने देश की गाइड', ' पढ़ें।'],
  fi: ['Vertaa ehtoja ', 'kasinon tarkistuslistan', ' avulla ja tutustu paikallisiin sääntöihin ', 'maakohtaisissa oppaissa', '.'],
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
  result = replaceOne(result,
    /<section class="home-showcase-section home-editorial-method"[^>]*>[\s\S]*?<\/section>/,
    section => section
      .replace(/<span>0([1-4])<\/span>(?=\s*<h3>)/g, (_, number) =>
        siteIconMarkup(methodIcons[Number(number) - 1], 'home-method-icon', 40))
      .replace(/(?<=href=")\/icons\/ui\/review-method\.svg(?:\?[^"#]*)?(?=#)/g, SITE_ICON_SPRITE),
    'editorial method section');
  const [before, checklist, between, guides, after] = methodLinks[locale].map(escapeHtml);
  result = replaceOne(result,
    /(<h2 id="editorial-method-title">[^<]*<\/h2><\/div>\s*<p>)[\s\S]*?(<\/p>)/,
    (_, open, close) => open + before + `<a href="${root}blog/how-to-choose-an-online-casino/">${checklist}</a>`
      + between + `<a href="${root}online-casinos/">${guides}</a>` + after + close, 'editorial resources');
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
