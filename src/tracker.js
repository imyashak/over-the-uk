import {$,iconPath,onChange,remember,stored,param,escape,stamp,day,hms,hm,watchTime,dir,sightingLabel,fmt,arrow,x} from './ui.js';
import {mobileTracker} from './mobile.js';
import {shortName} from './local-pass.js';
import {tonight} from './tonight.js';
import {passKey} from './night-model.js';
import {flyover} from './flyover.js';
import {globe} from './globe.js';
import {localView} from './local-view.js';
import {deviceSite,mapped,viewHint} from './local-geometry.js';
import {cities} from './cities.js';
import {metadata,filterSats} from './registry.js';
import {DAY} from './feeds.js';
export function startTracker(){
  const params=new URLSearchParams(location.search);
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const cityBy=id=>cities.find(c=>c.id===id);
  let city=cityBy(params.get('city'))||cityBy(stored('city'))||cityBy('london');
  let site=city,gpsRequest=0;
  const viewer=globe($('world'),select,findMe),hero=flyover();
  const local=localView(select,()=>leaveLocal(true),findMe);
  const mobile=mobileTracker(close,toggleFilters);
  let preview=null,restorePreview=!!params.get('pass')&&location.hash==='#globe';
  function saveSelection(e){
    if(site.id==='device')return;
    param('city',site.id);
    param('pass',passKey(e));
  }
  function bookmark(e){
    if(preview)close(false);
    param('sat',null,'tonight');
    saveSelection(e);
  }
  const night=tonight(setCity,openPreview,bookmark);
  function openPreview(e){
    pending=0;
    leaveLocal();
    reset('all');
    // Pin both the globe and the displayed instructions to this exact window.
    // An old frame must not replace the first frame of the preview.
    preview=e;focusReq++;saveSelection(e);
    time=e.start;frame=null;
    $('chosen-pass').hidden=false;
    $('chosen-pass').firstElementChild.textContent=shortName(e.sat)+' · '+day(e.start)+' · '+watchTime(e.start)+' '+dir(e.az1)+' · '+Math.round(e.el1)+'°';
    setSpeed(0);select(e.sat,true);
    $('globe').scrollIntoView({block:'start'});
    $('globe-title').focus({preventScroll:true});
  }
  const previewText=()=> 'Selected sighting · '+sightingLabel(preview)+' UK · '+dir(preview.az1)+' at '+Math.round(preview.el1)+'° to '+dir(preview.az2)+'. The globe is paused at the start.';
  function releasePreview(){
    if(!preview)return;
    setSpeed(1);
  }
  $('chosen-pass').onclick=()=>{
    const e=preview;
    if(e)bookmark(e);
  };
  let nightToken=0,nextNight=Infinity;
  function loadNight(){
    night.loading(site);
    if(!ready)return;
    nextNight=Date.now()+3600000;
    worker.postMessage({kind:'night',token:++nightToken,at:now(),...observerMessage()});
  }
  // The globe and night guide receive a device fix. The static flyover uses the chosen UK city.
  function observerMessage(){
    const msg={city:site.id};
    if(site.id==='device')msg.site={latitude:site.lat,longitude:site.lon};
    return msg;
  }
  let forecastToken=0,forecastFor;
  function invalidateForecast(){
    forecastToken++;
    forecastFor=null;
    if(local.open)local.setForecast(null);
  }
  function tickLocal(){
    const clock=[mode.replay?'Replay':'',speed===0?'Paused':speed>1?'Simulation':''].filter(Boolean).join(' · ');
    local.tick(speed===1&&!mode.replay?Date.now():time,clock);
  }
  function localForecast(){
    const id=active?.id;
    if(forecastFor&&(forecastFor.id!==id||time<forecastFor.at))invalidateForecast();
    if(forecastFor&&time<forecastFor.until)return;
    forecastFor={id,at:time,until:Infinity};
    worker.postMessage({kind:'nearby',id,at:time,...observerMessage(),token:++forecastToken});
  }
  function changeSite(next,message){
    restorePreview=false;param('pass',null);
    releasePreview();
    invalidateForecast();
    site=next;epoch++;focusReq++;frame=null;page=0;
    $('world-city').querySelector('[value=device]')?.remove();
    if(site.id==='device')$('world-city').add(new Option('Your location','device'),0);
    $('world-city').value=site.id;
    if(local.open){
      local.show(site);
      $('local-status').textContent=message;
    }
    $('counts').textContent='Checking your local horizon…';
    if(active){
      $('local-visibility').textContent='';
      $('measurements').textContent='Checking position…';
      $('next-prediction').textContent='Checking passes…';
      focusData();
    }
    requestFrame(true);loadNight();
  }
  function findMe(){
    releasePreview();
    const token=++gpsRequest;
    invalidateForecast();
    const status=$('local-status');
    status.hidden=false;status.textContent='Finding your location…';
    local.show(site);
    if(!active){reset('above');toggleFilters(false)}
    else render();
    $('local-points').focus({preventScroll:true});
    if(mobile.compact)$('globe').scrollIntoView({block:'start'});
    else $('world').scrollIntoView({block:'nearest'});
    function finish(fix,reason){
      if(token!==gpsRequest||!local.open)return;
      const point=fix&&deviceSite(fix.coords);
      const label=point?(mapped(point)?'Using your device location':'Using your device location · directions only'):
        (reason?.code===1?'Location off':'Location unavailable')+' · using '+city.name+' centre';
      const precision=point&&fix.coords.accuracy>=1000?' · within about '+Math.ceil(fix.coords.accuracy/1000)+' km':'';
      changeSite(point||city,label+precision);
    }
    if(!navigator.geolocation){finish();return}
    try{
      navigator.geolocation.getCurrentPosition(finish,error=>finish(null,error),
        {enableHighAccuracy:true,maximumAge:60000,timeout:10000});
    }catch{finish()}
  }
  function leaveLocal(focus=false){
    if(!local.open)return;
    gpsRequest++;local.hide();invalidateForecast();$('local-status').hidden=true;
    viewer.reset(site,focus);
    if(focus)document.querySelector('[data-zoom=home]').focus({preventScroll:true});
    render();
  }
  const appearance=$('globe-theme');
  function setLight(on){
    $('globe').classList.toggle('daylight',on);
    appearance.setAttribute('aria-pressed',on);
    appearance.title=on?'Switch globe to dark mode':'Switch globe to light mode';
    viewer.lightMode(on);local.theme(on);
  }
  const preferredLight=()=>(stored('globe')||document.documentElement.dataset.theme)==='light';
  setLight(preferredLight());
  window.addEventListener('site-theme',e=>setLight(e.detail));
  window.addEventListener('storage',e=>{if(e.key==='otuk-globe')setLight(preferredLight())});
  window.addEventListener('pageshow',e=>{if(e.persisted&&stored('globe'))setLight(preferredLight())});
  appearance.onclick=()=>{
    const on=appearance.getAttribute('aria-pressed')!=='true';
    setLight(on);remember('globe',on?'light':'dark');
  };
  let worker,mode,names,ids,frame,active,speed=1;
  let pending=restorePreview||location.hash==='#tonight'?0:+params.get('sat');
  let checkedAt=0,renewAt=Infinity;
  let time=0,tickBase=0,startTime=0,lastRequest=0,lastPass=0,lastLine=0;
  let open=false,busy=false,ready=false,epoch=0,passReq=0,focusReq=0;
  let page=0,sub=[],lastList='',lastTotal='',timer;
  const perPage=6;
  const filter={sky:'',area:pending?'all':'uk',q:'',link:'',agency:'',purpose:'',alt:''};
  const control={link:'uk-link',agency:'agency',purpose:'purpose',alt:'altitude'};
  const now=()=>mode?.replay?mode.start:Date.now();
  function passes(){
    hero.prepare(city);
    if(!ready)return;
    const id=+$('target').value;
    worker.postMessage({kind:'pass',id,at:now(),city:city.id,token:++passReq});
    lastPass=Date.now();
  }
  function setCity(id){
    city=cityBy(id)||cityBy('london');
    $('world-city').value=$('place').value=city.id;
    remember('city',city.id);param('city',city.id);
    gpsRequest++;changeSite(city,city.name+' centre');passes();viewer.reset(city);
  }
  $('world-city').value=$('place').value=city.id;
  onChange('world-city',setCity);onChange('place',setCity);onChange('target',passes);
  function requestFrame(force=false){
    if(!ready||busy||document.hidden||(!force&&!open)||(!force&&speed===0&&frame))return;
    let at=speed===1&&!mode.replay?Date.now():startTime+(Date.now()-tickBase)*speed;
    if(at>now()+DAY*2){
      at=now()+DAY*2;setSpeed(0,false);
      showMessage('The simulation stops two days ahead. Use the time reset to return.');
    }
    busy=true;lastRequest=Date.now();worker.postMessage({kind:'frame',...observerMessage(),at,token:epoch});
  }
  function setSpeed(n,redraw=true){
    if(preview&&n!==0){
      preview=null;$('chosen-pass').hidden=true;param('pass',null);
      focusReq++;lastLine=0;
      if(active)$('next-prediction').textContent='Checking passes…';
    }
    if(redraw)showMessage('');
    speed=n;epoch++;tickBase=Date.now();
    startTime=n===1||!time?now():time;
    document.querySelectorAll('[data-speed]').forEach(el=>el.setAttribute('aria-pressed',+el.dataset.speed===n));
    if(redraw)requestFrame(true);
  }
  function showMessage(msg){
    $('error-notice').textContent=msg;$('error-notice').hidden=!msg;
  }
  function more(){
    return Object.keys(control).filter(k=>filter[k]).length;
  }
  function skyFilter(value){
    filter.sky=$('sky-filter').value=value;
    $('sky-short').textContent=value==='bright'?'Sunlit ISS only':value==='sunlit'?'May be faint':'Most are too faint';
    $('sky-hint').textContent=({
      bright:'Only the ISS, when sunlit in a dark sky. Clouds may hide it.',
      sunlit:'Above 10° and sunlit in darkness. Most may still be too faint.',
      '':'Highest first. Station parts grouped. Most satellites are too faint to see.'
    })[value];
  }
  $('sky-filter').onchange=e=>{skyFilter(e.target.value);page=0;render()};
  $('sky-choices').querySelector('a').onclick=()=>mobile.dismiss();
  function setArea(area){
    $('sky-choices').hidden=area!=='above';
    skyFilter(area==='above'&&filter.area==='above'?filter.sky:'');
    filter.area=area;
    $('scope-help').textContent={
      uk:'A UK catalogue code, registration or licensing record, anywhere in orbit.',
      above:'At least 10° above your local horizon. Most are too faint to see.',
      land:'The point directly beneath each satellite falls on UK land.',
      all:'Worldwide orbits in the active feed, including objects on the far side.'
    }[area];
    $('scope-help').classList.toggle('observing',area==='above');
    if(area==='above')$('scope-help').innerHTML='Most are too faint to see. <a href="#tonight">Tonight’s picks →</a>';
    document.querySelectorAll('[data-area]').forEach(el=>el.setAttribute('aria-pressed',el.dataset.area===area));
  }
  function toggleFilters(force){
    const on=force??$('filters').hidden;
    $('filters').hidden=!on;$('matches').hidden=on;
    $('filter-btn').setAttribute('aria-expanded',on);
  }
  function filters(){
    for(const [name,id] of Object.entries(control))filter[name]=$(id).value;
    const filterLabel=$('filter-btn').querySelector('span');
    filterLabel.textContent='Filters'+(more()?' ('+more()+')':'');
    filterLabel.toggleAttribute('data-active',!!more());
    $('filter-btn').setAttribute('aria-label',filterLabel.textContent);
    page=0;render();
    const count=sub.length;
    $('apply').textContent='Show '+fmt(count)+' result'+(count===1?'':'s');
  }
  function reset(area='uk'){
    for(const id of Object.values(control))$(id).value='';
    $('search-sat').value=filter.q='';setArea(area);filters();
  }
  $('filter-btn').onclick=()=>toggleFilters();
  $('apply').onclick=()=>toggleFilters(false);
  $('clear-filters').onclick=()=>reset('all');
  $('list-reset').onclick=()=>{reset();toggleFilters(false)};
  for(const id of Object.values(control))onChange(id,filters);
  for(const b of document.querySelectorAll('[data-area]'))b.onclick=()=>{
    if(b.dataset.area!=='above')leaveLocal();
    if(active)close(false);
    if(b.dataset.area==='above'&&!local.open)viewer.reset(site);
    setArea(b.dataset.area);page=0;toggleFilters(false);render();
  };
  for(const b of document.querySelectorAll('[data-speed]'))b.onclick=()=>setSpeed(+b.dataset.speed);
  $('search-sat').oninput=e=>{
    if(e.target.value)setArea('all');
    filter.q=e.target.value;page=0;toggleFilters(false);render();
  };
  $('previous').onclick=()=>{page=Math.max(0,page-1);render()};
  $('following').onclick=()=>{page++;render()};
  $('targets').onclick=e=>{
    const b=e.target.closest('[data-cat]');if(b)select(ids.get(+b.dataset.cat));
    if(e.target.closest('[data-clear]'))reset('all');
  };
  function list(){
    if(!$('filters').hidden)$('apply').textContent='Show '+fmt(sub.length)+' result'+(sub.length===1?'':'s');
    const total=Math.ceil(sub.length/perPage),data=frame.buffer;
    page=Math.min(Math.max(page,0),Math.max(0,total-1));
    const rows=sub.slice(page*perPage,(page+1)*perPage);
    const label=fmt(sub.length)+' '+(filter.q||more()?(sub.length===1?'match':'matches'):({uk:'UK-linked worldwide',all:'satellites worldwide',above:site.id==='device'?'above you':'above '+site.name,land:'over UK land'})[filter.area]);
    $('results-total').textContent=label;
    $('list-reset').hidden=!(filter.q||more()||filter.area!=='uk');
    const sig=rows.map(o=>o.id).join(',')||'empty:'+filter.q+':'+filter.sky;
    if(sig!==lastList){
      lastList=sig;
      const focusId=document.activeElement?.dataset.cat;
      $('targets').innerHTML=rows.map(m=>`<button data-cat="${m.id}">
        <span><strong>${escape(m.display)}</strong><small>${escape(m.agency||m.purpose||m.cospar)} · #${m.id}</small></span>
        <span class="cell-alt"></span>${arrow}</button>`).join('')||`<p class="no-matches">${filter.sky?'No matches at this time. Try Tonight’s picks.':'No live match.'} ${filter.q.trim()?`<a href="/archive/?tab=satellites&amp;${new URLSearchParams({q:filter.q.trim()})}">Search the historical archive ${arrow}</a>`:''}<button data-clear>Show all satellites</button></p>`;
      if(focusId)$('targets').querySelector('[data-cat="'+focusId+'"]')?.focus({preventScroll:true});
    }
    rows.forEach((m,i)=>{
      const j=m.index*8;
      $('targets').children[i].querySelector('.cell-alt').textContent=(local.open||filter.area==='above')?
        (data[j+3]<0?'Below horizon':Math.floor(data[j+3])+'° '+dir(data[j+4])):fmt(Math.round(data[j+2]))+' km';
    });
    $('previous').disabled=page===0;$('following').disabled=page>=total-1;
    const str=total?'Page '+fmt(page+1)+' of '+fmt(total):'No matches';
    if(lastTotal!==str)$('page-number').textContent=lastTotal=str;
  }
  function render(){
    if(!frame)return;
    sub=filterSats(names,frame.buffer,filter,frame.light);
    const where=site.id==='device'?'you':site.name;
    const horizon=site.id==='device'?'your horizon':where+'’s horizon';
    $('counts').textContent=preview?'Pass over '+where+' · '+sightingLabel(preview)+' UK':fmt(frame.up-frame.grouped)+' targets at least 10° above '+horizon+' · '+fmt(frame.uk)+' records over UK land';
    $('world-time').innerHTML=(preview?'Preview · ':mode.replay?'Replay · ':speed===0?'Paused · ':speed!==1?'Simulation · ':'')+'<span>'+day(time)+' · </span>'+(preview?watchTime(time):hms(time))+' UK';
    if(local.open){
      localForecast();
      local.render(frame.buffer,sub,active,frame.light);
      tickLocal();
    }
    else viewer.update(frame.buffer,preview?[active]:sub,site,time);
    if(!active){list();return}
    const k=active.index*8,d=frame.buffer;
    if(!d[k+2]){
      $('local-visibility').textContent='';
      $('measurements').textContent='Position unavailable at this time.';
      return;
    }
    // Keep the sighting's displayed angle identical to Tonight, including
    // the fractional part lost by packing a live frame into Float32.
    const elevation=preview?Math.round(preview.el1):Math.floor(d[k+3]);
    $('measurements').innerHTML=`<div><dt>Altitude</dt><dd>${fmt(Math.round(d[k+2]))} km</dd></div>
      <div><dt>Orbital speed</dt><dd>${d[k+5].toFixed(2)} km/s</dd></div>
      <div><dt>Above ${where}</dt><dd>${d[k+3]>=0?elevation+'° '+dir(preview?.az1??d[k+4]):'Below horizon'}</dd></div>
      <div><dt>Distance</dt><dd>${fmt(Math.round(d[k+6]))} km</dd></div>`;
    $('local-visibility').textContent=d[k+3]<0?'':viewHint(d[k+3],frame.light[active.index],active.id);
    if(Math.abs(time-lastLine)>Math.min(60000,speed>1?40000:60000))focusData();
  }
  function focusData(){
    if(preview||!active||!ready||!time)return;
    lastLine=time;
    worker.postMessage({kind:'focus',id:active.id,at:time,...observerMessage(),token:++focusReq});
  }
  function close(returnToList=true){
    releasePreview();
    const m=active;active=null;pending=0;focusReq++;viewer.focus(null);
    $('selected').hidden=true;$('explore-list').hidden=false;param('sat',null);render();
    mobile.selection(null);
    if(returnToList&&mobile.compact)mobile.expand();
    if(!returnToList)return;
    ($('targets').querySelector('[data-cat="'+m?.id+'"]')||$('search-sat')).focus({preventScroll:true});
  }
  function select(m,fromLink=false){
    if(!m)return;
    if(preview&&m.id!==preview.id)releasePreview();
    if(!preview){
      restorePreview=false;
      if(new URLSearchParams(location.search).has('pass'))param('pass',null);
    }
    active=m;param('sat',m.id,'globe');
    toggleFilters(false);
    $('explore-list').hidden=true;$('selected').hidden=false;
    const desc=[m.status,m.built?'UK-built':null,m.purpose].filter(Boolean);
    $('selected').innerHTML=`<button class="back-list" id="back-list">${arrow} Satellite list</button>
      <div class="sat-title"><h3>${escape(m.display)}</h3><button id="recentre" aria-label="Centre on satellite" title="Find satellite on globe">${iconPath('M4 9V4H9M15 4H20V9M20 15V20H15M9 20H4V15M15 12A3 3 0 1 1 9 12A3 3 0 1 1 15 12')}</button></div>
      <p>NORAD ${m.id} · ${escape(m.cospar)}</p>
      ${desc.length?`<p class="categories">${desc.map(escape).join(' · ')}</p>`:''}
      <dl id="measurements"></dl><p id="local-visibility"></p>
      <div id="next-prediction">Checking passes…</div>
      ${m.agency?`<p>Provider or agency · ${escape(m.agency)}</p>`:''}
      <p>Orbit epoch · ${stamp(m.epoch)}, ${hm(m.epoch)} UK</p>
      <div class="sat-links">${m.linked?`<a href="/archive/?sat=${m.id}">Archive record ${arrow}</a>`:''}<button id="copy-link">${preview&&site.id!=='device'?'Copy sighting link':'Copy satellite link'}</button></div>`;
    $('back-list').onclick=()=>close();
    $('recentre').onclick=()=>{mobile.dismiss();leaveLocal();
      if(preview){viewer.showPass(site,m,preview.samples);render();return}
      viewer.focus(m);focusData()};
    $('copy-link').onclick=async e=>{
      const b=e.currentTarget;
      try{await navigator.clipboard.writeText(location.href);b.textContent='Link copied'}
      catch{b.textContent='Use the address bar'}
    };
    if(preview){
      viewer.showPass(site,m,preview.samples);
      $('next-prediction').textContent=previewText();
    }else{
      viewer.focus(m,[],!local.open);focusData();
    }
    render();
    mobile.selection(m);
    if(!fromLink){
      if(mobile.compact){
        mobile.dismiss();$('globe').scrollIntoView({block:'start'});
      }else $('back-list').focus({preventScroll:true});
    }
  }
  function fail(){
    ready=false;busy=false;worker?.terminate();clearInterval(timer);
    if(local.open)local.setForecast({failed:true});
    night.fail();
    hero.clear('The orbit file could not be loaded. The archive, stories and tools are still available.');
    $('counts').textContent='Orbit estimates unavailable';
    $('data-state').textContent='How orbit data works';
    showMessage('Reload to retry, or open the archive for dated records.');
    $('error-notice').insertAdjacentHTML('beforeend',' <a href="/">Reload</a> · <a href="/archive/">Archive</a>');
  }
  function receive(e){
    const msg=e.data;
    if(msg.kind==='failed'){
      if(msg.command==='init')fail();
      else if(msg.command==='frame'){busy=false;showMessage('Position calculation failed. Reload the page to retry.')}
      else if(msg.command==='night'&&msg.token===nightToken)night.fail();
      else if(msg.command==='nearby'&&msg.token===forecastToken){
        forecastFor.until=time+60000;local.setForecast({failed:true});
      }
      else if(msg.command==='pass'&&msg.token===passReq)hero.clear('No reliable pass prediction is available.');
      else if(msg.command==='focus'&&msg.token===focusReq&&active)$('next-prediction').textContent='Pass prediction unavailable.';
      return;
    }
    if(msg.kind==='init'){
      if(preview&&site.id!=='device')restorePreview=true;
      preview=null;$('chosen-pass').hidden=true;
      invalidateForecast();
      const replacing=ready;
      if(replacing){
        mobile.selection(null);pending=restorePreview?0:active?.id||pending;active=null;focusReq++;viewer.focus(null);
        $('selected').hidden=true;$('explore-list').hidden=false;
        busy=false;frame=null;lastList='';lastLine=0;time=0;
      }
      ready=true;mode=msg.mode;names=msg.names.map(metadata);
      checkedAt=Date.now();
      renewAt=mode.replay?checkedAt+DAY/8:Math.min(checkedAt+DAY/8,Date.parse(msg.stamp)+3*DAY+1000);
      ids=new Map(names.map(m=>[m.id,m]));
      names.sort((a,b)=>Number(b.built)-Number(a.built)||b.id-a.id);
      for(const key of ['agency','purpose']){
        const items=new Set(names.map(m=>m[key]).filter(Boolean));
        $(key).length=1;
        for(const v of [...items].sort())$(key).add(new Option(v,v));
        $(key).value=filter[key]=items.has(filter[key])?filter[key]:'';
      }
      for(const o of $('target').options)o.disabled=!ids.has(+o.value);
      if($('target').selectedOptions[0]?.disabled||!ids.has(+$('target').value))$('target').value='25544';
      const asOf=Date.parse(msg.stamp);
      $('data-state').classList.toggle('replay',mode.replay);
      $('data-state').innerHTML=(mode.replay?'Dated replay':'CelesTrak')+' · '+stamp(asOf).slice(0,-5)+'<span> '+stamp(asOf).slice(-4)+'</span>, '+hm(asOf)+' UK';
      $('data-state').title='Orbit data from '+stamp(asOf)+' at '+hm(asOf)+' UK';
      document.querySelector('[data-speed="1"]').textContent=mode.replay?'Reset':'Now';
      setArea(filter.area);
      setSpeed(replacing?(speed===0?0:1):(reduced.matches?0:1));passes();loadNight();return;
    }
    if(msg.kind==='frame'){
      busy=false;
      if(msg.token!==epoch||msg.city!==site.id){requestFrame(true);return}
      frame=msg;time=msg.at;
      render();
      if(pending){
        const m=ids.get(pending);
        if(m&&frame.buffer[m.index*8+2])select(m,true);
        else{
          showMessage('That object has no usable position in this orbit file.');
          if(Number.isSafeInteger(pending)&&pending>0)$('error-notice').insertAdjacentHTML('beforeend',' <a href="/archive/?sat='+pending+'">Check its archive record</a>');
        }
        pending=0;
      }
    }else if(msg.kind==='night'&&msg.token===nightToken){
      const key=new URLSearchParams(location.search).get('pass');
      const chosen=night.receive(msg.events.map(e=>({...e,sat:ids.get(e.id)})),mode,key);
      if(key&&!chosen)param('pass',null);
      if(restorePreview){
        restorePreview=false;
        if(chosen&&location.hash==='#globe')openPreview(chosen);
        else if(!chosen){
          param('sat',null);showMessage('Saved sighting unavailable. Check Tonight for current times.');
        }
      }
    }else if(msg.kind==='nearby'&&msg.token===forecastToken&&local.open){
      const events=(msg.events||[]).map(e=>({...e,sat:ids.get(e.id)}));
      forecastFor.until=Math.min(msg.at+3600000,events.at(-1)?.finish??Infinity);
      local.setForecast({events,continuous:msg.continuous});
    }else if(msg.kind==='pass'&&msg.token===passReq){
      hero.update(msg.passes,city,ids.get(msg.id),mode);
    }else if(msg.kind==='focus'&&msg.token===focusReq&&msg.city===site.id&&active?.id===msg.id){
      const p=msg.pass,w=msg.sighting;
      const desc=p?.continuous?'Continuously above 10° in this window':p?(p.start<=time?'Passing now':'Next pass · '+day(p.start)+' at '+hm(p.start))+' · '+Math.round(p.peak)+'° peak':'No pass found above 10° in the next 48 hours';
      $('next-prediction').textContent=preview?previewText():desc;
      if(!preview&&msg.id===25544){
        const note=document.createElement('span');
        note.textContent=(p&&!p.possible?'Unlikely to see this pass. ':'')+(w?
          'Possible sighting · '+sightingLabel(w)+' UK · '+dir(w.az1)+' at '+Math.round(w.el1)+'° to '+dir(w.az2)+' in clear skies.':
          'No potential sighting found in the next seven days.');
        $('next-prediction').append(note);
      }
      if(!preview&&msg.id!==25544&&p&&!p.continuous){
        $('next-prediction').textContent+=!msg.lightingChecked?' · Lighting not assessed for this orbit.':p.sighting?' · Sunlit in darkness '+sightingLabel(p.sighting)+' UK. Brightness unknown.':' · Unlikely to see this pass.';
      }
      viewer.focus(active,msg.points||[],false);
    }
  }
  try{
    hero.prepare(city);
    worker=new Worker(document.body.dataset.engine,{type:'module'});
    worker.onmessage=receive;worker.onerror=fail;worker.postMessage({kind:'init'});
    new IntersectionObserver(entries=>{open=entries[0].isIntersecting;if(open){viewer.start();requestFrame(true)}},{rootMargin:'200px'}).observe($('globe'));
    reduced.addEventListener('change',e=>{if(e.matches&&ready){hero.stop();setSpeed(0)}});
    document.addEventListener('visibilitychange',()=>{if(document.hidden)hero.stop();else requestFrame(true)});
    timer=setInterval(()=>{
      if(!ready||document.hidden)return;
      if(Date.now()>=renewAt||Date.now()<checkedAt-3600000){
        checkedAt=Date.now();renewAt=checkedAt+DAY/8;
        worker.postMessage({kind:'refresh'});
      }
      if(Date.now()-lastRequest>=(speed>1?350:1500))requestFrame();
      if(local.open&&frame)tickLocal();
      if(Date.now()>=nextNight)loadNight();
      else night.tick();
      if(hero.tick()&&Date.now()-lastPass>30000)passes();
    },250);
  }catch{fail()}
}
