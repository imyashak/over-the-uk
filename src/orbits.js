import {json2satrec,propagate,gstime,eciToEcf,eciToGeodetic,ecfToLookAngles} from 'satellite.js';
import {DAY} from './feeds.js';
import outlines from '../content/uk.json' with {type:'json'};
export const rad=Math.PI/180;
export function observer(city){return {latitude:city.lat*rad,longitude:city.lon*rad,height:.05}}
export function init(row){
  const rec=json2satrec(row);
  if(rec.error||!Number.isFinite(rec.no))return;
  return {rec,epoch:Date.parse(row.EPOCH+'Z'),id:row.NORAD_CAT_ID,name:row.OBJECT_NAME,cospar:row.OBJECT_ID,period:1440/row.MEAN_MOTION};
}
export function isUK(la,lo){
  if(la<49.7||la>61||lo< -9||lo>2.1)return false;
  for(const polygon of outlines){
    let inside=false;
    for(let i=0,j=polygon.length-1;i<polygon.length;j=i++){
      const a=polygon[i],b=polygon[j];
      if((a[1]>la)!==(b[1]>la)&&lo<(b[0]-a[0])*(la-a[1])/(b[1]-a[1])+a[0])inside=!inside;
    }
    if(inside)return true;
  }return false;
}
export function state(sat,obs,date,gmst=gstime(date),sunVector,lights,index){
  const v=propagate(sat.rec,date);
  if(!v?.position)return;
  const p=v.position;
  const g=eciToGeodetic(p,gmst);
  if(!(g.height>60&&g.height<1000000))return;
  const a=ecfToLookAngles(obs,eciToEcf(p,gmst));
  if(lights&&a.elevation>=0)lights[index]=!sunVector?1:lit(p,sunVector)?3:2;
  return [g.latitude/rad,g.longitude/rad,g.height,a.elevation/rad,a.azimuth/rad,Math.hypot(v.velocity.x,v.velocity.y,v.velocity.z),a.rangeSat];
}
// Compact low precision solar ephemeris. Direction in the same inertial frame as the SGP4 output.
export function sun(t){
  const d=t/DAY-10957.5,g=(357.529+.98560028*d)*rad;
  const l=(280.459+.98564736*d+1.915*Math.sin(g)+.02*Math.sin(2*g))*rad;
  const eps=(23.439-.00000036*d)*rad;
  return {x:Math.cos(l),y:Math.sin(l)*Math.cos(eps),z:Math.sin(l)*Math.sin(eps)};
}
export function lit(p,s){
  const dot=p.x*s.x+p.y*s.y+p.z*s.z;
  return dot>=0||(p.x*p.x+p.y*p.y+p.z*p.z-dot*dot)>6378.137**2;
}
export function darkSun(obs,t,gmst){
  const s=sun(t),local=eciToEcf(s,gmst);
  const sinEl=Math.cos(obs.latitude)*(local.x*Math.cos(obs.longitude)+local.y*Math.sin(obs.longitude))+local.z*Math.sin(obs.latitude);
  return sinEl<Math.sin(-6*rad)?s:null;
}
export function nightPass(sat,obs,t){
  const date=new Date(t),s=darkSun(obs,t,gstime(date));
  if(!s)return false;
  const v=propagate(sat.rec,date);
  return !!v?.position&&lit(v.position,s);
}
// Find partial sightings, including shadow exit after culmination. Work in UTC.
// Bracket shadow and twilight edges at one second, then refine within 125 ms.
export function viewingWindows(sat,obs,start,finish){
  const result=[];
  const eligible=t=>nightPass(sat,obs,t);
  let open=eligible(start)?start:null;
  function add(end){
    const a=state(sat,obs,new Date(open)),b=state(sat,obs,new Date(end));
    if(a&&b&&end-open>=1000)result.push({start:open,finish:end,az1:a[4],az2:b[4],el1:a[3],el2:b[3]});
  }
  for(let t=start;t<finish;){
    const next=Math.min(finish,t+1000);
    const on=eligible(next);
    if(on!==(open!==null)){
      let lo=t,hi=next;
      while(hi-lo>125){
        const mid=Math.floor((lo+hi)/2);
        if(eligible(mid)===on)hi=mid;else lo=mid;
      }
      if(on)open=hi;
      else{add(lo);open=null}
    }
    t=next;
  }
  if(open!==null)add(finish);
  return result;
}
export function predict(sat,obs,now,{days=2,visible=false,max=1,checkLight=false}={}){
  // Bound the look-ahead by both the observation window and the age of the elements.
  const end=Math.min(now+days*DAY,sat.epoch+14*DAY),out=[];
  if(now<sat.epoch-14*DAY||end<=now)return out;
  const step=sat.period>600?90000:20000;
  function at(t){
    const date=new Date(t),v=propagate(sat.rec,date);
    if(!v?.position)return -90;
    return ecfToLookAngles(obs,eciToEcf(v.position,gstime(date))).elevation/rad;
  }
  function cross(a,b,rising){
    // Keep the boundary inside the elevation mask so the chart, globe and
    // observing list all include the satellite at the same instant.
    while(b-a>1){const m=Math.floor((a+b)/2);if((at(m)>=10)===rising)b=m;else a=m}
    return rising?b:a;
  }
  let t=now;
  if(at(t)>=10){
    const limit=t-Math.min(sat.period*60000,DAY);
    while(t>limit&&at(t)>=10)t-=step;
    if(t<=limit)return [{continuous:true}];
  }
  while(t<=end&&out.length<max){
    while(t<=end&&at(t)<10)t+=step;
    if(t>end)break;
    const start=cross(t-step,t,true);
    let best=t,peak=at(t);
    while(t<=end&&at(t)>=10){
      const el=at(t);if(el>peak){best=t;peak=el}
      t+=step;
    }
    if(t>end)break;
    const finish=cross(t-step,t,false);
    let a=Math.max(start,best-step),b=Math.min(finish,best+step);
    for(let j=0;j<14;j++){
      const x=a+(b-a)/3,y=b-(b-a)/3;
      if(at(x)>at(y))b=y;else a=x;
    }
    best=Math.round((a+b)/2);
    if(finish<now)continue;
    const windows=(sat.id===25544||visible||checkLight)?viewingWindows(sat,obs,start,finish):[];
    const sighting=windows.find(w=>w.finish>now);
    if(visible&&!sighting)continue;
    const p=state(sat,obs,new Date(best));
    const rise=state(sat,obs,new Date(start)),set=state(sat,obs,new Date(finish));
    if(p&&rise&&set)out.push({start,finish,best,peak:p[3],az1:rise[4],az2:set[4],possible:!!sighting,windows,sighting});
  }
  return out;
}
export function path(sat,obs,start,end,n=144){
  const result=[];
  for(let i=0;i<=n;i++){
    const v=state(sat,obs,new Date(start+(end-start)*i/n));
    if(!v)return [];
    result.push(v);
  }
  return result;
}
export function project([lat,lon,alt=0]){
 const b=11*rad,r=-18*rad,l=lat*rad,m=(lon-6)*rad;
 const x=Math.cos(l)*Math.sin(m),y=Math.cos(b)*Math.sin(l)-Math.sin(b)*Math.cos(l)*Math.cos(m);
 const d=608*(1+alt/6371);
 return [585+d*(x*Math.cos(r)+y*Math.sin(r)),693+d*(x*Math.sin(r)-y*Math.cos(r))];
}
