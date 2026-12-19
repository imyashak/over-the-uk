import {$,dir} from './ui.js';
import {mapScale,mapped,bearingVector} from './local-geometry.js';
import {passGuide} from './local-pass.js';

const extents=[12,24];
const circle=2*Math.PI;
function put(id,value=''){
  const el=$(id);
  if(el.textContent!==value)el.textContent=value;
}

export function localView(pick,exit,locate){
  const root=$('local-view'),terrain=$('local-terrain'),base=$('local-map'),overlay=$('local-points');
  const bg=base.getContext('2d'),ctx=overlay.getContext('2d');
  let site,features,loading,scene,level=extents.length-1,pale=false,w,h,scale;
  let forecast,now=0,mode='',bearing;
  let marks=[],labels=[],failed=false;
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
    labels=[];
    const {xy,pixels}=scale=mapScale(site,w,h,extents[level]);
    bg.fillStyle=pale?'#a9d4ef':'#08182c';bg.fillRect(0,0,w,h);
    if(!mapped(site)||!features){
      text(bg,!mapped(site)?'Local map detail is UK only':failed?'Local map unavailable':'Loading local map…',w/2,h-26,12);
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
    const unit=[1,2][level],length=unit*pixels;
    const ink=pale?'#13395f':'#bfeaff';
    const occupied=[[w/2-76,h/2-38,w/2+76,h/2+37],[0,0,50,65],[0,0,w,16],[0,h-52,w,h],[w-62,h-177,w,h]];
    // Larger towns have priority. Bound all labels before drawing them.
    for(const [lon,lat,name] of features.places){
      const [x,y]=xy(lon,lat);
      if(x<0||x>w||y<0||y>h)continue;
      bg.font='640 12px Manrope, sans-serif';
      const r=bg.measureText(name).width/2+10;
      if(x<r||x+r>w||occupied.some(([l,t,b,d])=>x+r>l&&x-r<b&&y+13>t&&y-30<d))continue;
      occupied.push([x-r,y-30,x+r,y+13]);
      labels.push({name,x,y,r,ink});
    }
    text(bg,'N',24,17,12);
    line(bg,24,29,24,49,ink,2);line(bg,24,29,19,36,ink,2);line(bg,24,29,29,36,ink,2);
    const X=16+length;
    line(bg,16,h-15,X,h-15,ink,2);
    for(const x of [16,X])line(bg,x,h-21,x,h-15,ink,2);
    text(bg,unit+' km',16+length/2,h-32,11);
  }
  function paint(){
    if(root.hidden)return;
    w=terrain.clientWidth;h=terrain.clientHeight;
    if(!w||!h)return;
    const dpi=Math.min(devicePixelRatio||1,2);
    for(const c of [base,overlay]){
      c.width=Math.round(w*dpi);c.height=Math.round(h*dpi);c.getContext('2d').scale(dpi,dpi);
    }
    $('nearer').disabled=level===0||!mapped(site);
    const toGlobe=level===extents.length-1;
    const label=toGlobe?'Zoom out to globe':'Zoom local map out';
    $('farther').setAttribute('aria-label',label);$('farther').title=label;
    overlay.setAttribute('aria-label','Local view centred on '+site.name+(mapped(site)?', '+extents[level]+' km across the short side':'')+'. North is up. Use minus to zoom back out to the globe.');
    drawMap();
    update();
  }
  function tick(time,clock){
    now=time;mode=clock;
    const g=passGuide(forecast,now,scene,mode);
    put('pass-kind',(mode?mode+' · ':'')+g.kind);
    put('pass-name',g.name);put('pass-clock',g.clock);
    put('pass-when',g.when);put('pass-look',g.look);
    const when=$('pass-when'),stamp=g.time?new Date(g.time).toISOString():'';
    if(when.dateTime!==stamp)when.dateTime=stamp;
    put('local-hint',g.hint);
    if(bearing!==g.az){bearing=g.az;update()}
  }
  function arrowLength(){
    // Keep the arrowhead and its label clear of the zoom controls on phones.
    return Math.min(w*.29,h*.29,(w/2-70)/1.17);
  }
  function towns(){
    const length=arrowLength(),[dx,dy]=bearingVector(bearing,length);
    for(const {x,y,r,name,ink} of labels){
      // Do not paint place names under the current bearing.
      const u=Math.max(0,Math.min(1.17,((x-w/2)*dx+(y-13-h/2)*dy)/(length*length)));
      if(Math.hypot(x-w/2-u*dx,y-13-h/2-u*dy)<r+12)continue;
      disk(ctx,x,y,2,ink);text(ctx,name,x,y-13,12,false);
    }
  }
  function pointer(){
    const x=w/2,y=h/2;
    let below=false;
    if(Number.isFinite(bearing)){
      const length=arrowLength();
      const [dx,dy]=bearingVector(bearing,length);
      below=dy<0&&Math.abs(dx)<length*.8;
      const ink=pale?'#ad4300':'#ffcc79';
      ctx.save();ctx.translate(x,y);ctx.rotate(bearing*Math.PI/180);
      const beam=ctx.createLinearGradient(0,0,0,-length);
      beam.addColorStop(0,ink+'ab');beam.addColorStop(1,ink+'00');
      ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(-length*.32,-length);
      ctx.lineTo(length*.32,-length);ctx.fillStyle=beam;ctx.fill();
      line(ctx,0,0,0,9-length,ink,2);
      ctx.beginPath();ctx.moveTo(0,-length);ctx.lineTo(-7,15-length);
      ctx.lineTo(0,12-length);ctx.lineTo(7,15-length);ctx.closePath();
      ctx.fillStyle=ink;ctx.fill();ctx.restore();
      text(ctx,dir(bearing),x+dx*1.17,y+dy*1.17,14);
    }
    disk(ctx,x,y,14,'#49a8ff4d');
    disk(ctx,x,y,7,'#0871dc','white',2.5);
    text(ctx,site.name,x,y+(below?25:-25),14);
  }
  function update(){
    if(root.hidden||!w||!scale)return;
    ctx.clearRect(0,0,w,h);marks=[];
    towns();
    const {data,points=[],active}=scene||{};
    function mark(m,selected){
      const j=m.index*8;
      if(!data[j+2])return;
      const [x,y]=scale.xy(data[j+1],data[j]);
      if(x<0||y<0||x>w||y>h)return;
      const color=selected||m.type==='station'?(pale?'#ad4300':'#ffca6d'):m.linked?(pale?'#0057bf':'#71e4ff'):(pale?'#183b65':'#deeeff');
      disk(ctx,x,y,selected?5:m.type==='station'?4:2.2,color,pale?'white':'#0b203a',1);
      if(selected)disk(ctx,x,y,9,null,color,2);
      marks.push({m,x,y});
    }
    if(data&&mapped(site)){
      for(const m of points)if(m!==active)mark(m,false);
      if(active)mark(active,true);
    }
    pointer();
  }
  function zoom(by){
    if(root.hidden)return;
    if(level+by>=extents.length){exit();return}
    if(level+by<0||!mapped(site))return;
    level+=by;paint();
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
      for(const c of [base,overlay])c.animate([{transform:'scale('+(by<0 ? .84 : 1.18)+')'},{transform:'scale(1)'}],{duration:210,easing:'ease-out'});
    }
  }
  $('nearer').onclick=()=>zoom(-1);$('farther').onclick=()=>zoom(1);
  $('locate-again').onclick=locate;
  root.onkeydown=e=>{
    if(e.key==='Escape'){e.preventDefault();exit()}
    else if(e.key==='Home'){e.preventDefault();locate()}
    else if(['+','=','-'].includes(e.key)){e.preventDefault();zoom(e.key==='-'?1:-1)}
  };
  // One finger scrolls the page. A pinch can traverse several levels in one go.
  let gap=0,wheel=0,lastWheel=0;
  const span=([a,b])=>Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY);
  overlay.addEventListener('touchstart',e=>{
    gap=e.touches.length===2?span(e.touches):0;
  },{passive:true});
  overlay.addEventListener('touchmove',e=>{
    if(!gap||e.touches.length!==2)return;
    e.preventDefault();
    const next=span(e.touches);
    if(next/gap<.8||next/gap>1.25){zoom(next<gap?1:-1);gap=next}
  },{passive:false});
  overlay.addEventListener('wheel',e=>{
    if(!e.ctrlKey&&!root.contains(document.activeElement))return;
    if(performance.now()-lastWheel>200||Math.sign(e.deltaY)!==Math.sign(wheel))wheel=0;
    lastWheel=performance.now();
    wheel+=e.deltaY*(e.deltaMode?40:1);
    e.preventDefault();
    if(Math.abs(wheel)>=(e.ctrlKey?10:60)){zoom(Math.sign(wheel));wheel=0}
  },{passive:false});
  overlay.onclick=e=>{
    const b=overlay.getBoundingClientRect();
    let hit,distance=e.pointerType==='touch'?16:9;
    for(const p of marks){
      const d=Math.hypot(p.x-e.clientX+b.left,p.y-e.clientY+b.top);
      if(d<distance){hit=p;distance=d}
    }
    if(hit)pick(hit.m,true);
  };
  new ResizeObserver(paint).observe(terrain);
  return {
    get open(){return !root.hidden},
    show(location){
      site=location;scene=null;forecast=null;bearing=undefined;level=extents.length-1;
      gap=wheel=0;tick(0,'');
      root.hidden=false;$('world').classList.add('local');
      if(mapped(site))load();paint();
    },
    hide(){root.hidden=true;$('world').classList.remove('local');scene=null;site=null},
    theme(on){pale=on;paint()},
    setForecast(result){forecast=result;tick(now,mode)},
    tick,
    render(data,points,active,light){scene={data,points,active,light};update()}
  };
}
