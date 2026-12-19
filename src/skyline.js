import {vehicles} from './archive-model.js';
import {rocket} from './archive-art.js';
import {arrow,escape as esc,fmt} from './ui.js';
import {tower} from './westminster.js';
const ordered=[...vehicles].sort((a,b)=>b.height-a.height);
export const museum=`<section class="wrap ld-hall" aria-label="Rocket directory">
 <div class="ld-heading">
  <div><h1>Rockets to scale</h1><p>Compare heights with London’s Elizabeth Tower. Choose a rocket to open its profile.</p></div>
  <div class="ld-pager"><button type="button" aria-label="Previous rockets" data-shift="-1">${arrow} Previous</button><span id="ld-range" aria-live="polite"></span><button type="button" aria-label="Next rockets" data-shift="1">Next ${arrow}</button></div>
 </div>
 <div class="ld-stage">
  <div class="ld-grid" aria-hidden="true"></div>
  <div class="ld-frame">
   ${[20,40,60,80,96,120].map(h=>`<div aria-hidden="true" class="ld-rule${h===96?' reference':''}" style="bottom:${h*100/132}%"><span>${h} m</span></div>`).join('')}
   <div id="ld-scale" aria-hidden="true"><i></i><b></b></div>
   <div class="ld-tower"><div>${tower}</div><span>Elizabeth Tower<b>96 m</b></span></div>
   <div id="ld-rack"></div>
  </div>
 </div>
 <div class="ld-foot"><span id="ld-label"></span><a href="https://www.parliament.uk/about/living-heritage/building/palace/big-ben/facts-figures/" target="_blank" rel="noopener">Tower height · UK Parliament ↗</a></div>
 <div class="ld-index"><h2>All ${ordered.length} rockets</h2><div class="ld-query"><label for="ld-find">Find a rocket or provider</label><input type="search" id="ld-find" maxlength="80" placeholder="Try Black Arrow or SpaceX"></div></div>
 <p id="ld-matches" role="status"></p>
</section>`;
export function wireMuseum(root,reduce){
 const el=id=>root.querySelector('#ld-'+id);
 const hall=root.querySelector('.ld-hall'),rack=el('rack');
 if(!hall)return;
 const small=matchMedia('(max-width: 720px)');
 const marker=el('scale');
 let start=0,x=null,y=null;
 function point(i){
   const v=ordered[i],gap=Math.abs(v.height-96);
   el('label').textContent=v.name+' stands '+fmt(+gap.toFixed(2))+' m '+(v.height>96?'taller':'shorter')+' than the tower.';
   marker.style.bottom=(100*Math.min(96,v.height)/132)+'%';
   marker.style.setProperty('--height',100*Math.abs(v.height-96)/132+'%');
   marker.style.setProperty('--tip',v.height<96?'100%':'0%');
   const seat=100*(i-start+.5)/rack.children.length;
   marker.style.setProperty('--seat',seat+'%');

   for(const item of rack.children)item.classList.toggle('ld-current',+item.dataset.slotId===i);
 }
 function render(step=0){
   const n=small.matches?3:6;
   start=(Math.floor(start/n)*n+step*n+ordered.length)%ordered.length;
   el('range').textContent=(start+1)+'–'+(start+n)+' of '+ordered.length;
   rack.innerHTML=ordered.slice(start,start+n).map((v,j)=>`<a href="/archive/?vehicle=${v.id}" data-slot-id="${start+j}"><div style="height:${100*v.height/132}%">${rocket(v)}</div><span>${esc(v.name)}<b>${v.height} m</b></span></a>`).join('');
   point(start);
   if(!reduce.matches)[...rack.children].forEach((item,i)=>item.animate([{opacity:0,transform:'translateX('+32*(step||1)+'px)'},{opacity:1,transform:'none'}],{duration:440,delay:i*48,fill:'backwards',easing:'cubic-bezier(.2,.7,.2,1)'}));
 }
 for(const node of hall.querySelectorAll('[data-shift]'))node.onclick=()=>render(+node.dataset.shift);
 const follow=e=>{const item=e.target.closest('a');if(item)point(+item.dataset.slotId)};
 rack.addEventListener('focusin',follow);
 rack.onpointerover=e=>{if(e.pointerType==='mouse')follow(e)};
 const stage=hall.querySelector('.ld-stage');
 stage.addEventListener('touchstart',e=>{x=e.touches.length===1?e.touches[0].clientX:null;y=e.touches[0]?.clientY},{passive:true});
 stage.addEventListener('touchend',e=>{
   if(x===null||e.touches.length)return;
   const delta=x-e.changedTouches[0].clientX;x=null;
   if(Math.abs(delta)>55&&Math.abs(delta)>Math.abs(y-e.changedTouches[0].clientY)){if(e.cancelable)e.preventDefault();render(Math.sign(delta))}
 },{passive:false});
 el('find').oninput=()=>{
   let n=0;
   const q=el('find').value.toLowerCase().trim();
   for(const li of root.querySelectorAll('.ld-records li')){
     li.hidden=!li.textContent.toLowerCase().includes(q);
     if(!li.hidden)n++;
   }
   el('matches').textContent=q?n===0?'No matches. Try a vehicle or provider name.':n+' '+(n===1?'match':'matches'):'';
 };
 render();
 return ()=>render();
}
