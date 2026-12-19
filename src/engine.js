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
  return {mode,sats,byId,names,stamp};
}
export function positions(db,city,t){
  const n=db.sats.length,obs=observer(city),date=new Date(t),gm=gstime(date);
  const buffer=new Float32Array(n*8),light=new Uint8Array(n),s=darkSun(obs,t,gm);
  let up=0,uk=0,valid=0;
  for(let i=0;i<n;i++){
    const sat=db.sats[i],j=8*i;
    if(Math.abs(sat.epoch-t)>14*DAY)continue;
    const row=state(sat,obs,date,gm,s,light,i);
    if(!row)continue;
    valid++;
    if(row[3]>=10)up++;
    if(isUK(row[0],row[1])){uk++;buffer[j+7]=1}
    buffer.set(row,j);
  }
  return {buffer,light,up,uk,valid};
}
export function lookup(db,id,city,t,kind){
  const sat=db.byId.get(id),obs=observer(city);
  if(!sat||Math.abs(sat.epoch-t)>14*DAY)return {};
  if(kind==='focus'){
    const period=Math.min(sat.period,1440)*60000;
    const pass=predict(sat,obs,t,{days:2})[0];
    const sighting=id===25544?(pass?.sighting||predict(sat,obs,t,{days:7,visible:true})[0]?.sighting):undefined;
    return {pass,sighting,points:path(sat,obs,t-.15*period,t+.85*period,192),period:sat.period};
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
