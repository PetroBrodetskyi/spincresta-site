import { getBrandDetailSlug } from '../scripts/featured-brands.js';

// These are editorial collections, not a launch-date feed or a list of
// newly updated reviews. Use the same flags as the interactive card grids.
export const collectionGrids = {
  'new-casinos': ['brand-cards', 'isNew'],
  'top-rated': ['top-rated-cards', 'isTopRated'],
  'exclusive-offers': ['exclusive-cards', 'isExclusive'],
};

const headings = {
  en: ['New Online Casinos', 'What to Check at a New Casino'],
  de: ['Neue Online-Casinos', 'Worauf es bei neuen Casinos ankommt'],
  es: ['Nuevos casinos en línea', 'Qué revisar en un casino nuevo'],
  fi: ['Uudet nettikasinot', 'Mitä uudesta nettikasinosta kannattaa tarkistaa?'],
  fr: ['Nouveaux casinos en ligne', 'Que vérifier avant de choisir un nouveau casino ?'],
  hi: ['नए ऑनलाइन कैसीनो', 'नया कैसीनो चुनने से पहले क्या जाँचें?'],
  it: ['Nuovi casinò online', 'Cosa verificare in un nuovo casinò'],
  pl: ['Nowe kasyna online', 'Co sprawdzić w nowym kasynie?'],
  pt: ['Novos casinos online', 'O que verificar num casino novo'],
  uk: ['Нові онлайн-казино', 'Що перевірити в новому казино'],
};

export function syncCollection(html, lang, route, brands, sitemap) {
  const [id, flag] = collectionGrids[route];
  const base = (lang === 'en' ? '/' : '/' + lang + '/') + 'brands/';
  const used = new Set();
  const links = [];
  for (const brand of brands) {
    if (!brand[flag] || !brand.hasDetailPage || brand.reviewComingSoon || brand.notRecommended || brand.temporarilyUnavailable) continue;
    const slug = getBrandDetailSlug(brand);
    if (!slug || !/^[\w-]+$/.test(slug)) continue;
    const href = base + slug + '/';
    if (used.has(href) || !sitemap.has('https://spincresta.com' + href)) continue;
    used.add(href);
    const label = brand.name.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
    links.push('<li><a href="'+href+'">'+label+'</a></li>');
  }
  // Only replace the managed static fallback, never authored cards. The
  // normal card renderer replaces the grid contents when JS is available.
  const grid = new RegExp('(<div class="casino-grid" id="' + id + '">)\\s*(?:<ul class="collection-review-links">[\\s\\S]*?</ul>\\s*)?(</div>)');
  if (!grid.test(html)) throw Error('Missing or unmanaged grid: '+lang+'/'+route);
  html = html.replace(grid, (_, start, end) => start + (links.length ? '<ul class="collection-review-links">'+links.join('')+'</ul>' : '') + end);
  if (route === 'new-casinos') {
    const [title, criteria] = headings[lang];
    html = html.replace(/<h1>[^<]+<\/h1>/, '<h1>'+title+'</h1>')
      .replace(/(<h2 id="editorial-cards-title">)[^<]+(<\/h2>)/, (_, a, b) => a+criteria+b);
  }
  return html;
}
