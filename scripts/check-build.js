import assert from 'node:assert/strict';
import {readFileSync,readdirSync,statSync,existsSync} from 'node:fs';
import {join,resolve,sep} from 'node:path';
import {gzipSync} from 'node:zlib';
import {renderArchive} from '../src/archive.js';
import {route,vehicles,agencies,sites,missions,satellites} from '../src/archive-model.js';
import {topics} from '../src/stories-model.js';
const dir='dist',base='https://local.test';
const files=readdirSync(dir,{recursive:true}).filter(f=>statSync(join(dir,f)).isFile());
const read=f=>readFileSync(join(dir,f),'utf8');
const headers=read('_headers');
assert.match(headers,/Content-Security-Policy: default-src 'self'/);assert.match(headers,/worker-src 'self'/);
assert.match(headers,/X-Content-Type-Options: nosniff/);
const docs=new Map(),refs=new Set();
function collect(html,path){
  for(const [,list] of html.matchAll(/(?:image)?srcset="([^"]+)"/g))for(const entry of list.split(','))refs.add(entry.trim().split(' ')[0]);
  for(const [,link] of html.matchAll(/(?:href|src|data-engine)="([^"]+)"/g)){
    const u=new URL(link.replaceAll('&amp;','&'),base+path);
    if(u.origin===base)refs.add(u.pathname+u.search+u.hash);
    else assert.equal(u.protocol,'https:',link);
  }
}
for(const f of files){
  assert.ok(!/\.env|\.git|node_modules|\.map$|\.pem$|\.taste-skill/.test(f),'Unexpected release file '+f);
  assert.ok(statSync(join(dir,f)).size<25*1024*1024,f+' too large');
  if(f.endsWith('.css'))for(const [,url] of read(f).matchAll(/url\(["']?(\/[^)'"]+)["']?\)/g))refs.add(url);
  if(!f.endsWith('.html'))continue;
  const path='/'+f.replace(/index\.html$/,'');
  const content=read(f);docs.set(path,content);
  assert.match(content,/<title>[^<]*Orbit Watch[^<]*<\/title>/);
  assert.match(content,/property="og:site_name" content="Orbit Watch"/);
  assert.equal(content.split('aria-label="Orbit Watch home"').length,3,path);
  assert.match(content,/<html lang="en-GB"/);assert.match(content,/property="og:image"/);
  assert.ok(!content.includes('undefined')&&!content.includes('NaN'),path);
  assert.equal((content.match(/<h1[\s>]/g)||[]).length,1,path+' page heading count');
  collect(content,path);
  const ids=[...content.matchAll(/\sid="([^"]+)"/g)].map(x=>x[1]);
  assert.equal(ids.length,new Set(ids).size,'Duplicate id in '+path+': '+ids.filter((x,i)=>ids.indexOf(x)!==i));
}
for(const [file,side] of [['favicon-32.png',32],['apple-touch-icon.png',180]]){
  const png=readFileSync(join(dir,file));
  assert.equal(png.toString('ascii',1,4),'PNG',file);
  assert.deepEqual([png.readUInt32BE(16),png.readUInt32BE(20)],[side,side],file);
}
assert.match(read('favicon.svg'),/<title>Orbit Watch<\/title>.*<circle/s);
assert.match(read('favicon.svg'),/prefers-color-scheme:dark/);
for(const asset of ['/share.jpg','/art/marble.webp','/art/night.webp','/art/stars.svg','/api/orbits.csv'])refs.add(asset);
let records=0;
for(const [type,items] of Object.entries({vehicle:vehicles,provider:agencies,site:sites,mission:missions,sat:satellites})){
  for(const row of items){
    const params=new URLSearchParams({[type]:row.id});
    const html=renderArchive(params);
    assert.ok(!html.includes('Record unavailable')&&!html.includes('undefined')&&!html.includes('NaN'),String(params));
    collect(html,'/archive/');records++;
  }
}
for(const path of refs){
  const u=new URL(path,base);
  const file=resolve(dir,'.'+u.pathname+(u.pathname.endsWith('/')?'index.html':''));
  assert.ok(file.startsWith(resolve(dir)+sep)&&existsSync(file),path);
  if(u.pathname==='/archive/'){
    const r=route(u.searchParams);
    if(r.type)assert.ok(r.record,'Missing archive record '+path);
  }
  if(u.hash&&docs.has(u.pathname)){
    const hash=u.hash.slice(1);
    if(u.pathname==='/stories/'&&hash.startsWith('map/'))continue;
    assert.ok(docs.get(u.pathname).includes('id="'+hash+'"'),'Missing anchor '+path);
  }
}
for(const name of Object.keys(topics))assert.ok(docs.get('/stories/').includes('id="'+name+'"'));
assert.ok(files.length<1000&&docs.size===6);
const size=f=>gzipSync(readFileSync(join(dir,f))).length;
for(const f of files.filter(f=>f.endsWith('.js'))){
  assert.ok(size(f)<250000,f+' over JS budget');
  assert.ok(!read(f).includes('/Users/'),'Local path leaked into '+f);
}
console.log('Release checked:',files.length,'files,',records,'record views,',refs.size,'distinct internal targets.');
console.log('Total compressed script size across all routes:',files.filter(f=>f.endsWith('.js')).reduce((n,f)=>n+size(f),0),'bytes.');
