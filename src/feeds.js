// CSV is the CCSDS-compatible field set published by CelesTrak.
// Keep catalogue numbers intact, including those above the legacy 5-digit ceiling.
export const source='https://celestrak.org/NORAD/elements/gp.php?GROUP=active&FORMAT=csv';
export const DAY=86400000;
export const bundled='2026-12-19T13:23:22.439Z';
const names=['OBJECT_NAME','OBJECT_ID','EPOCH','MEAN_MOTION','ECCENTRICITY','INCLINATION','RA_OF_ASC_NODE','ARG_OF_PERICENTER','MEAN_ANOMALY','EPHEMERIS_TYPE','CLASSIFICATION_TYPE','NORAD_CAT_ID','ELEMENT_SET_NO','REV_AT_EPOCH','BSTAR','MEAN_MOTION_DOT','MEAN_MOTION_DDOT'];
export function fields(line){
  if(!line.includes('"'))return line.split(',');
  const cells=[];let s='',quoted=false;
  for(let i=0;i<line.length;i++){
    if(line[i]==='"'){
      if(quoted&&line[i+1]==='"'){s+='"';i++}else quoted=!quoted;
    }else if(line[i]===','&&!quoted){cells.push(s);s=''}
    else s+=line[i];
  }
  if(quoted)return [];
  cells.push(s);return cells;
}
export function readOrbit(line){
  const a=fields(line);
  if(a.length!==names.length||!a[0]||a[0].length>120||!a[1]||!Number.isFinite(Date.parse(a[2]+'Z')))return;
  let out={};
  for(let k=0;k<names.length;k++){
    if(k<=2||k===10)out[names[k]]=a[k];
    else if(!a[k].trim()||!Number.isFinite(+a[k]))return;
    else out[names[k]]=+a[k];
  }
  if(!Number.isSafeInteger(+a[11])||+a[11]<=0||+a[3]<=0||+a[3]>20||+a[4]<0||+a[4]>=1||+a[5]<0||+a[5]>180)return;
  return out;
}
export function checkFeed(body,asOf=Date.now()){
  if(body.length>14000000||body.length<1100000)throw Error('Unexpected catalogue size');
  const lines=body.trim().split(/\r?\n/);
  if(lines[0]!==names.join(',')||lines.length<14001)throw Error('Incomplete GP file');
  // Lightweight checks on the scheduled job. Browser validates every numeric field before propagation.
  let station=false,newIDs=false,recent=0;
  const ids=new Set();
  for(let i=1;i<lines.length;i++){
    const line=lines[i];
    if(line.length<75||line.length>640)throw Error('Damaged GP row');
    const a=fields(line),id=+a[11];
    if(a.length!==17||!Number.isSafeInteger(id)||id<1||ids.has(id)||!(+a[3]>0&&+a[3]<=20&&+a[4]>=0&&+a[4]<1))throw Error('Invalid GP fields');
    ids.add(id);
    const age=asOf-Date.parse(a[2]+'Z');
    if(!Number.isFinite(age)||age < -10*DAY)throw Error('Invalid epoch');
    if(id===25544&&Math.abs(age)<2*DAY)station=true;
    if(Math.abs(age)<3*DAY)recent++;
    if(id>=100000)newIDs=true;
  }
  if(!station||!newIDs||recent/ids.size<.8)throw Error('Orbit feed is stale or missing expected objects');
  return {count:ids.size,lines};
}
export function clockMode(asOf,now){
  const t=Date.parse(asOf);
  if(!Number.isFinite(t))throw Error('Invalid retrieval time');
  const replay=now-t>3*DAY||t-now>3600000;
  return {replay,start:replay?t:now,age:now-t};
}
