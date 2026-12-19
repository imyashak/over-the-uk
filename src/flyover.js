import {$,day,stamp,hm,hms,words,countDown,arrow,escape,fmt,dir} from './ui.js';
import {icon} from './illustrations.js';
import {project} from './orbits.js';
export function flyover(){
  const play=$('play'),slider=$('scrubber'),ship=$('ship'),schedule=$('schedule');
  let passes=[],city,object,pass,animation,portion=.28,clock,previousSelection,focus=0;
  function place(node,[x,y]){
    node.style.left=x/8.2+'%';node.style.top=y/6.2+'%';
  }
  function label(playing){
    play.querySelector('path').setAttribute('d',playing?'M2 1H6V15H2ZM9 1H13V15H9Z':'M2 1 15 8 2 15Z');
    play.querySelector('span').textContent=playing?'Pause flyover':portion>=1?'Replay flyover':'Play flyover';
  }
  function position(f){
    if(!pass)return;
    portion=Math.max(0,Math.min(1,f));
    const track=pass.points,k=portion*(track.length-1),i=Math.min(track.length-2,Math.floor(k)),p=track[i].map((n,j)=>n+(track[i+1][j]-n)*(k-i));
    const t=pass.from+portion*(pass.to-pass.from);
    const target=project(p);place(ship,target);
    $('pass-time').textContent='Preview · '+hms(t);
    $('pass-date').textContent=stamp(t)+' · UK time';
    $('pass-orbit').innerHTML=`<b>${fmt(Math.round(p[2]))}</b> km altitude <span>·</span> <b>${p[5].toFixed(2)}</b> km/s`;
    slider.setAttribute('aria-valuetext',hms(t)+' UK time');
    slider.value=Math.round(portion*1000);
    $('progress').style.width=portion*100+'%';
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
    const desc=station?(pass.possible?'It may be visible in clear skies.':'This pass is unlikely to be visible.'):'It may be too faint to see by eye.';
    const prefix=clock.replay?'Replay · ':'';
    $('pass-text').innerHTML=`<strong>${prefix}${day(pass.start)} · Starts ${hm(pass.start)} UK</strong> <span id="wait-time"></span><br>${station&&pass.possible?'Look '+words(pass.az1)+'. ':''}${station?'The station':'The satellite'} reaches <b>${Math.round(pass.peak)}°</b> above the horizon at <b>${hm(pass.best)}</b>. ${desc}`;
    $('start-time').textContent=hm(pass.from);$('peak-time').textContent='Peak '+hm(pass.best);$('end-time').textContent=hm(pass.to);
    slider.disabled=play.disabled=$('more-times').disabled=false;
    $('timeline').classList.add('on');ship.hidden=false;
    position(station ? .27 : .23);label(false);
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
    const stampUTC=t=>new Date(t).toISOString().replace(/[-:]/g,'').split('.')[0]+'Z';
    const title=object.id===25544?'ISS':object.name.replace(/[^\w -]/g,'');
    const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Over the UK//Satellite pass//EN','BEGIN:VEVENT',
      'UID:'+object.id+'-'+p.best+'-'+city.id+'@over-the-uk','DTSTAMP:'+stampUTC(Date.now()),'DTSTART:'+stampUTC(p.start),
      'DTEND:'+stampUTC(p.finish),'SUMMARY:'+title+' pass over '+city.name,'DESCRIPTION:Estimated. Look '+words(p.az1)+'. Peak elevation '+Math.round(p.peak)+' degrees.',
      'END:VEVENT','END:VCALENDAR',''];
    const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([lines.join('\r\n')],{type:'text/calendar;charset=utf-8'}));
    a.download='pass-'+object.id+'-'+city.id+'.ics';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),10000);
  }
  $('more-times').onclick=()=>{
    stop();
    $('schedule-title').textContent='Passes over '+city.name;
    $('schedule-object').textContent=$('target-name').textContent+' · UK time';
    $('passes').innerHTML=passes.map((p,i)=>`<div class="schedule-entry" ${i===focus?'data-chosen':''}>
    <button data-show="${i}"><b>${day(p.start)} · ${hm(p.start)} – ${hm(p.finish)}</b>
    <span>${dir(p.az1)} to ${dir(p.az2)} · Peak ${Math.round(p.peak)}°${object.id===25544&&p.possible?' · Potential sighting':''}</span></button>
    ${clock.replay?'':`<button data-save="${i}" aria-label="Save ${hm(p.start)} pass on ${day(p.start)} to calendar">Save .ics</button>`}</div>`).join('');
    $('visibility-note').textContent=(clock.replay?'Dated replay. ':'')+'Choose a pass to preview it. Times cover the part above 10°.'+(object.id===25544?' Potential sightings include passes with a sunlit station and a dark sky at the peak, up to seven days ahead. Clouds can hide it.':' Small satellites can be too faint to see by eye.');
    schedule.showModal();
  };
  $('passes').onclick=e=>{
    const b=e.target.closest('button');if(!b)return;
    if(b.dataset.save!=null)calendar(passes[+b.dataset.save]);
    if(b.dataset.show!=null){show(+b.dataset.show);tick();schedule.close()}
  };
  $('close-schedule').onclick=()=>schedule.close();
  schedule.addEventListener('click',e=>{if(e.target===schedule)schedule.close()});
  play.onclick=()=>{
    if(animation){stop();return}
    if(portion>=1)position(0);
    const from=performance.now()-16000*portion;
    label(true);
    const run=t=>{position((t-from)/16000);if(portion<1)animation=requestAnimationFrame(run);else stop()};
    animation=requestAnimationFrame(run);
  };
  slider.oninput=()=>{stop();position(+slider.value/1000);label(false)};
  new IntersectionObserver(es=>{if(!es[0].isIntersecting)stop()}).observe($('flyover'));
  function tick(){
    if(!pass)return;
    const now=clock.replay?clock.start:Date.now();
    const label=clock.replay?'':now>pass.finish?'Past pass':countDown((pass.start-now)/1000);
    if($('wait-time').textContent!==label)$('wait-time').textContent=label;
    return now>pass.finish&&!animation&&!schedule.open;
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
    const initial=visible>=0&&passes[visible].start-passes[0].start<24*3600000?visible:0;
    show(initial);tick();
  }};
}
