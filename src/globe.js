// A software-rendered orthographic globe. The inverse projection samples the
// Earth textures once per camera change, not on every satellite update.
import {rad,sun} from './orbits.js';
import {gstime,eciToEcf} from 'satellite.js';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const TAU=2*Math.PI;
const wrap=v=>((v+540)%360+360)%360-180;
async function texture(url){
  const img=new Image();img.src=url;await img.decode();
  const c=document.createElement('canvas');c.width=2048;c.height=1024;
  const ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(img,0,0);
  return ctx.getImageData(0,0,2048,1024).data;
}
export function globe(root,pick,local){
  const earth=root.querySelector('.surface'),canvas=root.querySelector('.objects'),tip=root.querySelector('.pointer-tag');
  const ctx=canvas.getContext('2d'),ec=earth.getContext('2d');
  const noMotion=matchMedia('(prefers-reduced-motion: reduce)');
  let pale=false,w=1,h=1,dpr=1,lat=46,lon=-9,zoom=1,radius=1;
  let points=[],data,city,active,track=[],shown=[],day,night,at=Date.now(),painted=0;
  let animation=0,raf=0,settle=0,started=false,drag,pointers=new Map(),gap=0,baseZoom=1;
  function resize(){
    const box=root.getBoundingClientRect();
    w=Math.round(box.width);h=Math.round(box.height);
    if(!w||!h)return;
    dpr=Math.min(devicePixelRatio||1,2);
    canvas.width=w*dpr;canvas.height=h*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);
    refresh();
  }
  function globeSurface(fast){
    if(!day||!w||!h)return;
    const ratio=Math.min(dpr,(fast?300:1100)/Math.max(w,h));
    const W=earth.width=Math.round(w*ratio),H=earth.height=Math.round(h*ratio);
    const R=radius*ratio;
    const image=ec.createImageData(W,H),out=image.data;
    const a=lat*rad,b=lon*rad,sa=Math.sin(a),ca=Math.cos(a);
    const sunEC=eciToEcf(sun(at),gstime(new Date(at)));
    const east=-sunEC.x*Math.sin(b)+sunEC.y*Math.cos(b);
    const mer=sunEC.x*Math.cos(b)+sunEC.y*Math.sin(b);
    const north=ca*sunEC.z-sa*mer,front=ca*mer+sa*sunEC.z;
    for(let j=Math.max(0,Math.floor(H/2-R));j<Math.min(H,H/2+R);j++){
      const y=(H*.5-j-.5)/R,base=1-y*y;
      const edge=R*Math.sqrt(base);
      for(let i=Math.max(0,Math.ceil(W*.5-edge-.5));i<Math.min(W,W*.5+edge-.5);i++){
        const x=(i+.5-W*.5)/R,z=Math.sqrt(Math.max(0,base-x*x));
        const la=Math.asin(y*ca+z*sa),lo=b+Math.atan2(x,z*ca-y*sa);
        const k=4*(2048*clamp(Math.floor((.5-la/Math.PI)*1024),0,1023)+(Math.floor((.5+lo/TAU)*2048)&2047));
        const light=x*east+y*north+z*front;
        const blend=clamp((light+.13)*4,0,1);
        const glancing=(1-z)**3,shade=.21+blend*(.46+.45*Math.max(0,light));
        const glow=(1-blend)*1.15;
        const p=4*(j*W+i);
        if(pale){
          // Retain the actual terminator. Raise the ambient light on the dark side
          // so the land remains legible against the paper background.
          const lum=.43+blend*(.38+.4*Math.max(0,light)),rim=1-z;
          out[p]=day[k]*lum+night[k]*glow*.6+15+rim*36+glancing*105;
          out[p+1]=day[k+1]*lum+night[k+1]*glow*.6+37+rim*44+glancing*122;
          out[p+2]=day[k+2]*lum+night[k+2]*glow*.6+59+rim*50+glancing*138;
        }else{
        out[p]=day[k]*shade+night[k]*glow+glancing*85;
        out[p+1]=day[k+1]*shade+night[k+1]*glow+5+glancing*145;
        out[p+2]=day[k+2]*shade+night[k+2]*glow+17+glancing*200;
        }
        out[p+3]=255;
      }
    }
    ec.putImageData(image,0,0);painted=at;
  }
  function refresh(fast=false){
    radius=Math.min(w,h)*(w>520?.45:.405)*zoom;
    root.style.setProperty('--planet',radius*2+'px');
    if(!raf)raf=requestAnimationFrame(()=>{raf=0;globeSurface(fast);plot()});
    if(fast){clearTimeout(settle);settle=setTimeout(()=>refresh(),140)}
  }
  function plot(){
    if(!w||!h)return;
    ctx.clearRect(0,0,w,h);shown=[];
    const ca=Math.cos(lat*rad),sa=Math.sin(lat*rad);
    function map(la,lo,km=0){
      // Keep geostationary objects near the disc. The display is a map of
      // sub-satellite points, with a compressed height cue.
      const d=(lo-lon)*rad,c=Math.cos(la*rad),s=Math.sin(la*rad),f=c*Math.cos(d);
      const z=ca*f+sa*s,S=1+.14*(1-Math.exp(-km/2400));
      const x=c*Math.sin(d)*S,y=(ca*s-sa*f)*S;
      if(z<0&&(x*x+y*y<1||z<-.42))return;
      return [w*.5+radius*x,h*.5-radius*y];
    }
    function point(x,y,r,color){
      ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fillStyle=color;ctx.fill();
    }
    if(active&&track.length){
      ctx.beginPath();let move=true;
      for(const a of track){const p=map(a[0],a[1],a[2]);if(!p){move=true;continue}
        if(move)ctx.moveTo(...p);else ctx.lineTo(...p);
        move=false;
      }
      if(pale){ctx.lineWidth=3;ctx.strokeStyle='#78370a';ctx.stroke()}
      ctx.lineWidth=1.6;ctx.strokeStyle='#ffce7a';ctx.stroke();
    }
    const small=points.length>3500,dim=active!=null,sz=small?1.05:points.length<140?3.1:1.85;
    ctx.globalAlpha=dim?.44:small?.58:.99;
    for(const m of points){
      const j=m.index*8,p=map(data[j],data[j+1],data[j+2]);
      if(!p||p[0]<0||p[1]<0||p[0]>w||p[1]>h)continue;
      const colour=pale?(m.linked?'#0057bf':m.type==='station'?'#b34700':'#203349'):m.linked?'#71e4ff':m.type==='station'?'#ffc363':'#eff3ff';
      if(!small)point(...p,sz+1.1,pale?'#ffffffed':'#041629bc');
      else if(pale)point(...p,sz+.6,'#ffffffa1');
      point(...p,sz,colour);
      shown.push([p[0],p[1],m]);
    }
    ctx.globalAlpha=1;
    if(city){
      const p=map(city.lat,city.lon);
      if(p){
        ctx.save();ctx.translate(...p);ctx.rotate(Math.PI/4);ctx.fillStyle='#101c31';ctx.fillRect(-7,-7,14,14);ctx.fillStyle='white';ctx.fillRect(-5,-5,10,10);ctx.restore();
        ctx.font='bold 13px Manrope, sans-serif';ctx.fillStyle='#fff';
        ctx.lineWidth=3;ctx.strokeStyle='#030b18';
        const x=clamp(p[0]+10,6,w-ctx.measureText(city.name).width-8);
        ctx.strokeText(city.name,x,p[1]-9);ctx.fillText(city.name,x,p[1]-9);
      }
    }
    if(active&&data){
      const j=active.index*8;
      if(data[j+2]){
        const p=map(data[j],data[j+1],data[j+2]);
        if(p){
          point(...p,6,'#1b1a14');point(...p,4.5,'#ffca6d');
          ctx.beginPath();ctx.arc(...p,10,0,TAU);ctx.lineWidth=2;ctx.strokeStyle='#ffca6d';ctx.stroke();
        }
      }
    }
  }
  function animate(la,lo,z,duration=520){
    cancelAnimationFrame(animation);
    const a=lat,l=lon,k=zoom,start=performance.now();
    const run=t=>{
      const u=noMotion.matches?1:clamp((t-start)/duration,0,1),p=1-(1-u)**3;
      lat=a+(la-a)*p;lon=wrap(l+wrap(lo-l)*p);zoom=k+(z-k)*p;refresh(u<1);
      if(u<1)animation=requestAnimationFrame(run);
    };animation=requestAnimationFrame(run);
  }
  function nearest(e){
    const b=canvas.getBoundingClientRect(),x=e.clientX-b.left,y=e.clientY-b.top;
    let target,dist=e.pointerType==='touch'?20:10;
    for(const p of shown){
      const dx=x-p[0],dy=y-p[1];if(Math.abs(dx)>dist||Math.abs(dy)>dist)continue;
      const d=Math.hypot(dx,dy);if(d<dist){dist=d;target=p}
    }return target;
  }
  function goHome(){if(city)animate(city.lat-6,city.lon-4,1)}
  function updateZoom(z){cancelAnimationFrame(animation);zoom=clamp(z,1,5);refresh(true)}
  function pinch(){const [p,q]=[...pointers.values()];return Math.hypot(p.clientX-q.clientX,p.clientY-q.clientY)}
  canvas.addEventListener('pointerdown',e=>{
    if(e.button!==0)return;
    cancelAnimationFrame(animation);canvas.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId,e);tip.hidden=true;
    if(pointers.size===1)drag={x:e.clientX,y:e.clientY,lat,lon,moved:false};
    else {gap=pinch();baseZoom=zoom;if(drag)drag.moved=true}
  });
  canvas.addEventListener('pointermove',e=>{
    if(pointers.has(e.pointerId)){
      pointers.set(e.pointerId,e);
      if(pointers.size>1){if(gap)updateZoom(baseZoom*pinch()/gap);return}
      if(!drag)return;
      const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
      if(!drag.moved&&Math.hypot(dx,dy)<4)return;
      // A vertical touch scrolls the document. Start rotation with a sideways drag.
      if(!drag.moved&&e.pointerType==='touch'&&Math.abs(dy)>Math.abs(dx))return;
      drag.moved=true;lon=wrap(drag.lon-dx*76/radius);lat=clamp(drag.lat+dy*76/radius,-88,88);
      refresh(true);return;
    }
    if(e.pointerType==='touch')return;
    const p=nearest(e);tip.hidden=!p;
    canvas.style.cursor=p?'pointer':'grab';
    if(p){tip.textContent=p[2].name;tip.style.left=clamp(p[0]+12,0,w-190)+'px';tip.style.top=clamp(p[1]-38,0,h-46)+'px'}
  });
  canvas.addEventListener('pointerleave',()=>{tip.hidden=true});
  function finish(e){
    if(!pointers.delete(e.pointerId))return;
    if(drag&&!drag.moved&&e.type==='pointerup'){
      const p=nearest(e);if(p){tip.hidden=true;pick(p[2]);}
    }
    drag=null;
    if(pointers.size===1){const [p]=pointers.values();drag={x:p.clientX,y:p.clientY,lat,lon,moved:true}}
    refresh();
  }
  for(const name of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(name,finish);
  canvas.addEventListener('keydown',e=>{
    const d=14/zoom;
    switch(e.key){
      case 'ArrowUp':lat=clamp(lat+d,-88,88);break;case 'ArrowDown':lat=clamp(lat-d,-88,88);break;
      case 'ArrowLeft':lon=wrap(lon-d);break;case 'ArrowRight':lon=wrap(lon+d);break;
      case '+':case '=':updateZoom(zoom*1.4);break;case '-':updateZoom(zoom/1.4);break;
      case 'Home':local();break;default:return;
    }e.preventDefault();refresh(true)
  });
  root.querySelector('[data-zoom="in"]').onclick=()=>updateZoom(zoom*1.4);
  root.querySelector('[data-zoom="out"]').onclick=()=>updateZoom(zoom/1.4);
  root.querySelector('[data-zoom="home"]').onclick=local;
  new ResizeObserver(resize).observe(root);
  return {
    lightMode(on){pale=on;refresh()},
    async start(){
      if(started)return;started=true;
      try{
        [day,night]=await Promise.all([texture('/art/marble.webp'),texture('/art/night.webp')]);
        resize();root.classList.add('ready');
      }catch{root.querySelector('.texture-alert').hidden=false}
    },
    update(buffer,filtered,location,t){
      data=buffer;points=filtered;city=location;at=t;plot();
      if(Math.abs(at-painted)>180000)refresh();
    },
    focus(m,line=[],centre=true){
      active=m;track=line;
      if(m&&data&&data[m.index*8+2]&&centre)animate(data[m.index*8],data[m.index*8+1],Math.max(1.2,zoom));
      else plot()
    },
    showPass(location,satellite,samples){
      city=location;active=satellite;
      track=samples.map(([, ,lat,lon,alt])=>[lat,lon,alt]);
      // The last frame may show the opposite hemisphere. Wait for the pinned one.
      data=null;points=[];
      animate(city.lat,city.lon,1.6);
    },
    reset(location,fromLocal=false){
      if(location)city=location;
      if(fromLocal&&city&&!noMotion.matches){
        lat=city.lat;lon=city.lon;zoom=5;refresh(true);
      }
      goHome();
    }
  };
}
