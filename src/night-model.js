import {day,stamp,dir} from './ui.js';

// Noon to noon keeps the post-midnight part of a UK observing night together.
// Move to the afternoon of its calendar date, away from daylight-saving changes.
const localHour=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/London',hour:'2-digit',hourCycle:'h23'});
export function nightOf(t){
  const hour=+localHour.format(t);
  return stamp(t+(hour<12?-9-hour:15-hour)*3600000);
}

export function nightPlan(events,now){
  const current=nightOf(now);
  const upcoming=events.filter(e=>e.finish>now);
  // After the last morning window, offer the coming evening.
  const night=upcoming.some(e=>nightOf(Math.max(now,e.start))===current)?current:stamp(now);
  const windows=upcoming.filter(e=>nightOf(Math.max(now,e.start))===night);
  const useful=windows.filter(e=>e.finish-e.start>=60000);
  const passes=useful.length?useful:windows;
  const days=[...new Set(passes.map(e=>day(e.start)))];
  return {passes,date:days.join(' – ')||night};
}

export function samplePass(pass,fraction){
  const last=pass.samples.length-1,k=fraction*last,i=Math.min(Math.floor(k),last-1);
  let a=i,b=i+1,left=pass.samples[i],right=pass.samples[i+1];
  const peakIndex=last*(pass.peakAt-pass.start)/(pass.finish-pass.start);
  if(peakIndex>a&&peakIndex<b){
    const top=[pass.peak,pass.peakBearing];
    if(k<=peakIndex){b=peakIndex;right=top}
    else{a=peakIndex;left=top}
  }
  const u=(k-a)/(b-a);
  const [el,az]=left,[nextEl,nextAz]=right;
  // Interpolate through north on the short arc.
  const bearing=(az+((nextAz-az+540)%360-180)*u+360)%360;
  return {at:pass.start+fraction*(pass.finish-pass.start),elevation:el+(nextEl-el)*u,bearing,direction:dir(bearing)};
}

// These are orientation cues, not a photometric model.
export function skyHeight(el){
  return el>=75?'almost overhead':el>=56?'high in the sky':el>=35?'about halfway up':el>=20?'partway up':'low above the horizon';
}
export const brightTarget=e=>e.id===25544;
export const maxHeight=e=>e.peak??Math.max(...e.samples.map(([el])=>el));
export function rankedPasses(passes,order){
  if(order==='bright')return passes.filter(brightTarget);
  if(order==='height')return [...passes].sort((a,b)=>maxHeight(b)-maxHeight(a)||a.start-b.start);
  return passes;
}
export const overlaps=(e,others)=>others.filter(o=>o.id!==e.id&&o.start<e.finish&&e.start<o.finish);

export function brighterPass(selected,all){
  if(brightTarget(selected))return;
  return overlaps(selected,all).find(brightTarget)||all.find(brightTarget);
}

// Keep location out of the pass key. A refreshed orbit can shift an estimate
// slightly. Never fall back to another orbit by the same spacecraft.
export const passKey=pass=>pass.id+'-'+Math.round(pass.start/1000);
export function savedPass(passes,key){
  if(!/^\d+-\d+$/.test(key))return;
  const [id,second]=key.split('-').map(Number);
  const near=passes.filter(e=>e.id===id&&Math.abs(e.start-second*1000)<=90000);
  return near.find(e=>passKey(e)===key)||(near.length===1?near[0]:undefined);
}
