import { readFileSync } from 'node:fs';

const slug = 'how-casino-game-providers-work';
const article = JSON.parse(readFileSync(new URL('./news/' + slug + '.json', import.meta.url), 'utf8'));
const escape = text => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');

export function providerArticleLink(lang) {
  const href = (lang === 'en' ? '/' : '/' + lang + '/') + 'articles/' + slug + '/';
  return `<p data-provider-article><a href="${href}">${escape(article.translations[lang].title)}</a></p>`;
}

export function syncProviderArticleLink(html, lang) {
  const pattern = /(<header class="account-dashboard-heading">\s*<h1 id="game-providers-heading">[\s\S]*?<\/h1>\s*<p>[\s\S]*?<\/p>)(?:\s*<p data-provider-article>[\s\S]*?<\/p>)?(\s*<\/header>)/;
  if (!pattern.test(html)) throw Error('Missing provider directory heading: ' + lang);
  return html.replace(pattern, (_, intro, end) => intro + '\n        ' + providerArticleLink(lang) + end);
}
