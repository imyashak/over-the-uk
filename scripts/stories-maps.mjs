// Rebuild the two static backgrounds with node scripts/stories-maps.mjs.
// Map labels and their accessible controls belong to the story module.
import {readFileSync,mkdirSync,writeFileSync} from 'node:fs';
import {feature} from 'topojson-client';
import {extent,position} from '../src/stories-model.js';
import world from 'world-atlas/land-50m.json' with {type:'json'};
import islands from 'world-atlas/land-10m.json' with {type:'json'};

const licence=readFileSync(new URL('../node_modules/world-atlas/LICENSE',import.meta.url),'utf-8');
const dir=new URL('../public/art/stories/',import.meta.url);
mkdirSync(dir,{recursive:true});

function splitSeam(ring){
  // world-atlas rejoins land across the antimeridian. Restore the
  // separate sides for our cropped map before converting to SVG.
  const first=ring.findIndex(([lon],i)=>i&&Math.abs(lon-ring[i-1][0])>180);
  if(first<1)return [ring];
  const last=ring.findIndex(([lon],i)=>i>first&&Math.abs(lon-ring[i-1][0])>180);
  if(last===-1)return [ring];
  const edge=Math.sign(ring[first][0])*180;
  return [
    ring.slice(last).concat(ring.slice(0,first)),
    [[edge,ring[first-1][1]],...ring.slice(first,last),[edge,ring[last][1]]]
  ];
}

for(const [name,source,grid] of [['world',world,30],['britain',islands,5]]){
  const box=extent[name];
  const {west,east,north,south,w,h}=box;
  const path=feature(source,source.objects.land).features[0].geometry.coordinates.map(poly => poly.flatMap(splitSeam).map(ring=>{
    if(ring.every(([x])=>x<west)||ring.every(([x])=>x>east)||ring.every(([,y])=>y>north)||ring.every(([,y])=>y<south))return '';
    // Exclude rings fully outside the frame. Split long out-of-frame
    // sequences by quadrant to retain correct fill at the edges.
    let previous='',key='',kept=[],last=null;
    for(const vertex of ring){
      const [x,y]=position(vertex,box), cur=[Math.round(x*w),Math.round(y*h)];
      if(last&&cur[0]===last[0]&&cur[1]===last[1])continue;
      last=cur;
      const k=x<-0.02?'w':x>1.02?'e':y<-.02?'n':y>1.02?'s':'';
      if(k && key===k && previous===k)kept.pop();
      kept.push(cur); previous=key; key=k;
    }
    if(kept.length<4)return '';
    return 'M'+kept.map(p=>p.join(',')).join(' ')+'Z';
  }).join('')).join('');

  let gridPath='';
  for(let lon=0;lon<180;lon+=grid){
    for(const l of lon?[lon,-lon]:[0]){
      if(l<=west||l>=east)continue;
      gridPath+='M'+Math.round(position([l,0],box)[0]*w)+' 0v'+h;
    }
  }
  for(let lat=-90;lat<=90;lat+=grid){
    if(lat<=south||lat>=north) continue;
    gridPath+='M0 '+Math.round(position([0,lat],box)[1]*h)+'h'+w;
  }
  const art=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none">
<!-- Coastlines by Natural Earth via world-atlas 2.0.2
${licence}
-->
<defs>
  <linearGradient id="land" x2=".22" y2="1"><stop stop-color="#4374a5"/><stop offset="1" stop-color="#28476c"/></linearGradient>
  <pattern id="shade" width="4" height="4" patternUnits="userSpaceOnUse"><circle cx="0.9" cy=".9" r=".85" fill="#add6ed" opacity=".23"/></pattern>
  <path id="coast" fill-rule="evenodd" stroke-linejoin="round" d="${path}"/>
</defs>
<path d="${gridPath}" stroke="#a0cdec" stroke-width="1" stroke-opacity=".12" fill="none"/>
<use href="#coast" fill="none" stroke="#68c5fc" stroke-opacity=".06" stroke-width="8"/>
<use href="#coast" fill="url(#land)" stroke="#91c7e9" stroke-width=".9" stroke-opacity=".72"/>
<use href="#coast" fill="url(#shade)"/>
</svg>`;
  writeFileSync(new URL(name+'.svg',dir),art);
}
