import fs from 'node:fs';
import { pathToFileURL } from 'node:url';
import { BRANDS } from '../scripts/brands.js';
import { COUNTRIES } from '../scripts/countries.js';
import { reviewCardImagePath } from '../scripts/review-card.js';
import { getBrandDetailSlug } from '../scripts/featured-brands.js';
import { HOME_GEO_BY_LOCALE, HOME_NEW_REVIEW_SLUGS, selectLatestReviewBrands } from '../scripts/pages/home.js';
import { HOME_LABELS } from './polish-homepage-labels.mjs';
import { australiaGuide } from './australia-search-copy.mjs';
import { directoryLabels } from './search-directory-labels.mjs';
import { collectionGrids, syncCollection } from './collection-search.mjs';
import { syncRegulatoryGuide } from './country-regulatory-guides.mjs';
import { syncArticleReviewSection } from './latest-review-section.mjs';

const escape = s => s.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const origin = 'https://spincresta.com';
const prefix = lang => lang === 'en' ? '/' : '/' + lang + '/';
const grid = /(<div class="home-new-reviews-grid"[^>]*>)[\s\S]*?(<\/div>)/;
export function staticReviewCards(lang, market, sitemap) {
  const brands = BRANDS.filter(b => sitemap.has(origin + prefix(lang) + 'brands/' + getBrandDetailSlug(b) + '/'));
  return selectLatestReviewBrands(brands, {market, fallbackSlugs: HOME_NEW_REVIEW_SLUGS}).map(b => {
    const slug = getBrandDetailSlug(b);
    if (!/^[\w-]+$/.test(slug) || !/^\/?images\/[\w./-]+$/i.test(b.image)) throw Error('Unexpected public review asset: ' + slug);
    const bg = /^#[\da-f]{3,8}$/i.test(b.bgColor) ? ' style="--brand-bg-color: ' + b.bgColor + ';"' : '';
    return `<a class="home-new-review-card" href="${prefix(lang)}brands/${slug}/"><span class="home-new-review-logo"${bg}><img src="/${reviewCardImagePath(b.image).replace(/^\//,'')}" alt="" loading="lazy" decoding="async" /></span><strong>${escape(b.name)}</strong></a>`;
  }).join('\n');
}

const australiaArticles = ['australian-pokies', 'online-blackjack-australia'].map(slug => ({
  slug, translations: JSON.parse(fs.readFileSync(new URL('./news/' + slug + '.json', import.meta.url), 'utf8')).translations,
}));

export function australiaPage(html, lang) {
  const {title,description,guide,payments,faq,faqMarkup} = australiaGuide(lang);
  for (const [i, {slug, translations}] of australiaArticles.entries()) {
    guide[i][1] += ' <a href="' + prefix(lang) + 'articles/' + slug + '/">' + escape(translations[lang].title) + '</a>';
  }
  if ([...description].length > 160) throw Error('Overlong summary: '+lang);
  const url = origin+prefix(lang)+'online-casinos/australia/';
  const attr = (value) => escape(value);
  html = html.replace(/<title>[\s\S]*?<\/title>/, '<title>'+title+'</title>').replace(/<h1>[^<]+<\/h1>/,'<h1>'+title+'</h1>')
    .replace(/((?:name|property)="((?:og:|twitter:)?description|(?:og:|twitter:)title)"\s+content=")[^"]*(")/g,
      (_,open,key,close)=>open+attr(key.endsWith('title')?title:description)+close);
  const render = (items,cls) => items.map(([name,body])=>`<div${cls}><h3>${name}</h3><p>${body}</p></div>`).join('\n');
  for (const [container,items,cls] of [['timeline country-guide-carousel',guide,''],['faq-grid',faqMarkup,' class="faq-card"']]) {
    const pattern = new RegExp('(<div class="'+container+'"[^>]*>)([\\s\\S]*?)(</div>\\s*</div>\\s*</section>)');
    if (!pattern.test(html)) throw Error('Missing '+container+' on '+url);
    html = html.replace(pattern, (_,open,old,close) => {
      // Retain the original localized safer-play card, including its resource link.
      const support = !cls && old.match(/<div>\s*<h3>[^<]+<\/h3>\s*<p>(?:(?!<\/p>)[\s\S])*?href="[^"]*responsible-gambling\/"[\s\S]*?<\/p>\s*<\/div>/)?.[0];
      return open+'\n'+render(items,cls)+(support?'\n'+support:'')+(!cls?'\n'+render([payments],cls):'')+'\n'+close;
    });
  }
  return html.replace(/(<script[^>]+type="application\/ld\+json"[^>]*>)([\s\S]*?)(<\/script>)/g, (_,a,data,b)=>{
    const graph=JSON.parse(data);
    for (const n of graph['@graph']||[]) {
      if(n['@type']==='WebPage') Object.assign(n,{name:title,description});
      if(n['@type']==='BreadcrumbList') n.itemListElement.at(-1).name=title;
      if(n['@type']==='FAQPage') n.mainEntity=faq.map(([name,text])=>({'@type':'Question',name,acceptedAnswer:{'@type':'Answer',text}}));
    }
    return a+JSON.stringify(graph).replaceAll('<','\\u003c')+b;
  });
}

// Older brand templates skipped the directory entirely. Repair just that
// two-item trail; respect already-authored three-level names and other graphs.
export function brandDirectoryTrail(html, lang, url) {
  const root=origin+prefix(lang), parent=root+'casinos-and-betting/';
  return html.replace(/(<script\b[^>]*type="application\/ld\+json"[^>]*>)([\s\S]*?)(<\/script>)/g,(source,open,body,close)=>{
    const data=JSON.parse(body);
    const trail=(data['@graph']||[data]).find(n=>n['@type']==='BreadcrumbList')?.itemListElement;
    if(trail?.length!==2 || trail[0].item!==root || trail[1].item!==url) return source;
    if (!html.includes('href="'+prefix(lang)+'casinos-and-betting/"')) throw Error('Missing public parent link: '+url);
    trail[1].position=3;
    trail.splice(1,0,{'@type':'ListItem',position:2,name:directoryLabels[lang][0],item:parent});
    const formatted=body.trimStart().startsWith('{\n');
    return open+body.match(/^\s*/)[0]+JSON.stringify(data,null,formatted?2:undefined).replaceAll('<','\\u003c')+body.match(/\s*$/)[0]+close;
  });
}

export function syncDiscovery(html,lang,country,sitemap) {
  const cards = staticReviewCards(lang,country ? country.code.toUpperCase() : HOME_GEO_BY_LOCALE[lang] || '',sitemap);
  if (!country) {
    if (!grid.test(html)) throw Error('Missing homepage grid: '+lang);
    const base=origin+prefix(lang)+'brands/';
    const published=[...sitemap].filter(url=>url.startsWith(base)).map(url=>url.slice(base.length,-1));
    if (!published.every(slug=>/^[\w-]+$/.test(slug))) throw Error('Unexpected public review slug');
    return html.replace(grid,(_,a,b)=>a.replace(/ data-(?:review-market|published-reviews)="[^"]*"/g,'').slice(0,-1)+
      ' data-review-market="'+(HOME_GEO_BY_LOCALE[lang]||'')+'" data-published-reviews="'+published.join(' ')+'">'+cards+b);
  }
  if (country.slug==='australia') html=australiaPage(html,lang);
  html = syncRegulatoryGuide(html,lang,country);
  // A stable, native fragment lets editorial links land on the guide, not
  // on the commercial listing above it. Keep the existing localized title.
  const guideHeading = /<h2 class="title"(?: id="gambling-guide")?>([^<]+)<\/h2>(\s*<div class="timeline country-guide-carousel")/;
  if (!guideHeading.test(html)) throw Error('Missing guide heading: '+lang+'/'+country.slug);
  html = html.replace(guideHeading, '<h2 class="title" id="gambling-guide">$1</h2>$2');
  const target=/<section class="content country-catalog-results">[\s\S]*?<\/section>(?:\s*<section class="home-new-reviews country-catalog-reviews"[^>]*>[\s\S]*?<\/section>)?/;
  if (!target.test(html)) throw Error('Missing country listing: '+country.slug);
  const section='<section class="home-new-reviews country-catalog-reviews" aria-labelledby="new-reviews-title"'+(cards?'':' hidden')+'><div class="container"><h2 id="new-reviews-title">'+HOME_LABELS[lang][1]+'</h2><div class="home-new-reviews-grid">'+cards+'</div></div></section>';
  return html.replace(target,match=>match.slice(0,match.indexOf('</section>')+10)+'\n      '+section);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const apply=process.argv.includes('--apply');
  if(!apply && !process.argv.includes('--check')) throw Error('Use --apply or --check.');
  const sitemap=new Set([...fs.readFileSync('sitemap.xml','utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]));
  let total=0, changed=0;
  for(const lang of Object.keys(HOME_LABELS)) for(const country of [null,...COUNTRIES]) {
    const file='.'+prefix(lang)+(country?'online-casinos/'+country.slug+'/':'')+'index.html';
    const html=fs.readFileSync(file,'utf8'), next=syncDiscovery(html,lang,country,sitemap);
    total++;
    if(next!==html){changed++;if(apply)fs.writeFileSync(file,next);else if(changed<=5)console.error(file);}
  }
  console.log(`Review discovery: ${total} pages, ${changed} ${apply?'updated':'pending'}.`);
  let articleChanges = 0;
  for (const lang of Object.keys(HOME_LABELS)) {
    const root = '.' + prefix(lang);
    const directory = root + 'articles/';
    if (!fs.existsSync(directory)) continue;
    const home = syncDiscovery(fs.readFileSync(root + 'index.html', 'utf8'), lang, null, sitemap);
    const files = [directory + 'index.html', ...fs.readdirSync(directory, {withFileTypes: true})
      .filter(entry => entry.isDirectory()).map(entry => directory + entry.name + '/index.html')];
    for (const file of files) {
      if (!fs.existsSync(file)) continue;
      const html = fs.readFileSync(file, 'utf8');
      const next = syncArticleReviewSection(html, home);
      if (next === html) continue;
      articleChanges++;
      if (apply) fs.writeFileSync(file, next); else console.error(file);
    }
  }
  console.log(`Article review sections: ${articleChanges} ${apply?'updated':'pending'}.`);
  if (!apply && articleChanges) process.exitCode = 1;
  let collections = 0;
  for (const lang of Object.keys(HOME_LABELS)) for (const route of Object.keys(collectionGrids)) {
    const file = '.' + prefix(lang) + route + '/index.html';
    const html = fs.readFileSync(file, 'utf8');
    const next = syncCollection(html, lang, route, BRANDS, sitemap);
    if (next !== html) {
      collections++;
      if (apply) fs.writeFileSync(file, next); else console.error(file);
    }
  }
  console.log(`Review collections: ${collections} ${apply?'updated':'pending'}.`);
  if (!apply && collections) process.exitCode = 1;
  let repaired=0, reviews=0;
  for(const url of sitemap) {
    const route=new URL(url).pathname, m=route.match(/^\/(?:(\w{2})\/)?brands\/[\w-]+\/$/);
    if(!m)continue;
    const file='.'+route+'index.html', html=fs.readFileSync(file,'utf8');
    const next=brandDirectoryTrail(html,m[1]||'en',url);
    reviews++;
    if(next!==html){repaired++;if(apply)fs.writeFileSync(file,next);}
  }
  console.log(`Brand directory trails: ${reviews} checked, ${repaired} ${apply?'updated':'pending'}.`);
  if(!apply && repaired)process.exitCode=1;
  if(!apply && changed)process.exitCode=1;
}
