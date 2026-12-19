import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import worker,{refresh,screen} from '../worker.js';
import {DAY,bundled,source} from '../src/feeds.js';
const csv=readFileSync('public/api/orbits.csv','utf8'),t=Date.parse(bundled);
const get=(suffix='',method='GET')=>new Request('https://example.test/api/orbits.csv'+suffix,{method});
function host(){
  const state={metadata:null,data:null,puts:0,reads:0,requests:0};
  const env={
    ASSETS:{fetch:()=>new Response('backup',{headers:{'Content-Type':'text/csv'}})},
    ORBITS:{
      async getWithMetadata(){state.reads++;return {metadata:state.metadata,value:state.data?new Response(state.data).body:null}},
      async put(key,value,options){state.puts++;state.data=value;state.metadata=options.metadata}
    }
  };
  const download=async url=>{assert.equal(url,source);state.requests++;return new Response(csv)};
  return {env,state,download};
}
test('Refresh screens size, shrinkage, epoch, header and end of file',()=>{
  screen(csv,t);
  for(const bad of [csv.replace('OBJECT_NAME','OBJECT_BAD'),csv.slice(0,100000),csv+'broken row\n',csv.replace(',25544,',',25545,')])assert.throws(()=>screen(bad,t));
  assert.throws(()=>screen(csv,t,csv.length*1.2));
  assert.throws(()=>screen(csv,t+4*DAY));
});
test('Cron updates KV once, throttles retries, streams data and serves HEAD',async()=>{
  const {env,download,state}=host();
  await refresh(env,t+1000,download);
  await refresh(env,t+3600000,download);
  assert.equal(state.requests,1);assert.equal(state.puts,1);
  const res=await worker.fetch(get(),env);
  assert.equal(res.headers.get('X-Orbits-As-Of'),new Date(t+1000).toISOString());
  assert.equal(await res.text(),csv);
  assert.equal((await worker.fetch(get('','HEAD'),env)).body,null);
  const before=state.reads;
  assert.equal(await (await worker.fetch(get('?snapshot=1'),env)).text(),'backup');
  assert.equal(state.reads,before);assert.equal(state.requests,1);
});
test('Bad source and upstream rate limiting leave prior data intact',async()=>{
  const {env,download,state}=host();await refresh(env,t+1000,download);
  const stamp=state.metadata.stamp;
  for(const res of [new Response('<html>error</html>'),new Response('',{status:429}),new Response(csv.slice(0,10000))]){
    await assert.rejects(refresh(env,t+10800000,async()=>res));
  }
  assert.equal(state.metadata.stamp,stamp);assert.equal(state.puts,1);
});
test('Empty, older or unavailable KV serves bundled CSV. POST never writes',async()=>{
  const {env,state}=host();
  for(const condition of ['empty','old','offline']){
    if(condition==='old'){state.metadata={stamp:new Date(t-DAY).toISOString()};state.data='old'}
    if(condition==='offline')env.ORBITS.getWithMetadata=async()=>{throw Error('simulated outage')};
    const res=await worker.fetch(get(),env);
    assert.equal(res.headers.get('X-Orbits-As-Of'),bundled);assert.equal(await res.text(),'backup');
  }
  assert.equal((await worker.fetch(get('','POST'),env)).status,405);
  assert.equal(state.puts,0);
});
