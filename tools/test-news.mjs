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
    assert.ok(guideHtml.includes('property="og:image" content="https://spincresta.com' + guideCover + '"'));
    assert.ok(guideHtml.includes('name="twitter:image" content="https://spincresta.com' + guideCover + '"'));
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
      assert.ok(related.includes('href="' + guide + '"'));
      assert.ok(html.indexOf('data-static-article-countries') > html.indexOf(related));
      assert.equal(latestReviewSection(html), sharedReviews);
      assert.ok(html.indexOf(sharedReviews) > html.indexOf(related));
      assert.ok(html.indexOf(sharedReviews) < html.indexOf('data-static-article-countries'));
      assert.ok(!related.includes('href="' + href + '"'));
      assert.ok(html.includes('href="' + guide + '"'));
      const anchors = [...menu.matchAll(/href="#([^"]+)"/g)].map(m => m[1]);
      assert.ok(anchors.length > 0);
      assert.deepEqual(anchors, [...html.matchAll(/<h2 id="(section-\d+)"/g)].map(m => m[1]));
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
    assert.deepEqual([...home.matchAll(/<h3><a href="([^"]+)"/g)].map(m => m[1]), [...items.map(item => item.href), guide].slice(0, 3));
  }
});
