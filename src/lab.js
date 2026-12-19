import {profiles,checkFit,circularOrbit,earthRadius,affordableMass,estimate} from './tools-model.js';
import {fitPlot,numberText,dollars} from './tools-figures.js';
import {paintRange,bindScrub,revealPlayer} from './transport.js';
import {fmt} from './ui.js';

const path=(a,paint='')=>`<path d="M${a.map(p=>p.map(n=>n.toFixed(2)).join(',')).join(' L')}Z" ${paint}/>`;
// Rotate the actual box in its circular envelope with an orthographic camera.
// Yaw changes the view, never the corner diagonal or the result of the fit test.
export function cutaway(values,angle){
 const {width:w,depth:d,height:h,profile}=values;
 const {diagonal:diag,status}=checkFit(values),layers=profiles[profile],top=layers.at(-1)[0];
 const tilt=.31,cs=Math.cos(tilt),sn=Math.sin(tilt);
 const size=Math.max(diag,layers[0][1]),height=Math.max(h,top);
 const scale=Math.min(276/size,272/(height*cs+size*sn));
 const x0=225,y0=158+height*cs*scale/2,a=angle*Math.PI/180;
 const proj=(x,y,z)=>[x0+scale*(x*Math.cos(a)-y*Math.sin(a)),y0+scale*(sn*(x*Math.sin(a)+y*Math.cos(a))-z*cs)];
 const circle=(r,z,attrs)=>`<ellipse cx="${x0}" cy="${y0-z*scale*cs}" rx="${r*scale}" ry="${r*scale*sn}" ${attrs}/>`;
 const corners=[[-w/2,-d/2],[w/2,-d/2],[w/2,d/2],[-w/2,d/2]];
 const cover=z=>corners.map(([x,y])=>proj(x,y,z)),floor=cover(0),roof=cover(h);
 const stroke=status==='within'?'#fff2c5':'#ff8869';
 const walls=corners.map(([x,y],i)=>{
   const j=(i+1)%4,dist=proj(x+corners[j][0],y+corners[j][1],0)[1]-y0;
   const outline=[floor[i],floor[j],roof[j],roof[i]];
   return dist>0?path(outline,`fill="url(#lab-${i%2?'copper':'gold'})" stroke="${stroke}" stroke-width="1"`)+path(outline,'fill="url(#lab-grid)" opacity=".42"'):'';
 }).join('');
 const shell=Array.from({length:16},(_,i)=>{
   const phi=Math.PI*i/8;
   return `<polyline fill="none" stroke="#9be4fc" stroke-opacity="${i===0||i===8?.94:.22}" stroke-width="${i===0||i===8?1.5:.7}" points="${layers.map(([z,b])=>proj(Math.cos(phi-a)*b/2,Math.sin(phi-a)*b/2,z).join(',')).join(' ')}"/>`;
 }).join('');
 const line=layers.map(([z,b],i)=>circle(b/2,z,`fill="none" stroke="#99dcff" stroke-width="${i===0?2:1}" opacity="${!i||i===layers.length-1?.94:.4}"`)).join('');
 return `<svg viewBox="0 0 450 316" role="img" aria-label="Angled view of the packed box inside a wireframe of the selected envelope. ${status==='within'?'Inside outline.':'Outside outline.'}">
 <defs>
 <linearGradient id="lab-gold"><stop stop-color="#f4aa4c"/><stop offset=".5" stop-color="#ffda85"/><stop offset="1" stop-color="#dc842b"/></linearGradient>
 <linearGradient id="lab-copper"><stop stop-color="#995021"/><stop offset="1" stop-color="#d77c26"/></linearGradient>
 <pattern id="lab-grid" width="8" height="8" patternUnits="userSpaceOnUse"><path d="M0 8V0H8" stroke="#71411f" fill="none"/></pattern>
 </defs>
 ${circle(layers[0][1]/2,0,'fill="#327ebe" fill-opacity=".25"')}
 ${shell}${line}${walls}
 ${path(roof,`fill="#ffeab3" stroke="${stroke}" stroke-width="1.5"`)}
 ${path(roof,'fill="url(#lab-grid)" opacity=".38"')}
 ${path([roof[0],roof[2]],'stroke="#8b3d18" stroke-width="1.4" stroke-dasharray="4 4" fill="none"')}
 ${roof.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="3.2" stroke="#071426" fill="${stroke}"/>`).join('')}
 <path fill="none" d="M38 ${y0}H50M44 ${y0}V${y0-scale*cs*top}M38 ${y0-scale*cs*top}H50" stroke="#85c2e6"/>
 <text text-anchor="middle" transform="translate(33 ${y0-scale*cs*top/2}) rotate(-90)" fill="#d1eafa" font-size="14">${fmt(top/1000)} m</text>
 </svg>`;
}
export const viewer=`<div class="lab-fair">
 <div class="lab-views" role="group" aria-label="View of payload"><button type="button" data-view="3d" aria-pressed="true">3D view</button><button type="button" data-view="section" aria-pressed="false">Cross-section</button></div>
 <div id="lab-drawing"></div>
 <label class="lab-turn">Rotate <input id="lab-angle" aria-label="Rotate the payload view" type="range" min="0" max="360" step="1" value="32"><output for="lab-angle">32°</output></label>
</div>`;
export function wireFit(root){
 let last,view='3d',drag;
 const draw=root.querySelector('#lab-drawing'),angle=root.querySelector('#lab-angle'),turn=root.querySelector('.lab-turn');
 function paint(){
   if(!last)return;
   draw.innerHTML=view==='3d'?cutaway(last,+angle.value):fitPlot(last,checkFit(last));
   turn.querySelector('output').textContent=angle.value+'°';
   paintRange(angle,angle.value+'°');
 }
 angle.oninput=paint;
 const buttons=root.querySelectorAll('[data-view]');
 buttons.forEach(b=>b.onclick=()=>{
   view=b.dataset.view;
   buttons.forEach(x=>x.setAttribute('aria-pressed',x===b));
   turn.hidden=view!=='3d';root.dataset.view=view;paint();
 });
 draw.onpointerdown=e=>{
   if(view!=='3d'||e.button!==0)return;
   draw.setPointerCapture(e.pointerId);drag={x:e.clientX,start:+angle.value};
 };
 draw.onpointermove=e=>{
   if(!drag||!draw.hasPointerCapture(e.pointerId))return;
   angle.value=(Math.round(drag.start+(e.clientX-drag.x)*.9)%360+360)%360;paint();
 };
 draw.onlostpointercapture=()=>drag=null;
 return values=>{last=values;paint()};
}
export const orbitalCanvas=`<canvas id="lab-space" width="1000" height="580" role="img" aria-label="Animated north polar view of a satellite in a circular equatorial orbit"></canvas>
 <div class="lab-time"><button type="button" id="lab-watch">Play 24 hours</button><span id="lab-elapsed">01h 00m</span></div>
 <input id="lab-clock" type="range" aria-label="Elapsed minutes" min="0" max="1440" value="60" step="1"><p id="lab-laps"></p>`;
export function wireOrbit(section){
 const scene=section.querySelector('#lab-space'),ctx=scene.getContext('2d'),seek=section.querySelector('#lab-clock'),play=section.querySelector('#lab-watch');
 const elapsed=section.querySelector('#lab-elapsed'),laps=section.querySelector('#lab-laps'),tau=Math.PI*2;
 const texture=new Image(),disk=document.createElement('canvas');
 let current,frame,mins=60,ready=false;
 // Sample the equirectangular texture onto an orthographic northern hemisphere once.
 texture.onload=()=>{
   const n=480,c=disk.getContext('2d');disk.width=n*2;disk.height=n;
   c.drawImage(texture,0,0,n*2,n);
   const input=c.getImageData(0,0,n*2,n).data,out=c.createImageData(n,n);
   for(let j=0;j<n;j++)for(let i=0;i<n;i++){
     const x=(i+.5)*2/n-1,y=(j+.5)*2/n-1,r=Math.hypot(x,y);if(r>1)continue;
     const lon=Math.atan2(x,y);
     const k=4*(Math.floor(n*Math.asin(r)/Math.PI)*n*2+(Math.floor(n*(1+lon/Math.PI))%(n*2)));
     for(let v=0;v<3;v++)out.data[(j*n+i)*4+v]=input[k+v]*(.75+.24*Math.sqrt(1-r*r));
     out.data[(j*n+i)*4+3]=255;
   }
   disk.width=n;c.putImageData(out,0,0);ready=true;paint();
 };
 texture.src='/art/marble.webp';
 function paint(){
   if(!current)return;
   const {radius,period}=current,orbits=mins*60/period,theta=-orbits*tau,phi=-mins*60/86164.1;
   const planet=earthRadius/radius*124;
   ctx.setTransform(2,0,0,2,500,290);ctx.clearRect(-250,-145,500,290);
   const circle=(r,fill,stroke,line=1,x=0,y=0)=>{
     ctx.beginPath();ctx.arc(x,y,r,0,tau);
     if(fill){ctx.fillStyle=fill;ctx.fill()}
     if(stroke){ctx.lineWidth=line;ctx.strokeStyle=stroke;ctx.stroke()}
   };
   ctx.save();ctx.rotate(phi*tau);ctx.shadowColor='#409ded';ctx.shadowBlur=38;
   circle(planet,'#164470','#88c5ff',2);ctx.shadowBlur=0;
   if(ready)ctx.drawImage(disk,-planet,-planet,planet*2,planet*2);
   circle(4,'#ffbe59','#1e1519',1,0,planet);ctx.restore();
   circle(124,null,'#62819b',1.4);
   ctx.beginPath();ctx.arc(0,0,124,Math.PI/2,Math.PI/2+theta%tau,true);
   ctx.strokeStyle='#94e7ff';ctx.lineWidth=2.6;ctx.stroke();
   ctx.save();ctx.rotate(theta);ctx.translate(0,124);ctx.fillStyle='#a2eaff';
   ctx.fillRect(-16,-3,32,6);ctx.fillStyle='#eba042';ctx.strokeStyle='#0c1931';ctx.fillRect(-5,-6,10,12);ctx.strokeRect(-5,-6,10,12);ctx.restore();
   const m=Math.round(mins);
   elapsed.textContent=String(Math.floor(m/60)).padStart(2,'0')+'h '+String(m%60).padStart(2,'0')+'m';
   seek.value=m;paintRange(seek,elapsed.textContent);
   laps.textContent=numberText(orbits,3)+' orbits · '+numberText(orbits*2*Math.PI*radius,0)+' km travelled';
 }
 function stop(){cancelAnimationFrame(frame);frame=0;play.textContent=mins>=1440?'Replay 24 hours':'Play 24 hours'}
 function start(){
  if(!current)return;
  if(mins>=1440)mins=0;
  const start=performance.now()-mins/1440*30000;play.textContent='Pause';
  const run=t=>{
    mins=Math.max(0,Math.min(1440,(t-start)*1440/30000));paint();
    if(mins===1440)stop();else frame=requestAnimationFrame(run);
  };
  frame=requestAnimationFrame(run);
 };
 play.onclick=()=>{if(frame)return stop();revealPlayer(scene,seek);start()};
 bindScrub(seek,{playing:()=>!!frame,pause:stop,seek:value=>{mins=value;paint();stop()},resume:start});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
 document.getElementById('menu-toggle').addEventListener('click',stop);
 new IntersectionObserver(([e])=>{if(!e.isIntersecting)stop()}).observe(scene);
 return (values,reset=false)=>{
   if(!values){current=null;stop();return}
   if(reset){mins=60;stop()}
   current=circularOrbit(values.altitude);paint();
 };
}
export function wirePrice(section){
 const budget=section.querySelector('#lab-budget'),result=section.querySelector('#lab-budget-result'),apply=section.querySelector('#lab-budget-use');
 const mass=section.querySelector('#tt-mass'),diagram=section.querySelector('.tool-diagram');
 let saved;
 function calculate(){
   const n=budget.valueAsNumber;
   const good=Number.isInteger(n)&&n>=0&&n<=120000000;
   budget.setAttribute('aria-invalid',String(!good));
   saved=good&&current?affordableMass(n,current):0;
   apply.disabled=!saved;
   result.textContent=!good?'Enter a whole dollar amount up to $120,000,000.':!current?'Check the pricing inputs.':!saved?'Below the minimum fare by '+dollars(current.base-n)+'.':saved===300?'Covers the full 300 kg model range.':'Covers '+fmt(saved)+' kg with '+dollars(Math.round((n-estimate({...current,mass:saved}).total)*100)/100)+' left.';
 }
 let current;
 budget.oninput=calculate;
 apply.onclick=()=>{if(saved){mass.value=saved;mass.dispatchEvent(new Event('input',{bubbles:true}))}};
 function move(e){
   const b=diagram.querySelector('svg')?.getBoundingClientRect();if(!b)return;
   mass.value=Math.max(.1,Math.min(300,Math.round(((e.clientX-b.left)*450/b.width-81)*3000/343)/10));
   mass.dispatchEvent(new Event('input',{bubbles:true}));
 }
 diagram.onpointerdown=e=>{if(!current||e.button!==0)return;diagram.setPointerCapture(e.pointerId);move(e)};
 diagram.onpointermove=e=>{if(diagram.hasPointerCapture(e.pointerId))move(e)};
 return (v,reset=false)=>{current=v;if(reset)budget.value=budget.defaultValue;calculate()};
}
