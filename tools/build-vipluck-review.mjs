import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { BRANDS } from '../scripts/brands.js';
import { BRAND_HOMEPAGE_SCREENSHOTS } from '../scripts/brand-homepage-screenshots.js';
import { BRAND_NEW_GAMES } from '../scripts/brand-new-games.js';
import { getReviewProviders } from '../scripts/brand-review-providers.js';
import { COUNTRIES } from '../scripts/countries.js';
import { renderBrandNewGamesPanel } from '../scripts/pages/brand-layout.js';
import { reviewSectionLabel } from '../scripts/pages/brand-review-order.js';
import { siteIconMarkup } from '../scripts/site-icons.js';
import { escapeReview as esc, reviewCards, reviewCountries, reviewProviderStrip, reviewTable } from './brand-review-template.mjs';
import { locales } from './jackspay-review-copy.mjs';
import { copy as labels } from './slotsandcasino-review-copy.mjs';
import { vipluckCopy } from './vipluck-review-copy.mjs';
import { syncDefaultTheme } from './sync-default-theme.mjs';

const slug = 'vipluck', baseBrand = 'spinko-2', origin = 'https://spincresta.com';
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
  if (check) { console.error(`Stale VIPLuck artifact: ${file}`); process.exitCode = 1; return; }
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, output);
}
if (!brand.hasDetailPage || brand.countries.join() !== 'AU,AT,BE,CA,HR,CZ,DE,HU,IE,IT,NZ,PL,ES,SK,DK,FR,PT' ||
    brand.bonus !== vipluckCopy.en[0][3] || !existsSync(brand.image) || !capture || games?.length !== 6 || providers.length < 20 ||
    !brand.payments.every(method => existsSync(`icons/payments/${method}.svg`))) throw Error('Incomplete VIPLuck registry');

for (const [i, lang] of locales.entries()) {
  const loc = (...values) => values[i], label = key => reviewSectionLabel(key, loc);
  const [head, intro, welcome, terms, other, catalog, live, sports, rewards, banking, timing, verification, licensing, safety, comparison, suitability, questions] = vipluckCopy[lang];
  const [title, h1, description, bonusHeadline] = head;
  const [reviewed, , , , , wagering, , , , , , , , , , deposits, withdrawals, , , , topic, detail, license, , , support, pros, cons, beforeSignup] = labels[lang][3].split('|');
  const minimum = loc('Minimum bonus deposit','Mindesteinzahlung für den Bonus','Depósito mínimo para el bono','Deposito minimo per il bonus','Minimalna wpłata do bonusu','Мінімальний депозит для бонусу','Depósito mínimo para o bónus','Dépôt minimum pour le bonus','बोनस के लिए न्यूनतम जमा','Bonuksen vähimmäistalletus');
  const sum = loc('deposit + bonus','Einzahlung + Bonus','depósito + bono','deposito + bonus','wpłata + bonus','депозит + бонус','depósito + bónus','dépôt + bonus','जमा + बोनस','talletus + bonus');
  const licenseStatus = loc('Tobique (operator listed)','Tobique (Betreiber registriert)','Tobique (operador registrado)','Tobique (operatore registrato)','Tobique (operator w rejestrze)','Тобік (оператор у реєстрі)','Tobique (operador registado)','Tobique (opérateur inscrit)','Tobique (ऑपरेटर पंजीकृत)','Tobique (operaattori rekisterissä)');
  const otherTitle = loc("Other casino promotions","Weitere Casino-Aktionen","Otras promociones de casino","Altre promozioni del casinò","Inne promocje kasynowe","Інші акції казино","Outras promoções de casino","Autres promotions du casino","अन्य कैसीनो ऑफर","Muut kasinokampanjat");
  const liveTitle = loc('Live casino','Live-Casino','Casino en vivo','Casinò dal vivo','Kasyno na żywo','Лайв-казино','Casino ao vivo','Casino en direct','लाइव कैसीनो','Livekasino');
  const openImage = loc('Enlarge casino screenshot','Casino-Screenshot vergrößern','Ampliar la captura del casino','Ingrandisci la schermata del casinò','Powiększ zrzut ekranu kasyna','Збільшити знімок екрана казино','Ampliar a captura de ecrã do casino','Agrandir la capture d’écran du casino','कैसीनो का स्क्रीनशॉट बड़ा करें','Suurenna kasinon kuvakaappaus');
  const names = new Intl.DisplayNames(lang === 'pt' ? 'pt-PT' : lang, {type:'region'});
  const countries = brand.countries.map(code => {
    const country = COUNTRIES.find(c => c.code === code.toLowerCase());
    if (!country) return { name: names.of(code), flagEmoji: String.fromCodePoint(...[...code].map(char => 0x1F1E6 + char.charCodeAt(0) - 65)) };
    const href = prefix(lang) + 'online-casinos/' + country.slug + '/', flag = '/icons/' + country.slug + '-flag-icon.svg';
    if (!existsSync('.' + href + 'index.html') || !existsSync('.' + flag)) throw Error('Missing country assets: ' + code);
    return { name: names.of(code), href, flag };
  });
  const facts = [[label('bonuses'), bonusHeadline], [wagering, '35× ('+sum+')'], [minimum, '20 EUR'], [license, licenseStatus]];
  const fit = suitability.split('|'), points = comparison.split('|'), faq = questions.split('|');
  const answers = [welcome, terms, other, live, sports, banking, timing, verification, rewards, licensing];
  if (fit.length !== 2 || points.length !== 8 || faq.length !== answers.length) throw Error(`Incomplete VIPLuck copy: ${lang}`);
  const section = (key, body, tab = false) => `<section class="container" id="${key === 'faq' ? 'faq' : slug + '-' + key}" data-review-section="${key}"${tab ? ' data-review-details' : ''}><h2 class="title">${esc(label(key))}</h2>${body}</section>`;
  const sections = [
    section('summary',table([topic,detail],facts)),
    section('bonuses',prose(welcome)+heading(otherTitle)+prose(other),true),
    section('bonus-terms',prose(terms),true),
    section('games',prose(catalog)+heading(liveTitle)+prose(live),true),
    section('sports',prose(sports),true),
    section('rewards',prose(rewards),true),
    section('cashier',heading(deposits)+prose(banking)+heading(withdrawals)+prose(timing)+heading('KYC')+prose(verification),true),
    section('trust',table([topic,detail],[[license,licensing],[support,safety]]),true),
    reviewProviderStrip({ id: slug+'-providers', heading:label('providers'), providers,
      previous:loc('Previous providers','Vorherige Anbieter','Proveedores anteriores','Fornitori precedenti','Poprzedni dostawcy','Попередні провайдери','Fornecedores anteriores','Fournisseurs précédents','पिछले प्रदाता','Edelliset pelintarjoajat'),
      next:loc('Next providers','Nächste Anbieter','Proveedores siguientes','Fornitori successivi','Następni dostawcy','Наступні провайдери','Fornecedores seguintes','Fournisseurs suivants','अगले प्रदाता','Seuraavat pelintarjoajat'),
    }),
    section('pros',reviewCards([[pros,points.slice(0,4)],[cons,points.slice(4)]],{comparison:true})),
    section('suitability',reviewCards([[label('games'),fit[0]],[beforeSignup,fit[1]]])),
    section('faq','<div class="timeline">'+faq.map((q,n)=>heading(q)+`<p>${esc(answers[n])}</p>`).join('')+'</div>'),
  ];
  const html = rename(read('.'+route(lang,baseBrand)+'index.html'));
  const oldHero = html.match(/<section class="hero container">[\s\S]*?<\/section>/)?.[0];
  const json = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)?.[1];
  if (!oldHero || !json) throw Error(`Missing approved review template: ${lang}`);
  const stamp = new Intl.DateTimeFormat(lang === 'pt' ? 'pt-PT' : lang,{dateStyle:'long',timeZone:'UTC'}).format(new Date(date));
  const hero = oldHero.replace(/<h1[^>]*>[\s\S]*?<\/h1>/,()=>`<h1>${esc(h1)}</h1>`)
    .replace(/<p class="hero-subtitle">[\s\S]*?<\/p>/,()=>`<p class="hero-subtitle">${esc(intro)}</p>`)
    .replace(/<p class="hero-subtitle editorial-meta">[\s\S]*?<\/p>/,()=>`<p class="hero-subtitle editorial-meta">${esc(reviewed)}: <time datetime="${date}">${esc(stamp)}</time></p>`)
    .replace(/<img class="brand-logo"[^>]*>/,()=>`<img class="brand-logo" src="/${esc(brand.image)}" alt="${esc(brand.name)}" width="206" height="98" loading="eager" decoding="async" />`)
    .replaceAll(template.bgColor,brand.bgColor);
  const features = `<section class="container features-section glass-section brand-highlights--compact" id="brand-why-section"><div class="brand-why-heading"><h2 class="title">${esc(label('highlights'))}</h2><button class="brand-why-media" type="button" aria-expanded="false" aria-controls="brand-why-section" aria-label="${esc(openImage)}"><img src="${esc(capture)}" alt="" width="1512" height="741" loading="eager" fetchpriority="high" decoding="async" /></button></div><div class="features-grid premium-grid">`+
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
  save('.'+route(lang)+'index.html',syncDefaultTheme(output).trimEnd()+'\n');

  const dirPath='.'+prefix(lang)+'casinos-and-betting/index.html', dir=read(dirPath);
  const rows=[...dir.matchAll(/<article class="casino-list-row"[^>]*>[\s\S]*?<\/article>/g)].map(m=>m[0]);
  const from=rows.find(row=>row.includes(`href="${route(lang,baseBrand)}"`)), current=rows.find(row=>row.includes(`href="${route(lang)}"`));
  if (!from) throw Error(`Missing directory template: ${lang}`);
  let ordinal=0;
  const updated=rename(from).replaceAll(template.bgColor,brand.bgColor).replace(/(<p class="casino-bonus">\s*<strong>[^<]+<\/strong>\s*)[\s\S]*?(\s*<\/p>)/g,(line,a,b)=>++ordinal===2?a+esc(bonusHeadline)+b:ordinal===3?a+esc(countries.map(c=>c.name).join(', '))+b:line);
  if (ordinal!==3 || !updated.includes(esc(brand.urlCasino))) throw Error(`Incomplete VIPLuck directory row: ${lang}`);
  if (current) save(dirPath,dir.replace(current,()=>updated));
  else {
    const bucket=dir.match(/<section class="content" id="letter-V">[\s\S]*?<\/section>/)?.[0];
    const bucketRows=[...(bucket??'').matchAll(/<article class="casino-list-row"[^>]*>[\s\S]*?<\/article>/g)].map(m=>m[0]);
    const next=bucketRows.find(row=>row.match(/<strong class="casino-name">([^<]+)/)?.[1].localeCompare(brand.name,'en')>0);
    const anchor=next??bucketRows.at(-1);
    if (!anchor) throw Error(`Missing VIPLuck directory position: ${lang}`);
    save(dirPath,dir.replace(bucket,()=>bucket.replace(anchor,()=>next?updated+'\n            '+anchor:anchor+'\n            '+updated)));
  }
  if (lang!=='en') {
    const mapPath=`scripts/brand-bonus-translations/${lang}.js`, source=read(mapPath);
    const entries=JSON.parse(source.match(/export default (\{[\s\S]*\});/)[1]);
    entries[brand.bonus]=bonusHeadline;
    save(mapPath,source.replace(/export default \{[\s\S]*\};/,()=>`export default ${JSON.stringify(entries,null,2)};`));
  }
}

let sitemap=read('sitemap.xml');
for (const lang of locales) {
  const url=origin+route(lang), from=origin+route(lang,baseBrand);
  const rows=[...sitemap.matchAll(/  <url>\n[\s\S]*?  <\/url>/g)].map(m=>m[0]);
  const model=rows.find(row=>row.includes(`<loc>${from}</loc>`)), current=rows.find(row=>row.includes(`<loc>${url}</loc>`));
  const next=rows.find(row=>row.match(/<loc>([^<]+)/)?.[1].localeCompare(url,'en')>0);
  if (!model || (!current&&!next)) throw Error(`Missing sitemap template: ${lang}`);
  const row=model.replace(from,url).replace(/<lastmod>[^<]+<\/lastmod>/,`<lastmod>${date}</lastmod>`);
  sitemap=current?sitemap.replace(current,()=>row):sitemap.replace(next,()=>row+'\n'+next);
}
save('sitemap.xml',sitemap);
