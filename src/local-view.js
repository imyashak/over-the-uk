import {$,dir} from './ui.js';
import {mapScale,mapped,skyPoint,viewHint} from './local-geometry.js';

const extents=[12,24,48,80,160,320];
const circle=2*Math.PI;
const clamp=(n,min,max)=>Math.max(min,Math.min(n,max));

export function localView(pick,exit,locate){
  const root=$('local-view'),base=$('local-map'),overlay=$('local-points');
  const bg=base.getContext('2d'),ctx=overlay.getContext('2d');
  let site,features,loading,scene,sky=false,level=2,pale=false,w,h,scale,radius;
  let marks=[],failed=false;
  function load(){
    if(features||loading)return;
    loading=fetch('/art/uk-map.json').then(r=>{
      if(!r.ok)throw Error('Map unavailable');
      return r.json();
    }).then(data=>{features=data;failed=false}).catch(()=>{failed=true})
      .finally(()=>{loading=null;if(!root.hidden)paint()});
  }
  function line(c,x,y,X,Y,colour,width=1){
    c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.lineWidth=width;c.strokeStyle=colour;c.stroke();
  }
  function disk(c,x,y,r,fill,stroke,width=1){
    c.beginPath();c.arc(x,y,r,0,circle);
    if(fill){c.fillStyle=fill;c.fill()}
    if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke()}
  }
  function text(c,str,x,y,size,primary=true){
    c.font=(primary?'760 ':'640 ')+size+'px Manrope, sans-serif';
    c.textBaseline='middle';c.textAlign='center';c.lineJoin='round';
    c.lineWidth=3.5;c.strokeStyle=pale?'#f5fbffec':'#0a1a2bdf';c.strokeText(str,x,y);
    c.fillStyle=pale?(primary?'#0e315a':'#335979'):(primary?'white':'#ccdef1');c.fillText(str,x,y);
  }
  function drawMap(){
    const {xy,pixels}=scale=mapScale(site,w,h,extents[level]);
    bg.fillStyle=pale?'#a9d4ef':'#08182c';bg.fillRect(0,0,w,h);
    if(!features){
      text(bg,failed?'Map unavailable · try Sky view':'Loading local map…',w/2,h*.3,13);
      return;
    }
    function layer(key,fill,stroke,width=1){
      for(const shape of features[key]){
        bg.beginPath();
        for(let i=0;i<shape.length;i++){
          const p=xy(...shape[i]);
          if(i===0)bg.moveTo(...p);else bg.lineTo(...p);
        }
        if(fill){bg.fillStyle=fill;bg.fill()}
        if(stroke){bg.lineWidth=width;bg.strokeStyle=stroke;bg.stroke()}
      }
    }
    layer('land',pale?'#e6eff0':'#182f40',pale?'#82b5d2':'#437595');
    layer('urban_areas',pale?'#cad8e1':'#2c455b');
    layer('roads',null,pale?'#98aec3':'#48647d',.85);
    layer('lakes',pale?'#99cbea':'#0a1a32');
    layer('rivers_lake_centerlines',null,pale?'#64add7':'#6392b4',1.7);
    const unit=[1,2,5,10,20,50][level],length=unit*pixels;
    const ink=pale?'#13395f':'#bfeaff';
    for(const r of [length,2*length,3*length]){
      disk(bg,w/2,h/2,r,null,pale?'#17458f44':'#92cefb59');
    }
    const occupied=[[w/2-76,h/2-38,w/2+76,h/2+25],[0,0,w,60],[0,h-52,w,h],[w-62,h-177,w,h]];
    // Larger towns have priority. Bound all labels before drawing them.
    for(const [lon,lat,name] of features.places){
      const [x,y]=xy(lon,lat);
      if(x<0||x>w||y<0||y>h)continue;
      bg.font='640 12px Manrope, sans-serif';
      const r=bg.measureText(name).width/2+10;
      if(x<r||x+r>w||occupied.some(([l,t,b,d])=>x+r>l&&x-r<b&&y+13>t&&y-30<d))continue;
      occupied.push([x-r,y-30,x+r,y+13]);
      disk(bg,x,y,2,ink);text(bg,name,x,y-13,12,false);
    }
    const X=16+length;
    line(bg,16,h-15,X,h-15,ink,2);
    for(const x of [16,X])line(bg,x,h-21,x,h-15,ink,2);
    text(bg,unit+' km',16+length/2,h-32,11);
  }
  function skyGrid(){
    bg.fillStyle=pale?'#eef6ff':'#081629';bg.fillRect(0,0,w,h);
    radius=Math.min((w-58)/2,(h-108)/2);
    bg.save();bg.translate(w/2,h/2+26);
    const rule=pale?'#a9c7dc':'#345471';
    for(let i=0;i<8;i++)line(bg,0,0,Math.cos(i*circle/8)*radius,Math.sin(i*circle/8)*radius,rule);
    for(const a of [0,30,60]){
      const d=radius*(90-a)/90;
      disk(bg,0,0,d,null,a?rule:pale?'#4874ad':'#659bc0',1.25);

    }
    for(const [i,label] of ['N','E','S','W'].entries()){
      const [x,y]=skyPoint(0,i*90,radius+15);text(bg,label,x,y,13);
    }
    disk(bg,0,0,3,pale?'#1159af':'#a4e5ff');bg.restore();
  }
  function paint(){
    if(root.hidden)return;
    w=Math.round(root.clientWidth);h=Math.round(root.clientHeight);
    if(!w||!h)return;
    const dpi=Math.min(devicePixelRatio||1,2);
    for(const c of [base,overlay]){
      c.width=Math.round(w*dpi);c.height=Math.round(h*dpi);c.getContext('2d').scale(dpi,dpi);
    }
    $('local-toggle').textContent=sky?'Local map':'Sky view';
    $('local-toggle').hidden=!mapped(site);
    $('area-zoom').hidden=sky;
    $('nearer').disabled=level===0;$('farther').disabled=level===extents.length-1;
    overlay.setAttribute('aria-label',sky?'Sky above '+site.name+'. North is up. Points near the centre are highest.':'Local map centred on '+site.name+', '+extents[level]+' km across the short side. North is up.');
    if(sky)skyGrid();else drawMap();
    update();
  }
  function update(){
    if(root.hidden||!w)return;
    ctx.clearRect(0,0,w,h);marks=[];
    if(!sky){
      disk(ctx,w/2,h/2,15,'#49a8ff4d');
      disk(ctx,w/2,h/2,7,'#0871dc','white',2.5);
      text(ctx,site.name,w/2,h/2-24,14);
    }
    const {data,points=[],active,light}=scene||{};
    let caption=sky?'Centre is overhead. The edge is the horizon.':'North is up. Sky view shows where to look.';
    function mark(m,selected){
      const j=m.index*8,el=data[j+3],az=data[j+4];
      if(!data[j+2])return;
      if(selected)caption=m.display+' · '+(el>=0?Math.floor(el)+'° '+dir(az)+' · ':'')+viewHint(el,light?.[m.index]);
      let x,y;
      if(sky){
        if(el<0||(!selected&&el<10))return;
        const p=skyPoint(el,az,radius);if(!p)return;
        x=w/2+p[0];y=h/2+26+p[1];
      }else{
        if(selected&&el>=0){
          const [dx,dy]=skyPoint(0,az,Math.min(w,h)*.28);
          const X=w/2+dx,Y=h/2+dy,c=pale?'#924007':'#ffcd75';
          ctx.save();ctx.setLineDash([5,4]);line(ctx,w/2,h/2,X,Y,c,2);ctx.restore();
          text(ctx,dir(az)+' '+Math.floor(el)+'°',X,Y,13);
        }
        [x,y]=scale.xy(data[j+1],data[j]);
        if(x<0||y<0||x>w||y>h)return;
      }
      const color=selected||m.type==='station'?(pale?'#ad4300':'#ffca6d'):m.linked?(pale?'#0057bf':'#71e4ff'):(pale?'#183b65':'#deeeff');
      disk(ctx,x,y,selected?5:m.type==='station'?4:2.2,color,pale?'white':'#0b203a',1);
      if(selected)disk(ctx,x,y,9,null,color,2);
      marks.push({m,x,y});
    }
    if(data){
      if(!sky&&!active&&light?.includes(1))caption='Sky too bright for most sightings. Try Sky view for directions.';
      for(const m of points)if(m!==active)mark(m,false);
      if(active)mark(active,true);
    }
    if(sky){
      for(const a of [30,60])text(ctx,a+'°',w/2,h/2+26-radius*(90-a)/90,11);
    }
    if($('local-hint').textContent!==caption)$('local-hint').textContent=caption;
  }
  function zoom(by){level=clamp(level+by,0,extents.length-1);paint()}
  $('nearer').onclick=()=>zoom(-1);$('farther').onclick=()=>zoom(1);
  $('locate-again').onclick=locate;
  $('local-toggle').onclick=()=>{sky=!sky;paint()};
  $('back-globe').onclick=exit;
  root.onkeydown=e=>{
    if(e.key==='Escape'){e.preventDefault();exit()}
    else if(e.key==='Home'){e.preventDefault();locate()}
    else if(!sky&&['+','=','-'].includes(e.key)){e.preventDefault();zoom(e.key==='-'?1:-1)}
  };
  overlay.onclick=e=>{
    const b=overlay.getBoundingClientRect();
    let hit,distance=e.pointerType==='touch'?16:9;
    for(const p of marks){
      const d=Math.hypot(p.x-e.clientX+b.left,p.y-e.clientY+b.top);
      if(d<distance){hit=p;distance=d}
    }
    if(hit)pick(hit.m,true);
  };
  new ResizeObserver(paint).observe(root);
  return {
    get open(){return !root.hidden},
    show(location){
      site=location;scene=null;sky=!mapped(site);level=2;
      root.hidden=false;$('world').classList.add('local');
      if(!sky)load();paint();
    },
    hide(){root.hidden=true;$('world').classList.remove('local');scene=null;site=null},
    theme(on){pale=on;paint()},
    render(data,points,active,light){scene={data,points,active,light};update()}
  };
}
