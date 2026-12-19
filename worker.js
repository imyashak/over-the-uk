import {source,bundled,readOrbit,DAY} from './src/feeds.js';
const KEY='celestrak-active-v1';
// Scheduled fetch only. A page view never calls CelesTrak. Keep I/O streamed on
// reads and use indexOf on the scheduled path to stay within a small CPU budget.
// The application also validates the complete file in a dedicated browser worker.
export function screen(csv,when,previous=0){
  if(csv.length<1500000||csv.length>14000000||csv.length<previous*.9||
    !csv.startsWith('OBJECT_NAME,OBJECT_ID,EPOCH,MEAN_MOTION,')||
    !csv.includes('CLASSIFICATION_TYPE,NORAD_CAT_ID,ELEMENT_SET_NO')||
    csv.indexOf(',25544,')===-1)throw Error('Unrecognised feed');
  const first=csv.indexOf('\n')+1,last=csv.lastIndexOf('\n',csv.length-4)+1;
  let valid=0,recent=0,six=false;
  function probe(start){
    const end=csv.indexOf('\n',start);
    const data=readOrbit(csv.slice(start,end<0?undefined:end).trimEnd());
    if(!data)throw Error('Damaged record');
    if(data.NORAD_CAT_ID>=100000)six=true;
    valid++;
    if(Math.abs(Date.parse(data.EPOCH+'Z')-when)<3*DAY)recent++;
    return data;
  }
  const iss=probe(csv.lastIndexOf('\n',csv.indexOf(',25544,'))+1);
  if(iss.NORAD_CAT_ID!==25544||Math.abs(Date.parse(iss.EPOCH+'Z')-when)>=2*DAY)throw Error('ISS epoch is stale');
  probe(first);probe(last);
  for(let k=1;k<40;k++)probe(csv.indexOf('\n',Math.floor(csv.length*k/40))+1);
  if(!six||recent<.8*valid)throw Error('Stale or incomplete response');
}
export async function refresh(env,now=Date.now(),download=fetch){
  const prior=await env.ORBITS.getWithMetadata(KEY,{type:'stream'});
  await prior.value?.cancel?.();
  const age=now-Date.parse(prior.metadata?.stamp);
  if(age<2*3600000)return;
  const response=await download(source,{headers:{Accept:'text/csv','Accept-Encoding':'gzip, br'},signal:AbortSignal.timeout(40000)});
  if(!response.ok)throw Error('GP request returned '+response.status);
  const body=await response.text();
  screen(body,now,prior.metadata?.size);
  const stamp=new Date(now).toISOString();
  await env.ORBITS.put(KEY,body,{metadata:{stamp,size:body.length}});
  console.log('Orbit cache updated',stamp,body.length);
}
export default {
  async scheduled(event,env){await refresh(env,Date.now())},
  async fetch(request,env){
    const url=new URL(request.url);
    if(!['GET','HEAD'].includes(request.method))return new Response(null,{status:405,headers:{Allow:'GET, HEAD'}});
    if(url.pathname==='/api/orbits.csv'){
      if(!url.searchParams.has('snapshot')){
        try{
          const {value,metadata}=await env.ORBITS.getWithMetadata(KEY,{type:'stream',cacheTtl:600});
          if(value&&Date.parse(metadata?.stamp)>Date.parse(bundled)){
            return new Response(request.method==='HEAD'?null:value,{headers:{
              'Content-Type':'text/csv; charset=utf-8','X-Orbits-As-Of':metadata.stamp,
              'X-Content-Type-Options':'nosniff','Cache-Control':'public, max-age=600',
              'Content-Security-Policy':"default-src 'none'; frame-ancestors 'none'"
            }});
          }
        }catch(error){console.warn('KV unavailable, using bundled orbits',error.message)}
      }
      const fallback=await env.ASSETS.fetch(request);
      const res=new Response(fallback.body,fallback);
      res.headers.set('X-Orbits-As-Of',bundled);
      return res;
    }
    const page=await env.ASSETS.fetch(request);
    if(!page.ok||request.method==='HEAD'||!page.headers.get('content-type')?.includes('text/html'))return page;
    return new HTMLRewriter().on('meta[property="og:image"]',{element(e){
      const image=e.getAttribute('content');
      if(image?.startsWith('/'))e.setAttribute('content',url.origin+image);
    }}).transform(page);
  }
}
