import {siteName} from './brand.js';
import {$,day,stamp,hm,watchTime,nearestSecond,sightingLabel,words,countDown,dir} from './ui.js';
import {bindScrub,revealPlayer} from './transport.js';
import {icon} from './illustrations.js';
import {project} from './orbits.js';
// A UK observing night runs from local noon to the next local noon.
// Shift calendar labels, not UTC timestamps, across daylight-saving changes.
const localHour=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/London',hour:'2-digit',hourCycle:'h23'});
export function nightOf(t){
  const hour=+localHour.format(t);
  // Anchor in the afternoon of the appropriate date, away from clock changes.
  return stamp(t+(hour<12?-9-hour:15-hour)*3600000);
}
const direction=w=>dir(w.az1)+' to '+dir(w.az2);
const look=w=>'Look '+words(w.az1)+' at '+Math.round(w.el1)+'°';
export function eventText(object,city,p,now){
  const stampUTC=t=>new Date(nearestSecond(t)).toISOString().replace(/[-:]/g,'').split('.')[0]+'Z';
  const station=object.id===25544,w=station&&p.sighting,slot=w||p;
  const title=station?'ISS':object.name.replace(/[^\w -]/g,'');
  const note=w?`Possible in clear skies. ${look(w)}. Ends ${words(w.az2)} at ${Math.round(w.el2)}°. Times are estimates.`:
    (station?'Unlikely to be visible. ':'May be too faint to see. ')+`Above 10 degrees from ${direction(p)}. Peak ${Math.round(p.peak)} degrees.`;
  const lines=['BEGIN:VCALENDAR','VERSION:2.0',`PRODID:-//${siteName}//Satellite pass//EN`,'BEGIN:VEVENT',
    'UID:'+object.id+'-'+p.best+'-'+city.id+'@orbit-watch','DTSTAMP:'+stampUTC(now),'DTSTART:'+stampUTC(slot.start),
    'DTEND:'+stampUTC(slot.finish),'SUMMARY:'+title+' pass over '+city.name,'DESCRIPTION:'+note,
    'END:VEVENT','END:VCALENDAR',''];
  return lines.map(line=>line.replace(/(.{65})(?=.)/gu,'$1\r\n ')).join('\r\n');
}
export function flyover(){
  const play=$('play'),slider=$('scrubber'),ship=$('ship'),schedule=$('schedule');
  let passes=[],city,object,pass,animation,portion=.28,clock,focus=0;
  function place(node,[x,y]){
    node.style.left=x/8.2+'%';node.style.top=y/6.2+'%';
  }
  function label(playing){
    play.querySelector('path').setAttribute('d',playing?'M2 1H6V15H2ZM9 1H13V15H9Z':'M2 1 15 8 2 15Z');
    play.querySelector('span').textContent=playing?'Pause flyover':portion>=1?'Replay flyover':'Play flyover';
  }
  function update(id,text){
    const el=$(id);
    if(el.textContent!==text)el.textContent=text;
  }
  function position(f){
    if(!pass)return;
    portion=Math.max(0,Math.min(1,f));
    const track=pass.points,k=portion*(track.length-1),i=Math.min(track.length-2,Math.floor(k)),p=track[i].map((n,j)=>n+(track[i+1][j]-n)*(k-i));
    const t=pass.from+portion*(pass.to-pass.from);
    const [x,y]=project(p),when=watchTime(t);
    ship.parentElement.style.transform=`translate3d(${x/8.2}%,${y/6.2}%,0)`;
    update('pass-time','Preview · '+when);
    update('pass-date',stamp(t)+' · UK time');
    update('pass-height',String(Math.round(p[2])));
    update('pass-speed',p[5].toFixed(2));
    slider.setAttribute('aria-valuetext',when+' UK time');
    slider.value=Math.round(portion*1000);
    $('progress').style.transform='scaleX('+portion+')';
  }
  function stop(){cancelAnimationFrame(animation);animation=0;label(false)}
  function show(i){
    stop();focus=i;pass=passes[i];if(!pass)return;
    const xy=pass.points.map(p=>project(p));
    const d=xy.map(([x,y],i)=>(i?'L':'M')+x.toFixed(1)+' '+y.toFixed(1)).join('');
    for(const id of ['track-line','track-under'])$(id).setAttribute('d',d);
    const tilt=Math.atan2(xy.at(-1)[1]-xy[0][1],xy.at(-1)[0]-xy[0][0])*180/Math.PI;
    ship.style.setProperty('--tilt',(tilt>90?tilt-180:tilt< -90?tilt+180:tilt)+'deg');
    ship.innerHTML=icon(object.id===25544?0:1);
    const station=object.id===25544;
    const w=station&&pass.sighting;
    const prefix=clock.replay?'Replay · ':'';
    const desc=w?`${look(w)}. In clear skies you may see a light moving ${words(w.az2)}.`:
      `Peak ${Math.round(pass.peak)}° at ${hm(pass.best)}. ${station?'Unlikely to be visible.':'It may be too faint to see by eye.'}`;
    const when=w?`${sightingLabel(w)} UK`:`${day(pass.start)} · Starts ${hm(pass.start)} UK`;
    $('pass-text').innerHTML=`<strong>${prefix}${when}</strong> <span id="wait-time"></span><br>${desc}`;
    $('schedule-label').textContent=station&&!clock.replay?'What can I see tonight?':'Pass schedule';
    const bar=$('sighting-bar');
    bar.hidden=!w;
    if(w){
      bar.style.left=100*(w.start-pass.from)/(pass.to-pass.from)+'%';
      bar.style.width=100*(w.finish-w.start)/(pass.to-pass.from)+'%';
    }
    $('start-time').textContent=hm(pass.from);$('peak-time').textContent='Peak '+hm(pass.best);$('end-time').textContent=hm(pass.to);
    slider.disabled=play.disabled=$('more-times').disabled=false;
    $('timeline').classList.add('on');ship.hidden=false;
    position(w?(w.start-pass.from)/(pass.to-pass.from):station ? .27 : .23);label(false);
  }
  function clear(message){
    stop();passes=[];pass=null;
    $('pass-text').textContent=message;
    ship.hidden=true;
    slider.disabled=play.disabled=$('more-times').disabled=true;
    for(const id of ['track-line','track-under'])$(id).removeAttribute('d');
    $('timeline').classList.remove('on');
  }
  function calendar(p){
    const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([eventText(object,city,p,Date.now())],{type:'text/calendar;charset=utf-8'}));
    a.download='pass-'+object.id+'-'+city.id+'.ics';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),10000);
  }
  $('more-times').onclick=()=>{
    stop();
    const station=object.id===25544;
    const now=clock.replay?clock.start:Date.now();
    const valid=passes.map((p,i)=>({p,i,w:station&&p.sighting?.finish>now?p.sighting:null})).filter(row=>row.p.finish>now);
    const possible=valid.filter(row=>row.w);
    const tonight=possible.filter(({w})=>nightOf(Math.max(w.start,now))===nightOf(now));
    const next=tonight[0]||possible[0];
    $('schedule-title').textContent=(station?'Spot the ISS in ':'Passes over ')+city.name;
    $('schedule-object').textContent=(clock.replay?'Dated replay · ':'')+$('target-name').textContent+' · UK time';
    const morning=+localHour.format(now)<12;
    const evening=possible.find(({w})=>nightOf(w.start)===stamp(now));
    $('night-guide').innerHTML=station?`<h3>${clock.replay?'On this date':morning?'Before noon':'Tonight and overnight'}</h3>
      ${tonight.length?'':'<p>No remaining sighting expected before noon.</p>'}
      ${next?`<p><b>${tonight.length?'Possible sighting':'Next chance'}<br>${sightingLabel(next.w)}</b></p>
      <p>${look(next.w)}. Follow the steady light towards the ${words(next.w.az2)}. Straight up is 90°.</p>`:'<p>No sighting found in the seven-day forecast.</p>'}
      ${morning&&!clock.replay?`<p><b>Tonight</b> · ${evening?sightingLabel(evening.w):'No sighting expected overnight.'}</p>`:''}
      <p>Use the nearest listed location. Clouds and buildings can block the view.</p>`:'';
    const entry=({p,w,i})=>`<div class="schedule-entry" ${i===focus?'data-chosen':''}>
      <button data-show="${i}"><b>${w?sightingLabel(w):day(p.start)+' · '+hm(p.start)+' – '+hm(p.finish)}</b>
      <span>${w?`${direction(w)} · Starts ${Math.round(w.el1)}° up`:direction(p)+' · Peak '+Math.round(p.peak)+'°'+(station?' · Unlikely to see':'')}</span>
      ${w?`<span>Full pass · ${hm(p.start)} – ${hm(p.finish)} · Peak ${Math.round(p.peak)}°</span>`:''}</button>
      ${clock.replay?'':`<button data-save="${i}" aria-label="Add ${watchTime((w||p).start)} on ${day((w||p).start)} to calendar">Add to calendar</button>`}</div>`;
    const tabs=$('schedule-views');
    tabs.hidden=!possible.length;
    const setView=all=>{
      $('sightings-only').setAttribute('aria-pressed',!all);
      $('full-schedule').setAttribute('aria-pressed',all);
      $('passes').innerHTML=(all?valid:possible).map(entry).join('');
    };
    $('sightings-only').onclick=()=>setView(false);
    $('full-schedule').onclick=()=>setView(true);
    setView(!possible.length);
    $('visibility-note').textContent='Select a time to preview the pass above 10°.'+(station?' The highlighted part of the timeline and calendar times for sightings cover the sunlit stretch under a dark sky.':' Small satellites can be too faint to see by eye. Choose your closest location for an estimate.');
    schedule.showModal();
    schedule.scrollTop=0;
  };
  $('passes').onclick=e=>{
    const b=e.target.closest('button');if(!b)return;
    if(b.dataset.save!=null){
      const p=passes[+b.dataset.save];
      if((p.sighting||p).finish>Date.now())calendar(p);
      else b.textContent='Ended';
    }
    if(b.dataset.show!=null){show(+b.dataset.show);tick();schedule.close()}
  };
  $('close-schedule').onclick=()=>schedule.close();
  schedule.addEventListener('click',e=>{if(e.target===schedule)schedule.close()});
  function start(){
    if(portion>=1)position(0);
    const from=performance.now()-16000*portion;
    label(true);
    const run=t=>{position(Math.max(portion,(t-from)/16000));if(portion<1)animation=requestAnimationFrame(run);else stop()};
    animation=requestAnimationFrame(run);
  };
  play.onclick=()=>{
    if(animation)return stop();
    revealPlayer(play,$('timeline'));start();
  };
  bindScrub(slider,{playing:()=>!!animation,pause:stop,seek:value=>{position(value/1000);label(false)},resume:start});
  $('menu-toggle').addEventListener('click',stop);
  new IntersectionObserver(es=>{if(!es[0].isIntersecting)stop()}).observe($('flyover'));
  function tick(){
    if(!pass)return;
    const now=clock.replay?clock.start:Date.now();
    const slot=pass.sighting||pass;
    const label=clock.replay?'':now>slot.finish?'Ended':countDown((slot.start-now)/1000);
    if($('wait-time').textContent!==label)$('wait-time').textContent=label;
    return now>slot.finish&&!animation&&!schedule.open;
  }
  return {tick,clear,stop,prepare(location){
    clear('Finding the next pass above your horizon…');
    if(schedule.open)schedule.close();
    $('target-name').textContent=$('target').selectedOptions[0].textContent;
    $('hero-h').setAttribute('aria-label','A pass over '+location.name);
    $('city-name').textContent=$('local-pin').firstElementChild.textContent=location.name;
    place($('local-pin'),project([location.lat,location.lon]));
  },update(rows,location,info,mode){
    if(!rows?.length)return clear('No reliable pass was found in the next three days. Choose another spacecraft.');
    clock=mode;city=location;object=info;passes=rows;
    const visible=object.id===25544?passes.findIndex(p=>p.possible):-1;
    const initial=visible>=0?visible:0;
    show(initial);tick();
  }};
}
