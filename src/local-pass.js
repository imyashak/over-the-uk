import {day,dir,nearestSecond,watchTime,words} from './ui.js';
import {viewHint} from './local-geometry.js';

const commonNames=new Map([[25544,'ISS'],[48274,'Tiangong'],[20580,'Hubble'],[27424,'Aqua'],[37849,'Suomi NPP']]);

export const shortName=(sat,id=sat.id)=>commonNames.get(id)||sat.display;
export function remaining(ms){
  const seconds=Math.max(0,Math.ceil(ms/1000));
  const hours=Math.floor(seconds/3600),minutes=Math.floor(seconds/60)%60;
  const pad=n=>String(n).padStart(2,'0');
  return (hours?hours+'h ':'')+(minutes||hours?(hours?pad(minutes):minutes)+'m ':'')+pad(seconds%60)+'s';
}

// Upcoming directions refer to the first usable instant of the window.
// Once it opens the live frame replaces the starting bearing and elevation.
export function passGuide(forecast,now,scene,clockLabel){
  if(!forecast)return {kind:'Checking local passes…'};
  if(forecast.failed)return {kind:'Pass forecast unavailable'};
  if(forecast.continuous){
    const idx=scene?.active?.index,j=idx*8,az=scene?.data?.[j+4],el=scene?.data?.[j+3];
    return {kind:'Continuously above 10°',name:scene?.active?.display,az,
      look:Number.isFinite(az)?'Bearing · '+words(az)+', '+Math.round(el)+'° up':'',
      hint:Number.isFinite(el)?viewHint(el,scene.light?.[idx]):''};
  }
  const e=forecast.events.find(x=>x.finish>now);
  if(!e)return {kind:scene?.active?'No pass above 10° in the next 48 hours':'No featured pass in the next 24 hours'};
  const live=e.start<=now,idx=e.sat.index,j=idx*8,d=scene?.data;
  const current=live&&d?.[j+2]&&d[j+3]>=0;
  const az=current?d[j+4]:e.az1,el=current?d[j+3]:e.el1;
  const time=live?e.finish:e.start;
  const when=(live?'Ends ':'')+day(nearestSecond(time))+' · '+watchTime(time)+' UK';
  const look=(e.possible?'Look ':'Bearing · ')+words(az)+', '+Math.round(el)+'° up'+(words(az)!==words(e.az2)?' · ends '+dir(e.az2):'');
  const hint=e.possible?'Sunlit in a dark sky. It may still be faint, even in clear weather.':
    'Unlikely to be visible. The arrow shows the direction from your location.';
  const kind=live?(clockLabel?'Pass in progress':'Passing now'):e.possible?'Possible sighting':'Next pass';
  return {kind:e.possible?kind:kind+' · '+(current?viewHint(el,scene.light?.[idx]):e.shadow?'In shadow':'Bright sky'),
    name:shortName(e.sat,e.id),az,time,when,look,hint,
    clock:live?remaining(time-now)+' left':'In '+remaining(time-now)};
}
