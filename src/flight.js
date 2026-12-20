import {bindScrub,paintRange,revealPlayer} from './transport.js';
import {landscape,clouds} from './woomera.js';
import {drawings} from './archive-art.js';
import {arrow} from './ui.js';
const stages=[
 ['Pad','Woomera, Australia','The programme had already been cancelled. On its fourth and final flight, Black Arrow carried Prospero, a 66 kg satellite built in Farnborough.'],
 ['Lift-off','Clear of the pad','The service arms swing away. Eight combustion chambers fire together to lift the 13-metre rocket above the Australian desert.'],
 ['Staging','The first stage falls away','With its fuel spent, the first stage drops away. The second stage ignites and carries Prospero higher.'],
 ['Fairing','Prospero comes into view','The air is thin enough for Prospero to travel without its protective shell. The two halves of the nose cone split apart.'],
 ['Waxwing','The third stage ignites','After roughly five minutes of coasting, the Waxwing motor fires. It gives Prospero the final push into orbit.'],
 ['Orbit','Prospero flies free','After release, Waxwing struck Prospero and knocked off an antenna. The satellite still reached orbit. Black Arrow never flew again.']
];
const nose='<path d="M-23 -212V-262Q-23 -300 0 -324Q23 -300 23 -262V-212Z" fill="url(#ba-red)" stroke="#852f28"/>';
const body=(offset,h,y)=>`<svg x="-64" y="${y}" width="128" height="${h*3.2}" viewBox="44 ${offset} 40 ${h}" overflow="hidden"><use href="#drawing-black-arrow"/></svg>`;
const spacecraft=`<g id="ba-sat"><path d="M-9 -9L-14 -32M12 6L25 28M-11 7L-34 20M9 -8L31 -19" stroke="#c3c5c8" stroke-width="1.2"/>
 <path d="M0 -17 16 -10 18 7 6 16 -10 13 -18 -2 -12 -13Z" fill="#171f32" stroke="#e5bf85" stroke-width="1.5"/>
 <path d="M-12 -13 3 -5 0 -17M16 -10 3 -5 6 16M3 -5 -11 13M-18 -2 3 -5 18 7" fill="none" stroke="#dab070" stroke-width=".9"/>
 <path d="M-11 -12 0 -16 14 -10 3 -6Z" fill="#536a98"/><circle r="2" fill="#fff"/></g>`;
export const feature=`<article class="st-chapter" id="black-arrow" aria-labelledby="st-black-arrow" hidden>
<div class="ba-layout">
  <div class="ba-intro">
    <h2 id="st-black-arrow" tabindex="-1">How Britain launched its own satellite</h2>
    <p>On <time datetime="1971-10-28">28 October 1971</time>, Black Arrow R3 lifted off from Woomera, Australia. It carried Prospero, the first satellite to reach orbit on a British rocket.</p>
  </div>
  <div class="ba-screen" role="group" aria-label="Black Arrow playback">
   <div class="ba-window">
    <div class="ba-film" aria-hidden="true">
     ${drawings}
     <div class="ba-stars"></div><div class="ba-earth"></div>
     <svg viewBox="0 0 640 520" preserveAspectRatio="xMidYMax meet" class="ba-scene">
     <defs>
       <radialGradient id="ba-fog"><stop stop-color="#fff2e8" stop-opacity=".85"/><stop offset=".45" stop-color="#d0c5b9" stop-opacity=".55"/><stop offset="1" stop-color="#baa391" stop-opacity="0"/></radialGradient>
       <linearGradient id="ba-fire" x2="0" y2="1"><stop stop-color="#fbf8e4"/><stop offset=".38" stop-color="#ffe5ac" stop-opacity=".94"/><stop offset="1" stop-color="#f1c078" stop-opacity="0"/></linearGradient>
       <linearGradient id="ba-exhaust" x2="0" y2="1"><stop stop-color="#fffdf3"/><stop offset=".29" stop-color="#ffecd1" stop-opacity=".72"/><stop offset="1" stop-color="#fff0d7" stop-opacity="0"/></linearGradient>
       <clipPath id="ba-half"><rect x="-40" y="-330" width="40" height="132"/></clipPath>
     </defs>
     ${landscape}
     <g id="ba-haze" opacity="0">${clouds}</g>
     <g id="ba-stack" transform="translate(322 301) scale(.865)">
       <g id="ba-bottom">${body(67,63,-110)}
       <g id="ba-jet" opacity="0" fill="url(#ba-exhaust)"><path d="M-28 90H26L34 294H-31Z" opacity=".18"/>
       ${[-19,-9,4,17].map((x,i)=>`<path d="M${x-3} 90h6l3 ${115+i%3*20}h-12Z"/>`).join('')}</g></g>
       <g id="ba-middle">${body(34,33,-215.6)}<path id="ba-jet2" opacity="0" d="M-14 -110H14L0 36Z" fill="url(#ba-fire)"/></g>
       <g id="ba-last"><path d="M-16 -214L-17 -245 0 -252 17 -245 16 -214Z" fill="url(#oGrey)"/><path d="M-8 -214H8L13 -206H-13Z" fill="#3e475a"/><path id="ba-jet3" opacity="0" d="M-11 -206H11L0 -143Z" fill="url(#ba-fire)"/></g>
       <g id="ba-prospero" transform="translate(0 -264) scale(.55)">${spacecraft}</g>
       <g id="ba-left"><g clip-path="url(#ba-half)">${nose}</g></g>
       <g id="ba-right"><g transform="scale(-1 1)" clip-path="url(#ba-half)">${nose}</g></g>
     </g></svg>
    </div>
    <div class="ba-actions">
     <button id="ba-play" class="btn" type="button"><svg viewBox="0 0 14 16" width="14" height="16" aria-hidden="true"><path d="M1 1L13 8L1 15Z" fill="currentColor"/></svg><span>Play flight</span></button>
     <button type="button" id="ba-rewind" aria-label="Reset flight" title="Reset flight"><svg aria-hidden="true" width="23" height="23" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" fill="none"><path d="M4 4v6h6M4 10a8 8 0 1 1 0 5"/></svg></button>
     <span id="ba-duration" title="Elapsed and total replay time">0:00 / 0:18</span>
    </div>
   </div>
   <div class="ba-strip">
      <input type="range" min="0" max="1000" value="0" id="ba-seek" aria-label="Flight replay progress">
      <div class="ba-index" role="group" aria-label="Flight chapters">${stages.map(([title],i)=>`<button type="button" data-scene="${i}" aria-pressed="${i===0}">${title}</button>`).join('')}</div>
   </div>
   <div class="ba-pace"><span>Time compressed</span>
    <label><select id="ba-pace" aria-label="Flight playback speed">
      <option value="1">Normal · 18s</option><option value="3">Read along · 54s</option>
    </select></label>
   </div>
  </div>
  <div class="ba-info"><div role="status" aria-atomic="true"><h2 id="ba-name">${stages[0][1]}</h2><p id="ba-line">${stages[0][2]}</p></div>
    <div><a href="/archive/?mission=prospero">Mission record ${arrow}</a><a href="/archive/?vehicle=black-arrow">Explore Black Arrow ${arrow}</a><a href="https://www.spacecentre.co.uk/collections/categories/rockets/waxwing-motor/" target="_blank" rel="noopener">Waxwing history ↗</a></div>
  </div>
</div></article>`;
export function setupFlight(){
 const $=id=>document.getElementById('ba-'+id);
 const stepButtons=Array.from(document.querySelectorAll('[data-scene]'));
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const stars=document.querySelector('.ba-stars'),earth=document.querySelector('.ba-earth');
 const boundaries=[0,.06,.32,.55,.74,.85];
 const screen=document.querySelector('.ba-screen'),slider=$('seek'),duration=18000;
 const jump=i=>i/(stages.length-1);
 const haze=[...$('haze').children];
 const clamp=x=>Math.min(1,Math.max(0,x)),curve=x=>x*x*(3-2*x);
 let current=-1,position=0,raf=0,lastSecond=-1;
 function show(f){
  position=clamp(f);
  const idx=boundaries.filter(x=>x<=position).length-1;
  const changed=idx!==current;
  if(changed){
    current=idx;
    $('name').textContent=stages[idx][1];$('line').textContent=stages[idx][2];
    stepButtons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===idx)));
  }
  const total=duration*Number($('pace').value)/1000,elapsed=Math.floor(position*total);
  slider.value=Math.round(position*1000);
  paintRange(slider);
  if(elapsed!==lastSecond||changed){
    lastSecond=elapsed;
    $('duration').textContent='0:'+String(elapsed).padStart(2,'0')+' / 0:'+total;
    slider.setAttribute('aria-valuetext',stages[idx][0]+', '+elapsed+' of '+total+' seconds');
  }
  // With reduced motion the clock still advances. Only the illustration steps.
  const still=reduce.matches&&raf;
  if(still&&!changed&&position<1)return;
  const t=still?jump(idx):position;
  const to=(a,b)=>clamp((t-a)/(b-a)),ease=(a,b)=>curve(to(a,b));
  const rise=to(.062,.30)**2,turn=ease(.17,.91),thrust=to(.033,.09)*(1-to(.295,.325));
  const xf=(name,str)=>$(name).setAttribute('transform',str);
  xf('arm',`rotate(${14*ease(.011,.062)} 359 380)`);
  xf('mast',`rotate(${6*ease(.008,.062)} 408 383)`);
  xf('ground',`translate(0 ${rise*460})`);
  const x=322-265*turn,y=301-14*ease(.06,.17)+45*ease(.17,.32)+16*turn;
  xf('stack',`translate(${x} ${y}) rotate(${turn*72}) scale(${.865+.26*ease(.31,.72)})`);
  const drop=to(.32,.515),second=to(.69,.81),split=to(.55,.76);
  xf('bottom',`translate(${-42*drop} ${730*drop**1.5}) rotate(${drop*28})`);
  xf('middle',`translate(0 ${740*second**1.4}) rotate(${-16*second})`);
  xf('last',`translate(0 ${550*to(.85,1)**1.5}) rotate(${8*to(.85,1)})`);
  for(const n of [-1,1])xf(n===1?'right':'left',`translate(${n*440*split} ${split**2*300-258}) rotate(${n*113*split}) translate(0 258)`);
  const release=ease(.827,.996);
  xf('prospero',`translate(${-35*release} ${-264-18*release}) rotate(${release*88}) scale(${.55+2.9*release})`);
  $('jet').style.opacity=thrust;$('jet2').style.opacity=to(.325,.355)*(1-to(.67,.69));$('jet3').style.opacity=to(.74,.76)*(1-to(.796,.831));
  const burst=to(.034,.22);
  $('haze').style.opacity=to(.034,.08)*(1-to(.175,.255));
  if(t>.034&&t<.255)haze.forEach((el,i)=>{
    const a=(i%2?1:-1)*(25+i*14)*burst;
    el.setAttribute('transform',`translate(${322+a} ${387+rise*460-(i%5)*15*burst+Math.cos(i*14)*18}) scale(${burst*(1+i/36)})`);
  });
  stars.style.opacity=ease(.09,.38);
  earth.style.opacity=ease(.36,.61);
  earth.style.transform=`translate(${12*turn}%,${35-33*turn}%) rotate(${turn*8}deg)`;
 }
 function buttons(){
  $('play').querySelector('span').textContent=raf?'Pause':position>=1?'Replay':position>0?'Resume':'Play flight';
  $('play').querySelector('path').setAttribute('d',raf?'M1 1H5V15H1ZM9 1H13V15H9Z':'M1 1L13 8L1 15Z');
 }
 function stop(){cancelAnimationFrame(raf);raf=0;buttons()}
 function seek(f){stop();show(f);buttons()}
 function play(){
  if(position>=1)show(0);
  const span=duration*Number($('pace').value);
  const start=performance.now()-position*span;
  function tick(now){
    show(Math.max(position,(now-start)/span));
    if(position>=1)stop();else raf=requestAnimationFrame(tick);
  }
  raf=requestAnimationFrame(tick);buttons();
 }
 function frameFlight(){
   const caption=$('line');
   const stacked=caption.getBoundingClientRect().top>=screen.getBoundingClientRect().bottom;
   const readAlong=$('pace').value==='3';
   revealPlayer(screen,readAlong&&stacked&&innerHeight>520?caption:screen);
 }
 $('pace').onchange=()=>{lastSecond=-1;show(position);if(raf){stop();frameFlight();play()}};
 $('play').onclick=()=>{
   if(raf)return stop();
   frameFlight();play();
 };
 stepButtons.forEach((b,i)=>b.onclick=()=>{seek(jump(i));revealPlayer(screen)});
 bindScrub(slider,{playing:()=>!!raf,pause:stop,seek:value=>seek(value/1000),resume:play});
 $('rewind').onclick=()=>seek(0);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
 document.getElementById('menu-toggle').addEventListener('click',stop);
 new IntersectionObserver(([e])=>{if(!e.isIntersecting)stop()}).observe(screen);
 seek(0);
 return stop;
}
