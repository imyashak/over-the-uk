import {paintRange,bindScrub,revealPlayer} from './transport.js';
import {drawings,rocket} from './archive-art.js';
import {vehicles} from './archive-model.js';
import {capacities} from './capacities.js';
import {compare,recommend,defaults,destinations,examples,experiment,filterResults,remember,selectedConfig,inputSpec,kinds,loadPlan,byID,reportCSV,valid} from './payload-model.js';
import {arrow,escape as esc,fmt,iconPath,down} from './ui.js';
const count=capacities.length;
const list=[...capacities].sort((a,b)=>a.name.localeCompare(b.name));
const source=(url,text)=>`<a href="${esc(url)}" target="_blank" rel="noopener">${esc(text)} ↗</a>`;
const mass=n=>fmt(n)+' kg';
const number=(key,unit)=>{
 const [label,min,max,step]=inputSpec[key];
 return `<div class="tool-field"><label for="pc-${key}">${label}</label><div class="tool-number"><input type="number" id="pc-${key}" name="${key}" min="${min}" max="${max}" step="${step}" inputmode="${step===1?'numeric':'decimal'}" value="${defaults[key]}" aria-describedby="pc-error" required><span>${unit}</span></div></div>`;
};
const orbitPicker=Object.entries(destinations).map(([key,[name,short]])=>`<option value="${key}">${name}${key==='suborbital'?'':' ('+short+')'}</option>`).join('');
const option=m=>`<option value="${m.id}" ${m.id==='starship'?'selected':''}>${esc(m.name)}</option>`;
function verdict(r){
 switch(r.verdict){
 case 'flown':return 'Flown mass only';
 case 'unknown':return 'No figure';
 case 'threshold':return 'Above stated minimum';
 case 'over':return 'One item too heavy';
 case 'split':return fmt(r.flights)+' flights';
 default:return 'One flight';
 }
}
function detail({stats:r,f}){
 if(!f)return 'There is no verified figure for this destination.';
 switch(r.verdict){
  case 'flown':return 'A historical payload gives context, but cannot establish a limit.';
  case 'threshold':return f.kind==='target'?'Above the minimum design target. The upper limit and flight count are unknown.':'The stated minimum is below your load. The upper limit is unknown.';
  case 'over':return 'A single payload with its hardware exceeds this figure.';
  case 'split':return `${fmt(r.perFlight)} per flight by mass. The last flight carries ${fmt(r.units%r.perFlight||r.perFlight)}.`;
  case 'within':return `${f.bound==='minimum'?'At least ':''}${mass(r.difference)} to spare by mass alone.`;
 }
}
const reference=f=>f?(f.bound==='minimum'?'≥ ':'')+mass(f.kg):'Unlisted';
const tag=f=>f?(f.bound==='minimum'?(f.kind==='target'?'Target minimum':'Published minimum'):kinds[f.kind]):'No reference';
const art=m=>rocket(vehicles.find(v=>v.id===m.id));
function percent(ratio){
 if(ratio>0&&ratio<.001)return '&lt;0.1';
 const value=Math.round(ratio*1000)/10;
 if(value===100&&ratio!==1)return ratio>1?'&gt;100':'&lt;100';
 return fmt(value);
}
function summary(row){
 const {stats:s,f}=row;
 return `<p class="pc-evidence">${tag(f)} · ${reference(f)}</p>
 <div class="pc-mass-label">${s.hardware?'Your load with flight hardware':'Your payload mass'}</div>
 <p class="pc-load">${mass(s.load)}</p><p class="pc-summary">${verdict(s)}${s.ratio!=null?' · '+percent(s.ratio)+'% of reference':''}</p>
 <div class="pc-meter" aria-hidden="true"><span style="width:${Math.min(100,(s.ratio||0)*100)}%"></span></div>
 <p class="pc-hint">${detail(row)}</p>`;
}
function batches(s){
 if(!s.batch||s.flights<=1)return '';
 const last=s.batch.last;
 const caption=s.flights===2?'First flight':fmt(s.flights-1)+' flights';
 const show=(label,count)=>`<div><span>${label}</span><div class="pc-manifest" aria-hidden="true"><i style="width:${100*count*s.unit/s.batch.fullLoad}%"></i><b style="width:${100*s.hardware/s.batch.fullLoad}%"></b></div><span>${fmt(count)} × ${mass(s.unit)} + ${mass(s.hardware)}</span></div>`;
 return `<div class="pc-batches"><h3>${mass(s.batch.total)} across ${fmt(s.flights)} flights</h3>
 <p>Each flight carries its own hardware, shown in amber.</p>
 ${show(caption,s.perFlight)}
 ${show('Last flight',last)}</div>`;
}
function notes({m,f}){
 return `<div class="pc-sources"><p>${esc(m.note)} ${m.noteSource?source(m.noteSource,'Flight record'):''}</p>
 <p>${f?esc(f.condition)+' · '+source(f.source,f.label):source(m.source,m.provider)}</p></div>
 <div class="pc-links"><a href="/archive/?vehicle=${m.id}">Rocket profile ${arrow}</a>
 ${['starship','electron','falcon-heavy','falcon-9'].includes(m.id)?`<a href="#fit" data-fairing="${m.id==='electron'?'standard':m.id==='starship'?'starship':'falcon'}">Test example dimensions ${arrow}</a>`:''}</div>`;
}
const initial=compare(defaults).find(x=>x.m.id==='starship');
function rows(data,plan,scope){
 const displayed=filterResults(data,plan,scope);
 const max=Math.max(...displayed.map(x=>x.f?.kg||0),1);
 const results=displayed.filter(r=>r.f);
 const select=(row)=>{
  const {m,f,stats,variants}=row;
  return `<button type="button" class="pc-row" data-inspect="${m.id}" data-config="${row.index}" aria-pressed="${plan.vehicle===m.id&&row.index===plan.config}">
    <span class="pc-launcher"><b>${esc(m.name)}</b><small>${esc(m.provider)}${f?' · '+destinations[f.orbit][1]+' · '+esc(f.condition):''}</small></span>
    <span class="pc-reference">${reference(f)}<small>${tag(f)}${variants.length>1?' · '+variants.length+' options':''}</small></span>
    <span class="pc-bar" aria-hidden="true"><i style="width:${100*(f?.kg||0)/max}%"></i></span>
    <span class="pc-answer">${verdict(stats)}</span>${arrow}</button>`;
 };
 const missing=displayed.filter(r=>!r.f);
 return `<div class="pc-table-header" aria-hidden="true"><span>Vehicle</span><span>Reference mass</span><span>Relative capacity</span><span>Mass check</span></div>
  ${['published','target','demonstrated','historical'].map(kind=>{
      const group=results.filter(r=>r.f.kind===kind);
      const title={published:'Provider capacities',target:'Design targets',demonstrated:'Flown loads',historical:'Historical capacities'}[kind];
      return group.length?`<h3 class="pc-evidence">${title} · ${destinations[plan.orbit][1]}</h3>`+group.map(select).join(''):'';
    }).join('')||'<p class="pc-none">No figures match. Try another filter or destination.</p>'}
  ${missing.length?`<details class="pc-unknown"><summary>${missing.length} without a ${destinations[plan.orbit][1]} figure</summary><p>These vehicles have no comparable figure here. Select one for its data notes.</p>${missing.map(select).join('')}</details>`:''}`;
}
export const capacityPanel=`<section id="capacity" class="tool-panel" aria-labelledby="pc-title">
 ${drawings}
 <div class="pc-grid" id="pc-top">
  <div class="pc-form">
   <div class="tool-context">Launch vehicles  /  ${count} rockets</div>
   <h2 id="pc-title">Payload capacity</h2>
   <p>A payload is the cargo a rocket carries. Set its mass and destination to estimate the flights needed.</p>
   <form id="pc-controls" novalidate autocomplete="off">
    <div class="pc-samples" role="group" aria-label="Example loads">${examples.map(([label],i)=>`<button type="button" data-example="${i}" aria-pressed="${i===1}">${label}</button>`).join('')}</div>
    <div class="pc-fields">${number('unit','kg')}${number('units','')}</div>
    <div class="tool-slide"><input id="pc-range" aria-label="Adjust payload count" type="range" min="1" max="200" value="40"><div><span>1</span><strong data-reading></strong><span id="pc-end">200</span></div></div>
    <label for="pc-orbit">Destination</label><select id="pc-orbit">${orbitPicker}</select>
    <details id="pc-extra"><summary>Hardware per flight · 250 kg</summary>${number('hardware','kg')}<p>Include the adapter or dispenser that travels with each batch. Set zero to leave it out.</p></details>
    <p id="pc-adjust" role="status" hidden></p><p id="pc-error" role="alert" hidden></p>
   </form>
   <div id="pc-pick" hidden>
    <strong id="pc-reason"></strong><p id="pc-suggestion"></p>
    <button type="button" id="pc-try"></button>
   </div>
   <div id="pc-quick" aria-hidden="true"></div>
   <div class="pc-actions"><a href="#pc-compare" id="pc-see">Compare launchers ${down}</a><button type="button" id="pc-copy">${iconPath('M10 13A5 5 0 0 0 17 14L21 10A5 5 0 0 0 14 3L12 5M14 11A5 5 0 0 0 7 10L3 14A5 5 0 0 0 10 21L12 19')}<span>Copy link</span></button></div>
  </div>
  <div class="pc-display">
   <div class="pc-launch">
    <div class="pc-atmosphere" aria-hidden="true"></div>
    <div id="pc-flight" aria-hidden="true"><div id="pc-art">${art(initial.m)}</div><div class="pc-plume"></div></div>
    <div id="pc-particles" aria-hidden="true"></div>
    <div class="pc-content">
     <div id="pc-provider">SpaceX</div>
     <label class="pc-switch"><select id="pc-vehicle" aria-label="Rocket to inspect">${list.map(option).join('')}</select>${down}</label>
     <div id="pc-reading" role="status" aria-atomic="true">${summary(initial)}</div>
     <div class="pc-choice"><label for="pc-config">Reference flight</label><select id="pc-config"></select></div>
     <button id="pc-play" type="button"><svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true" fill="currentColor"><path d="M1 1L13 7L1 13Z"/></svg><span>Play launch</span></button>
     <input id="pc-seek" type="range" min="0" max="1000" value="0" aria-label="Launch replay progress">
     <small id="pc-caption">Illustration · Mass only</small>
    </div>
   </div>
   <div id="pc-batches"></div>
   <div id="pc-notes">${notes(initial)}</div>
  </div>
 </div>
 <div id="pc-compare">
  <div class="pc-comparison"><h2>Compare launchers</h2><div class="pc-options"><label for="pc-scope">Show</label><select id="pc-scope" aria-label="Filter launchers"><option value="all">All vehicles</option><option value="configurations">All configurations</option><option value="rated">Operational ratings</option><option value="single">One flight by mass</option><option value="targets">Design targets</option></select><button type="button" id="pc-export">${iconPath('M12 3V16M6 10L12 16L18 10M4 15V21H20V15')} CSV</button></div></div>
  <p id="pc-context"></p>
  <div id="pc-rows">${rows(compare(defaults),defaults,'all')}</div>
 </div>
 <div class="tool-bottom"><details><summary>How to read these results</summary>
  <p>We multiply item mass by quantity and add the hardware for one flight. To find the number of flights we subtract that hardware from the selected capacity, divide by item mass and round down to whole items. Each flight carries its own hardware.</p>
  <p>The suggestion checks operational vehicles with published figures. It favours fewer flights, then the smallest stated capacity. All examples are illustrative. Launchers target different altitudes and inclinations and vary by recovery strategy. Use each vehicle’s reference selector for the assumptions. The overview remembers a configuration for each vehicle and destination. Filters check every configuration. The CSV includes all configurations for this destination.</p>
  <p>A design target is an aspiration. A flown example records one mission and gives no upper bound. A published minimum cannot exclude heavier loads. Retired vehicles are included for historical comparisons.</p>
  <p>Mass alone cannot establish whether a flight is possible. Check usable volume, separation, structural loads, destination and availability with the provider. Figures checked 18 December 2026.</p>
 </details><div class="tool-links"><a href="#cost" id="pc-cost">SSO rideshare example ${arrow}</a><a href="#fit" id="pc-fit">Check fairing fit ${arrow}</a></div></div>
</section>`;

export function wirePayload(){
 const $=id=>document.getElementById('pc-'+id);
 const inputs=Object.keys(inputSpec);
 let plan=loadPlan(location.search),old='',serial='',validPlan=true,animations=[];
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 const scene=$('flight').parentNode;
 const timeline=$('seek'), button=$('play');
 let frame=0,duration=0,position=0;
 function control(){
  const text=frame?'Pause':position>=1?'Reset':animations.length?'Resume':button.dataset.label||'Play launch';
  button.querySelector('span').textContent=text;
  button.querySelector('path').setAttribute('d',frame?'M1 1H5V13H1ZM9 1H13V13H9Z':position>=1?'M1 1H13V13H1Z':'M1 1L13 7L1 13Z');
 }
 function display(f){
   position=Math.max(0,Math.min(1,f));
   timeline.value=Math.round(position*1000);
   paintRange(timeline,Math.round(position*100)+'% of launch illustration');
 }
 function pause(){
   cancelAnimationFrame(frame);frame=0;
   for(const a of animations)a.pause();
   control();
 }
 function end(){
  cancelAnimationFrame(frame);frame=0;
  animations.forEach(a=>a.cancel());animations=[];scene.classList.remove('flying');$('particles').replaceChildren();
  display(0);control();
  $('caption').textContent='Illustration · Mass only';
 }
 function prepare(){
  if(animations.length)return;
  const row=compare(plan).find(r=>r.m.id===plan.vehicle);
  const n=Math.min(60,row.stats.perFlight||0,plan.units);
  if(!n)return;
  scene.classList.add('flying');
  duration=plan.orbit==='suborbital'?3100:3210+(n-1)*32+1200;
  $('caption').textContent=plan.orbit==='suborbital'?'Illustrative ascent':(n===60&&plan.units>60?'Showing first 60':n+' in first batch')+' · Illustration';
  const animate=(el,frames,ms,delay=0)=>{
    const animation=el.animate(frames,{duration:ms,delay,fill:'forwards',easing:'ease-in-out'});
    animation.pause();
    animations.push(animation);
  };
  animate($('flight'),[{translate:'0 0',opacity:1},{translate:'-5% -4%',offset:.24,opacity:1},{translate:'76% -137%',offset:.89,opacity:1},{translate:'98% -190%',opacity:0}],3100);
  if(plan.orbit==='suborbital')return;
  for(let i=0;i<n;i++){
    const craft=document.createElement('i');$('particles').append(craft);
    const k=(i+.5)/n,small=scene.clientWidth<490;
    craft.style.opacity='0';
    craft.style.left=((small?72:65)+(small?16:23)*Math.sin(k*2.25))+'%';
    craft.style.top=(9+72*k)+'%';
    animate(craft,[{opacity:0,transform:'translate(62px,-55px) rotate(26deg) scale(.3)'},{opacity:1,transform:'rotate('+(-24+k*44)+'deg) scale('+(n>30?.56:1)+')'}],1200,3210+i*32);
  }
 }
 function seek(f){
   prepare();
   display(f);
   for(const a of animations)a.currentTime=duration*position;
   control();
 }
 function start(){
   prepare();
   if(!animations.length)return;
   if(motion.matches){seek(1);return}
   // Animations that have already ended must not restart during a late seek.
   for(const a of animations)if(a.currentTime<a.effect.getComputedTiming().endTime)a.play();
   function tick(){
     display(animations.at(-1).currentTime/duration);
     if(position>=1){frame=0;control();return}
     frame=requestAnimationFrame(tick);
   }
   frame=requestAnimationFrame(tick);control();
 }
 function play(){
   if(frame)return pause();
   if(position>=1)return end();
   revealPlayer(scene);start();
 }
 bindScrub(timeline,{playing:()=>!!frame,pause,seek:value=>seek(value/1000),resume:start});
 new IntersectionObserver(([e])=>{if(!e.isIntersecting&&frame)pause()}).observe(scene);
 document.getElementById('menu-toggle').addEventListener('click',()=>{if(frame)pause()});
 function draw(sync=true,sliding=false){
  end();validPlan=true;$('adjust').hidden=true;
  $('copy').querySelector('span').textContent='Copy link';
  const errors=[];
  for(const k of inputs){
    const field=$(k),n=field.valueAsNumber,good=valid(k,n);
    field.setAttribute('aria-invalid',String(!good));
    if(!good){
      const [label,lo,hi,step]=inputSpec[k];
      errors.push(label+' must be '+fmt(lo)+' to '+fmt(hi)+(step===1?' in whole numbers.':' with at most one decimal place.'));
    }else plan[k]=n;
  }
  validPlan=errors.length===0;
  $('batches').hidden=$('cost').hidden=$('fit').hidden=!validPlan;$('error').textContent=errors.join(' ');$('error').hidden=validPlan;
  $('export').disabled=$('copy').disabled=!validPlan;
  $('pick').hidden=$('see').hidden=$('quick').hidden=!validPlan;
  $('compare').hidden=!validPlan;
  if(!validPlan){
   $('reading').textContent='Check the values to see your result.';timeline.hidden=$('play').disabled=true;$('notes').hidden=true;return;
  }
  $('notes').hidden=false;
  $('extra').querySelector('summary').textContent='Hardware per flight · '+mass(plan.hardware);
  if(!sliding)$('range').max=Math.max(200,Math.ceil(plan.units/100)*100);
  $('end').textContent=fmt(+$('range').max);
  $('range').value=plan.units;
  paintRange($('range'),fmt(plan.units)+(plan.units===1?' payload':' payloads'));
  document.querySelectorAll('[data-example]').forEach((el,i)=>{
    const [label,u,n,h]=sample(i);
    el.textContent=label;el.setAttribute('aria-pressed',plan.unit===u&&plan.units===n&&plan.hardware===h);
  });
  const data=compare(plan),row=data.find(r=>r.m.id===plan.vehicle),{m,f,variants}=row;
  const pick=recommend(plan,data);
  const pickButton=$('try');
  pickButton.hidden=!pick;
  $('reason').textContent=pick?.stats.flights===1?'Smallest operational option for one flight':'Operational options by mass';
  if(pick){
    const {m:choice,f:rating,stats}=pick;
    const selected=choice.id===plan.vehicle&&pick.index===plan.config;
    $('suggestion').textContent=choice.name+' · '+reference(rating)+' to '+destinations[plan.orbit][1]+' · '+rating.condition+'. '+(stats.flights===1?(rating.bound==='minimum'?'At least ':'')+mass(stats.difference)+' spare by mass.':fmt(stats.flights)+' flights by mass, the fewest in this list.')+' Check fit and orbit separately.';
    pickButton.textContent=selected?'View selected rocket →':'Try '+choice.name+' →';
    pickButton.onclick=()=>{
      if(!selected)vehicle(choice.id,false,pick.index);
      $('vehicle').focus({preventScroll:true});
      scene.scrollIntoView({block:'center',behavior:motion.matches?'instant':'smooth'});
    };
  }else $('suggestion').textContent='No operational rocket here has a published capacity that confirms this load for the selected destination.';
  $('provider').textContent=m.provider+' · '+destinations[plan.orbit][1];
  $('quick').textContent='Currently viewing '+m.name+' · '+mass(row.stats.load)+' load · '+verdict(row.stats)+(f?' · '+tag(f)+' '+reference(f):'');
  $('vehicle').value=plan.vehicle;$('orbit').value=plan.orbit;
  if(old!==m.id){
    $('art').innerHTML=art(m);
    if(old&&!motion.matches)$('art').animate([{opacity:0,translate:'-15% 16%'},{opacity:1,translate:'0 0'}],{duration:500,easing:'ease-out'});
    old=m.id;
  }
  const before=$('reading').querySelector('.pc-meter span')?.style.width||'0%';
  $('reading').innerHTML=summary(row);
  $('batches').innerHTML=batches(row.stats);
  const fill=$('reading').querySelector('.pc-meter span');
  if(!sliding&&!motion.matches)fill.animate([{width:before},{width:fill.style.width}],{duration:400,easing:'ease-out'});
  scene.dataset.verdict=row.stats.verdict;
  const key=[m.id,plan.orbit,plan.config].join('/');
  if(serial!==key){
    $('vehicle').style.fontSize=m.name.length>10?'clamp(19px, 5vw, 32px)':'';
    $('config').parentElement.hidden=variants.length<2;
    $('config').replaceChildren(...variants.map((v,i)=>new Option(reference(v)+' · '+v.condition,i)));
    $('config').value=String(plan.config);
    $('notes').innerHTML=notes(row);

    serial=key;
  }
  const first=Math.min(plan.units,row.stats.perFlight||0);
  $('play').dataset.label=$('play').querySelector('span').textContent=plan.orbit==='suborbital'?'Play ascent':first===1?'Launch 1 payload':row.stats.flights>1?'Launch first '+fmt(first):'Launch '+fmt(first)+(first<=99?' payloads':'');
  $('play').disabled=!row.stats.perFlight;
  timeline.hidden=$('play').hidden=!row.stats.perFlight;
  $('context').textContent=mass(row.stats.load)+' · '+destinations[plan.orbit][0]+'. '+destinations[plan.orbit][2]+' Bars share a mass scale. Orbit and recovery assumptions vary. A flown load is one example, and targets are estimates.';
  // A drag can emit dozens of updates. Rebuild the long table and URL on release.
  if(sliding&&!sync)return;
  $('rows').innerHTML=rows(data,plan,$('scope').value);
  const q=new URLSearchParams();
    for(const [k,v] of Object.entries(plan))if(defaults[k]!==v||k==='vehicle'||k==='orbit'||plan.orbit==='suborbital')q.set(k,String(v));
  const link=$('notes').querySelector('a[data-fairing]');
  if(link)link.setAttribute('href','?'+q+'#fit');
  const fitMode=link?.dataset.fairing||'unlisted';
  $('fit').dataset.fairing=fitMode;
  $('fit').innerHTML=(link?'Check '+esc(m.name)+' fit':'Explore other fairings')+' '+arrow;
  $('fit').setAttribute('href','?'+q+'#fit');
  document.querySelector('.tool-nav [href="#fit"]').dataset.fairing=fitMode;
  const canPrice=plan.orbit==='sso'&&row.stats.load<=300;
  $('cost').innerHTML=(canPrice?'Price '+mass(row.stats.load)+' on rideshare':'SSO rideshare example')+' '+arrow;
  $('cost').dataset.import=canPrice?row.stats.load:'';
  if(sync&&(!location.hash||location.hash==='#capacity'))history.replaceState(null,'',location.pathname+'?'+q+'#capacity');
 }
 function preset(){for(const k of inputs)$(k).value=plan[k]}
 function sample(i){return plan.orbit==='suborbital'&&i===0?experiment:examples[i]}
 function vehicle(id,adjust,chosen){
   remember(plan);
   const m=byID(id),previous=plan.orbit;
   if(adjust&&m.figures.length&&!m.figures.some(v=>v.orbit===plan.orbit))plan.orbit=m.figures[0].orbit;
   if(adjust&&!m.figures.length&&m.status==='suborbital')plan.orbit='suborbital';
   plan.config=chosen??selectedConfig(plan,id,plan.orbit);plan.vehicle=id;draw();
   if(previous!==plan.orbit){
     $('adjust').hidden=false;
     $('adjust').textContent='Destination changed to '+destinations[plan.orbit][1]+'. No '+destinations[previous][1]+' figure is listed for '+m.name+'.';
   }
 }
 $('controls').onsubmit=e=>e.preventDefault();
 $('controls').oninput=e=>{
   if(e.target===$('range'))$('units').value=$('range').value;
   if(e.target===$('orbit')){remember(plan);plan.orbit=$('orbit').value;plan.config=selectedConfig(plan,plan.vehicle,plan.orbit)}
   draw(e.target!==$('range'),e.target===$('range'));
 };
 $('range').onchange=()=>draw(true,true);
 document.querySelectorAll('[data-example]').forEach((b,i)=>b.onclick=()=>{
   [,plan.unit,plan.units,plan.hardware]=sample(i);preset();draw();
 });
 $('config').onchange=()=>{plan.config=+$('config').value;draw()};
 $('vehicle').onchange=()=>vehicle($('vehicle').value,true);
 $('scope').onchange=()=>draw();
 $('play').onclick=play;
 $('cost').onclick=e=>{
   if(e.ctrlKey||e.metaKey||!$('cost').dataset.import)return;
   const total=document.getElementById('tt-mass');total.value=$('cost').dataset.import;
   total.dispatchEvent(new Event('input',{bubbles:true}));
 };
 $('rows').onclick=e=>{
   const b=e.target.closest('[data-inspect]');if(!b)return;
   vehicle(b.dataset.inspect,false,+b.dataset.config);
   $('vehicle').focus({preventScroll:true});
   scene.scrollIntoView({block:'center',behavior:motion.matches?'instant':'smooth'});
 };
 $('see').onclick=e=>{e.preventDefault();$('compare').scrollIntoView({block:'start',behavior:motion.matches?'instant':'smooth'});$('scope').focus({preventScroll:true})};
 $('copy').onclick=async()=>{
   if(!validPlan)return;
   draw();
   try{await navigator.clipboard.writeText(location.href);$('copy').querySelector('span').textContent='Link copied'}
   catch{$('copy').querySelector('span').textContent='Copy the address bar'}
 };
 $('export').onclick=()=>{
   if(!validPlan)return;
   const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([reportCSV(plan)],{type:'text/csv;charset=utf-8'}));
   a.download='orbit-watch-'+plan.orbit+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000);
 };
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&frame)pause()});
 preset();draw(false);
 return {end,restore(){plan=loadPlan(location.search);preset();draw(false)}};
}
