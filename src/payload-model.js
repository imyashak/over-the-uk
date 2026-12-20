import {capacities} from './capacities.js';
export const destinations={
  leo:['Low Earth orbit','LEO','Most constellations and space stations fly here. Heights and inclinations vary between providers.'],
  sso:['Sun-synchronous orbit','SSO','A near-polar orbit that crosses each latitude at a similar local solar time. Compare the reference altitudes.'],
  gto:['Geostationary transfer','GTO','An elliptical transfer orbit. The spacecraft must still manoeuvre to reach a circular geostationary orbit.'],
  suborbital:['Suborbital flight','Suborbital','A climb and return for short experiments. The payload does not stay in orbit.']
};
export const examples=[['Single satellite',80,1,5],['40 satellites',150,40,250],['Heavy cargo',25000,1,1500]];
export const experiment=['Experiment',10,1,5];
export const kinds={published:'Published capacity',target:'Design target',historical:'Historical capacity',demonstrated:'Flown example'};
export const inputSpec={unit:['Mass per payload',.1,500000,0.1],units:['Quantity',1,50000,1],hardware:['Hardware per flight',0,500000,.1]};
export const defaults={unit:150,units:40,hardware:250,orbit:'leo',vehicle:'starship',config:0};
export function valid(id,x){
 const [,low,high,step]=inputSpec[id];
 return Number.isFinite(x)&&x>=low&&x<=high&&Number.isInteger(x*(step===1?1:10));
}
export const byID=id=>capacities.find(m=>m.id===id);
export function loadPlan(search){
 const p=new URLSearchParams(search),m=byID(p.get('vehicle'))||byID('starship'),o=p.get('orbit');
 const orbit=Object.hasOwn(destinations,o)?o:m.figures[0]?.orbit||(m.status==='suborbital'?'suborbital':'leo');
 const s={...defaults,vehicle:m.id,orbit};
 for(const id in inputSpec)if(p.get(id)?.trim()&&valid(id,+p.get(id)))s[id]=+p.get(id);
 const i=+p.get('config');
 if(Number.isInteger(i)&&i>=0&&i<m.figures.filter(f=>f.orbit===orbit).length)s.config=i;
 if(orbit==='suborbital'&&Object.keys(inputSpec).every(k=>!p.has(k))){
   [,s.unit,s.units,s.hardware]=experiment;
 }
 const refs=(p.get('refs')||'').slice(0,600).split(',');
 for(const ref of refs){
   const [id,dest,index]=ref.split('.');
   if(id===m.id&&orbit===dest)continue;
   const figures=byID(id)?.figures.filter(f=>f.orbit===dest);
   if(figures?.[+index]&&Number.isInteger(+index)&&+index>0){
     s.refs=[s.refs,id+'.'+dest+'.'+Number(index)].filter(Boolean).join(',');
   }
 }
 return s;
}
export function remember(plan){
 const key=plan.vehicle+'.'+plan.orbit+'.';
 const refs=(plan.refs||'').split(',').filter(r=>r&&!r.startsWith(key));
 if(plan.config)refs.push(key+plan.config);
 if(refs.length)plan.refs=refs.join(',');else delete plan.refs;
}
export function selectedConfig(plan,id,orbit){
 const key=id+'.'+orbit+'.';
 return Number((plan.refs||'').split(',').find(v=>v.startsWith(key))?.slice(key.length))||0;
}
// Calculate with integer tenths of a kilogram. Adapters are carried on EVERY flight.
// A flown example has no declared ceiling. A supplier's "at least" can establish
// sufficiency within its threshold but cannot rule out a larger load.
export function calculateLoad(plan,figure){
 for(const id in inputSpec)if(!valid(id,plan[id]))throw RangeError(id);
 const {units,unit,hardware}=plan;
 const kg=unit*10,h=hardware*10,load=units*kg+h;
 const base={load:load/10,units,hardware,unit};
 if(!figure||figure.orbit!==plan.orbit)return {...base,verdict:'unknown'};
 const reference=Math.round(figure.kg*10);
 if(!(reference>0&&Number.isSafeInteger(reference)))throw RangeError('payload reference');
 const stats={...base,ratio:load/reference,difference:(reference-load)/10};
 if(figure.kind==='demonstrated')return {...stats,verdict:'flown'};
 if(figure.bound==='minimum'&&load>reference)return {...stats,verdict:'threshold'};
 const perFlight=Math.max(0,Math.floor((reference-h)/kg));
 const flights=perFlight?Math.ceil(units/perFlight):null;
 const batch=flights?{total:(kg*units+h*flights)/10,last:units%perFlight||perFlight,fullLoad:(kg*perFlight+h)/10}:null;
 return {...stats,perFlight,flights,batch,verdict:flights===1?'within':!perFlight?'over':'split'};
}
export function compare(plan){
 return capacities.map(m=>{
   const variants=m.figures.filter(f=>f.orbit===plan.orbit);
   const index=m.id===plan.vehicle?plan.config:selectedConfig(plan,m.id,plan.orbit);
   const f=variants[index]||variants[0];
   return {m,f,variants,index,stats:calculateLoad(plan,f)};
 }).sort((a,b)=>(b.f?.kg||0)-(a.f?.kg||0));
}
// The overview keeps one chosen configuration per rocket, filtered views
// assess all configurations so a future variant never hides today's service.
export function filterResults(rows,plan,scope){
 if(scope==='all')return rows;
 return rows.flatMap(({m,variants})=>variants.map((f,index)=>({m,f,index,variants,stats:calculateLoad(plan,f)})))
   .filter(({m,f,stats})=>scope==='configurations'||scope==='rated'&&f.kind==='published'&&m.status==='operational'||scope==='single'&&stats.verdict==='within'||scope==='targets'&&f.kind==='target')
   .sort((a,b)=>b.f.kg-a.f.kg);
}
export function reportCSV(plan){
 const out=[['Rocket','Provider','Status','Destination','Configuration','Evidence','Reference kg','Mass each kg','Quantity','Hardware per flight kg','Requested load kg','Assessment','Items per flight by mass','Flights by mass','Total across flights kg','Final batch quantity','Source']];
 for(const {m,variants} of compare(plan)){
  for(const f of (variants.length?variants:[null])){
   const r=calculateLoad(plan,f);
   out.push([m.name,m.provider,m.status,destinations[plan.orbit][0],f?.condition,f?(f.bound==='minimum'?'At least · ':'')+kinds[f.kind]:'No figure',f?.kg,r.unit,r.units,r.hardware,r.load,r.verdict,r.perFlight,r.flights,r.batch?.total,r.batch?.last,f?.source||m.source]);
  }
 }
 return out.map(row=>row.map(v=>'"'+String(v??'').replaceAll('"','""')+'"').join(',')).join('\r\n')+'\r\n';
}

// Use published operational configurations, including alternatives to the current
// selection. Prefer fewer flights and then the smallest stated reference.
export function recommend(plan,rows=compare(plan)){
 return filterResults(rows,plan,'rated').filter(r=>r.stats.flights)
   .sort((a,b)=>a.stats.flights-b.stats.flights||a.f.kg-b.f.kg)[0];
}
