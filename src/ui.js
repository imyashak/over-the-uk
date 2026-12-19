export const $=id=>document.getElementById(id);
export const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const fmt=n=>new Intl.NumberFormat('en-GB').format(n);
export const arrow='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M3 12h17m-7-7 7 7-7 7"/></svg>';
export const down='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.35" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 9 7 7 7-7"/></svg>';
export const x='<svg width="20" height="20" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg>';
export const iconPath=d=>`<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
const time=options=>new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/London',...options}).format;
export const day=time({day:'numeric',month:'short',weekday:'short'});
export const stamp=time({day:'numeric',month:'short',year:'numeric'});
export const hm=time({hour:'2-digit',minute:'2-digit',hour12:false});
export const hms=time({hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:false});
export const nearestSecond=t=>Math.round(t/1000)*1000;
export const watchTime=t=>hms(nearestSecond(t));
export function sightingLabel(w){
  const a=nearestSecond(w.start),b=nearestSecond(w.finish);
  const end=day(a)===day(b)?'':day(b)+' ';
  return day(a)+' · '+hms(a)+'–'+end+hms(b);
}
export const dir=a=>['N','NE','E','SE','S','SW','W','NW'][Math.round(a/45)%8];
export const words=a=>['north','north-east','east','south-east','south','south-west','west','north-west'][Math.round(a/45)%8];
export function countDown(seconds){
  seconds=Math.ceil(seconds);
  if(seconds<=0)return 'Passing now';
  const d=Math.floor(seconds/86400),h=Math.floor(seconds/3600)%24,m=Math.floor(seconds/60)%60;
  return 'In '+(d?d+'d ':'')+(h?h+'h ':'')+(d?'':m?m+'m ':'')+(h||d?'':seconds%60+'s');
}
export const onChange=(name,func)=>{$(name).addEventListener('change',e=>func(e.target.value))};
export function param(key,value,hash){
  const url=new URL(location.href);
  if(value)url.searchParams.set(key,value);else url.searchParams.delete(key);
  if(hash!==undefined)url.hash=hash;
  history.replaceState(null,'',url);
}
export function remember(k,v){try{localStorage.setItem('otuk-'+k,v)}catch{}}
export function stored(k){try{return localStorage.getItem('otuk-'+k)}catch{return null}}
