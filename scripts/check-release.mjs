import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
const c=JSON.parse(readFileSync('site.config.json','utf8'));
const html=readFileSync('dist/index.html','utf8');
assert(html.includes(c.cityForms.prepositional)&&html.includes('https://'+c.domain+'/'));
const {theme}=JSON.parse(readFileSync('site-theme.json','utf8'));
assert.ok(['standard-v1','newyear-v2','winter-v3'].includes(theme),'Unknown site theme');
assert.deepEqual([...html.matchAll(/data-site-theme="([^"]+)"/g)].map(([,value])=>value),[theme],'Expected one selected layout');
if(theme==='standard-v1'){
 assert(html.includes('lg:grid-cols-[1.1fr_1fr]')&&html.includes('aspect-[4/5]'),'Reference layout missing');
}else if(theme==='newyear-v2'){
 assert.ok(html.includes('winter-spread')&&html.includes('winter-lights-right')&&html.includes('winter-photo'),'Seasonal layout missing');
 for(const width of [560,840,1120]){
  const image='/images/newyear-living-room-'+width+'.webp';
  assert.ok(html.includes(image)&&existsSync('dist'+image),'Missing '+image);
 }
}else{
 assert.ok(html.includes('snow-layout') && html.includes('data-winter-closing'), 'Winter layout missing');
 assert.equal((html.match(/data-monthly-cleaning-badge/g) ?? []).length, 1, 'Expected one area badge');
 assert.ok(html.includes('убрано за последние 30 дней') && !/к новому году|Керч|winter-lights-right/i.test(html));
 for (const width of [560,840,1120]) {
  const src='/images/newyear-living-room-'+width+'.webp';
  assert.ok(html.includes(src) && existsSync('dist'+src), 'Missing '+src);
 }
 for (const asset of ['bough','frost','snow']) assert.ok(existsSync('dist/images/winter-'+asset+'.webp'));
}
assert.ok(!existsSync('dist/site-theme.json'),'Theme selector is build-only');
for(const file of ['CNAME','favicon.ico','robots.txt','sitemap.xml','privacy.html','site.webmanifest',c.heroPath,c.ogPath,'metrika.js'])assert(existsSync('dist/'+file),'Missing '+file);
assert.equal(readFileSync('dist/CNAME','utf8').trim(),c.domain);
for(const m of html.matchAll(/(?:src|href)=["']([^"']+)["']/g)){
 const u=new URL(m[1],'https://'+c.domain+'/');
 if(u.hostname===c.domain&&/^\/(assets|images)\//.test(u.pathname))assert(existsSync('dist'+decodeURIComponent(u.pathname)),'Missing '+u.pathname);
}
let ld=0;
for(const m of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)){
 const obj=JSON.parse(m[1]);
 if(obj.hasOfferCatalog){assert.deepEqual(obj.hasOfferCatalog.itemListElement.map(x=>x.priceSpecification.price),c.rates);ld++;}
}
assert(ld>0,'Structured prices missing');
for(const f of ['robots.txt','sitemap.xml','privacy.html'])assert(readFileSync('dist/'+f,'utf8').includes(c.domain));
const metrika=readFileSync('dist/metrika.js','utf8');
assert.equal(Number(metrika.match(/var id = (\d+)/)?.[1]),c.metrikaId);
for(const goal of ['click_phone','click_max','click_telegram','click_whatsapp','calc_interaction'])assert(metrika.includes(goal));
console.log('Release passed: configured city/SEO/structured prices/assets/layout/analytics code');
