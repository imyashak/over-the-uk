import {paintRange,bindScrub,revealPlayer} from './transport.js';
import { flights, sites, position, extent } from './stories-model.js';
import { iconPath } from './ui.js';

// Draw a single strand for each pair of consecutive launch sites. Repeated
// visits trace the same line in the other direction. The bends are purely
// editorial, chosen to keep labels clear and separate the three long links.
const world = extent.world;
const point = site => position(site.location,world).map((n,i)=>+(n*(i?world.h:world.w)).toFixed(2));
const bends = {'0-1':115, '1-2':65, '0-3':85, '3-4':228, '3-5':345};
function connection(from,to) {
  const key=[from,to].sort((a,b)=>a-b).join('-');
  const [x,y]=point(sites[from]), [u,v]=point(sites[to]);
  const control=[(x+u)/2,(y+v)/2-(bends[key] || 95)];
  return {key,d:`M${x} ${y}Q${control[0]} ${control[1]} ${u} ${v}`};
}

export const campaign = flights.map((flight,index)=>{
  const place=sites.findIndex(s=>s.code===flight.code);
  const site=sites[place];
  const previous=index && sites.findIndex(s=>s.code===flights[index-1].code);
  const launched=flights.slice(0,index+1).reduce((n,f)=>n+f.count,0);
  const day=new Date(flight.date+'T12:00:00Z').toLocaleDateString('en-GB',{
    day:'numeric',month:'short',year:'numeric',timeZone:'UTC'
  });
  const first=site.records[0]===flight;
  const hash='#map/'+site.key+(first?'':'/'+flight.id);
  const link=index && previous!==place ? connection(previous,place) : null;
  return {index,flight,place,site,launched,day,first,hash,link};
});
export const strands=campaign.filter(({link},i)=>link &&
  !campaign.slice(0,i).some(step=>step.link?.key===link.key));
export const firstAt = place=>campaign.find(step=>step.place===place);
export const stepFor = (hash,place)=>campaign.find(step=>step.hash===hash) || firstAt(place);
const total=campaign.at(-1).launched;
const nr=campaign.length;
const scrubLabel=step=>`Flight ${step.index+1} of ${nr}, ${step.day}, ${step.site.name}, ${step.flight.count} satellites, ${step.launched} launched so far`;

export const connections = `<svg class="st-routes" viewBox="0 0 ${world.w} ${world.h}" preserveAspectRatio="none" aria-hidden="true">
  ${strands.map(s=>`<path class="st-strand" d="${s.link.d}"/>`).join('')}
  <path class="st-trace" pathLength="1" />
</svg>`;

const playIcon='<svg width="16" height="16" aria-hidden="true" viewBox="0 0 16 16" fill="currentColor"><path d="M3 1L15 8L3 15Z"/></svg>';
const pauseIcon='<svg width="16" height="16" aria-hidden="true" viewBox="0 0 16 16" fill="currentColor"><path d="M2 1H6V15H2ZM10 1H14V15H10Z"/></svg>';
const resetIcon=iconPath('M3 12a9 9 0 1 0 2-5.7L3 9m0-6v6h6');
export const controls=`<div class="st-player" role="group" aria-label="OneWeb launch replay">
  <div class="st-status">
    <span><time id="st-day" datetime="${campaign[0].flight.date}">${campaign[0].day}</time>
    <label class="st-nr" for="st-scrub"><span>Flight </span><span id="st-number">1</span> / ${nr}</label></span>
    <span><strong id="st-sum">${campaign[0].launched}</strong> of ${total} launched</span>
  </div>
  <div class="st-transport">
    <button type="button" id="st-play" aria-label="Play launch replay">${playIcon}Play</button>
    <div class="st-ruler">
      <div class="st-dots" aria-hidden="true"></div>
      <input type="range" min="1" max="${nr}" step="1" value="1" id="st-scrub"
        aria-label="OneWeb flight" aria-valuetext="${scrubLabel(campaign[0])}">
    </div>
    <select id="st-pace" aria-label="Time per flight"><option value="12000">12s each</option><option value="6000" selected>6s each</option><option value="2000">2s each</option></select>
    <button type="button" id="st-reset" aria-label="Reset to the first flight" title="Reset to the first flight">${resetIcon}</button>
  </div>
</div>`;

// Keep the fraction of the current flight through pause and speed changes.
export function connectReplay(one,all,onFlight) {
  const button=one('#st-play'), slider=one('#st-scrub');
  const worldMap=one('.st-world'), lines=all('.st-strand'), trace=one('.st-trace');
  const number=one('#st-number'),day=one('#st-day'),sum=one('#st-sum');
  const side=one('#st-fact');
  let current=campaign[0], timer=null,phase=0,previous=0;
  const pace=one('#st-pace'), player=one('.st-player');
  function progress(value){
    phase=value;
    player.style.setProperty('--phase',value);
  }
  const last=()=>current.index===nr-1;
  function syncButton() {
    const label=timer?'Pause':last()?'Replay':'Play';
    button.innerHTML=(timer?pauseIcon:playIcon)+label;
    button.setAttribute('aria-label',label+' OneWeb launches');
    side.setAttribute('aria-live',timer?'off':'polite');
  }
  function pause() {
    if(timer!==null)cancelAnimationFrame(timer);
    timer=null;
    syncButton();
  }
  function save() {
    if(window.location.hash!==current.hash) window.history.replaceState(null,'',current.hash);
  }
  function render(step,mode='jump') {
    if(mode!=='play'&&timer!==null)pause();
    progress(0);
    const changed=step.site!==current.site;
    current=step;
    const {index,flight,link}=step;
    const animate=mode==='play'||mode==='jump';
    slider.value=String(index+1);
    slider.setAttribute('aria-valuetext',scrubLabel(step));
    paintRange(slider);
    number.textContent=index+1;
    day.dateTime=flight.date;
    day.textContent=step.day;
    sum.textContent=step.launched;
    lines.forEach((line,i)=>line.classList.toggle('st-done',strands[i].index<=index));
    trace.setAttribute('d',link?.d || '');
    // Flip the animation names on consecutive steps, including repeat launches
    // from the same pad. No forced relayout or animation loop is needed.
    if(animate)worldMap.dataset.beat=worldMap.dataset.beat==='a'?'b':'a';
    else delete worldMap.dataset.beat;
    onFlight(step,changed);
    if(mode!=='load'&&mode!=='scrub')save();
    if(last())pause();else if(timer===null)syncButton();
  }
  function advance(now){
    const next=phase+Math.max(0,now-previous)/Number(pace.value);
    previous=now;
    if(next>=1)render(campaign[current.index+1],'play');
    else progress(next);
    if(timer!==null)timer=requestAnimationFrame(advance);
  }
  function start(){
    if(last())render(campaign[0]);
    previous=performance.now();
    timer=requestAnimationFrame(advance);
    syncButton();
  }
  button.addEventListener('click',()=>{
    if(timer!==null)return pause();
    revealPlayer(worldMap,player);
    worldMap.dataset.beat=worldMap.dataset.beat==='a'?'b':'a';
    start();
  });
  one('#st-reset').addEventListener('click',()=>render(campaign[0]));
  bindScrub(slider,{playing:()=>timer!==null,pause,seek:n=>render(campaign[n-1],'scrub'),resume:start});
  slider.addEventListener('change',save);
  document.getElementById('menu-toggle').addEventListener('click',pause);
  new IntersectionObserver(([entry])=>{
    if(!entry.isIntersecting&&timer!==null)pause();
  }).observe(one('.st-replay'));
  one('#st-flight').addEventListener('focus',pause);
  one('#st-flight').addEventListener('pointerenter',pause);
  one('.st-log').addEventListener('focusin',pause);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
  window.addEventListener('pagehide',pause);
  return {
    visit:place=>render(firstAt(place)),
    restore:(hash,place)=>render(stepFor(hash,place),'load'),
    pause
  };
}
