import fs from 'node:fs';
import path from 'node:path';
import { BRANDS } from '../scripts/brands.js';
import { COUNTRIES } from '../scripts/countries.js';
import { syncCountryHeader } from './sync-country-header.mjs';
import { syncCountryHubLinks } from './country-hub-links.mjs';
import { syncTopCasinoMarkets } from './top-casino-markets.mjs';
import { renderCountryCloudRows } from './country-cloud-rows.mjs';
import { syncHomeLanguageSwitcher } from './sync-home-language-switcher.mjs';
import { placeCountryReviewLinks } from './country-review-links.mjs';

const root = process.cwd();
const countryHeaderOnly = process.argv.includes('--country-header-only');
const topCasinosOnly = process.argv.includes('--top-casinos-only');
const countryReviewOrderArg = process.argv.find(arg => arg.startsWith('--country-review-order-only='));
const countryReviewOrderOnly = Boolean(countryReviewOrderArg);
const orderBrands = countryReviewOrderArg?.split('=')[1].split(',').map(slug => {
  const brand = BRANDS.find(entry => entry.urlDetail === `brands/${slug}.html`);
  if (!brand) throw Error(`Unknown brand: ${slug}`);
  return brand;
});
const orderMarkets = new Set(orderBrands?.flatMap(brand => brand.countries || []));
const check = process.argv.includes('--check');
const brandSlug = process.argv.find(arg => arg.startsWith('--brand='))?.slice('--brand='.length);
const onlyBrand = brandSlug && BRANDS.find(brand => brand.urlDetail === `brands/${brandSlug}.html`);
if (brandSlug && !onlyBrand) throw new Error(`Unknown brand: ${brandSlug}`);
const locales = ['en', 'de', 'es', 'it', 'pl', 'uk', 'pt', 'fr', 'hi', 'fi'];
const labels = {
  en: 'Browse casino reviews', de: 'Casino-Bewertungen ansehen', es: 'Ver reseñas de casinos',
  it: 'Consulta le recensioni dei casinò', pl: 'Przeglądaj recenzje kasyn', uk: 'Переглянути огляди казино',
  pt: 'Ver análises de casinos', fr: 'Consulter les avis sur les casinos', hi: 'कैसीनो समीक्षाएँ देखें', fi: 'Tutustu kasinoarvosteluihin',
};
const escape = text => String(text).replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const walk = dir => fs.readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
  if (entry.name.startsWith('.') || ['node_modules', 'tmp', 'tools'].includes(entry.name)) return [];
  const file = path.join(dir, entry.name);
  return entry.isDirectory() ? walk(file) : entry.name === 'index.html' ? [file] : [];
});
const pages = new Map(walk(root).map(file => [
  '/' + path.relative(root, file).replace(/index\.html$/, ''), { file, html: fs.readFileSync(file, 'utf8') },
]));
const indexable = url => pages.has(url) && !/<meta\b[^>]*name=["']robots["'][^>]*content=["'][^"']*noindex/i.test(pages.get(url).html);
const countryLinks = (locale, prefix, rankings = false) => {
  const names = new Intl.DisplayNames([locale], { type: 'region' });
  return COUNTRIES.filter(country => indexable(`${prefix}online-casinos/${country.slug}/`)).map(country => {
    const code = country.code.toUpperCase() === 'UK' ? 'GB' : country.code.toUpperCase();
    const name = escape(locale === 'en' ? country.name : names.of(code));
    const short = country.shortLabels?.[locale];
    const accessibleName = short ? ` aria-label="${escape(short)} — ${name}"` : '';
    const picker = rankings ? ` data-top-casino-country="${country.slug}"` : '';
    return `<a class="country-link" href="${prefix}online-casinos/${country.slug}/"${picker}${accessibleName}><img class="flag" src="/icons/${country.slug}-flag-icon.svg" alt="" loading="lazy" decoding="async"><span>${short ? escape(short) : name}</span></a>`;
  }).join('\n');
};
let updated = 0;
for (const [url, page] of pages) {
  const locale = locales.find(lang => lang !== 'en' && url.startsWith(`/${lang}/`)) || 'en';
  const prefix = locale === 'en' ? '/' : `/${locale}/`;
  const country = COUNTRIES.find(c => url === `${prefix}online-casinos/${c.slug}/`);
  if (topCasinosOnly && url !== `${prefix}top-casinos/`) continue;
  if (countryReviewOrderOnly && !orderMarkets.has(country?.code.toUpperCase())) continue;
  if (onlyBrand && (!country || (!onlyBrand.countries?.includes(country.code.toUpperCase()) &&
    !page.html.includes(`href="${prefix}brands/${brandSlug}/"`)))) continue;
  let html = countryReviewOrderOnly || onlyBrand ? page.html : syncCountryHeader(page.html, prefix);
  if (!countryHeaderOnly && url === prefix) html = syncHomeLanguageSwitcher(html, locale);
  // Home and country hubs expose the complete directory before JS executes.
  if (!countryHeaderOnly && url === `${prefix}top-casinos/`) {
    html = syncTopCasinoMarkets(html, locale, countryLinks(locale, prefix, true));
  } else if (!countryHeaderOnly && url === `${prefix}online-casinos/` && html.includes('data-country-hub-grid')) {
    html = syncCountryHubLinks(html, locale, indexable);
  } else if (!countryHeaderOnly && (url === prefix || url === `${prefix}online-casinos/`)) {
    const links = countryLinks(locale, prefix);
    if (url === prefix) {
      html = html.replace(/(<div class="countries-cloud">)[\s\S]*?(<\/div>(?=\s*<\/nav>))/, (_, open, close) =>
        open + '\n' + renderCountryCloudRows(links) + '\n          ' + close);
    } else {
      html = html.replace(/(<div class="countries-cloud">)[\s\S]*?(<\/div>)/, `$1\n${links}\n$2`);
    }
  }
  if (!countryHeaderOnly && country && html.includes('id="brand-cards"')) {
    const seen = new Set();
    const brands = BRANDS.filter(b => b.hasDetailPage && b.countries?.includes(country.code.toUpperCase()))
      .sort((a, b) => (a.countryPagePriority || 999) - (b.countryPagePriority || 999) || a.name.localeCompare(b.name, locale))
      .flatMap(b => {
        const href = prefix + b.urlDetail.replace(/^\//, '').replace(/\.html$/, '/');
        if (!indexable(href) || seen.has(href)) return [];
        seen.add(href);
        return [`<a href="${href}">${escape(b.name)}</a>`];
      });
    const start = '<!-- crawlable-reviews:start -->';
    const end = '<!-- crawlable-reviews:end -->';
    const current = html.match(/<!-- crawlable-reviews:start -->[\s\S]*?<!-- crawlable-reviews:end -->/)?.[0];
    if (countryReviewOrderOnly) {
      if (!current) continue;
      const existing = current.match(/^<a href="[^"]+">.*<\/a>$/gm) || [];
      const present = new Set(existing.map(row => row.match(/^<a href="([^"]+)"/)[1]));
      const selected = new Set(orderBrands.map(b => prefix + b.urlDetail.replace(/\.html$/, '/')).filter(url => present.has(url)));
      const ordered = placeCountryReviewLinks(existing, brands, selected);
      if (ordered.length !== existing.length) throw Error(`Unexpected review links on ${url}`);
      let index = 0;
      const reordered = current.replace(/^<a href="[^"]+">.*<\/a>$/gm, () => ordered[index++]);
      if (current !== reordered) {
        if (!check) fs.writeFileSync(page.file, page.html.replace(current, () => reordered));
        updated++;
      }
      continue;
    }
    if (onlyBrand && current) {
      const href = `${prefix}brands/${brandSlug}/`;
      const link = brands.find(row => row.includes(`href="${href}"`));
      const existing = current.includes(`href="${href}"`);
      if (link) {
        if (existing) {
          const renamed = current.split('\n').map(row =>
            row.startsWith(`<a href="${href}">`) ? link : row
          ).join('\n');
          html = html.replace(current, renamed);
        } else {
          const count = [...current.matchAll(/<a\b/g)].length + 1;
          const rows = current.match(/^<a href="[^"]+">.*<\/a>$/gm) || [];
          const ordered = placeCountryReviewLinks(rows, brands, new Set([href]));
          const next = current.replace(/<span>\(\d+\)<\/span>/, `<span>(${count})</span>`)
            .replace(/(<nav\b[^>]*>)[\s\S]*?(<\/nav>)/, (_, a, b) => a + '\n' + ordered.join('\n') + '\n' + b);
          html = html.replace(current, () => next);
        }
      } else if (existing) {
        const reduced = current.split('\n').filter(row => !row.startsWith(`<a href="${href}">`)).join('\n');
        const count = [...reduced.matchAll(/<a\b/g)].length;
        html = html.replace(current, () => count ? reduced.replace(/<span>\(\d+\)<\/span>/, `<span>(${count})</span>`) : '');
      }
      if (html !== page.html) { if (!check) fs.writeFileSync(page.file, html); updated++; }
      continue;
    }
    html = html.replace(/\n?<!-- crawlable-reviews:start -->[\s\S]*?<!-- crawlable-reviews:end -->/g, '');
    if (brands.length) {
      const ordered = placeCountryReviewLinks(current?.match(/^<a href="[^"]+">.*<\/a>$/gm) || [], brands);
      const directory = `\n${start}\n<details class="country-review-directory"><summary>${labels[locale]} <span>(${ordered.length})</span></summary><nav aria-label="${labels[locale]}">\n${ordered.join('\n')}\n</nav></details>\n${end}`;
      html = html.replace(/(<div class="load-more-wrapper">[\s\S]*?<\/div>)/, `$1${directory}`);
    }
  }
  if (html !== page.html) { if (!check) fs.writeFileSync(page.file, html); updated++; }
}
console.log(check ? `Crawlable navigation: ${updated} pending.` : `Updated crawlable navigation on ${updated} pages.`);
if (check && updated) process.exitCode = 1;
