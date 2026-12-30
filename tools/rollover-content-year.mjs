// Update the year of evergreen page labels, not the dates of editorial work,
// historical events, operator offers, licenses, or asset versions.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const LOCALES = new Set(['de', 'es', 'it', 'pl', 'uk', 'pt', 'fr', 'hi', 'fi']);
const EVERGREEN = new Set(['index.html', 'brands', 'online-casinos', 'top-casinos', 'new-casinos', 'top-rated', 'payment-methods']);
const EXCLUDED = new Set(['.git', '.vercel', 'node_modules', 'tmp', 'tools', 'images', 'icons', 'scripts', 'styles', 'data', 'fonts']);
const META_FIELDS = new Set(['description', 'og:title', 'og:description', 'twitter:title', 'twitter:description']);
const COPYRIGHT_START_YEAR = '2026';
const RIGHTS = {
  en: 'All rights reserved.',
  de: 'Alle Rechte vorbehalten.',
  es: 'Reservados todos los derechos.',
  it: 'Tutti i diritti riservati.',
  pl: 'Wszelkie prawa zastrzeżone.',
  uk: 'Усі права захищено.',
  pt: 'Todos os direitos reservados.',
  fr: 'Tous droits réservés.',
  hi: 'सर्वाधिकार सुरक्षित।',
  fi: 'Kaikki oikeudet pidätetään.',
};

export function rollPageYear(html, file, from = '2026', to = '2027') {
  const parts = file.split('/');
  const locale = LOCALES.has(parts[0]) ? parts.shift() : 'en';
  const evergreen = EVERGREEN.has(parts[0]);
  // Match a year only, never a date, registration number, or cache-buster.
  const year = new RegExp(`(?<![\\d-])${from}(?![\\d-])`, 'g');
  const replaceYear = value => value.replace(year, to);
  let output = html;
  if (evergreen) {
    output = output.replace(/<title>([\s\S]*?)<\/title>/gi, (_, value) => '<title>' + replaceYear(value) + '</title>');
    output = output.replace(/<meta\b[^>]*>/gi, tag => {
      const key = tag.match(/\b(?:name|property)=["']([^"']+)["']/i)?.[1];
      if (!META_FIELDS.has(key)) return tag;
      return tag.replace(/(\bcontent=)(["'])([\s\S]*?)\2/i, (_, prefix, quote, value) => prefix + quote + replaceYear(value) + quote);
    });
    // Only the current annual homepage and review headings carry a year.
    output = output.replace(/(<h1\b[^>]*>)([^<]*)(<\/h1>)/gi,
      (_, open, value, close) => open + replaceYear(value) + close);
    output = output.replace(/(<script\b[^>]*type=["']application\/ld\+json["'][^>]*>)([\s\S]*?)(<\/script>)/gi,
      (whole, open, raw, close) => {
        const data = JSON.parse(raw);
        const replacements = new Map();
        for (const node of data['@graph'] || [data]) {
          const keys = node['@type'] === 'WebPage' ? ['name', 'description'] :
            node['@type'] === 'Article' && parts[0] === 'brands' ? ['headline', 'description'] : [];
          for (const key of keys) {
            if (typeof node[key] !== 'string') continue;
            const next = replaceYear(node[key]);
            if (next !== node[key]) {
              replacements.set(node[key], next);
              node[key] = next;
            }
          }
        }
        if (!replacements.size) return whole;
        // Keep the original JSON formatting and escaping wherever possible.
        // Only values identified above are eligible; dates and FAQ answers stay untouched.
        const changed = raw.replace(/("(?:name|headline|description)"\s*:\s*)("(?:\\.|[^"\\])*")/g,
          (match, prefix, quoted) => {
            const value = JSON.parse(quoted);
            return replacements.has(value) ? prefix + JSON.stringify(replacements.get(value)) : match;
          });
        if (JSON.stringify(JSON.parse(changed)) !== JSON.stringify(data)) {
          throw new Error(`Unexpected schema changes in ${file}`);
        }
        return open + changed + close;
      });
  }
  // Keep the first publication year and extend the copyright range in localized footers.
  output = output.replace(/(?<!\d)(\d{4})(?:\s*[-–]\s*(\d{4}))?(\s*)(?=SpinCresta\.com\b)/g,
    (match, start, end, spacing) => {
      if (end ? end !== from && end !== to : start !== from && start !== to) return match;
      const first = end ? start : COPYRIGHT_START_YEAR;
      return first + '–' + to + (spacing || ' ');
    });
  // A few older reviews lack the copyright paragraph in the standard footer.
  // Supply the same localized notice used on the corresponding homepage.
  return output.replace(/<footer class="footer">[\s\S]*?<\/footer>/g, footer => {
    if (/\d{4}(?:\s*[-–]\s*\d{4})?\s*SpinCresta\.com\b/.test(footer)) return footer;
    return footer.replace(/(<div class="container">)(\s*)(?=<p>)/,
      (_, opening, whitespace) => opening + whitespace + `<p>© ${COPYRIGHT_START_YEAR}–${to} SpinCresta.com. ${RIGHTS[locale]}</p>` + whitespace);
  });
}

function publicHtmlFiles(dir = '.') {
  const files = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith('.') || EXCLUDED.has(entry.name)) continue;
    const path = join(dir, entry.name);
    if (entry.isDirectory()) files.push(...publicHtmlFiles(path));
    else if (entry.name === 'index.html') files.push(path);
  }
  return files;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const apply = process.argv.includes('--apply');
  const check = process.argv.includes('--check');
  const from = process.argv.find(arg => arg.startsWith('--from='))?.split('=')[1] || '2026';
  const to = process.argv.find(arg => arg.startsWith('--to='))?.split('=')[1] || '2027';
  if (!/^\d{4}$/.test(from) || !/^\d{4}$/.test(to) || Number(to) !== Number(from) + 1) throw new Error('Supply consecutive four-digit years.');
  let changed = 0;
  const files = publicHtmlFiles();
  for (const file of files) {
    const old = readFileSync(file, 'utf8');
    const next = rollPageYear(old, file, from, to);
    if (old === next) continue;
    changed++;
    if (apply) writeFileSync(file, next);
  }
  console.log(`Editorial year ${from} → ${to}: ${files.length} pages checked, ${changed} ${apply ? 'updated' : 'pending'}.`);
  if (check && changed) process.exitCode = 1;
}
