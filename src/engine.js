import {gstime} from 'satellite.js';
import {DAY,readOrbit,checkFeed,bundled,clockMode} from './feeds.js';
import {init,observer,state,path,isUK,predict,darkSun} from './orbits.js';
import {deviceSite} from './local-geometry.js';
import {cities} from './cities.js';
export function prepare(text,stamp,now){
  const mode=clockMode(stamp,now);
  const {lines}=checkFeed(text,Date.parse(stamp));
  const sats=[],byId=new Map(),names=[];
  for(let i=1;i<lines.length;i++){
    const row=readOrbit(lines[i]);
    if(!row)continue;
    const sat=init(row);
    if(!sat||Math.abs(sat.epoch-mode.start)>14*DAY)continue;
    names.push([sat.id,sat.name,sat.cospar,sat.epoch]);
    sats.push(sat);byId.set(sat.id,sat);
  }
  if(!byId.has(25544)||sats.length<13000)throw Error('No complete catalogue');
  // Modules and visiting vehicles can share a station's complete element set.
  // Re-evaluate each feed, never group by proximity, name or a permanent ID list.
  const stations=[byId.get(25544),byId.get(48274)].filter(Boolean);
  const fields=['no','ecco','inclo','nodeo','argpo','mo','bstar','ndot','nddot'];
  for(const [i,sat] of sats.entries()){
    const host=stations.find(s=>s!==sat&&s.epoch===sat.epoch&&
      fields.every(k=>Number.isFinite(s.rec[k])&&s.rec[k]===sat.rec[k]));
    if(host){sat.station=host.id;names[i].push(host.id)}
  }
  return {mode,sats,byId,names,stamp};
}
export function positions(db,city,t){
  const n=db.sats.length,obs=observer(city),date=new Date(t),gm=gstime(date);
  const buffer=new Float32Array(n*8),light=new Uint8Array(n),s=darkSun(obs,t,gm);
  let up=0,uk=0,valid=0,grouped=0;
  for(let i=0;i<n;i++){
    const sat=db.sats[i],j=8*i;
    if(Math.abs(sat.epoch-t)>14*DAY)continue;
    const row=state(sat,obs,date,gm,s,light,i);
    if(!row)continue;
    valid++;
    if(row[3]>=10){up++;if(sat.station)grouped++}
    if(isUK(row[0],row[1])){uk++;buffer[j+7]=1}
    buffer.set(row,j);
  }
  return {buffer,light,up,uk,valid,grouped};
}
export function lookup(db,id,city,t,kind){
  if(kind==='night')return nightForecast(db,city,t);
  if(kind==='nearby')return nearby(db,id,city,t);
  const sat=db.byId.get(id),obs=observer(city);
  if(!sat||Math.abs(sat.epoch-t)>14*DAY)return {};
  if(kind==='focus'){
    const period=Math.min(sat.period,1440)*60000;
    const lightingChecked=sat.period<600;
    const pass=predict(sat,obs,t,{days:2,checkLight:lightingChecked})[0];
    const sighting=id===25544?(pass?.sighting||predict(sat,obs,t,{days:7,visible:true})[0]?.sighting):undefined;
    return {pass,sighting,lightingChecked,points:path(sat,obs,t-.15*period,t+.85*period,192),period:sat.period};
  }
  const next=predict(sat,obs,t,{days:3,max:4}).filter(p=>!p.continuous);
  const windows=id===25544?predict(sat,obs,t,{visible:true,days:7,max:6}):[];
  for(const x of windows)if(!next.some(p=>Math.abs(p.best-x.best)<2000))next.push(x);
  next.sort((a,b)=>a.start-b.start);
  return {passes:next.map(p=>{
    const start=p.start-130000,end=p.finish+130000;
    return {...p,from:start,to:end,points:path(sat,obs,start,end,100)};
  }).filter(p=>p.points.length)};
}
// Keep the interactive forecast bounded. The full catalogue is still used for
// positions, so choosing any of those spacecraft can request its own forecast.
const featured=[25544,48274,49260,27424,37849,39084,39634,40697,41335,42063,43437,43619];
// This plan follows the actual observing night, independently of globe playback.
// Two days cover the rest of this morning and a full evening across UK clock changes.
export function nightForecast(db,city,t){
  const obs=observer(city),events=[];
  for(const id of featured){
    const sat=db.byId.get(id);
    if(!sat)continue;
    for(const pass of predict(sat,obs,t,{days:2,visible:true,max:24})){
      for(const w of pass.windows||[]){
        if(w.finish<=t)continue;
        const samples=Array.from({length:65},(_,i)=>{
          const point=state(sat,obs,new Date(w.start+(w.finish-w.start)*i/64));
          return point&&[point[3],point[4],point[0],point[1],point[2]];
        });
        if(!samples.every(Boolean))continue;
        // A near-zenith peak can fall between animation samples. Constrain
        // culmination to the lit interval rather than using the whole pass.
        const peakAt=Math.max(w.start,Math.min(w.finish,pass.best));
        const top=state(sat,obs,new Date(peakAt));
        if(top)events.push({id,...w,samples,peakAt,peak:top[3],peakBearing:top[4]});
      }
    }
  }
  return {events:events.sort((a,b)=>a.start-b.start)};
}
export function nearby(db,selected,city,t){
  const obs=observer(city),events=[],other=[];
  for(const id of selected?[selected]:featured){
    const sat=db.byId.get(id);
    if(!sat)continue;
    const passes=predict(sat,obs,t,{days:selected?2:1,checkLight:true,max:selected?8:18});
    for(const p of passes){
      if(p.continuous)return {continuous:true};
      if(p.sighting){
        for(const w of p.windows)if(w.finish>t)events.push({id,...w,possible:true});
      }else{
        const {start,finish,az1,az2}=p;
        const date=new Date(Math.max(start,t));
        const shadow=!!darkSun(obs,+date,gstime(date));
        other.push({id,start,finish,az1,az2,el1:10,possible:false,shadow});
      }
    }
  }
  // When following one satellite, always explain its next crossing, even by day.
  // Otherwise favour sunlit passes during darkness over a nearer daytime pass.
  // Give someone time to find the object. A grazing pass can last seconds.
  const longer=events.filter(e=>e.finish-e.start>=60000);
  const featuredPasses=longer.length?longer:events;
  const choices=selected?[...events,...other]:featuredPasses.length?featuredPasses:other;
  return {events:choices.sort((a,b)=>a.start-b.start).slice(0,8)};
}
async function readFeed(url){
  const req=await fetch(url,{signal:AbortSignal.timeout(18000)});
  if(!req.ok)throw Error('Missing catalogue');
  const stamp=req.headers.get('X-Orbits-As-Of')||bundled;
  const db=prepare(await req.text(),stamp,Date.now());
  return db;
}
export async function boot(){
  try{return await readFeed('/api/orbits.csv')}
  catch{return readFeed('/api/orbits.csv?snapshot=1')}
}
// Keep the last good data in memory if an open page loses its connection.
// Returning the same reference tells the UI to leave the user's selection alone.
export async function renew(db,now,read=boot){
  try{
    const fresh=await read();
    if(Date.parse(fresh.stamp)>Date.parse(db.stamp))return fresh;
  }catch{/* Reassess the last known good file below. */}
  const next=clockMode(db.stamp,now);
  return next.replay===db.mode.replay?db:{...db,mode:next};
}
export function locate(id,site){
  if(id==='device'){
    const point=deviceSite(site);
    if(!point)throw Error('Invalid device position');
    return point;
  }
  return cities.find(c=>c.id===id)||cities.find(c=>c.id==='london');
}
