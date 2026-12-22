import { readdirSync, readFileSync } from 'node:fs';
import { COUNTRIES } from '../scripts/countries.js';

const countries = new Map(COUNTRIES.map(country => [country.slug, country]));
export const badges = new Map(COUNTRIES.map(({slug}) =>
  ['online-casinos/' + slug, '/icons/' + slug + '-flag-icon.svg']));
badges.set('authors/odri-chambers', '/images/team/odri-chambers.jpg');
badges.set('blog/how-to-choose-an-online-casino', '/images/articles/casino-checklist.png');
const news = new URL('./news/', import.meta.url);
for (const file of readdirSync(news).filter(name => name.endsWith('.json'))) {
  const post = JSON.parse(readFileSync(new URL(file, news), 'utf8'));
  if (!post.textOnly) badges.set('articles/' + file.slice(0, -5), post.image);
}

export function previewPath(route) {
  return badges.has(route)
    ? '/images/social/' + route.replace('/', '-') + '-v1.png'
    : '/images/spincresta-social-v1.png';
}

export function socialTags(route, locale) {
  const image = 'https://spincresta.com' + previewPath(route);
  let alt = 'SpinCresta';
  if (route.startsWith('online-casinos/')) {
    const country = countries.get(route.split('/')[1]);
    if (!country) throw Error('Missing flag: ' + route);
    const code = country.code === 'uk' ? 'GB' : country.code.toUpperCase();
    alt += ' — ' + new Intl.DisplayNames([locale], {type: 'region'}).of(code);
  }
  return {
    'og:image': { 'og:image': image, 'og:image:type': 'image/png', 'og:image:width': '1200',
      'og:image:height': '630', 'og:image:alt': alt },
    'twitter:image': { 'twitter:image': image, 'twitter:image:alt': alt },
    'twitter:card': { 'twitter:card': 'summary_large_image' },
  };
}

export function renderTags(values, indent = '    ') {
  return Object.entries(values).map(([name, value]) => {
    const attr = name.startsWith('og:') ? 'property' : 'name';
    return `<meta ${attr}="${name}" content="${value}" />`;
  }).join('\n' + indent);
}

export function syncSocialPreview(html, route, locale) {
  if (route === 'brands' || route.startsWith('brands/')) return html;
  const end = html.indexOf('</head>');
  if (end < 0) throw Error('Missing head: ' + route);
  let head = html.slice(0, end).replace(/^[ \t]*<meta (?:property="og:image:(?:type|width|height|alt)"|name="twitter:image:alt")[^>]*>\n/gm, '');
  for (const [key, values] of Object.entries(socialTags(route, locale))) {
    const attr = key.startsWith('og:') ? 'property' : 'name';
    const pattern = new RegExp('^([ \\t]*)<meta ' + attr + '="' + key + '"[^>]*>', 'gm');
    if (head.match(pattern)?.length !== 1) throw Error('Expected one ' + key + ': ' + route);
    head = head.replace(pattern, (_, indent) => indent + renderTags(values, indent));
  }
  return head + html.slice(end);
}
