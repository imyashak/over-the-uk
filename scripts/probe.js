// Smoke-check a running Worker without sending a request to CelesTrak.
import assert from 'node:assert/strict';
import {checkFeed,clockMode} from '../src/feeds.js';
const origin=new URL(process.argv[2]||'http://127.0.0.1:8797').origin;
const get=async(path,status=200)=>{
 const r=await fetch(origin+path,{signal:AbortSignal.timeout(15000)});
 console.log(path,r.status,r.headers.get('Content-Type'));
 assert.equal(r.status,status,path);
 return r;
};
for(const path of ['/','/stories/','/tools/','/about/','/archive/?sat=43619']){
 const res=await get(path);
 assert.match(res.headers.get('content-security-policy')||'',/worker-src 'self'/);
 assert.equal(res.headers.get('x-content-type-options'),'nosniff');
 const html=await res.text();assert.match(html,/property="og:image" content="https?:\/\/[^"]+\/share.jpg"/);
 if(path==='/'){
   const url=html.match(/data-engine="([^"]+)"/)[1],js=await get(url);
   assert.match(js.headers.get('content-type'),/javascript/);
   assert.match(js.headers.get('cache-control')||'',/immutable/);
 }
}
assert.match((await get('/share.jpg')).headers.get('content-type'),/jpeg/);
for(const path of ['/api/orbits.csv','/api/orbits.csv?snapshot=1']){
 const res=await get(path),stamp=res.headers.get('X-Orbits-As-Of');
 assert.ok(stamp);
 const data=checkFeed(await res.text(),Date.parse(stamp));
 console.log(stamp,data.count,'records, replay:',clockMode(stamp,Date.now()).replay);
}
await get('/missing-test',404);
console.log('Worker smoke test passed.');
