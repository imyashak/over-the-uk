export const mapped=({lat,lon})=>lat>=49&&lat<=62&&lon>=-11&&lon<=3;
export function deviceSite({latitude:lat,longitude:lon}={}){
  if(!Number.isFinite(lat)||Math.abs(lat)>90||!Number.isFinite(lon)||Math.abs(lon)>180)return null;
  return {id:'device',name:'Your location',lat,lon};
}
// Map bearings increase clockwise from north. Length is purely visual.
export function bearingVector(bearing,length){
  const angle=bearing*Math.PI/180;
  return [Math.sin(angle)*length,-Math.cos(angle)*length];
}
export function mapScale(site,width,height,extent){
  const pixels=Math.min(height,width)/extent;
  const y=pixels*111.2,x=y*Math.cos(site.lat*Math.PI/180);
  return {pixels,xy:(lon,lat)=>[width/2+x*(lon-site.lon),height/2-y*(lat-site.lat)]};
}
export function viewHint(elevation,light,id){
  if(elevation<0)return 'Below your horizon';
  if(elevation<10)return 'Low on your horizon';
  if(light===1)return 'Sky too bright';
  if(light===2)return 'In Earth’s shadow';
  if(light===3)return id===25544?'Sunlit in darkness · look for a bright moving light':'Sunlit in darkness · brightness unknown, may be faint';
  return 'Above your horizon';
}
