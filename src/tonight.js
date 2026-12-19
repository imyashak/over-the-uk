import {$,arrow,dir,down,escape,iconPath,watchTime,words} from './ui.js';
import {shortName,remaining} from './local-pass.js';
import {nightPlan,samplePass} from './night-model.js';
import {savePass} from './flyover.js';

export const nightSection=locations=>`<section id="tonight" aria-labelledby="night-title">
 <div class="wrap">
  <div class="night-heading">
   <div><h2 id="night-title">Tonight above you</h2><p id="night-date" role="status">Checking the night sky…</p></div>
   <label class="night-place">${iconPath('M19 10C19 15 12 22 12 22S5 15 5 10A7 7 0 1 1 19 10M14.5 10A2.5 2.5 0 1 1 9.5 10A2.5 2.5 0 1 1 14.5 10') }
    <select id="night-city" aria-label="Viewing location for tonight">${locations}</select>${down}
   </label>
  </div>
  <div id="night-body" hidden>
   <div class="night-focus">
    <div class="night-name"><h3 id="night-object"></h3><span role="timer" id="night-countdown"></span></div>
    <p id="night-guide-text"></p>
    <label class="night-axis" for="night-scrub">Elevation above the horizon</label>
    <div class="night-plot">
     <div class="sky-scale" aria-hidden="true"><span>90°</span><span>60°</span><span>30°</span><span>0°</span></div>
     <div class="night-sky" aria-hidden="true">
      <svg viewBox="0 0 600 180" preserveAspectRatio="none" width="600" height="180">
       <defs><linearGradient id="night-glow" x2="0" y2="1"><stop stop-color="currentColor" stop-opacity=".34"/><stop offset="1" stop-color="currentColor" stop-opacity=".02"/></linearGradient></defs>
       <path id="night-fill" fill="url(#night-glow)"/>
       <path id="night-track" fill="none" stroke="currentColor" stroke-width="2" vector-effect="non-scaling-stroke"/>
      </svg>
      <i id="night-point"></i>
     </div>
     <input type="range" id="night-scrub" aria-label="Elevation above the horizon during the pass" min="0" max="1000" value="0">
    </div>
    <div class="night-ends"><span id="night-rise"></span><span id="night-set"></span></div>
    <div class="night-reading">
     <button id="night-play" type="button" aria-label="Play pass preview"></button>
     <output id="night-reading" for="night-scrub" aria-live="off"></output>
    </div>
    <div class="night-links">
     <button id="night-track-sat" type="button">Find on globe ${arrow}</button>
     <button id="night-calendar" type="button">${iconPath('M5 5H19Q21 5 21 7V19Q21 21 19 21H5Q3 21 3 19V7Q3 5 5 5ZM7 3V7M17 3V7M3 10H21M9 15H15M12 12V18')} Add to calendar</button>
    </div>
   </div>
   <div class="night-agenda"><h3>Possible sightings</h3><ol id="night-list"></ol></div>
  </div>
  <p id="night-empty" hidden></p>
  <p class="night-note">We check 12 spacecraft for sunlight in a dark sky. Clouds, buildings and faint objects can limit what you see. <a href="/about/#predictions">How sightings work</a></p>
 </div>
</section>`;

export function tonight(setCity,find){
  let events=[],passes=[],site,mode,active,animation=0,from=0;
  const slider=$('night-scrub'),play=$('night-play'),list=$('night-list'),body=$('night-body');
  const clock=()=>mode.replay?mode.start:Date.now();
  const duration=e=>remaining(e.finish-e.start);
  function preview(f){
    const s=samplePass(active,f);
    const label=watchTime(s.at)+' UK · '+s.direction+' · '+Math.round(s.elevation)+'° up';
    $('night-reading').textContent=label;
    $('night-point').style.left=100*f+'%';
    $('night-point').style.bottom=s.elevation/90*100+'%';
    slider.value=Math.round(f*1000);
    slider.setAttribute('aria-valuetext',label);
  }
  function stop(){
    cancelAnimationFrame(animation);animation=0;
    play.setAttribute('aria-label','Play pass preview');
    play.innerHTML=iconPath('M8 5L19 12L8 19Z');
  }
  function run(t){
    const f=Math.min(1,Math.max(0,(t-from)/14000));
    preview(f);
    if(f<1)animation=requestAnimationFrame(run);
    else stop();
  }
  play.onclick=()=>{
    if(animation)return stop();
    from=performance.now()-(slider.valueAsNumber%1000)*14;
    play.setAttribute('aria-label','Pause pass preview');
    play.innerHTML=iconPath('M9 5V19M15 5V19');
    animation=requestAnimationFrame(run);
  };
  slider.onpointerdown=stop;
  slider.oninput=()=>{stop();preview(slider.valueAsNumber/1000)};
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
  new IntersectionObserver(([e])=>{if(!e.isIntersecting)stop()}).observe(body);
  $('menu-toggle').addEventListener('click',stop);
  $('night-city').onchange=e=>setCity(e.target.value);
  $('night-track-sat').onclick=()=>{stop();find(active.sat)};
  $('night-calendar').onclick=()=>{
    if(active&&!mode.replay&&active.finish>clock())savePass(active.sat,site,{best:active.start,sighting:active});
  };
  function countdown(){
    const now=clock();
    const wait=now>=active.start?remaining(active.finish-now)+' left':'In '+remaining(active.start-now);
    const label=mode.replay?'Dated replay':wait;
    if($('night-countdown').textContent!==label)$('night-countdown').textContent=label;
  }
  function choose(e){
    stop();active=e;
    for(const [i,button] of [...list.querySelectorAll('button')].entries())button.setAttribute('aria-pressed',passes[i]===e);
    $('night-object').textContent=shortName(e.sat);
    $('night-guide-text').textContent='Starts '+words(e.az1)+', '+Math.round(e.el1)+'° up. Ends '+words(e.az2)+' after '+duration(e)+'.';
    $('night-rise').textContent=watchTime(e.start)+' · '+dir(e.az1);
    $('night-set').textContent=dir(e.az2)+' · '+watchTime(e.finish);
    const trace=e.samples.map(([el],i)=>(i?'L':'M')+(600*i/(e.samples.length-1))+' '+(180-el*2).toFixed(2)).join(' ');
    $('night-track').setAttribute('d',trace);
    $('night-fill').setAttribute('d',trace+' L600 180 H0 Z');
    $('night-calendar').hidden=mode.replay;
    preview(Math.min(1,Math.max(0,(clock()-e.start)/(e.finish-e.start))));
    countdown();
  }
  list.onclick=event=>{
    const b=event.target.closest('button');
    if(!b)return;
    choose(passes[+b.dataset.pass]);
    if(matchMedia('(max-width:850px)').matches)$('night-object').scrollIntoView({block:'nearest'});
  };
  function show(){
    const plan=nightPlan(events,clock());
    passes=plan.passes;
    $('night-date').textContent=(mode.replay?'Dated replay · ':'')+plan.date+' · UK time';
    body.hidden=!passes.length;
    $('night-empty').hidden=!!passes.length;
    if(!passes.length){
      stop();active=null;
      $('night-empty').textContent='No more possible sightings for this night. You can still explore satellites on the globe.';
      return;
    }
    list.innerHTML=passes.map((e,i)=>`<li><button data-pass="${i}" type="button">
      <time datetime="${new Date(e.start).toISOString()}">${watchTime(e.start)}</time>
      <span><strong>${escape(shortName(e.sat))}</strong><small>${dir(e.az1)} to ${dir(e.az2)} · ${duration(e)}</small></span>${arrow}</button></li>`).join('');
    choose(passes.includes(active)?active:passes[0]);
  }
  return {
    loading(location){
      stop();site=location;active=null;events=[];passes=[];
      const city=$('night-city');
      city.querySelector('[value=device]')?.remove();
      if(site.id==='device')city.add(new Option('Your location','device'),0);
      city.value=site.id;
      body.hidden=true;$('night-empty').hidden=true;$('night-date').textContent='Checking the night sky…';
    },
    receive(rows,clockMode){events=rows;mode=clockMode;show()},
    fail(){stop();active=null;body.hidden=true;$('night-date').textContent='The night forecast is unavailable.'},
    tick(){
      if(!active)return;
      if(passes.some(e=>e.finish<=clock()))show();
      else if(!mode.replay)countdown();
    }
  };
}
