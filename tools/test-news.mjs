import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { newsIndex } from '../scripts/news-index.js';
import { articleCategories, newsCopy } from './news-copy.mjs';
import { articleCategoryFromHash } from '../scripts/pages/article-filters.js';
import { renderCountryHubLinks } from './country-hub-links.mjs';
import { latestReviewSection, syncArticleReviewSection } from './latest-review-section.mjs';

test('category URL fragments select supported filters and fall back to all articles', () => {
  const keys = ['all', ...articleCategories];
  for (const key of articleCategories) assert.equal(articleCategoryFromHash('#category-' + key, keys), key);
  for (const hash of ['', '#section-1', '#category-unknown']) assert.equal(articleCategoryFromHash(hash, keys), 'all');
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
      assert.ok(listing.includes(`src="${post.image}"`),lang);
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

test('each news archive links the same localized articles as search, newest first', () => {
  assert.equal(Object.keys(newsIndex).length, 10);
  const read = route => fs.readFileSync('.' + route + 'index.html', 'utf8');
  for (const [lang, { items }] of Object.entries(newsIndex)) {
    const root = lang === 'en' ? '/' : '/' + lang + '/';
    const archive = root + 'articles/';
    const main = read(archive).match(/<main\b[^>]*>([\s\S]*?)<\/main>/)[1];
    assert.ok(main.includes('country-catalog-results'));
    assert.deepEqual([...main.matchAll(/<button[^>]+data-category="([^"]+)"/g)].map(m => m[1]), ['all', ...articleCategories]);
    assert.match(main, /data-article-filters hidden/);
    assert.ok(main.includes(newsCopy[lang].emptyCategory));
    assert.ok(main.includes('data-article-category="spincresta"'));
    assert.ok(main.includes('data-article-category="guides"'));
    const countries = main.match(/<div class="countries-cloud" data-static-article-countries>([\s\S]*?)<\/div>/)[1];
    const countryHrefs = [...countries.matchAll(/href="([^"]+)"/g)].map(m => m[1]);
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
    assert.ok(fs.existsSync('.' + guideCover));
    const guideShare = 'https://spincresta.com/images/social/blog-how-to-choose-an-online-casino-v1.png';
    assert.ok(guideHtml.includes('property="og:image" content="' + guideShare + '"'));
    assert.ok(guideHtml.includes('name="twitter:image" content="' + guideShare + '"'));
    const schema = JSON.parse(guideHtml.match(/<script type="application\/ld\+json">([\s\S]+?)<\/script>/)[1]);
    assert.ok(schema['@graph'].some(item => item.image?.includes('https://spincresta.com' + guideCover)), lang);
    assert.match(main, /data-article-category="guides"><div class="news-art news-art--illustration"><img src="\/images\/articles\/casino-checklist.png"/);
    for (const [card] of main.matchAll(/<article class="news-card"[\s\S]*?<\/article>/g)) {
      assert.match(card, /<div class="news-meta"><span>[^<]+<\/span><time datetime="\d{4}-\d{2}-\d{2}">[^<]+<\/time>/);
    }
    assert.match(main, /<h1 id="news-title"><svg [^>]+>[\s\S]*?#news"/);
    assert.doesNotMatch(main, /[←→]/);
    assert.deepEqual([...main.matchAll(/<h2><a href="([^"]+)"/g)].map(m => m[1]), [...items.map(item => item.href), guide]);
    const dates = items.map(({ label, href }) => {
      assert.ok(href.startsWith(archive));
      const html = read(href);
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
      assert.ok(html.indexOf(related) > html.indexOf('</article>'));
      const expectedRelated = [...items.map(item => item.href), guide].filter(path => path !== href).slice(0, 3);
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
    assert.ok(home.includes('href="' + archive + '"'));
    assert.match(home, /<h2 id="news-title"><svg [^>]+>[\s\S]*?#news"/);
    assert.doesNotMatch(home, /[←→]/);
    assert.deepEqual([...home.matchAll(/<h3><a href="([^"]+)"/g)].map(m => m[1]), [...items.map(item => item.href), guide].slice(0, 5));
  }
});
