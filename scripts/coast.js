// Save the British coastline and the land border in Northern Ireland.
// Remove only nearly collinear detail, up to ~100 m, before bundling.
import countries from 'world-atlas/countries-10m.json' with {type:'json'};
import {feature} from 'topojson-client';
import {writeFile} from 'node:fs/promises';
const geom=countries.objects.countries.geometries.find(g=>g.id==='826');
const coast=feature(countries,geom).geometry.coordinates;
function simplify(p){
  if(p.length<=2)return p;
  const [x,y]=p[0],[x1,y1]=p.at(-1),dx=(x1-x)*.6,dy=y1-y;
  let k=0,max=.001;
  for(let i=1;i<p.length-1;i++){
    const a=(p[i][0]-x)*.6,b=p[i][1]-y;
    const t=Math.max(0,Math.min(1,(a*dx+b*dy)/(dx*dx+dy*dy||1)));
    const d=Math.hypot(a-t*dx,b-t*dy);
    if(d>max){max=d;k=i}
  }
  return k?[...simplify(p.slice(0,k+1)).slice(0,-1),...simplify(p.slice(k))]:[p[0],p.at(-1)];
}
const outlines=coast.map(([ring])=>simplify(ring).map(x=>x.map(n=>+n.toFixed(4)))).filter(r=>r.length>=4);
await writeFile('content/uk.json',JSON.stringify(outlines)+'\n');
