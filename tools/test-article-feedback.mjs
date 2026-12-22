import assert from 'node:assert/strict';
import fs from 'node:fs';
import test, {afterEach} from 'node:test';
import { articleFeedbackCopy } from '../scripts/article-feedback-copy.js';
import { fetchArticleFeedback, renderArticleComment, starRatingLabel } from '../scripts/pages/article-feedback.js';
import { activeEditorialIndex, bindEditorialContents } from '../scripts/editorial-contents.js';

const originalFetch = globalThis.fetch;
afterEach(()=>{ globalThis.fetch=originalFetch; });
const empty = {ok:true,summary:{averageRating:0,ratingCount:0,commentCount:0},comments:[],pagination:{hasMore:false}};
const uuid = '6ba7b810-9dad-11d1-80b4-00c04fd430c8';

test('all editorial pages have one feedback section, a shared locale-independent slug and truthful dates',()=>{
  const slugs = [...fs.readdirSync('tools/news').filter(file=>file.endsWith('.json')).map(file=>file.slice(0,-5)), 'how-to-choose-an-online-casino'];
  assert.equal(Object.keys(articleFeedbackCopy).length,10);
  for(const [lang,copy] of Object.entries(articleFeedbackCopy)){
    assert.ok(Object.values(copy).every(value=>typeof value==='string'&&value.length>0),lang);
    const root=lang==='en'?'':lang+'/';
    for(const slug of slugs){
      const path=(slug==='how-to-choose-an-online-casino'?'blog/':'articles/')+slug+'/index.html';
      const html=fs.readFileSync(root+path,'utf8');
      assert.equal((html.match(/data-article-feedback="/g)||[]).length,1);
      assert.equal((html.match(/id="article-feedback"/g)||[]).length,1);
      assert.ok(html.includes('data-article-feedback="'+slug+'"'),path);
      assert.ok(html.includes('data-article="'+slug+'"'),path);
      assert.ok(html.includes('data-article-feedback-nav'),path);
      const teaser = html.match(/<div class="article-meta-row">\s*<div class="blog-article-meta">[\s\S]*?<\/div>\s*<a class="brand-rating-teaser article-rating-teaser" href="#article-feedback" data-article-rating-teaser>([\s\S]*?)<\/a>\s*<\/div>/)?.[1];
      assert.ok(teaser, path);
      assert.equal((teaser.match(/class="brand-rating-star"/g) || []).length, 5, path);
      assert.ok(teaser.includes(copy.rateTitle), path);
      assert.doesNotMatch(teaser, /brand-rating-teaser-score|--rating-fill/, path);
      assert.match(html, /<div class="account-layout">[\s\S]*?<div class="account-panel editorial-article-prose[^>]*>[\s\S]*?<\/div>\s*<section class="brand-player-feedback article-feedback"[\s\S]*?<\/section>\s*<\/div>\s*<\/article>/,path);
      assert.ok(html.match(/<a href="#article-feedback" data-article-feedback-nav>[\s\S]*?<\/a>/)[0].includes(copy.rateTitle),path);
      assert.doesNotMatch(html, /id="article-feedback-title"|data-article-score|class="brand-feedback-heading"/,path);
      assert.ok(html.includes('data-article-updated><span class="blog-meta-label">'+copy.updated+'</span>'),path);
      const graph=JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
      const schema=graph['@graph'].find(node=>node['@type']==='Article');
      assert.ok(schema.dateModified>=schema.datePublished);
      assert.ok(html.includes('data-article-updated><span class="blog-meta-label">'+copy.updated+'</span> <time datetime="'+schema.dateModified+'"'),path);
    }
  }
});

test('mobile contents reveal the rating tab and reserve space for wrapped labels', () => {
  const layout = { style: { setProperty(key, value) { this[key] = value; } } };
  const links = ['#section-1', '#article-feedback'].map((hash, i) => ({
    hash,
    setAttribute(key, value) { this[key] = value; },
    removeAttribute(key) { delete this[key]; },
    getBoundingClientRect: () => ({ left: i * 160, right: (i + 1) * 160 }),
  }));
  const nav = {
    closest: selector => selector === '.account-layout' ? layout : null,
    querySelectorAll: () => links,
    offsetHeight: 95, scrollWidth: 320, clientWidth: 280, scrollLeft: 0,
    getBoundingClientRect: () => ({ left: 0, right: 280 }),
  };
  const doc = {
    getElementById: id => ({ getBoundingClientRect: () => ({ top: id === 'article-feedback' ? 176 : -300 }) }),
    querySelector: () => null,
  };
  let update;
  const win = {
    location: { hash: '' }, innerHeight: 924, addEventListener() {},
    requestAnimationFrame(fn) { update = fn; return 1; },
    getComputedStyle: el => el === nav ? { position: 'sticky' } : { scrollMarginBlockStart: '176px' },
  };
  bindEditorialContents(nav, doc, win);
  update();
  assert.equal(layout.style['--contents-height'], '95px');
  assert.equal(links[1]['aria-current'], 'location');
  assert.equal(nav.scrollLeft, 40);
});

test('public discussion escapes all authored text, validates avatars and supports replies without casino badges',()=>{
  const html=renderArticleComment({id:uuid,body:'<script>alert(1)</script>',author:{displayName:'<Reader>',avatarUrl:'javascript:alert(1)'},language:'uk',
    replies:[{id:'6ba7b811-9dad-11d1-80b4-00c04fd430c8',body:'<img onerror=alert(1)>',language:'en',author:{displayName:'Reader 2'}}]},'uk');
  assert.match(html,/&lt;script&gt;alert\(1\)&lt;\/script&gt;/);
  assert.match(html,/&lt;Reader&gt;/);
  assert.match(html,/&lt;img onerror=alert\(1\)&gt;/);
  assert.doesNotMatch(html,/<script|<img|javascript:|brand-representative-badge|data-vote-target/);
  assert.match(html,/data-article-reply="6ba7b810-9dad-11d1-80b4-00c04fd430c8"/);
  assert.match(html,/data-parent-id="6ba7b810-9dad-11d1-80b4-00c04fd430c8" hidden/);
  assert.equal(renderArticleComment({id:'invalid',body:'x'},'en'),'');
  assert.equal(starRatingLabel('uk',5),'5 зірок');
  assert.equal(starRatingLabel('pl',5),'5 gwiazdek');
});

test('only real valid summaries can be rendered as an empty or rated discussion',async()=>{
  globalThis.fetch=async()=>Response.json(empty);
  assert.deepEqual(await fetchArticleFeedback('https://example.test/feedback'),empty);
  for(const response of [
    Response.json({ok:false,error:'article_not_found'},{status:404}),
    Response.json({...empty,summary:{...empty.summary,averageRating:5}}),
    Response.json({...empty,summary:{averageRating:0,ratingCount:1,commentCount:0}}),
    Response.json({...empty,comments:null}),
  ]){
    globalThis.fetch=async()=>response;
    await assert.rejects(fetchArticleFeedback('https://example.test/feedback'));
  }
});

test('the reading line follows manual scrolling in both directions',()=>{
  assert.equal(activeEditorialIndex([360,1000,2000],180),0);
  assert.equal(activeEditorialIndex([-500,120,680],180),1);
  assert.equal(activeEditorialIndex([-1200,-600,80],180),2);
  assert.equal(activeEditorialIndex([-500,190,680],180),0);
});
