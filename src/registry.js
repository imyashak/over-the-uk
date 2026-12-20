import highlights from '../content/highlights.json' with {type:'json'};
import extra from '../content/tags.json' with {type:'json'};
const curated=new Map(highlights.data.map(a=>[a[0],a]));
const aliases=new Map([[25544,['International Space Station','ISS','Space Station','ISS Zarya']],[20580,['Hubble Space Telescope','Hubble','HST']],[48274,['Tiangong','Chinese Space Station','China Space Station','CSS Tianhe','Tianhe']],[49260,['Landsat 9']],[43619,['NovaSAR-1','NovaSAR']],[101605,['OneWeb-1001']]]);
export const normalise=q=>q.toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');
// Keep the globe index small. Archive tests verify the shared flights against the full data.
const sharedFlights=new Set(['2024-149','2025-276','2026-227']);
const providers=new Map(highlights.agencies);
export function metadata([id,name,cospar,epoch,station],index){
  const r=curated.get(id);
  const hit=r&&r[1]===cospar?r:null;
  const tags=hit?extra[id]||{}:{};
  const one=hit?.[5];
  const agency=tags.agency||one||(hit&&providers.get(id))||(hit&&sharedFlights.has(cospar.slice(0,8))?'SpaceX':'');
  const mission=tags.mission||(one?cospar.slice(0,8):'');
  const status=hit?.[2]?'UK register':hit?.[3]?'Supplementary UK record':hit?.[4]?'UK catalogue code':'';
  const type=id===25544||id===48274?'station':/^STARLINK-/i.test(name)?'starlink':hit?'uk':'other';
  const purpose=tags.purpose||(one||type==='starlink'?'Communications':type==='station'?'Human spaceflight':'');
  const operator=tags.operator||(one&&hit[2]?'Network Access Associates':'');
  const labels=aliases.get(id);
  const keys=[String(id),name,cospar,...(labels||[])].map(normalise);
  return {id,index,station,display:labels?.[0]||name,keys,name,cospar,epoch,type,purpose,agency,mission,operator,built:!!tags.built,status,linked:!!hit,ukCode:!!hit?.[4],registered:!!hit?.[2],search:[...keys,normalise(operator)].join(' ')};
}
export function filterSats(index,data,filter,light){
  const q=normalise(filter.q);
  if(!q&&filter.q.trim())return [];
  const result=[];
  for(const m of index){
    const j=m.index*8;
    if(!data[j+2]||(q&&!m.search.includes(q)))continue;
    if((filter.area==='above'||filter.sky)&&data[j+3]<10)continue;
    if(filter.sky&&(light?.[m.index]!==3||filter.sky==='bright'&&m.id!==25544))continue;
    if((filter.area==='above'||filter.sky)&&!q&&m.station&&!filter.agency&&!filter.purpose&&!filter.link)continue;
    if(filter.area==='land'&&!data[j+7])continue;
    if(filter.area==='uk'&&!m.linked)continue;
    if(filter.area==='station'&&m.type!=='station')continue;
    if(filter.area==='starlink'&&m.type!=='starlink')continue;
    if(filter.agency&&m.agency!==filter.agency)continue;
    if(filter.link&&!m[filter.link])continue;
    if(filter.purpose&&m.purpose!==filter.purpose)continue;
    const h=data[j+2];
    if(filter.alt==='low'&&h>=2000||filter.alt==='med'&&(h<2000||h>=30000)||filter.alt==='high'&&h<30000)continue;
    result.push(m);
  }
  if(q){
    const rank=m=>m.keys.includes(q)?0:m.keys.some(k=>k.startsWith(q))?1:2;
    result.sort((a,b)=>rank(a)-rank(b));
  }
  if(!q&&(filter.area==='above'||filter.sky))result.sort((a,b)=>data[8*b.index+3]-data[8*a.index+3]);
  return result;
}
