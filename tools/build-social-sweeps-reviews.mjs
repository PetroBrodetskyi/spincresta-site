import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { BRANDS } from '../scripts/brands.js';
import { BRAND_HOMEPAGE_SCREENSHOTS } from '../scripts/brand-homepage-screenshots.js';
import { BRAND_NEW_GAMES } from '../scripts/brand-new-games.js';
import { getReviewProviders } from '../scripts/brand-review-providers.js';
import { renderBrandNewGamesPanel } from '../scripts/pages/brand-layout.js';
import { reviewSectionLabel } from '../scripts/pages/brand-review-order.js';
import { siteIconMarkup } from '../scripts/site-icons.js';
import { escapeReview as esc, reviewCards, reviewCountries, reviewProviderStrip, reviewTable } from './brand-review-template.mjs';
import { locales } from './jackspay-review-copy.mjs';
import { copy as labels } from './slotsandcasino-review-copy.mjs';
import { socialSweepsCopy } from './social-sweeps-review-copy.mjs';
import { socialSweepsDetails, socialSweepsLiveExamples, socialSweepsPlaythrough } from './social-sweeps-review-details.mjs';

const read = file => readFileSync(file, 'utf8');
const check = process.argv.includes('--check');
const origin = 'https://spincresta.com';
const prefix = lang => lang === 'en' ? '/' : `/${lang}/`;
const route = (lang, slug) => `${prefix(lang)}brands/${slug}/`;
const brandOf = slug => BRANDS.find(b => b.urlDetail === `brands/${slug}.html`);
const sample = brandOf('mafia');
const legacyBonus = ['Get up to 70 Free Sweep Coins + 100 Free Spins', 'Up to 260k Gold Coins + 100 Free Spins on Wild Cash'];
const save = (file, html) => {
  if (existsSync(file) && read(file) === html) return;
  if (check) {
    console.error('Stale Chanced/Punt.com artifact:', file);
    process.exitCode = 1;
  } else writeFileSync(file, html);
};

let sitemap = read('sitemap.xml');
for (const [i, lang] of locales.entries()) {
  const c = socialSweepsCopy[lang];
  const d = socialSweepsDetails[lang];
  const loc = (...strings) => strings[i];
  const t = key => reviewSectionLabel(key, loc);
  const fields = labels[lang][3].split('|');
  const [reviewed] = fields;
  const [topic, detail] = fields.slice(20, 22);
  const [pros, cons] = fields.slice(26, 28);
  const culture = { en:'en-US', pt:'pt-PT' }[lang] || lang;
  const titles = loc('Games', 'Spiele', 'Juegos', 'Giochi', 'Gry', 'Ігри', 'Jogos', 'Jeux', 'गेम', 'Pelit');
  const redemption = loc('Prize redemption', 'Gewinne einlösen', 'Canje de premios', 'Riscatto dei premi', 'Odbiór nagród', 'Отримання призів', 'Resgate de prémios', 'Échange contre des prix', 'इनाम लेना', 'Palkintojen lunastus');
  let directory = read('.' + prefix(lang) + 'casinos-and-betting/index.html');
  for (const [index, slug] of ['chanced', 'punt'].entries()) {
    const b = brandOf(slug);
    const screenshot = BRAND_HOMEPAGE_SCREENSHOTS[slug];
    const games = BRAND_NEW_GAMES[slug];
    const providers = getReviewProviders(slug);
    if (games.length !== 6 || !providers.length || b.payments.join(' ') !== 'visa mastercard discover') {
      throw Error('Incomplete review inputs: ' + slug);
    }
    const date = b.reviewUpdatedAt.slice(0, 10);
    const displayDate = new Intl.DateTimeFormat(culture, { dateStyle:'long', timeZone:'UTC' }).format(new Date(date));
    const title = ['en','de','hi','fi'].includes(lang) ? `${b.name} ${c.review}` : `${c.review} ${b.name}`;
    const metaTitle = title + ' | SpinCresta';
    const description = b.name + ': ' + c.intro;
    const alt = `${c.labels[2]} — ${b.name}`;
    const file = '.' + route(lang, slug) + 'index.html';
    const existing = read(file);
    const published = existing.match(/"datePublished"\s*:\s*"(\d{4}-\d{2}-\d{2})/)?.[1] ??
      existing.match(/article:published_time"\s+content="(\d{4}-\d{2}-\d{2})/)?.[1];
    const template = read('.' + route(lang, 'mafia') + 'index.html').replaceAll('/brands/mafia/', `/brands/${slug}/`)
      .replace(/(<body data-brand=")[^"]+"/, '$1' + esc(b.name) + '"');
    const hero = template.match(/<section class="hero container">[\s\S]*?<\/section>/)[0]
      .replaceAll(sample.image, b.image).replaceAll(sample.bgColor, b.bgColor).replaceAll(esc(sample.urlCasino), esc(b.urlCasino))
      .replaceAll('alt="Mafia"', `alt="${esc(b.name)}"`)
      .replace(/<h1>[\s\S]*?<\/h1>/, () => `<h1>${esc(title)}</h1>`)
      .replace(/<p class="hero-subtitle">[\s\S]*?<\/p>/, () => `<p class="hero-subtitle">${esc(c.intro)}</p>`)
      .replace(/<p class="hero-subtitle editorial-meta">[\s\S]*?<\/p>/, () => `<p class="hero-subtitle editorial-meta">${esc(reviewed)}: <time datetime="${date}">${esc(displayDate)}</time></p>`);
    const markets = reviewCountries({ heading:t('countries'), countries:[{
      name:new Intl.DisplayNames(culture,{type:'region'}).of('US'), href:prefix(lang)+'online-casinos/united-states/',
      flag:'/icons/united-states-flag-icon.svg',
    }], payments:{ heading:t('methods'), methods:b.payments, locale:lang } });
    const cards = 'Visa, Mastercard, Discover';
    const playthrough = socialSweepsPlaythrough[lang][index];
    const threshold = socialSweepsPlaythrough[lang][2];
    const playthroughShort = index === 0 ? '1×' : '3× / 10×';
    const cashMinimum = '100 SC (100 USD)';
    const extraGames = c.differences[index];
    const faq = [c.bonus + '. ' + c.conditions, c.conditions.split(/(?<=[.!।]) /u).at(-1), c.coins, c.payments, c.eligibility,
      cards + ' (USD).', playthrough + ' ' + threshold, d.verification, c.games + ' ' + extraGames]
      .map((answer,j) => [[...c.questions,...d.questions][j],answer]);
    const p = value => `<p class="section-intro">${esc(value)}</p>`;
    const section = (key, heading, body, tab = false) => `<section class="container" id="${key === 'faq' ? 'faq' : slug+'-'+key}" data-review-section="${key}"${tab ? ' data-review-details' : ''}><h2 class="title">${esc(heading)}</h2>${body}</section>`;
    const facts = [[t('bonuses'),c.bonus],[d.playthrough,playthroughShort],[redemption,cashMinimum]];
    const features = `<section class="container features-section glass-section brand-highlights--compact" id="brand-why-section"><div class="brand-why-heading"><h2 class="title">${esc(t('highlights'))}</h2><button class="brand-why-media" type="button" aria-expanded="false" aria-controls="brand-why-section" aria-label="${esc(alt)}"><img src="${esc(screenshot)}" alt="${esc(alt)}" loading="eager" fetchpriority="high" decoding="async" /></button></div><div class="features-grid premium-grid">` +
      facts.map(([key,value], n) => `<div class="feature-card glass-card">${siteIconMarkup(['bonus','games','wallet'][n],'site-icon brand-highlight-icon',18)}<strong>${esc(key)}</strong><span>${esc(value)}</span></div>`).join('') + '</div></section>';
    const body = [
      section('summary',t('summary'),reviewTable([topic,detail],facts,{rowHeaders:true})),
      section('bonuses',t('bonuses'),p(c.bonus+'.')+p(c.conditions),true),
      section('bonus-terms',c.labels[0],p(c.coins)+p(playthrough),true),
      section('games',titles,p(c.games+' '+extraGames)+p(socialSweepsLiveExamples[lang]),true),
      section('cashier',d.cashier,reviewTable([topic,detail],[[d.currency,'USD'],[d.cards,cards],[d.minimum,cashMinimum],[d.playthrough,playthroughShort]],{rowHeaders:true})+p(c.payments)+p(threshold),true),
      section('trust',c.labels[1],p(c.eligibility)+p(c.safer),true),
      reviewProviderStrip({ id:slug+'-providers', heading:t('providers'), providers,
        previous:loc('Previous providers', 'Vorherige Anbieter', 'Proveedores anteriores', 'Fornitori precedenti', 'Poprzedni dostawcy', 'Попередні провайдери', 'Fornecedores anteriores', 'Fournisseurs précédents', 'पिछले प्रदाता', 'Edelliset pelintarjoajat'),
        next:loc('Next providers', 'Nächste Anbieter', 'Siguientes proveedores', 'Fornitori successivi', 'Następni dostawcy', 'Наступні провайдери', 'Próximos fornecedores', 'Fournisseurs suivants', 'अगले प्रदाता', 'Seuraavat pelintarjoajat') }),
      section('pros',t('pros'),reviewCards([[pros,[...c.pros,extraGames]],[cons,[...c.cons,playthrough]]],{comparison:true})),
      section('suitability',t('suitability'),reviewCards([[d.fit,c.fit],[d.checklist,c.eligibility]])),
      section('faq',t('faq'),'<div class="timeline">'+faq.map(([q,a])=>`<h3>${esc(q)}</h3><p>${esc(a)}</p>`).join('')+'</div>'),
    ].join('\n      ');
    const gallery = renderBrandNewGamesPanel({games,pageBrand:b,brandName:b.name,escapeHtml:esc,localeText:loc});
    const meta = { description, 'og:title':metaTitle,'og:description':description,'og:image':screenshot,'og:image:alt':alt,'twitter:image:alt':alt,
      'twitter:title':metaTitle,'twitter:description':description,'twitter:image':screenshot,'brand-snapshot-intro':c.intro };
    const html = template.replace(/(<script type="application\/ld\+json">)([\s\S]*?)(<\/script>)/, (_,a,data,z) => {
      const schema = JSON.parse(data);
      for (const n of schema['@graph']) {
        if (n['@type'] === 'WebPage') {
          Object.assign(n,{name:metaTitle,description,dateModified:date,image:screenshot});
          if (published) n.datePublished = published; else delete n.datePublished;
        }
        if (n['@type'] === 'BreadcrumbList') n.itemListElement.at(-1).name = title;
        if (n['@type'] === 'FAQPage') n.mainEntity = faq.map(([name,text])=>({'@type':'Question',name,acceptedAnswer:{'@type':'Answer',text}}));
      }
      return a+JSON.stringify(schema).replaceAll('<','\\u003c')+z;
    }).replace(/<title>[\s\S]*?<\/title>/,() => `<title>${esc(metaTitle)}</title>`)
      .replace(/(<meta\s+(?:name|property)="([^"]+)"\s+content=")[^"]*(")/g,(m,a,key,z) => Object.hasOwn(meta,key)?a+esc(meta[key])+z:m)
      .replace(/<section class="hero container">[\s\S]*?<main class="content-review">[\s\S]*?<\/main>/,
        () => [hero,gallery,features,markets,`<main class="content-review">\n      ${body}\n    </main>`].join('\n\n    '));
    const leak = html.slice(0,html.indexOf('</main>')).match(/.{0,65}\bmafia\b.{0,65}/i);
    if (leak || !html.includes(`<h1>${esc(title)}</h1>`)) throw Error('Review template data leaked: '+file+' '+(leak?.[0] ?? title));
    save(file,html);

    let rows = 0;
    directory = directory.replace(/<article class="casino-list-row"[^>]*>[\s\S]*?<\/article>/g,row=>{
      if (!row.includes(`href="${route(lang,slug)}"`)) return row;
      rows++;
      let n=0;
      const patched = row.replace(/(<p class="casino-bonus">\s*<strong>[^<]+<\/strong>\s*)[\s\S]*?(\s*<\/p>)/g,
        (m,a,z)=>++n===2?a+esc(c.bonus)+z:m);
      if(n!==3) throw Error('Missing directory bonus: '+lang+'/'+slug);
      return slug==='punt'?patched.replaceAll('images/punt.webp','images/punt.png').replace(/\bPunt\b(?!\.com)/g,'Punt.com'):patched;
    });
    if (rows!==1) throw Error('Missing directory card: '+lang+'/'+slug);
    const url = origin+route(lang,slug);
    sitemap=sitemap.replace(/<url>[\s\S]*?<\/url>/g,entry=>entry.includes(`<loc>${url}</loc>`)?
      entry.replace(/<lastmod>[^<]+<\/lastmod>/,`<lastmod>${date}</lastmod>`):entry);
  }
  save('.'+prefix(lang)+'casinos-and-betting/index.html',directory);
  if (lang !== 'en') {
    const file = `scripts/brand-bonus-translations/${lang}.js`;
    const source=read(file);
    const map=JSON.parse(source.match(/export default (\{[\s\S]*\});/)[1]);
    for (const old of legacyBonus) delete map[old];
    map[socialSweepsCopy.en.bonus]=c.bonus;
    save(file,source.replace(/export default \{[\s\S]*\};/,()=>`export default ${JSON.stringify(map,null,2)};`));
  }
}
save('sitemap.xml',sitemap);
