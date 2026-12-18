// Dry-run by default; only insert missing editorial article catalogue entries.
import fs from 'node:fs';

const envIndex = process.argv.indexOf('--env-file');
if (envIndex < 0 || !process.argv[envIndex + 1]) throw Error('Supply --env-file <private backend environment file>');
process.loadEnvFile(process.argv[envIndex + 1]);
const endpoint = process.env.SUPABASE_URL?.replace(/\/$/, '');
const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY;
if (!endpoint || !key || new URL(endpoint).protocol !== 'https:') throw Error('Missing backend configuration');
const config = await fetch('https://api.spincresta.com/api/auth-config', {headers:{Origin:'https://spincresta.com'}});
if (!config.ok || (await config.json()).supabaseUrl?.replace(/\/$/,'') !== endpoint) throw Error('Production Supabase project mismatch');
const headers = { apikey:key, Authorization:'Bearer '+key, 'Content-Type':'application/json' };
const published = fs.readdirSync('tools/news').filter(file=>file.endsWith('.json')).map(file=>{
  const slug=file.slice(0,-5);
  const title=JSON.parse(fs.readFileSync('tools/news/'+file,'utf8')).translations.en.title;
  return {slug,title,path:'/articles/'+slug+'/',is_active:true};
});
const guide='how-to-choose-an-online-casino';
const guidePath='/blog/'+guide+'/';
const title=fs.readFileSync('.'+guidePath+'index.html','utf8').match(/<h1 id="article-title">([^<]+)<\/h1>/)?.[1];
published.push({slug:guide,title,path:guidePath,is_active:true});
for (const article of published) {
  if (!article.title || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(article.slug)) throw Error('Invalid article catalogue entry');
  for (const locale of ['','de/','es/','it/','pl/','uk/','pt/','fr/','hi/','fi/']) {
    const file='./'+locale+article.path.slice(1)+'index.html';
    if (!fs.existsSync(file)) throw Error('Missing localized article: '+file);
  }
}
const response=await fetch(endpoint+'/rest/v1/feedback_articles?select=slug,is_active&limit=1000',{headers});
if (!response.ok) throw Error('Could not read the article catalogue ('+response.status+'). Apply the additive migration before syncing.');
const existing=new Map((await response.json()).map(article=>[article.slug,article.is_active]));
const missing=published.filter(article=>!existing.has(article.slug));
const inactive=published.filter(article=>existing.get(article.slug)===false);
console.log(JSON.stringify({checkedArticles:published.length,missingArticles:missing.map(a=>a.slug),inactiveArticles:inactive.map(a=>a.slug)}));
if(process.argv.includes('--apply')&&missing.length){
  const inserted=await fetch(endpoint+'/rest/v1/feedback_articles?on_conflict=slug',{
    method:'POST',headers:{...headers,Prefer:'resolution=ignore-duplicates,return=minimal'},body:JSON.stringify(missing),
  });
  if(!inserted.ok)throw Error('Could not insert missing article records');
  console.log('Registered '+missing.length+' articles without changing existing records.');
}
