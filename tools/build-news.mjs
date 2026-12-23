import fs from 'node:fs';
import path from 'node:path';
import { articleCategories, newsCopy } from './news-copy.mjs';
import { syncDefaultTheme } from './sync-default-theme.mjs';
import { renderTags, socialTags, syncSocialPreview } from './social-preview.mjs';
import { siteIconMarkup } from '../scripts/site-icons.js';
import { renderCountryHubLinks } from './country-hub-links.mjs';
import { latestReviewSection } from './latest-review-section.mjs';
import { syncProviderArticleLink } from './provider-article-link.mjs';
import { articleFeedbackScript, articleFeedbackNav, articleMetaRow, articleFeedbackSection, articleUpdatedDate, syncGuideFeedback } from './article-feedback-template.mjs';

const origin = 'https://spincresta.com';
const languages = Object.keys(newsCopy);
const root = lang => lang === 'en' ? '/' : '/' + lang + '/';
const archive = lang => root(lang) + 'articles/';
const route = (lang, post) => archive(lang) + (post ? post.slug + '/' : '');
const escape = text => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const json = value => JSON.stringify(value).replaceAll('<', '\\u003c');
const newsStyles = version => `<link rel="stylesheet" href="/styles/news.css?v=${version}" />`;
const stylesheet = newsStyles('20261222-mobile-row');
const sectionsHaveTables = (post, lang) => post?.translations[lang].sections.some(
  ([, ...body]) => body.some(line => line.startsWith('|'))
);
const categoryIcons = { spincresta: 'star', news: 'news', igaming: 'games', events: 'calendar', guides: 'book' };
const newsIcon = siteIconMarkup('news', 'site-icon site-icon--heading');
const guideCover = '/images/articles/casino-checklist.png';

const sourcesFor = (post, lang) => ({...post.sources, ...post.translations[lang]?.sources});

function readPost(file) {
  const post = JSON.parse(fs.readFileSync('tools/news/' + file, 'utf8'));
  const slug = path.basename(file, '.json');
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || !articleCategories.includes(post.category)
      || (Object.hasOwn(post, 'textOnly') && typeof post.textOnly !== 'boolean')
      || (post.textOnly ? Object.hasOwn(post, 'image') :
        !/^\/images\/[\w/-]+\.(png|jpe?g|webp)$/.test(post.image) || !fs.existsSync('.' + post.image))
      || new Date(post.date).toISOString().slice(0, 10) !== post.date) throw Error('Invalid news entry: ' + file);
  if (post.updatedAt && (new Date(post.updatedAt).toISOString().slice(0, 10) !== post.updatedAt || post.updatedAt < post.date)) throw Error('Invalid article update date: ' + file);
  const hasText = value => typeof value === 'string' && value.trim();
  for (const lang of languages) {
    const copy = post.translations[lang];
    if (!hasText(copy?.title) || !hasText(copy.summary) || !copy.sections?.length ||
        (copy.introduction && (!Array.isArray(copy.introduction) || !copy.introduction.every(hasText))) ||
        (copy.navLabels && (!Array.isArray(copy.navLabels) || copy.navLabels.length !== copy.sections.length || !copy.navLabels.every(hasText))) ||
        !copy.sections.every(row => Array.isArray(row) && row.length >= 2 && row.every(hasText))) {
      throw Error('Incomplete news translation: ' + lang + '/' + file);
    }
  }
  for (const href of Object.values(post.links || {})) {
    const article = /^articles\/([a-z0-9-]+)\/$/.exec(href);
    const generated = article && fs.existsSync('tools/news/' + article[1] + '.json');
    if (!/^(?:[a-z0-9-]+\/)+(?:#[a-z0-9-]+)?$/.test(href) ||
        (!generated && languages.some(lang => !fs.existsSync('.' + root(lang) + href.split('#')[0] + 'index.html')))) {
      throw Error('Invalid internal news link: ' + href);
    }
  }
  for (const href of new Set(languages.flatMap(lang => Object.values(sourcesFor(post, lang))))) {
    const url = new URL(href);
    if (url.protocol !== 'https:' || url.username || url.password || url.origin === origin) throw Error('Invalid external article source: ' + href);
  }
  return { ...post, slug };
}

function prose(post, text, lang) {
  const sources = sourcesFor(post, lang);
  // Only these inline constructs are supported. Escape all authored text before emitting markup.
  let html = '', start = 0;
  for (const match of text.matchAll(/\*\*([^*]+)\*\*|\[([^\]|]+)(?:\|([^\]]+))?\]/g)) {
    html += escape(text.slice(start, match.index));
    if (match[1]) html += lang ? `<strong>${prose(post, match[1], lang)}</strong>` : prose(post, match[1]);
    else {
      const label = match[2], key = match[3] || label;
      const internal = Object.hasOwn(post.links || {}, key);
      if (!internal && !Object.hasOwn(sources, key)) throw Error('Unknown article link: ' + key);
      if (!lang) html += escape(label);
      else if (internal) html += `<a href="${root(lang) + post.links[key]}">${escape(label)}</a>`;
      else html += `<a href="${escape(sources[key])}" target="_blank" rel="noopener noreferrer">${escape(label)}</a>`;
    }
    start = match.index + match[0].length;
  }
  return html + escape(text.slice(start));
}

function renderParagraphs(post, paragraphs, lang) {
  const blocks = [];
  let list = null;
  for (const paragraph of paragraphs) {
    const item = paragraph.match(/^(- |\d+\. )(.+)$/);
    const type = item ? (item[1] === '- ' ? 'ul' : 'ol') : null;
    if (list && type !== list) { blocks.push(`</${list}>`); list = null; }
    if (type) {
      if (!list) { list = type; blocks.push(`<${list}>`); }
      blocks.push(`<li>${prose(post, item[2], lang)}</li>`);
    } else if (paragraph.startsWith('|')) {
      const [head, ...rows] = paragraph.split('\n').map(line => line.split('|').slice(1));
      if (head.length < 2 || !rows.length || [head, ...rows].some(row =>
        row.length !== head.length || row.some(cell => !cell.trim()))) {
        throw Error('Invalid comparison table: ' + lang + '/' + post.slug);
      }
      const heading = head.map(cell => '<th scope="col">' + prose(post, cell, lang) + '</th>').join('');
      const body = rows.map(([name, ...values]) =>
        '<tr><th scope="row">' + prose(post, name, lang) + '</th>' +
        values.map(cell => '<td>' + prose(post, cell, lang) + '</td>').join('') + '</tr>').join('');
      blocks.push('<table class="article-comparison"><thead><tr>' + heading + '</tr></thead><tbody>' + body + '</tbody></table>');
    } else if (paragraph.startsWith('### ')) blocks.push(`<h3>${prose(post, paragraph.slice(4), lang)}</h3>`);
    else blocks.push(`<p>${prose(post, paragraph, lang)}</p>`);
  }
  if (list) blocks.push(`</${list}>`);
  return blocks.join('\n');
}

const posts = fs.readdirSync('tools/news').filter(file => file.endsWith('.json')).map(readPost)
  .sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug));

function category(lang, post) {
  return newsCopy[lang].categories[post.category];
}

function formattedDate(lang, date) {
  return new Intl.DateTimeFormat(lang === 'pt' ? 'pt-PT' : lang, { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(date));
}

function meta(lang, post) {
  return `<div class="news-meta"><span>${category(lang, post)}</span><time datetime="${post.date}">${formattedDate(lang,post.date)}</time></div>`;
}

function articleMeta(lang, post) {
  const ui = newsCopy[lang];
  const copy = post.translations[lang];
  const words = [copy.lead, ...(copy.introduction || [copy.summary]), ...copy.sections.flat()].filter(Boolean)
    .map(text => text.replace(/\[([^\]|]+)(?:\|[^\]]+)?\]/g, '$1')).join(' ');
  const count = [...new Intl.Segmenter(lang, {granularity: 'word'}).segment(words)].filter(word => word.isWordLike).length;
  const minutes = Math.max(1, Math.ceil(count / 220));
  const duration = new Intl.NumberFormat(lang, {style: 'unit', unit: 'minute', unitDisplay: 'long'}).format(minutes);
  return `<div class="blog-article-meta">
          <span><span class="blog-meta-label">${escape(ui.published)}</span> <time datetime="${post.date}">${formattedDate(lang,post.date)}</time></span>
          ${articleUpdatedDate(lang,post.updatedAt || post.date)}
          <span><span class="blog-meta-label">${escape(ui.author)}</span> ${escape(ui.editorialTeam)}</span>
          <span><span class="blog-meta-label">${escape(ui.readTime)}</span> <time datetime="PT${minutes}M">${escape(duration)}</time></span>
        </div>`;
}

function guide(lang) {
  const href = root(lang) + 'blog/how-to-choose-an-online-casino/';
  const html = fs.readFileSync('.' + href + 'index.html', 'utf8');
  const date = html.match(/<time datetime="(\d{4}-\d{2}-\d{2})"/)?.[1];
  if (!date) throw Error('Missing guide publication date: ' + lang);
  return { href, title: html.match(/<h1 id="article-title">([^<]+)<\/h1>/)[1],
    image: guideCover, artStyle: 'illustration',
    category: 'guides', date };
}

function articleItems(lang, { cardsOnly = false, except } = {}) {
  const items = posts.filter(p => p !== except && !(cardsOnly && p.textOnly)).map(p => ({
    title: p.translations[lang].title, href: route(lang, p), image: p.image, date: p.date, category: p.category, artStyle: p.artStyle
  }));
  items.push(guide(lang));
  return items.sort((a, b) => b.date.localeCompare(a.date));
}

function cards(lang, { home = false, except } = {}) {
  return '<div class="news-grid">' + articleItems(lang, { cardsOnly: true, except }).slice(0, home ? 5 : 3).map(item =>
    `<article class="news-card" data-article-category="${item.category}"><div class="news-art${item.artStyle === 'illustration' ? ' news-art--illustration' : ''}"><img src="${item.image}" alt="" loading="lazy" /></div>
      <div class="news-copy"><h3><a href="${item.href}">${escape(item.title)}</a></h3>${meta(lang,item)}</div></article>`).join('\n') + '</div>';
}

function homeSection(lang) {
  return `<!-- news:start -->
        <section class="home-showcase-section news-home" aria-labelledby="news-title">
          <div class="news-row"><h2 id="news-title">${newsIcon} ${newsCopy[lang].news}</h2><a class="cta-secondary" href="${archive(lang)}">${newsCopy[lang].all}</a></div>
          ${cards(lang, {home:true})}
        </section>
        <!-- news:end -->`;
}

function archiveGroups(lang) {
  const items = articleItems(lang);
  return articleCategories.map(key => ({
    key, label: escape(newsCopy[lang].categories[key]), entries: items.filter(item => item.category === key),
  }));
}

function archiveContent(lang) {
  const ui = newsCopy[lang];
  const groups = archiveGroups(lang);
  return `<section class="news-story account-dashboard editorial-dashboard editorial-reading-page container" aria-labelledby="news-title" data-article-catalog>
    <div class="account-layout">
      <aside class="account-sidebar editorial-contents">
        <header class="account-dashboard-heading editorial-reading-heading"><h1 id="news-title">${newsIcon} ${ui.news}</h1></header>
        <p id="contents">${escape(ui.categoryLabel)}</p>
        <nav class="account-menu" aria-labelledby="contents" data-editorial-contents>
          ${groups.map(({key, label}, i) => `<a href="#category-${key}"${i === 0 ? ' aria-current="location"' : ''}>${siteIconMarkup(categoryIcons[key], 'site-icon', 20)}<span>${label}</span></a>`).join('\n          ')}
        </nav>
      </aside>
      <div class="account-panel editorial-article-prose article-prose">
        ${groups.map(({key, label, entries}) => `<section aria-labelledby="category-${key}">
          <h2 id="category-${key}">${label}</h2>
          ${entries.length ? `<ul>
            ${entries.map(item => `<li><a href="${item.href}"><span>${escape(item.title)}</span><time datetime="${item.date}">${formattedDate(lang, item.date)}</time>${siteIconMarkup('chevron-down', 'site-icon', 16)}</a></li>`).join('\n            ')}
          </ul>` : `<p>${escape(ui.emptyCategory)}</p>`}
        </section>`).join('\n        ')}
      </div>
    </div>
  </section>`;
}

function content(lang, post) {
  const ui = newsCopy[lang];
  if (!post) return archiveContent(lang);
  const {title, lead, summary, introduction, navLabels, sections, reviewLink} = post.translations[lang];
  return `<article class="news-story account-dashboard editorial-dashboard editorial-reading-page container" aria-labelledby="news-title">
    <header class="account-dashboard-heading editorial-reading-heading">
      <h1 id="news-title">${newsIcon} ${escape(title)}</h1>
      <p class="news-lead">${prose(post,lead || summary,lang)}</p>
      ${articleMetaRow(articleMeta(lang,post), lang)}
    </header>
    <div class="account-layout">
      <aside class="account-sidebar editorial-contents"><p id="contents">${ui.contents}</p><nav class="account-menu" aria-labelledby="contents" data-editorial-contents>
      ${sections.map(([h],i)=>`<a href="#section-${i+1}"${i===0?' aria-current="location"':''}>${siteIconMarkup(post.sectionIcons?.[i] || 'book', 'site-icon', 20)}<span>${escape(navLabels?.[i] || h)}</span></a>`).join('\n')}
      ${articleFeedbackNav(lang)}</nav></aside>
      <div class="account-panel editorial-article-prose article-prose">${(introduction || (lead ? [summary] : [])).map(p => `\n      <p class="article-introduction">${prose(post,p,lang)}</p>`).join('')}
      ${sections.map(([h,...paragraphs],i)=>`<section><h2 id="section-${i+1}">${escape(h)}</h2>
      ${renderParagraphs(post,paragraphs,lang)}</section>`).join('\n')}${reviewLink ? `\n      <p><a href="${root(lang)+post.links.GETX}">${escape(reviewLink)}</a></p>` : ''}
      <a class="cta-secondary" href="${archive(lang)}">${ui.all}</a>
      </div>
      ${articleFeedbackSection(lang,post.slug)}
    </div>
    </article><section class="article-related container" aria-labelledby="related"><h2 id="related">${ui.more}</h2>${cards(lang,{except:post})}</section>`;
}

function countryDirectory(lang) {
  const countryPage = fs.readFileSync('.' + root(lang) + 'online-casinos/canada/index.html', 'utf8');
  const heading = countryPage.match(/<section class="all-countries">\s*<div class="container">\s*<h2 class="title">([^<]+)<\/h2>/)?.[1];
  if (!heading) throw Error('Missing localized country directory title: ' + lang);
  const links = renderCountryHubLinks(lang).map(link =>
    link.replace('class="country-hub-link"', 'class="country-link"').replace('<img ', '<img class="flag" '));
  return `<section class="all-countries" aria-labelledby="article-countries-title">
    <div class="container">
      <h2 class="title" id="article-countries-title">${heading}</h2>
      <div class="countries-cloud" data-static-article-countries>
        ${links.join('\n        ')}
      </div>
    </div>
  </section>`;
}

function head(lang, post) {
  const ui = newsCopy[lang];
  const url = origin + route(lang, post);
  const title = (post ? post.translations[lang].title : ui.news);
  const name = title.includes('SpinCresta') ? title : title + ' | SpinCresta';
  const description = post ? post.translations[lang].summary.replace(/\[([^\]]+)\]/g, '$1') : ui.description;
  const share = socialTags(post ? 'articles/' + post.slug : 'articles', lang);
  const org = { '@type': 'Organization', name: 'SpinCresta', url: origin + '/', logo: origin + '/images/email/spincresta.png' };
  const trail = [['SpinCresta', root(lang)], [ui.news, archive(lang)]];
  if (post) trail.push([title, route(lang, post)]);
  const graph = {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'BreadcrumbList', itemListElement: trail.map(([name, href], i) =>
        ({ '@type': 'ListItem', name, position: i + 1, item: origin + href })) },
      post ? {
        '@type': 'Article', url, mainEntityOfPage: url, headline: title, description,
        ...(post.image ? {image: origin + post.image} : {}),
        inLanguage: lang, articleSection: category(lang, post), datePublished: post.date, dateModified: post.updatedAt || post.date, author: org, publisher: org,
        ...(Object.keys(sourcesFor(post, lang)).length ? {citation: Object.values(sourcesFor(post, lang))} : {}),
      } : {
        '@type': 'CollectionPage', url, name, description, inLanguage: lang,
        mainEntity: { '@type': 'ItemList', itemListElement: archiveGroups(lang).flatMap(group => group.entries).map((item, i) =>
          ({ '@type': 'ListItem', position: i + 1, url: origin + item.href, name: item.title })) },
      },
    ],
  };
  return `<title>${escape(name)}</title>
    <meta name="description" content="${escape(description)}" />
    <meta name="robots" content="index, follow" />
    <link rel="canonical" href="${url}" />
    ${languages.map(code => `<link rel="alternate" hreflang="${code === 'fi' ? 'fi-FI' : code}" href="${origin + route(code, post)}" />`).join('\n    ')}
    <link rel="alternate" hreflang="x-default" href="${origin + route('en', post)}" />
    <meta property="og:type" content="${post ? 'article' : 'website'}" />
    <meta property="og:url" content="${url}" />
    <meta property="og:site_name" content="SpinCresta" />
    <meta property="og:title" content="${escape(name)}" />
    <meta property="og:description" content="${escape(description)}" />
    ${renderTags(share['og:image'])}
    ${renderTags(share['twitter:card'])}
    <meta name="twitter:title" content="${escape(name)}" />
    <meta name="twitter:description" content="${escape(description)}" />
    ${renderTags(share['twitter:image'])}
    <script type="application/ld+json">${json(graph)}</script>
    <link rel="stylesheet" href="/styles.css" />
    <link rel="stylesheet" href="/styles/blog.css" />
    ${sectionsHaveTables(post, lang) ? newsStyles('20261223-article-tables') : stylesheet}${post ? '\n    ' + articleFeedbackScript : ''}
    <link rel="icon" type="image/png" href="/favicon-64.png" />
  </head>
  <body class="blog-article-page"${post ? ' data-article="' + post.slug + '"' : ''} data-page="articles" data-language="${lang}">`;
}

function footer(html, lang) {
  const link = `<a href="${archive(lang)}">${newsCopy[lang].news}</a>`;
  return html.replace(/<nav class="footer-nav">[\s\S]*?<\/nav>/, nav => {
    const clean = nav.replace(/\s*<a href="\/(?:\w\w\/)?(?:news|articles)\/">[^<]+<\/a>/g, '');
    const blog = /<a href="\/(?:\w\w\/)?blog\/">[^<]+<\/a>/;
    if (!blog.test(clean)) throw Error('Missing footer blog link: ' + lang);
    return clean.replace(blog, match => match + '\n          ' + link);
  });
}

function updateHome(html, lang) {
  const section = /<!-- news:start -->[\s\S]*?<!-- news:end -->/;
  const anchor = '<section class="home-showcase-section home-editorial-method"';
  if (!html.includes(anchor)) throw Error('Missing homepage insertion point: ' + lang);
  const home = section.test(html) ? html.replace(section, () => homeSection(lang))
    : html.replace(anchor, () => homeSection(lang) + '\n\n        ' + anchor);
  return footer(home.replace(/\s*<link rel="stylesheet" href="\/styles\/news\.css[^"]*" \/>/, '')
    .replace(/<link rel="stylesheet" href="\/styles\.css[^"]*" \/>/, match => match + '\n    ' + stylesheet), lang);
}

const output = new Map();
const search = {};
for (const lang of languages) {
  const guideFile = '.' + root(lang) + 'blog/how-to-choose-an-online-casino/index.html';
  const guideHtml = fs.readFileSync(guideFile, 'utf8');
  if (!fs.existsSync('.' + guideCover)) throw Error('Missing guide cover: ' + lang);
  output.set(guideFile, syncDefaultTheme(syncSocialPreview(syncGuideFeedback(guideHtml, lang), 'blog/how-to-choose-an-online-casino', lang)));
  const homeFile = '.' + root(lang) + 'index.html';
  const home = updateHome(fs.readFileSync(homeFile, 'utf8'), lang);
  output.set(homeFile, home);
  const providersFile = '.' + root(lang) + 'game-providers/index.html';
  output.set(providersFile, syncProviderArticleLink(fs.readFileSync(providersFile, 'utf8'), lang));
  // Reuse the localized shell; syncDefaultTheme derives the language links from this page's alternates.
  const blog = fs.readFileSync('.' + root(lang) + 'blog/index.html', 'utf8');
  for (const post of [null, ...posts]) {
    const shell = blog.replace(/<title>[\s\S]*?<body[^>]*>/, () => head(lang, post))
      .replace(/<main\b[\s\S]*?<\/main>/, () => `<main class="news-page" data-editorial-reading>
      ${content(lang, post)}
      <div class="container article-latest-reviews">${latestReviewSection(home)}</div>
      ${countryDirectory(lang)}
    </main>`);
    if (!shell.includes('news-page"') || !shell.includes('data-page="articles"')) throw Error('Unexpected shell: ' + lang);
    output.set('.' + route(lang, post) + 'index.html', syncDefaultTheme(footer(shell, lang)));
  }
  search[lang] = {
    label: newsCopy[lang].news,
    items: posts.map(post => ({ label: post.translations[lang].title, href: route(lang, post) })),
  };
}
output.set('scripts/news-index.js', '// Generated by tools/build-news.mjs\nexport const newsIndex = ' + JSON.stringify(search, null, 2) + ';\n');

const check = process.argv.includes('--check');
for (const [file, html] of output) {
  if (fs.existsSync(file) && fs.readFileSync(file, 'utf8') === html) continue;
  if (check) {
    console.error('Outdated: ' + file);
    process.exitCode = 1;
  } else {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, html);
  }
}
console.log(`News: ${posts.length} articles in ${languages.length} languages.`);
