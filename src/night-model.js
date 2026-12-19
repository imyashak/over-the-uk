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
  const k=fraction*(pass.samples.length-1),i=Math.min(Math.floor(k),pass.samples.length-2);
  const [el,az]=pass.samples[i],[nextEl,nextAz]=pass.samples[i+1];
  // Interpolate through north on the short arc.
  const bearing=(az+((nextAz-az+540)%360-180)*(k-i)+360)%360;
  return {at:pass.start+fraction*(pass.finish-pass.start),elevation:el+(nextEl-el)*(k-i),bearing,direction:dir(bearing)};
}
