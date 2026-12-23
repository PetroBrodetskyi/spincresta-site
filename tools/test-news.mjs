import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { newsIndex } from '../scripts/news-index.js';
import { articleCategories, newsCopy } from './news-copy.mjs';
import { renderCountryHubLinks } from './country-hub-links.mjs';
import { latestReviewSection, syncArticleReviewSection } from './latest-review-section.mjs';

test('all archive categories have navigation and a section, including empty ones', () => {
  for (const lang of Object.keys(newsIndex)) {
    const root = lang === 'en' ? '' : lang + '/';
    const html = fs.readFileSync(root + 'articles/index.html', 'utf8');
    const catalog = html.split('data-article-catalog>')[1].split('<div class="container article-latest-reviews">')[0];
    const sidebar = catalog.match(/<aside class="account-sidebar editorial-contents">([\s\S]*?)<\/aside>/)[1];
    assert.match(sidebar, /<h1 id="news-title">[\s\S]*?<nav [^>]*data-editorial-contents>/);
    const menu = catalog.match(/<nav [^>]*data-editorial-contents>([\s\S]*?)<\/nav>/)[1];
    const keys = [...menu.matchAll(/href="#category-([\w-]+)"/g)].map(m => m[1]);
    const sections = [...catalog.matchAll(/<h2 id="category-([\w-]+)">[^<]+<\/h2>\s*([\s\S]*?)<\/section>/g)];
    assert.deepEqual(keys, sections.map(m => m[1]), lang);
    assert.deepEqual(keys, articleCategories, lang);
    assert.doesNotMatch(catalog, /<button|news-card|cta-secondary|data-article-filters|#chevron-down/);
    assert.doesNotMatch(html, /article-filters\.js/);
    for (const [, key, list] of sections) {
      assert.ok(menu.includes('<span>' + newsCopy[lang].categories[key] + '</span>'));
      const dates = [...list.matchAll(/<time datetime="([\d-]+)"/g)].map(m => m[1]);
      if (!dates.length) {
        assert.equal(list.trim(), '<p>' + newsCopy[lang].emptyCategory + '</p>', lang + ': ' + key);
        continue;
      }
      assert.deepEqual(dates, dates.toSorted().reverse());
      for (const [, href] of list.matchAll(/<li><a href="([^"]+)"/g)) {
        const category = href.includes('/blog/') ? 'guides' : JSON.parse(fs.readFileSync('tools/news/' + href.split('/').at(-2) + '.json', 'utf8')).category;
        assert.equal(category, key, href);
      }
    }
  }
});

test('mobile article cards share one compact, horizontally scrollable row', () => {
  const css = fs.readFileSync('styles/news.css', 'utf8');
  const mobile = css.match(/@media \(width < 900px\) \{([\s\S]*?)\n\}/)?.[1];
  const grid = mobile?.match(/\.news-grid\s*\{([^}]+)\}/)?.[1];
  assert.match(grid, /grid-auto-flow:\s*column/);
  assert.match(grid, /overflow-x:\s*auto/);
  assert.match(grid, /grid-auto-columns:\s*clamp\(164px, 45%, 208px\)/);
  assert.match(mobile, /\.news-card\s*\{[^}]*scroll-snap-align:\s*start/);
});

test('news pages and discovery links match the editorial source', () => {
  execFileSync(process.execPath, ['tools/build-news.mjs', '--check']);
});

test('updating the homepage latest reviews updates the shared article section only', () => {
  const home = fs.readFileSync('index.html', 'utf8');
  const story = fs.readFileSync('articles/first-player-review/index.html', 'utf8');
  const section = latestReviewSection(home);
  const revised = section.replace('Latest casino reviews', 'Latest reviews');
  const updated = syncArticleReviewSection(story, home.replace(section, revised));
  assert.notEqual(updated, story);
  assert.equal(latestReviewSection(updated), revised);
  assert.equal(updated.replace(revised, section), story);
});

test('provider explainer preserves the facts, semantic lists, sources, and localized discovery', () => {
  const post = JSON.parse(fs.readFileSync('tools/news/how-casino-game-providers-work.json', 'utf8'));
  const keys = Object.keys(newsCopy);
  const refs = copy => [...[...copy.introduction, ...copy.sections.flat()].join(' ').matchAll(/\[[^\]|]+\|([^\]]+)\]/g)].map(m => m[1]);
  const expectedRefs = refs(post.translations.en);
  assert.equal(keys.length, 10);
  const sitemap = fs.readFileSync('sitemap.xml', 'utf8');
  for (const lang of keys) {
    const root = lang === 'en' ? '/' : '/' + lang + '/';
    const href = root + 'articles/how-casino-game-providers-work/';
    const copy = post.translations[lang];
    assert.deepEqual(copy.sections.map(row => row.length), post.translations.en.sections.map(row => row.length), lang);
    assert.deepEqual(refs(copy), expectedRefs, lang);
    assert.ok(copy.summary.length <= 160, lang);
    const html = fs.readFileSync('.' + href + 'index.html', 'utf8');
    const prose = html.match(/<div class="account-panel editorial-article-prose article-prose">([\s\S]*?)<a class="cta-secondary"/)?.[1];
    assert.ok(prose, lang);
    assert.equal([...prose.matchAll(/<section><h2 id="section-\d+"/g)].length, 9);
    assert.equal([...prose.matchAll(/<ol>[\s\S]*?<\/ol>/g)].length, 1);
    assert.equal([...prose.matchAll(/<ol>[\s\S]*?<\/ol>/g)][0][0].split('<li>').length - 1, 4);
    assert.equal([...prose.matchAll(/<ul>[\s\S]*?<\/ul>/g)].length, 2);
    assert.equal([...prose.matchAll(/<li>/g)].length, 10);
    assert.doesNotMatch(prose, /\*\*|\[[^\]]+\||### /);
    for (const url of Object.values(post.sources)) {
      assert.ok(prose.includes(`href="${url}" target="_blank" rel="noopener noreferrer"`), lang + ' ' + url);
    }
    for (const url of Object.values(post.links)) {
      assert.ok(prose.includes('href="' + root + url + '"'), lang + ' ' + url);
    }
    for (const title of ['Lightning Roulette','Sweet Bonanza','Starburst','Spaceman','VIP Roulette','Classic Multihand Blackjack','Triple Edge Poker']) {
      assert.ok(prose.includes(title), lang + ' ' + title);
    }
    assert.ok(html.includes('https://spincresta.com/images/articles/game-providers.png'), lang);
    assert.ok(sitemap.includes('<loc>https://spincresta.com' + href + '</loc>'), lang);
    assert.ok(fs.readFileSync('.' + root + 'game-providers/index.html', 'utf8').includes('data-provider-article><a href="' + href + '"'), lang);
    assert.ok(newsIndex[lang].items.some(item=>item.href===href), lang);
  }
});

test('slots and crash comparison preserves shared facts, reference parity, artwork and article discovery', () => {
  const post=JSON.parse(fs.readFileSync('tools/news/slots-vs-crash.json','utf8'));
  const refs=copy=>[...copy.sections.flat().join(' ').matchAll(/\[[^\]|]+\|([^\]]+)\]/g)].map(m=>m[1]);
  const expectedRefs=refs(post.translations.en);
  assert.equal(new Set(expectedRefs).size,Object.keys(post.links).length+Object.keys(post.sources).length);
  const sitemap=fs.readFileSync('sitemap.xml','utf8');
  for(const lang of Object.keys(newsCopy)) {
    const root=lang==='en'?'/':'/'+lang+'/';
    const href=root+'articles/slots-vs-crash/';
    const copy=post.translations[lang];
    assert.ok(copy.summary.length<=160,lang);
    assert.deepEqual(copy.sections.map(row=>row.length),post.translations.en.sections.map(row=>row.length),lang);
    assert.deepEqual(refs(copy),expectedRefs,lang);
    const html=fs.readFileSync('.'+href+'index.html','utf8');
    const prose=html.match(/<div class="account-panel editorial-article-prose article-prose">([\s\S]*?)<a class="cta-secondary"/)?.[1];
    assert.ok(prose,lang);
    assert.equal((prose.match(/<section><h2 id="section-\d+"/g)||[]).length,7,lang);
    assert.equal((prose.match(/<li>/g)||[]).length,7,lang);
    assert.doesNotMatch(prose,/\*\*|\[[^\]]+\||### /);
    for(const url of Object.values(post.sources)) assert.ok(prose.includes(`href="${url}" target="_blank" rel="noopener noreferrer"`),lang+' '+url);
    for(const url of Object.values(post.links)) assert.ok(prose.includes(`href="${root+url}"`),lang+' '+url);
    for(const fact of ['2018','2019','2022','2023','2025','2026','84','48','32','19','96','3 Blazing Buffalos Hold And Win','Gates of Olympus 2500','Cash Eruption','Aviator','JetX','Spaceman']) assert.ok(prose.includes(fact),lang+' '+fact);
    assert.ok(html.includes('https://spincresta.com'+post.image),lang);
    assert.ok(sitemap.includes('<loc>https://spincresta.com'+href+'</loc>'),lang);
    assert.ok(newsIndex[lang].items.some(item => item.href === href), lang);
    for(const page of [root,root+'articles/']) {
      const listing=fs.readFileSync('.'+page+'index.html','utf8');
      assert.ok(!listing.includes(`src="${post.image}"`), lang);
      assert.ok(listing.includes(`href="${href}"`),lang);
    }
  }
});

test('sports betting keeps the same evidence, localized reviews and cover in every language', () => {
  const post = JSON.parse(fs.readFileSync('tools/news/sports-betting.json', 'utf8'));
  const sitemap = fs.readFileSync('sitemap.xml', 'utf8');
  for (const lang of Object.keys(newsCopy)) {
    const root = lang === 'en' ? '/' : '/' + lang + '/';
    const href = root + 'articles/sports-betting/';
    const copy = post.translations[lang];
    assert.ok(copy.summary.length <= 160, lang);
    assert.equal(copy.sections.length, 8, lang);
    const html = fs.readFileSync('.' + href + 'index.html', 'utf8');
    const prose = html.match(/<div class="account-panel editorial-article-prose article-prose">([\s\S]*?)<a class="cta-secondary"/)?.[1];
    assert.ok(prose, lang);
    assert.doesNotMatch(prose, /\*\*|\[[^\]]+\||### /);
    const links = [...prose.matchAll(/href="([^"]+)"/g)].map(m => m[1]);
    assert.deepEqual(links.sort(), [...Object.values({...post.sources, ...copy.sources}), ...Object.values(post.links).map(p => root + p)].sort(), lang);
    for (const fact of ['1X2', '1867', '1913', '2008', '2023', '2024', '2025', '2026', '777', '258', 'BetonWin', 'BetFM Kenya', 'Twin']) {
      assert.ok(prose.includes(fact), lang + ' ' + fact);
    }
    assert.match(prose, /5[.,]4.*7[.,]5/u, lang);
    assert.ok(html.includes('https://spincresta.com' + post.image), lang);
    assert.ok(sitemap.includes('<loc>https://spincresta.com' + href + '</loc>'), lang);
    assert.ok(newsIndex[lang].items.some(item => item.href === href), lang);
  }
});

test('22Bet Partners news is text-only with eight localized reviews and a homepage link', () => {
  const slug = '22bet-partners-closure';
  const brands = ['22bet', 'betlabel', 'azurslot', '22casino', 'koifortune', 'safecasino', '22bit', 'planbet'];
  for (const [lang, { items }] of Object.entries(newsIndex)) {
    const root = lang === 'en' ? '/' : '/' + lang + '/';
    const read = path => fs.readFileSync('.' + path + 'index.html', 'utf8');
    const href = root + 'articles/' + slug + '/';
    assert.ok(items.some(item => item.href === href), lang);
    assert.ok(read(root).includes('href="' + href + '"'), lang);
    assert.ok(read(root + 'articles/').split('id="category-news">')[1].split('</section>')[0].includes(href), lang);
    const html = read(href);
    const story = html.split('<article class="news-story')[1].split('</article>')[0];
    assert.doesNotMatch(story, /<img |href="https?:/);
    assert.doesNotMatch(html, /undefined|\/images\/social\/articles-22bet/);
    const reviews = [...story.matchAll(/href="([^"]*\/brands\/[^"]+)"/g)].map(m => m[1]);
    assert.deepEqual(reviews, brands.map(brand => root + 'brands/' + brand + '/'));
    for (const path of reviews) assert.ok(read(path).includes('rel="canonical"'), path);
  }
});

test('text-only gambling guides retain their evidence and localized links in static HTML', () => {
  const slugs = ['australian-pokies', 'online-blackjack-australia', 'mobile-vs-desktop-slots',
    'compare-slot-providers', 'online-gambling-south-africa'];
  const read = path => fs.readFileSync('.' + path + 'index.html', 'utf8');
  for (const slug of slugs) {
    const source = JSON.parse(fs.readFileSync('tools/news/' + slug + '.json', 'utf8'));
    assert.equal(source.textOnly, true);
    for (const lang of Object.keys(newsIndex)) {
      const root = lang === 'en' ? '/' : '/' + lang + '/';
      const href = root + 'articles/' + slug + '/';
      const story = read(href).split('<article class="news-story')[1].split('</article>')[0];
      assert.doesNotMatch(story, /<img\b/);
      const tables = [...story.matchAll(/<table class="article-comparison">([\s\S]*?)<\/table>/g)];
      assert.equal(tables.length, 1, href);
      const [head, ...rows] = [...tables[0][1].matchAll(/<tr>(.*?)<\/tr>/g)].map(match => match[1]);
      assert.equal((head.match(/scope="col"/g) || []).length, 3, href);
      assert.ok(rows.length >= 3, href);
      for (const row of rows) {
        assert.match(row, /^<th scope="row">.+?<\/th><td>.+?<\/td><td>.+?<\/td>$/, href);
      }
      assert.ok(read(root).includes('href="' + href + '"'), href);
      for (const url of Object.values(source.sources)) assert.ok(story.includes('href="' + url + '"'), href + url);
      for (const target of Object.values(source.links)) {
        const [path, fragment] = (root + target).split('#');
        assert.ok(story.includes('href="' + root + target + '"'), href + target);
        const destination = read(path);
        if (fragment) assert.ok(destination.includes('id="' + fragment + '"'), path + fragment);
        if (target === source.links.AU) assert.ok(destination.includes('href="' + href + '"'), path + href);
      }
    }
  }
});

test('each news archive links the same localized articles as search, newest first', () => {
  assert.equal(Object.keys(newsIndex).length, 10);
  const read = route => fs.readFileSync('.' + route + 'index.html', 'utf8');
  for (const [lang, { items }] of Object.entries(newsIndex)) {
    const root = lang === 'en' ? '/' : '/' + lang + '/';
    const archive = root + 'articles/';
    const cardLinks = items.map(item => item.href);
    const main = read(archive).match(/<main\b[^>]*>([\s\S]*?)<\/main>/)[1];
    assert.ok(main.includes(newsCopy[lang].categoryLabel));
    const countries = main.match(/<div class="countries-cloud" data-static-article-countries>([\s\S]*?)<\/div>/)[1];
    const countryHrefs = [...countries.matchAll(/href="([^"]+)"/g)].map(m => m[1]);
    if (lang === 'uk') {
      const southAfrica = countries.split('href="/uk/online-casinos/south-africa/"')[1].split('</a>')[0];
      assert.ok(southAfrica.includes('aria-label="ПАР — Південно-Африканська Республіка"'));
      assert.ok(southAfrica.includes('<span>ПАР</span>'));
    }
    assert.deepEqual(countryHrefs, renderCountryHubLinks(lang).map(link => link.match(/href="([^"]+)"/)[1]));
    assert.ok(main.indexOf('data-static-article-countries') > main.indexOf('data-article-catalog'));
    const sharedReviews = latestReviewSection(read(root));
    assert.equal(latestReviewSection(main), sharedReviews);
    assert.ok(main.indexOf(sharedReviews) > main.indexOf('data-article-catalog'));
    assert.ok(main.indexOf(sharedReviews) < main.indexOf('data-static-article-countries'));
    assert.equal(syncArticleReviewSection(main, read(root)), main);
    const guide = root + 'blog/how-to-choose-an-online-casino/';
    const guideCover = '/images/articles/casino-checklist.png';
    const guideHtml = read(guide);
    assert.doesNotMatch(guideHtml, /article-archive-link/);
    assert.ok(fs.existsSync('.' + guideCover));
    const guideShare = 'https://spincresta.com/images/social/blog-how-to-choose-an-online-casino-v1.png';
    assert.ok(guideHtml.includes('property="og:image" content="' + guideShare + '"'));
    assert.ok(guideHtml.includes('name="twitter:image" content="' + guideShare + '"'));
    const schema = JSON.parse(guideHtml.match(/<script type="application\/ld\+json">([\s\S]+?)<\/script>/)[1]);
    assert.ok(schema['@graph'].some(item => item.image?.includes('https://spincresta.com' + guideCover)), lang);
    assert.match(main, /<h1 id="news-title"><svg [^>]+>[\s\S]*?#news"/);
    assert.doesNotMatch(main, /[←→]/);
    const listing = main.split('<div class="account-panel editorial-article-prose article-prose">')[1].split('<div class="container article-latest-reviews">')[0];
    assert.deepEqual([...listing.matchAll(/<li><a href="([^"]+)"/g)].map(m => m[1]).sort(), [...items.map(item => item.href), guide].sort());
    const dates = items.map(({ label, href }) => {
      assert.ok(href.startsWith(archive));
      const html = read(href);
      assert.doesNotMatch(html, /article-archive-link/);
      const graph = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]+?)<\/script>/)[1]);
      const story = graph['@graph'].find(node => node['@type'] === 'Article');
      assert.equal(story.headline, label);
      assert.equal(story.inLanguage, lang);
      assert.ok(Object.values(newsCopy[lang].categories).includes(story.articleSection));
      assert.ok(html.includes('<time datetime="' + story.datePublished + '">'));
      assert.ok(story.dateModified >= story.datePublished);
      assert.ok(html.includes('data-article-updated><span class="blog-meta-label">'));
      assert.ok(html.includes('data-article-feedback="' + href.split('/').filter(Boolean).at(-1) + '"'));
      assert.match(html, /<header class="account-dashboard-heading editorial-reading-heading">[\s\S]*?<h1 id="news-title">[\s\S]*?class="blog-article-meta"[\s\S]*?<time datetime="PT\d+M">[\s\S]*?<\/header>\s*<div class="account-layout">/);
      assert.match(html, /<aside class="account-sidebar editorial-contents">/);
      assert.match(html, /<nav class="account-menu" aria-labelledby="contents" data-editorial-contents>/);
      assert.match(html, /<div class="account-panel editorial-article-prose article-prose">/);
      if (href.endsWith('/first-player-review/')) {
        assert.match(html, /<p class="article-introduction">[^<]+<\/p>/);
      }
      assert.ok(html.includes('class="cta-secondary" href="' + archive + '"'));
      const menu = html.match(/<nav [^>]*data-editorial-contents>([\s\S]*?)<\/nav>/)[1];
      const related = html.match(/<section class="article-related container"[\s\S]*?<\/section>/)[0];
      assert.match(related, /<h2 id="related"><svg [^>]*aria-hidden="true"[^>]*><use href="[^"]+#news"/);
      assert.ok(html.indexOf(related) > html.indexOf('</article>'));
      assert.doesNotMatch(related, /<img\b/);
      const expectedRelated = [...cardLinks, guide].filter(path => path !== href).slice(0, 4);
      assert.deepEqual([...related.matchAll(/<h3><a href="([^"]+)"/g)].map(m => m[1]), expectedRelated);
      assert.ok(html.indexOf('data-static-article-countries') > html.indexOf(related));
      assert.equal(latestReviewSection(html), sharedReviews);
      assert.ok(html.indexOf(sharedReviews) > html.indexOf(related));
      assert.ok(html.indexOf(sharedReviews) < html.indexOf('data-static-article-countries'));
      assert.ok(!related.includes('href="' + href + '"'));
      const anchors = [...menu.matchAll(/href="#([^"]+)"/g)].map(m => m[1]);
      assert.ok(anchors.length > 0);
      assert.deepEqual(anchors, [...html.matchAll(/<h2 id="(section-\d+)"/g)].map(m => m[1]).concat('article-feedback'));
      assert.doesNotMatch(html, /[←→]/);
      if (href.endsWith('/first-player-review/')) {
        assert.ok(html.includes('href="' + root + 'brands/getx/#player-review-ce7d493c-61c1-461f-ab36-eb0b6714a11c"'));
      }
      return story.datePublished;
    });
    assert.deepEqual(dates, dates.toSorted().reverse());
    const home = read(root).split('<!-- news:start -->')[1].split('<!-- news:end -->')[0];
    assert.doesNotMatch(home, /<img\b|#chevron-down/);
    const newest = [];
    for (const [,key,list] of home.matchAll(/<h3 id="home-articles-([\w-]+)">[^<]+<\/h3>\s*<ul>([\s\S]*?)<\/ul>/g)) {
      const entries = [...list.matchAll(/<li><a href="([^"]+)">[^<]+<time datetime="([\d-]+)">/g)];
      assert.ok(entries.length, key);
      const dates = entries.map(m => m[2]);
      assert.deepEqual(dates, dates.toSorted().reverse(), key);
      newest.push(dates[0]);
      for (const [,href] of entries) {
        assert.equal(key, href === guide ? 'guides' : JSON.parse(fs.readFileSync('tools/news/' + href.split('/').at(-2) + '.json')).category);
      }
    }
    assert.ok(newest.length);
    assert.deepEqual(newest, newest.toSorted().reverse());
    assert.ok(home.includes('href="' + archive + '"'));
    assert.match(home, /<h2 id="news-title"><svg [^>]+>[\s\S]*?#news"/);
    assert.doesNotMatch(home, /[←→]/);
    assert.deepEqual([...home.matchAll(/<li><a href="([^"]+)"/g)].map(m => m[1]).sort(), [...cardLinks, guide].sort());
  }
});
