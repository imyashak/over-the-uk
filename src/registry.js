import highlights from '../content/highlights.json' with {type:'json'};
import extra from '../content/tags.json' with {type:'json'};
const curated=new Map(highlights.data.map(a=>[a[0],a]));
const providers=new Map(highlights.agencies);
export function metadata([id,name,cospar,epoch],index){
  const r=curated.get(id);
  const hit=r&&r[1]===cospar?r:null;
  const tags=hit?extra[id]||{}:{};
  const one=hit?.[5];
  const agency=tags.agency||one||(hit&&providers.get(id))||'';
  const mission=tags.mission||(one?cospar.slice(0,8):'');
  const status=hit?.[2]?'UK register':hit?.[3]?'Supplementary UK record':hit?.[4]?'UK catalogue code':'';
  const type=id===25544||id===48274?'station':/^STARLINK-/i.test(name)?'starlink':hit?'uk':'other';
  const purpose=tags.purpose||(one||type==='starlink'?'Communications':type==='station'?'Human spaceflight':'');
  const operator=tags.operator||(one&&hit[2]?'Network Access Associates':'');
  return {id,index,name,cospar,epoch,type,purpose,agency,mission,operator,built:!!tags.built,status,linked:!!hit,ukCode:!!hit?.[4],registered:!!hit?.[2],search:(name+' '+id+' '+cospar+(id===25544?' space station':'')+' '+operator).toLowerCase()};
}
export function filterSats(index,data,filter){
  const q=filter.q.trim().toLowerCase();
  const result=[];
  for(const m of index){
    const j=m.index*8;
    if(!data[j+2]||(q&&!m.search.includes(q)))continue;
    if(filter.area==='above'&&data[j+3]<10)continue;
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
  return result;
}
