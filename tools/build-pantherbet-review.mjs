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
import { copy as usLabels } from './slotsandcasino-review-copy.mjs';
import { pantherbetCopy } from './pantherbet-review-copy.mjs';
import { syncDefaultTheme } from './sync-default-theme.mjs';

const slug = 'pantherbet', baseBrand = 'spinko-2', origin = 'https://spincresta.com';
const registered = key => BRANDS.find(b => b.urlDetail === `brands/${key}.html`);
const brand = registered(slug), template = registered(baseBrand);
const date = brand.reviewUpdatedAt.slice(0, 10);
const capture = BRAND_HOMEPAGE_SCREENSHOTS[slug], games = BRAND_NEW_GAMES[slug], providers = getReviewProviders(slug);
const check = process.argv.includes('--check'), read = file => readFileSync(file, 'utf8');
const heading = text => `<h3>${esc(text)}</h3>`, prose = text => `<p class="section-intro">${esc(text)}</p>`;
const table = (columns, rows) => reviewTable(columns, rows, { rowHeaders: true });
const prefix = lang => lang === 'en' ? '/' : `/${lang}/`;
const route = (lang, key = slug) => `${prefix(lang)}brands/${key}/`;
const rename = text => text.replaceAll(template.image, brand.image).replaceAll(esc(template.urlCasino), esc(brand.urlCasino))
  .replaceAll(template.urlCasino, esc(brand.urlCasino)).replaceAll(baseBrand, slug).replaceAll(template.name, brand.name);

function save(file, output) {
  if (existsSync(file) && read(file) === output) return;
  if (check) { console.error(`Stale Pantherbet artifact: ${file}`); process.exitCode = 1; return; }
  writeFileSync(file, output);
}
if (!brand.hasDetailPage || brand.countries.join() !== 'ZA' || brand.bonus !== pantherbetCopy.en[0][3] ||
    !existsSync(brand.image) || !capture || games?.length !== 6 || providers.length !== 12 || brand.payments.length !== 4) {
  throw Error('Incomplete Pantherbet registry');
}

// Amount ranges, match percentage, bonus cap, spins and cap on spin payouts.
const tiers = [
  [[30,99,0,0,50,250],[100,999,100,750,100,500],[1000,null,100,5000,250,1250]],
  [[30,99,0,0,25,125],[100,499,50,250,50,250],[500,2499,75,2000,75,375],[2500,null,100,5000,100,500]],
  [[30,99,0,0,35,175],[100,499,50,250,50,250],[500,2499,75,2000,75,375],[2500,null,100,5000,100,500]],
];
let sitemap = read('sitemap.xml');
for (const [i,lang] of locales.entries()) {
  const loc = (...values) => values[i], label = key => reviewSectionLabel(key, loc);
  const [head, intro, welcome, terms, catalog, live, sports, rewards, banking, timing, verification, licensing, safety, comparison, suitability, questions] = pantherbetCopy[lang];
  const [title,h1,description,bonusHeadline] = head;
  const [reviewed, , , , , wagering, , , , , , , , , , deposits, withdrawals, , , , topic, detail, license, , , support, pros, cons, beforeSignup] = usLabels[lang][3].split('|');
  const liveTitle = loc('Live games','Live-Spiele','Juegos en vivo','Giochi live','Gry na żywo','Лайв-ігри','Jogos ao vivo','Jeux en direct','लाइव गेम','Livepelit');
  const minimum = loc('Minimum deposit','Mindesteinzahlung','Depósito mínimo','Deposito minimo','Minimalna wpłata','Мінімальний депозит','Depósito mínimo','Dépôt minimum','न्यूनतम जमा','Vähimmäistalletus');
  const openImage = loc('Enlarge screenshot','Screenshot vergrößern','Ampliar la captura','Ingrandisci la schermata','Powiększ zrzut ekranu','Збільшити знімок екрана','Ampliar a captura de ecrã','Agrandir la capture d’écran','स्क्रीनशॉट बड़ा करें','Suurenna kuvakaappaus');
  const region = new Intl.DisplayNames(lang === 'pt' ? 'pt-PT' : lang, {type:'region'}).of('ZA');
  const countries = [{name:region,href:prefix(lang)+'online-casinos/south-africa/',flag:'/icons/south-africa-flag-icon.svg'}];
  const facts = [[label('bonuses'),bonusHeadline],[wagering,'25–35×'],[minimum,'R10'],[license,'WCGRB']];
  const format = n => 'R'+new Intl.NumberFormat(lang === 'pt' ? 'pt-PT' : lang).format(n);
  const depositNumber = loc('Deposit','Einzahlung','Depósito','Deposito','Wpłata','Депозит','Depósito','Dépôt','जमा','Talletus');
  const spinCap = loc('Spins / max. payout','Freispiele / max. Auszahlung','Giros / retirada máx.','Giri / prelievo max','Spiny / maks. wypłata','Фріспіни / макс. виплата','Jogadas grátis / levantamento máx.','Tours / retrait max.','स्पिन / अधिकतम निकासी','Kierrokset / max. kotiutus');
  const bonusTable = tiers.map((rows,n)=>heading(`${depositNumber} ${n+1}`)+table([depositNumber,label('bonuses'),spinCap],rows.map(([min,max,pct,cap,spins,limit])=>[
    max ? `${format(min)}–${format(max)}` : `${format(min)}+`,pct ? `${pct}% · ${format(cap)}` : '—',`${spins} / ${format(limit)}`,
  ]))).join('');
  const fit = suitability.split('|'), points = comparison.split('|'), faq = questions.split('|');
  const answers = [welcome,terms,live,sports,banking,timing,verification,licensing];
  if (fit.length !== 2 || points.length !== 8 || faq.length !== answers.length) throw Error(`Incomplete Pantherbet copy: ${lang}`);
  const section = (key,body,tab=false) => `<section class="container" id="${key === 'faq' ? 'faq' : slug+'-'+key}" data-review-section="${key}"${tab?' data-review-details':''}><h2 class="title">${esc(label(key))}</h2>${body}</section>`;
  const sections = [
    section('summary',table([topic,detail],facts)),
    section('bonuses',prose(welcome)+bonusTable,true),
    section('bonus-terms',prose(terms),true),
    section('games',prose(catalog)+heading(liveTitle)+prose(live),true),
    section('sports',prose(sports),true),
    section('rewards',prose(rewards),true),
    section('cashier',heading(deposits)+prose(banking)+heading(withdrawals)+prose(timing)+heading('FICA / KYC')+prose(verification),true),
    section('trust',table([topic,detail],[[license,licensing],[support,safety]]),true),
    reviewProviderStrip({id:slug+'-providers',heading:label('providers'),providers,
      previous:loc('Previous providers','Vorherige Anbieter','Proveedores anteriores','Fornitori precedenti','Poprzedni dostawcy','Попередні провайдери','Fornecedores anteriores','Fournisseurs précédents','पिछले प्रदाता','Edelliset pelintarjoajat'),
      next:loc('Next providers','Nächste Anbieter','Proveedores siguientes','Fornitori successivi','Następni dostawcy','Наступні провайдери','Fornecedores seguintes','Fournisseurs suivants','अगले प्रदाता','Seuraavat pelintarjoajat'),
    }),
    section('pros',reviewCards([[pros,points.slice(0,4)],[cons,points.slice(4)]],{comparison:true})),
    section('suitability',reviewCards([[label('games'),fit[0]],[beforeSignup,fit[1]]])),
    section('faq','<div class="timeline">'+faq.map((q,n)=>heading(q)+`<p>${esc(answers[n])}</p>`).join('')+'</div>'),
  ];
  const file = '.'+route(lang)+'index.html', html = rename(read('.'+route(lang,baseBrand)+'index.html'));
  const oldHero = html.match(/<section class="hero container">[\s\S]*?<\/section>/)?.[0];
  const json = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)?.[1];
  if (!oldHero || !json) throw Error(`Missing approved template: ${lang}`);
  const stamp = new Intl.DateTimeFormat(lang === 'pt' ? 'pt-PT' : lang,{dateStyle:'long',timeZone:'UTC'}).format(new Date(date));
  const hero = oldHero.replace(/<h1[^>]*>[\s\S]*?<\/h1>/,()=>`<h1>${esc(h1)}</h1>`)
    .replace(/<p class="hero-subtitle">[\s\S]*?<\/p>/,()=>`<p class="hero-subtitle">${esc(intro)}</p>`)
    .replace(/<p class="hero-subtitle editorial-meta">[\s\S]*?<\/p>/,()=>`<p class="hero-subtitle editorial-meta">${esc(reviewed)}: <time datetime="${date}">${esc(stamp)}</time></p>`)
    .replace(/<img class="brand-logo"[^>]*>/,()=>`<img class="brand-logo" src="/${esc(brand.image)}" alt="${esc(brand.name)}" width="216" height="66" loading="eager" decoding="async" />`)
    .replaceAll(template.bgColor,brand.bgColor);
  const features = `<section class="container features-section glass-section brand-highlights--compact" id="brand-why-section"><div class="brand-why-heading"><h2 class="title">${esc(label('highlights'))}</h2><button class="brand-why-media" type="button" aria-expanded="false" aria-controls="brand-why-section" aria-label="${esc(openImage)}"><img src="${esc(capture)}" alt="" width="1511" height="741" loading="eager" fetchpriority="high" decoding="async" /></button></div><div class="features-grid premium-grid">`+
    facts.map(([key,value],n)=>`<div class="feature-card glass-card">${siteIconMarkup(['bonus','bonus','wallet','shield'][n],'site-icon brand-highlight-icon',18)}<strong>${esc(key)}</strong><span>${esc(value)}</span></div>`).join('')+'</div></section>';
  const geo = reviewCountries({heading:label('countries'),countries,payments:{heading:label('methods'),methods:brand.payments,locale:lang}});
  const gallery = renderBrandNewGamesPanel({games,pageBrand:brand,brandName:brand.name,escapeHtml:esc,localeText:loc});
  const graph = JSON.parse(json);
  Object.assign(graph['@graph'].find(n=>n['@type']==='WebPage'),{name:title,description,datePublished:date,dateModified:date,image:capture});
  graph['@graph'].find(n=>n['@type']==='BreadcrumbList').itemListElement.at(-1).name=h1;
  graph['@graph'].find(n=>n['@type']==='FAQPage').mainEntity=faq.map((name,n)=>({'@type':'Question',name,acceptedAnswer:{'@type':'Answer',text:answers[n]}}));
  const meta = {description,'og:description':description,'twitter:description':description,'og:title':title,'twitter:title':title,'og:image':capture,'twitter:image':capture,'brand-snapshot-intro':intro};
  const output=html.replace(/(<script type="application\/ld\+json">)[\s\S]*?(<\/script>)/,(_,a,b)=>a+JSON.stringify(graph).replaceAll('<','\\u003c')+b)
    .replace(/<title>[\s\S]*?<\/title>/,()=>`<title>${esc(title)}</title>`)
    .replace(/(<meta\s+(?:name|property)="([^"]+)"\s+content=")[^"]*(")/g,(all,a,key,b)=>Object.hasOwn(meta,key)?a+esc(meta[key])+b:all)
    .replace(/<section class="hero container">[\s\S]*?<main class="content-review">[\s\S]*?<\/main>/,()=>[hero,gallery,features,geo,'<main class="content-review">\n      '+sections.join('\n      ')+'\n    </main>'].join('\n\n    '));
  save(file,syncDefaultTheme(output).trimEnd()+'\n');

  const dirPath='.'+prefix(lang)+'casinos-and-betting/index.html', dir=read(dirPath);
  const current=[...dir.matchAll(/<article class="casino-list-row"[^>]*>[\s\S]*?<\/article>/g)].map(m=>m[0]).find(row=>row.includes(`href="${route(lang)}"`));
  if(!current) throw Error(`Missing existing Pantherbet directory row: ${lang}`);
  let ordinal=0;
  const updated=current.replace(/(<p class="casino-bonus">\s*<strong>[^<]+<\/strong>\s*)[\s\S]*?(\s*<\/p>)/g,(line,a,b)=>++ordinal===2?a+esc(bonusHeadline)+b:line);
  if(ordinal!==3) throw Error(`Incomplete Pantherbet row: ${lang}`);
  save(dirPath,dir.replace(current,()=>updated));
  if(lang!=='en') {
    const mapPath=`scripts/brand-bonus-translations/${lang}.js`, source=read(mapPath);
    const entries=JSON.parse(source.match(/export default (\{[\s\S]*\});/)[1]);
    if (!BRANDS.some(other => other.bonus === 'First Deposit Bonus - 100% Up to R3 000')) delete entries['First Deposit Bonus - 100% Up to R3 000'];
    if (!BRANDS.some(other => other.bonus === 'Welcome offer: up to R15,000 + 450 spins')) delete entries['Welcome offer: up to R15,000 + 450 spins'];
    entries[brand.bonus]=bonusHeadline;
    save(mapPath,source.replace(/export default \{[\s\S]*\};/,()=>`export default ${JSON.stringify(entries,null,2)};`));
  }
  const url=origin+route(lang), row=[...sitemap.matchAll(/  <url>\n[\s\S]*?  <\/url>/g)].map(m=>m[0]).find(r=>r.includes(`<loc>${url}</loc>`));
  if(!row) throw Error(`Missing existing sitemap URL: ${lang}`);
  const updatedRow=row.includes('<lastmod>')?row.replace(/<lastmod>[^<]+<\/lastmod>/,`<lastmod>${date}</lastmod>`):row.replace('</loc>',`</loc>\n    <lastmod>${date}</lastmod>`);
  sitemap=sitemap.replace(row,()=>updatedRow);
}
save('sitemap.xml',sitemap);
