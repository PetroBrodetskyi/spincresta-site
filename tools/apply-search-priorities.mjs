import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { priorityHubLinks, searchPriority } from './search-priority-copy.mjs';
import { mafiaCopy, mafiaSearch } from './mafia-review-copy.mjs';
import { australiaPage } from './sync-search-discovery.mjs';
import { syncRegulatoryGuide } from './country-regulatory-guides.mjs';

const escape = text => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const plain = html => html.replace(/<[^>]*>/g, '').replace(/&amp;/g, '&').replace(/&nbsp;/g, ' ').trim();
const meta = (html, field, value) => html.replace(/<meta\b[^>]*>/gi, tag =>
  new RegExp(`\\s(?:name|property)=["']${field}["']`, 'i').test(tag)
    ? tag.replace(/(\bcontent=)(["'])(.*?)\2/i, (_, a, quote) => a + quote + escape(value) + quote) : tag,
);
const headingsAndParagraphs = /(<h3\b[^>]*>)([\s\S]*?)(<\/h3>\s*<p\b[^>]*>)[\s\S]*?(<\/p>)/gi;
const isMafia = /^\/(?:[a-z]{2}\/)?brands\/mafia\/$/;

export function applySearchPriority(html, route) {
  const au = route.match(/^\/(?:([a-z]{2})\/)?online-casinos\/australia\/$/);
  if (au) return australiaPage(html, au[1] || 'en');
  const regulated = route.match(/^\/(?:([a-z]{2})\/)?online-casinos\/(russia|romania|slovakia)\/$/);
  if (regulated) return syncRegulatoryGuide(html, regulated[1] || 'en', {slug:regulated[2]});
  const mafiaLocale = isMafia.test(route) ? route.match(/^\/([a-z]{2})\//)?.[1] || 'en' : '';
  const mafiaMeta = mafiaSearch[mafiaLocale];
  const entry = searchPriority[route] || (mafiaMeta && { title: mafiaCopy[mafiaLocale].title, description: mafiaMeta[0] });
  const hub = priorityHubLinks[route];
  if (!entry && !hub) return html;
  if (hub) {
    const target = /(<div class="country-hub-prose">)(?:<p data-search-priority-links>[\s\S]*?<\/p>)?/;
    if (!target.test(html)) throw Error(`Missing guide hub markup: ${route}`);
    return html.replace(target, (_, marker) => marker + hub);
  }

  const { title, description, h1, cards = {}, faq = {} } = entry;
  if (!title || [...description].length < 25 || [...description].length > 160) throw Error(`Invalid search metadata: ${route}`);
  html = html.replace(/<title>[\s\S]*?<\/title>/i, () => `<title>${escape(title)}</title>`);
  for (const key of ['description', 'og:description', 'twitter:description']) html = meta(html, key, description);
  for (const key of ['og:title', 'twitter:title']) html = meta(html, key, title);
  if (h1) html = html.replace(/(<h1\b[^>]*>)[\s\S]*?(<\/h1>)/i, (_, before, after) => before + escape(h1) + after);
  if (route === '/online-casinos/italy/' || route === '/online-casinos/austria/') {
    // Drop old hard-coded affiliate cards, including out-of-market terms. The
    // existing client grid uses the brand registry; the HTML review directory stays.
    const marker = /(<div class="casino-grid" id="brand-cards">)[\s\S]*?(<\/div>\s*<div class="load-more-wrapper">)/;
    if (!marker.test(html) || !html.includes('<!-- crawlable-reviews:start -->')) throw Error(`Missing country directory: ${route}`);
    html = html.replace(marker, (_, before, after) => before + '\n          ' + after);
  }

  const originalHeading = new Map(Object.entries({ ...cards, ...faq }).flatMap(([old, update]) => [
    [plain(old), update], [update[0], update],
  ]));
  for (const [alias, old] of Object.entries(entry.faqAliases || {})) originalHeading.set(plain(alias), faq[old]);
  const covered = new Set();
  html = html.replace(headingsAndParagraphs, (original, open, current, separator, close) => {
    const update = originalHeading.get(plain(current));
    if (!update) return original;
    covered.add(update[0]);
    return open + escape(update[0]) + separator + (Object.values(faq).includes(update) ? escape(update[1]) : update[1]) + close;
  });
  for (const [heading] of Object.values({ ...cards, ...faq })) {
    if (!covered.has(heading)) throw Error(`Missing section for ${route}: ${heading}`);
  }
  const faqByName = new Map(Object.entries(faq).flatMap(([old, update]) => [[old, update], [update[0], update]]));
  for (const [alias, old] of Object.entries(entry.faqAliases || {})) faqByName.set(alias, faq[old]);
  const coveredSchema = new Set();
  html = html.replace(/(<script\b[^>]*type=["']application\/ld\+json["'][^>]*>)([\s\S]*?)(<\/script>)/gi, (original, start, body, end) => {
    const data = JSON.parse(body);
    let updated = false;
    for (const node of data['@graph'] || [data]) {
      if (['WebPage','ProfilePage'].includes(node['@type'])) {
        updated ||= node.name !== title || node.description !== description;
        Object.assign(node, { name: title, description });
      } else if (node['@type'] === 'BreadcrumbList' && h1) {
        const page = node.itemListElement.at(-1);
        if (page?.item === 'https://spincresta.com' + route && page.name !== h1) {
          page.name = h1;
          updated = true;
        }
      } else if (node['@type'] === 'Article' && node.description) {
        updated ||= node.description !== description;
        node.description = description;
      } else if (node['@type'] === 'FAQPage') {
        for (const question of node.mainEntity || []) {
          const item = faqByName.get(question.name);
          if (!item) continue;
          coveredSchema.add(item[0]);
          updated ||= question.name !== item[0] || question.acceptedAnswer.text !== item[1];
          question.name = item[0];
          question.acceptedAnswer.text = item[1];
        }
      }
    }
    const formatted = body.startsWith('\n');
    return updated ? start + (formatted ? '\n' : '') + JSON.stringify(data, null, formatted ? 2 : undefined).replaceAll('<', '\\u003c') + (formatted ? '\n' : '') + end : original;
  });
  for (const [question] of Object.values(faq)) {
    if (!coveredSchema.has(question)) throw Error(`Missing FAQ schema for ${route}: ${question}`);
  }
  return html;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const check = process.argv.includes('--check');
  if (!check && !process.argv.includes('--apply')) throw Error('Use --apply or --check.');
  const routes = [...Object.keys(searchPriority), ...Object.keys(priorityHubLinks)];
  const updates = routes.map(route => {
    const file = '.' + route + 'index.html';
    const before = readFileSync(file, 'utf8');
    return { file, before, after: applySearchPriority(before, route) };
  });
  for (const { file, before, after } of updates) {
    if (before === after) continue;
    if (check) { console.error(`Stale search priority page: ${file}`); process.exitCode = 1; }
    else writeFileSync(file, after);
  }
  console.log(`Editorial search priorities: ${routes.length} pages ${check ? 'checked' : 'processed'}.`);
}
