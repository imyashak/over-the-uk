import {siteName} from './brand.js';
import {escape as esc, arrow, fmt, iconPath} from './ui.js';
import {archiveSources,titles,vehicles,agencies,sites,satellites,missions,sections,pretty,edition,defaultTrio,saxavordTrio,starshipTrio,trio,route,find,related,flightId,filtered,pageFor} from './archive-model.js';
import {stageHeader,scenery} from './archive-stage.js';
import {mapView} from './flight-map.js';
import {museum,wireMuseum} from './skyline.js';
import {drawings,rocket} from './archive-art.js';

const keys=Object.keys;
const href=(params={})=>{
  const qs=new URLSearchParams(params).toString();
  return qs?'/archive/?'+esc(qs):'/archive/';
};
const url=(type,id)=>href({[type]:id});
const saxavordCompare=href({compare:saxavordTrio.join(','),select:'rfa-one'});
const launchCapacity=id=>'/tools/?vehicle='+id+'#capacity';
const presets=[
  ['OneWeb',defaultTrio,href()],
  ['Starship',starshipTrio,href({compare:starshipTrio.join(','),select:'starship'})],
  ['SaxaVord',saxavordTrio,saxavordCompare]
];
const isSaxavord=roster=>saxavordTrio.every(v=>roster.includes(v));
const link=(type,id,name=find(type,id)?.name)=>`<a href="${url(type,id)}">${esc(name)}</a>`;
const action=(to,label)=>`<a class="ar-action" href="${to}">${esc(label)} ${arrow}</a>`;
const heading=(title,eyebrow='Archive',intro='')=>`<div class="ar-intro"><p class="ar-kicker">${esc(eyebrow)}</p><h1>${esc(title)}</h1>${intro?`<p class="ar-copy">${esc(intro)}</p>`:''}</div>`;
const dateLabel=pretty(edition);
const stamp=`Archive · ${dateLabel}`;
const makeOptions=(rows,selected)=>rows.map(([id,label])=>`<option value="${esc(id)}"${id===selected?' selected':''}>${esc(label)}</option>`).join('');
const optionsOf=records=>records.map(obj=>[obj.id,obj.name]);
const flightsFor=id=>missions.filter(m=>m.num&&m.vehicle===id);
const onewebTotal=missions.reduce((total,m)=>total+(m.num?m.ids.length:0),0);
const picker=iconPath('M3 7h5m4 0h9M3 17h9m4 0h5M12 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0M16 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0');
const lookup=iconPath('M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6');
const flightLabel=m=>m.id==='india2'?'LVM3-M3':find('vehicle',m.vehicle).name;
export function sources(refs,extra=[]){
  const refsMarkup=Array.from(new Set(refs)).map(key=>[archiveSources[key],titles[key]]);
  return `<section class="ar-sources"><h2>Sources</h2><ul>${[...extra,...refsMarkup].map(([address,label])=>`<li><a href="${esc(address)}" rel="noopener noreferrer" target="_blank">${esc(label)} ${iconPath('M5 19 19 5M6 5h13v13')}</a></li>`).join('')}</ul></section>`;
}
const fact=(label,body)=>`<div><dt>${esc(label)}</dt><dd>${body}</dd></div>`;
const nav=active=>`<nav class="ar-nav" aria-label="Archive"><div class="wrap section-nav"><span class="ar-section-title">Archive</span>${keys(sections).map(tab=>`<a href="${tab==='compare'?href():href({tab})}"${tab===active?' aria-current="page"':''}>${sections[tab]}</a>`).join('')}</div></nav>`;

function summary({roster,selected,oneweb}){
  const v=find('vehicle',selected),a=find('provider',v.company),entries=flightsFor(selected);
  const sum=key=>entries.reduce((count,m)=>count+(key==='active'?m.active:m.ids.length),0);
  const text={
    spacex:'SpaceX flew Falcon 9 from Florida and California.',
    arianespace:'Arianespace flew Soyuz from three sites.',
    nsil:'NSIL booked two LVM3 launches with ISRO in India.'
  };
  const [reference]=roster.map(id=>find('vehicle',id)).filter(other=>other.id!==selected).sort((a,b)=>a.height-b.height);
  const proportion=Number((v.height/reference.height).toFixed(2));
  const relatedLink=oneweb?href({tab:'missions',kind:'oneweb',by:a.id}):url('vehicle',v.id);
  const aria=oneweb?`${v.name}, ${sum('all')} OneWeb satellites launched`:`${v.name}, ${v.height} metres`;
  return `<div class="ar-summary">
    <p class="ar-kicker">${oneweb?'Launch providers  /  2019–26':esc(a.name)+' · '+esc(a.country)}</p>
    <h1>${oneweb?'OneWeb’s <em>launch fleet</em>':esc(v.name)}</h1>
    <p class="ar-copy">${oneweb?'OneWeb is a UK-based satellite broadband network. '+text[a.id]+' Select a rocket to explore its flights.':esc(v.note)}</p>
    <dl class="ar-stats" aria-label="${esc(aria)}">${oneweb?
      fact(v.name+' flights',entries.length)+fact('Satellites',sum('all'))+fact('Listed active',sum('active')):
      fact('Height',v.height+' m')+(isSaxavord(roster)?fact('UK launch licence',link('site','saxavord')):fact('Height of '+reference.name,proportion+'×'))}</dl>
    ${oneweb?`<div class="ar-share"><div><span>Share of OneWeb satellites launched</span><b>${(100*sum('all')/onewebTotal).toFixed(1)}%</b></div><div aria-hidden="true"><i style="width:${100*sum('all')/onewebTotal}%"></i></div></div>`:''}
    <div class="ar-cta">${action(relatedLink,oneweb?'See the launches':'Rocket profile')}${oneweb?link('vehicle',v.id,v.name+' profile'):link('provider',a.id,'Provider')}</div>
  </div>`;
}
const scaleTicks=scale=>{
  const step=scale===20?5:scale<=40?10:scale<=80?20:scale<=110?25:30;
  const points=[];
  for(let i=scale;i>=step*.45;i-=step)points.push(i);
  return `<div class="ar-measure" aria-hidden="true">${points.map(n=>`<div style="bottom:${n/scale*100}%">${n} m</div>`).join('')}</div>`;
};
function compare(params,open=false){
  const state=trio(params);
  const {roster,selected,oneweb}=state;
  const scale=Math.ceil(Math.max(...roster.map(id=>find('vehicle',id).height))/10)*10;
  const shortcuts=presets.map(([label,ids,to],index)=>`<a data-preset="${index}" href="${to}"${ids.every(id=>roster.includes(id))?' aria-current="true"':''}>${label}</a>`).join('');
  const stands=roster.map(id=>{
    const v=find('vehicle',id);
    const label=oneweb?`<span>${esc(find('provider',v.company).name)} · </span>`:'';
    return `<button type="button" data-rocket="${id}" aria-pressed="${id===selected}"><span class="ar-model" style="--rocket-height:${100*v.height/scale}%">${rocket(v)}</span><span class="ar-nameplate"><b>${esc(v.name)}</b><small>${label}${v.height} m</small></span></button>`;
  }).join('');
  return `<section class="ar-hangar wrap" aria-label="Rocket comparison">
    <div class="ar-toolbar ar-lineup">
      <nav class="ar-presets" aria-label="Rocket comparisons">${shortcuts}</nav>
      <button type="button" id="ar-change" aria-expanded="${open}" aria-controls="ar-adjust">${picker} ${open?'Done':'Change rockets'}</button>
    </div>
    <div class="ar-choices" id="ar-adjust"${open?'':' hidden'}>${roster.map((id,i)=>`<label>${['Left','Centre','Right'][i]}<select data-slot="${i}">${makeOptions(optionsOf(vehicles),id)}</select></label>`).join('')}
      <a href="/archive/" data-preset="0">Reset to OneWeb</a>
    </div>
    <div class="ar-trio">
      <div class="ar-info" aria-live="polite" aria-atomic="true">${summary(state)}</div>
      <div class="ar-stage ar-lineup-stage">
        ${scenery}${stageHeader('Height to scale')}
        <div class="ar-stands" role="group" aria-label="Select a rocket">
          ${scaleTicks(scale)}${stands}
        </div>
      </div>
    </div>
    <div class="ar-footnote">${oneweb?`<p>“Listed active” means included in <a href="/about/#archive-data">CelesTrak’s active list</a> on ${dateLabel}. Some may be on standby.</p>`:isSaxavord(roster)?'<p>These are the three rockets licensed to launch from SaxaVord. <a href="/stories/#future">Explore UK launch plans</a></p>':'<p>Choose a rocket to see how tall it stands beside its neighbours. Heights use the configurations in each profile.</p>'}
      <div>${action(launchCapacity(selected),find('vehicle',selected).name+' capacity')}${action(href({tab:'vehicles'}),'All '+vehicles.length+' rockets')}</div>
    </div>
    <section class="ar-trails" aria-label="Explore the archive">
      <h2>Follow a spacecraft</h2>
      <p>Trace a broadband satellite from the launch pad to its position above Earth.</p>
      <ol><li>${action(url('mission','renewal'),'The OneWeb launch')}</li><li>${action(url('sat',101636),'Meet OneWeb-1034')}</li><li>${action('/?sat=101636#globe','Find it in orbit')}</li></ol>
      <nav class="ar-discover" aria-label="UK collections">${action(href({tab:'providers',country:'uk'}),'UK launch companies')}${action(href({tab:'missions',view:'map',kind:'uk'}),'British rockets abroad')}${action(href({tab:'satellites',linked:'built'}),'Built in the UK')}</nav>
    </section>
  </section>`;
}

function row(to,name,sub,meta='',end='',image=''){
  return `<li><a class="ar-row${image?' ar-illustrated':''}" href="${to}">${image?`<span class="ar-thumb">${image}</span>`:''}<span class="ar-lead"><b>${esc(name)}</b><small>${esc(sub)}</small></span><span class="ar-meta">${esc(meta)}</span><span class="ar-end">${esc(end)}</span>${arrow}</a></li>`;
}
function missionRow(m){
  const payloads=m.lost?m.lost.length+' payloads lost':m.ids.length?`${m.ids.length} ${m.ids.length===1?'payload':'payloads'} listed`:'Suborbital attempt';
  return row(url('mission',m.id),m.name,pretty(m.date)+' · '+find('site',m.site).name,flightLabel(m)+' · '+find('provider',m.provider).name,payloads);
}
function satelliteRow(s){
  const label=s.decay_date?'Re-entered':s.status;
  return row(url('sat',s.id),s.name,`NORAD ${s.norad} · ${s.international_id}`,pretty(s.launch_date),label);
}
function vehicleRow(v){
  return row(url('vehicle',v.id),v.name,find('provider',v.company).name,v.role,v.height+' m',rocket(v));
}
function agencyRow(a){
  return row(url('provider',a.id),a.name,a.country,a.role,vehicles.filter(v=>v.company===a.id).map(v=>v.name).join(' · '));
}
function siteRow(s){
  const count=related('site',s.id).length;
  const details={cornwall:'Air launch',saxavord:'Vertical launch',langanes:'Suborbital test'};
  const meta=details[s.id]||counts(satellites.filter(r=>r.site===s.id).length,'satellites');
  return row(url('site',s.id),s.name,s.country,meta,count?`${count} ${count===1?'launch profile':'launch profiles'}`:s.id==='saxavord'?'Licensing':'Satellite records');
}
const rows=(items,render)=>`<ul class="ar-rows">${items.map(render).join('')}</ul>`;
function indexPage(tab,params) {
  if(tab==='vehicles')return museum+'<div class="wrap ld-records">'+rows([...vehicles].sort((a,b)=>a.name.localeCompare(b.name)),vehicleRow)+'</div>';
  const [name,desc,items,render]={
    providers:['Launch providers','Explore companies, government programmes and agencies with different roles in getting a payload to space.',agencies,agencyRow],
    sites:['Launch sites','Find the UK launch licences in Shetland, the runway at Cornwall and overseas sites linked to UK spacecraft.',sites,siteRow]
  }[tab];
  const uk=items.filter(item=>item.country==='United Kingdom');
  const onlyUK=params.get('country')==='uk';
  return `<section class="wrap ar-page ar-directory" data-collection="${tab}">
    ${heading(name,stamp,desc)}
    <nav class="ar-country" aria-label="Filter by country">
      <a href="${href({tab})}" ${onlyUK?'':'aria-current="true"'}>All ${tab==='sites'?'sites':'providers'} <span>${items.length}</span></a>
      <a href="${href({tab,country:'uk'})}" ${onlyUK?'aria-current="true"':''}>United Kingdom <span>${uk.length}</span></a>
    </nav>${rows(onlyUK?uk:items,render)}</section>`;
}
function select(params,key,label,options){
  const v=params.get(key);
  return `<label>${label}<select name="${key}">${makeOptions([['','All'],...options],v)}</select></label>`;
}
const counts=(n,tab)=>`${fmt(n)} ${tab==='missions'?(n===1?'launch':'launches'):(n===1?'satellite':'satellites')}`;
function results(tab,params){
  const records=filtered(tab,params);
  const {page,last,rows:items}=pageFor(records,params);
  const pagelink=(p,label)=>{const q=new URLSearchParams(params);q.set('page',p);return `<a href="${href(q)}">${label}</a>`};
  const isMap=tab==='missions'&&params.get('view')==='map';
  const clear=action(href(isMap?{tab,view:'map'}:{tab}),'Clear filters');
  const pagination=last>1?`<nav aria-label="Pages" class="ar-pages">${page>1?pagelink(page-1,'Previous'):'<span></span>'}<span>Page ${page} of ${last}</span>${page<last?pagelink(page+1,'Next'):'<span></span>'}</nav>`:'';
  return `${isMap?mapView(params):''}<div class="ar-toolbar ar-total"><p role="status">${counts(records.length,tab)}${last>1?' · Page '+page+' of '+last:''}</p>${['kind','q','by','linked','listed','status','where','on'].some(k=>params.get(k))?clear:''}</div>${items.length?rows(items,tab==='missions'?missionRow:satelliteRow):'<p class="ar-empty">No matches. Try a shorter name or clear the filters.</p>'}${pagination}`;
}
function filterName(params){
  const count=['by','kind','linked','listed','status'].filter(k=>params.get(k)).length;
  return count?'Filters ('+count+')':'Filters';
}
function search(tab,params){
  const launches=tab==='missions';
  const isMap=launches&&params.get('view')==='map';
  const other=new URLSearchParams(params);other.delete('page');
  if(isMap)other.delete('view');else other.set('view','map');
  const head=launches?'Launch archive':'Satellite records';
  const description=launches?'Selected flights with a UK connection. The payload counts cover spacecraft profiled here, including the nine lost on the Cornwall flight.':'Search spacecraft linked to the UK by registration, licensing or catalogue records.';
  const filters=launches?select(params,'kind','Collection',[['oneweb','OneWeb'],['other','Beyond OneWeb'],['uk','British launchers'],['domestic','From the UK'],['attempt','Failed or suborbital']]):
    select(params,'linked','UK connection',[['built','UK-built'],['operator','UK owner or operator'],['register','Main register'],['supplement','Supplementary list'],['code','UK catalogue code']])+
    select(params,'listed','Orbit feed',[['active','Listed active'],['inactive','Outside active list¹'],['decayed','Re-entered']])+
    select(params,'status','Catalogue status',[...new Set(satellites.map(s=>s.status))].sort().map(label=>[label,label]));
  const where=params.get('where'), on=params.get('on');
  return `<section class="wrap ar-page ar-directory" data-collection="${tab}">
    ${heading(head,stamp,description)}
    ${launches?`<div class="ar-map-switch"><a href="${href(other)}">${isMap?iconPath('M4 6H20M4 12H20M4 18H20'):iconPath('M22 12A10 10 0 1 1 2 12A10 10 0 1 1 22 12M2 12H22M12 2C5 7 5 17 12 22C19 17 19 7 12 2Z')}${isMap?'List only':'Show launch map'}</a></div>`:''}
    ${(where||on)&&!isMap?`<p class="ar-restrict">Showing ${where?esc(find('site',where)?.name||'unknown site'):'flight '+esc(on.slice(0,16))}</p>`:''}
    <form class="ar-search" role="search" method="get" action="/archive/">
      <input type="hidden" name="tab" value="${tab}">
      ${isMap?'<input type="hidden" name="view" value="map">':''}
      ${(isMap?['on']:['where','on']).filter(k=>params.has(k)).map(k=>`<input type="hidden" name="${k}" value="${esc(params.get(k))}">`).join('')}
      <label class="ar-query">Find ${launches?'a launch':'a satellite'}<span>${lookup}<input type="search" name="q" maxlength="100" autocomplete="off" placeholder="${launches?'Name, rocket or date':'Name, NORAD or launch ID'}" value="${esc(params.get('q')||'')}"></span></label>
      <button id="ar-filters" aria-expanded="false" type="button" aria-controls="ar-options">${picker} <span>${filterName(params)}</span></button>
      <div id="ar-options">
       ${select(params,'by','Provider',optionsOf(agencies.filter(a=>related('provider',a.id).length)))}
       ${filters}
       ${launches?'':`<p class="ar-coverage">UK construction is documented for <b>${satellites.filter(s=>s.built).length} of ${satellites.length}</b> spacecraft. Others may also qualify. <a href="/about/#archive-data">How we classify them</a></p>`}
      </div>
    </form>
    ${launches?'':`<nav class="ar-discover" aria-label="Satellite collections">${action(url('sat',5580),'Prospero’s experiments')}${action(url('sat',43619),'Radar from Guildford')}${action(url('sat',64546),'A factory in orbit')}</nav>`}
    <div id="ar-results">${results(tab,params)}</div>
    <p class="ar-small">${launches?'Company, country of take-off and spacecraft connections are separate. ISRO includes the flights commercially arranged by NSIL.':'“Listed active” means an orbit was published. Catalogue status describes reported use. ¹ Outside the active list excludes recorded re-entries. UK build, operator and provider filters show documented examples only. Other records may still qualify.'} <a href="/about/">Data and coverage</a></p>
  </section>`;
}

const profile=v=>`<div class="ar-profile-model"><div aria-hidden="true"><b>${v.height} m</b></div>${rocket(v)}</div>`;
const replayLink=action('/stories/#black-arrow','Watch the Black Arrow launch');
function missionDetail(m){
  const org=find('provider',m.provider);
  const count=m.payloads.length;
  const payloadText=m.lost?'The rocket carried nine payloads. None reached orbit.':m.outcome==='Suborbital attempt'?'No satellite deployment was planned.':m.num?
    `${m.active} of these ${count} satellites appeared in CelesTrak’s active list on ${dateLabel}.`:
    'Selected spacecraft from this flight with a documented UK link.';
  const site=find('site',m.site);
  return `<div class="ar-feature ar-flight"><div>${heading(m.name,pretty(m.date)+' · '+m.outcome,m.note)}
    <dl class="ar-data">
      ${fact(m.id==='cornwall'?'Take-off':'Launch site',link('site',m.site,site.name+', '+site.country))}
      ${fact('Rocket',link('vehicle',m.vehicle,flightLabel(m)))}
      ${fact(org.id==='nsil'?'Commercial agency':'Launch provider',link('provider',m.provider))}
      ${m.flightOrg!==m.provider?fact('Flight organisation',link('provider',m.flightOrg)):''}
      ${m.provider==='isro'?fact('Commercial contract','Antrix'):''}
      ${m.launchId?fact('Launch ID',esc(m.launchId)):''}
    </dl>${m.id==='prospero'?replayLink:''}</div>${profile(find('vehicle',m.vehicle))}</div>
    <h2>${m.lost?'Payloads lost':m.num?'OneWeb satellites':'Payloads'}</h2><p class="ar-copy">${esc(payloadText)}</p>
    ${count?rows(m.payloads,satelliteRow):''}
    ${m.lost?`<ul class="ar-lost">${m.lost.map(name=>`<li>${esc(name)}</li>`).join('')}</ul>`:''}
    ${m.passengers.length>count?`<h2>Also on this flight</h2><p class="ar-copy">These spacecraft share launch ID ${esc(m.launchId)}, date and site.</p>${rows(m.passengers.filter(s=>!s.record),satelliteRow)}${action(href({tab:'satellites',on:m.launchId}),'All archive matches on this flight')}`:''}
    ${sources(m.sources,m.lost?[[archiveSources.main+'#page=382','CAA lost payloads · PDF p. 382']]:[])}`;
}
function vehicleDetail(v){
  const licensed=saxavordTrio.includes(v.id);
  const family=licensed?saxavordTrio:defaultTrio.includes(v.id)?defaultTrio:starshipTrio.includes(v.id)?starshipTrio:['electron',v.id,'falcon-9'];
  const compareLink=href({compare:family.join(','),select:v.id});
  const flights=related('vehicle',v.id);
  const siteInfo=licensed?fact('UK launch licence',link('site','saxavord')):'';
  return `<div class="ar-feature ar-technical">
    <div>${heading(v.name,v.role,v.id==='starship'?'Super Heavy lifts the stack off the pad. The ship lights its Raptor engines while still attached, then separates. This is called hot staging. Select either stage to see how it works.':v.note)}
      <dl class="ar-data">
        ${fact('Height',v.height+' m')}${fact('Provider in this archive',link('provider',v.company))}
        ${v.id==='lvm3'?fact('Flight organisation',link('provider','isro')):''}${siteInfo}
        ${v.id==='black-arrow'?fact('1971 payload',link('sat',5580,'Prospero')):fact(v.id==='soyuz'?'Example payload':'Reference payload',esc(v.capacity))}
      </dl>
      <div class="ar-cta">${v.id==='black-arrow'?replayLink:''}${action(compareLink,'Compare height')}${action(launchCapacity(v.id),'Check capacity')}${v.tool?action('/tools/#'+v.tool,v.tool==='fit'?'Check payload fit':'Estimate launch cost'):''}</div>
    </div>
    ${inspect(v)}
  </div>
  ${flights.length?`<h2>Launches in this archive</h2>${rows(flights,missionRow)}`:`<p class="ar-copy">We include this rocket for comparison. No flight on it appears in our <a href="${href({tab:'missions'})}">selection of UK-linked launches</a>.</p>`}
  ${sources(v.sources,v.id==='starship'?[['https://www.nasa.gov/missions/artemis/nasa-artemis-mission-progresses-with-spacex-starship-test-flight/','NASA · Starship hot staging']]:[])}`;
}
// The small caption follows the camera and names the part in frame.
const details={
  'falcon-9':['Payload fairing','Nine Merlin engines'],
  soyuz:['Payload fairing','Four tapered boosters'],
  lvm3:['5 m fairing','Two solid boosters'],
  'black-arrow':['Prospero’s fairing','Eight combustion chambers'],
  'skylark-l':['Payload section','First stage'],
  sr75:['Payload section','Hybrid engine'],
  'rfa-one':['Payload fairing','First stage'],
  launcherone:['Payload fairing','First stage'],
  pslv:['Payload fairing','Core stage'],
  electron:['Payload fairing','First stage'],
  starship:['Starship · upper stage','Super Heavy booster'],
  'falcon-heavy':['Payload fairing','Three cores · 27 engines'],
  'ariane-64':['20 m fairing','Four solid boosters'],
  'new-glenn':['7 m fairing','Seven BE-4 engines'],
  'vulcan-vc6':['15.5 m fairing','Six solid boosters'],
  h3:['Long fairing','Four solid boosters'],
  neutron:['5 m fairing','Archimedes engines'],
  'firefly-alpha':['2.2 m fairing','First stage']
};
// Each view uses native SVG coordinates. No enlarged compositor screenshots.
const stages=[
  ['-26 -4 180 1252','drawing-starship','Separation joint','The ship ignites here before the booster falls away.',39],
  ['-26 -6 180 524','arShipUpper','Upper stage','The ship carries the payload towards orbit.',32],
  ['-26 474 180 776','arShipBooster','Super Heavy','The engines at the base lift both stages off the pad.',92]
];
function stageIllustration(part){
  const [box,id,label,note,y]=stages[part];
  return `<span class="ar-cutaway" style="--joint:${y}%"><svg aria-hidden="true" viewBox="${box}"><use href="#${id}"/></svg>
      <i aria-hidden="true"></i><em><b>${label}</b>${note}</em></span>`;
}
const inspect=v=>{
  const sections=v.id==='starship'?['Full stack','Ship','Booster']:['Full rocket','Top','Base'];
  return `<div class="ar-stage ar-inspect" data-part="0" data-vehicle="${v.id}">
    ${scenery}${stageHeader(v.height+' m · '+esc(v.name))}
    <button type="button" class="ar-examine" aria-label="Zoom in on ${esc(v.name)}">${v.id==='starship'?stageIllustration(0):`<span>${rocket(v)}</span>`}</button>
    <div class="ar-zoom" role="group" aria-label="Rocket view">${sections.map((label,i)=>`<button type="button" data-zoom="${i}" aria-pressed="${i===0}">${i===1?iconPath('M15 15L21 21M17 10A7 7 0 1 1 3 10A7 7 0 1 1 17 10M7 10H13M10 7V13'):''}${label}</button>`).join('')}</div>
  </div>`;
};
function organisationDetail(type,o){
  const flights=related(type,o.id);
  const provider=type==='provider';
  const fleet=provider?vehicles.filter(v=>v.company===o.id||o.id==='isro'&&v.id==='lvm3'):o.id==='saxavord'?saxavordTrio.map(id=>find('vehicle',id)):[];
  const records=provider?[]:satellites.filter(s=>s.site===o.id);
  return `${heading(o.name,provider?o.role+' · '+o.country:o.country+(o.code?' · Site code '+o.code:''),o.note)}
  ${o.id==='saxavord'?action(saxavordCompare,'Compare the three rockets'):''}
  ${fleet.length?`<h2>${provider?'Rockets':'Licensed vehicles'}</h2>${rows(fleet,vehicleRow)}`:''}
  ${flights.length?`<h2>Launches in this archive</h2>${rows(flights,missionRow)}`:''}
  ${records.length?action(href({tab:'satellites',where:o.id}),`Browse ${counts(records.length,'satellites')} from this site`):''}
  ${sources(o.sources)}`;
}

// Earth lies at one focus. The schematic shows distance and shape, never a fix.
function orbitFigure([period,inclination,apogee,perigee]){
  const earth=6371;
  const scale=109/(earth+(apogee+perigee)/2);
  const a=109,c=(apogee-perigee)*scale/2,b=Math.sqrt(a*a-c*c),r=earth*scale;
  return `<div class="ar-orbit">
  <svg role="img" aria-label="Orbit in its own plane. Height varies from ${fmt(perigee)} to ${fmt(apogee)} kilometres." viewBox="0 0 300 250">
    <defs><radialGradient id="ar-ocean" cx=".27" cy=".27" r=".9"><stop stop-color="#7ec8fe"/><stop offset=".7" stop-color="#2153c3"/><stop offset="1" stop-color="#08276a"/></radialGradient><clipPath id="ar-world"><circle r="${r}"/></clipPath></defs>
    <ellipse cx="150" cy="125" rx="${a}" ry="${b}" fill="none" stroke="#174add" stroke-width="1.6"/>
    <path d="M28 125H272" fill="none" stroke="#5f7698" stroke-dasharray="3 4"/>
    <g transform="translate(${150-c} 125)">
      <circle r="${r}" fill="url(#ar-ocean)"/>
      <g transform="rotate(-21)" clip-path="url(#ar-world)" stroke="#fff" stroke-width=".7" opacity=".43" fill="none">${[.34,.68,.92].map(f=>`<ellipse rx="${r*f}" ry="${r}"/>`).join('')}${[-.75,-.50,-.25,0,.25,.5,.75].map(f=>`<path d="M-110 ${r*f}h220"/>`).join('')}</g>
    </g>
    <circle cx="41" cy="125" r="4" fill="#174add"/><circle cx="259" cy="125" r="4" fill="#174add"/>
  </svg>
  <p>Orbit in the ${dateLabel} catalogue</p>
  <dl class="ar-orbit-stats">${fact('Lowest point',fmt(perigee)+' km')}${fact('Highest point',fmt(apogee)+' km')}${fact('One orbit',fmt(period)+' min')}${fact('Inclination',inclination+'°')}</dl>
  </div>`;
}
function satelliteIntro(s,m){
  const description={
    43619:'Built in the UK and operated from Guildford, NovaSAR-1 uses radar to map forests, floods and ice cover.',
    43618:'Surrey Satellite Technology built this British satellite to take detailed images of Earth for city planning and disaster monitoring.',
    5580:'Prospero carried panels in different colours so British engineers could test how satellite surfaces cope with extremes of temperature.',
    67397:'CarbSAR tests a compact radar for imaging Earth day and night. Its antenna, built in Oxfordshire, folds up for launch.',
    100924:'HotSat-3 maps heat from space with an infrared instrument. Engineers in Guildford built the spacecraft for SatVu.',
    64546:'Space Forge built this satellite in Wales to test how materials form in the conditions of low Earth orbit.',
    60496:'UK Space Command’s first satellite for daytime Earth imagery, designed and built in Britain by Surrey Satellite Technology.',
    40718:'Surrey Satellite Technology built Carbonite-1 to test Earth observation technology on a small spacecraft.',
    40719:'Surrey Space Centre built this experimental nanosatellite. It shared a flight with four other British spacecraft.',
    40074:'A satellite built in the UK to test technology in orbit. The UK register names the UK Space Agency as its owner or operator.'
  };
  if(description[s.norad])return description[s.norad];
  if(m&&!s.record)return `This spacecraft shared a ${find('vehicle',m.vehicle).name} launch with ${m.payloads[0].name}. Their international identifiers begin with ${m.launchId}.`;
  if(m?.id==='hydrognss')return 'One of two Guildford-built satellites that listen for navigation signals reflected from Earth. The echoes help scientists track water on land.';
  if(m?.id==='c28')return 'Surrey Satellite Technology built three matching spacecraft to take optical images of Earth. Each weighed 447 kg at launch.';
  if(m?.num){
    const batch=`One of ${m.ids.length} satellites launched together for OneWeb’s broadband network.`;
    return batch+(s.cap2207_pdf_page?' The UK register lists Network Access Associates Ltd.':' CelesTrak gives this spacecraft a UK owner code.');
  }
  if([37789,37790].includes(s.norad))return 'A British-built Earth observation satellite for Nigeria.';
  const purpose={'Earth observation':'an Earth observation satellite','Communications':'a communications satellite','Research':'a research satellite','Technology':'a technology satellite','Data collection':'a data collection satellite'}[s.purpose];
  const kind=purpose||'a satellite';
  const noun=kind.replace(/^an? /,'');
  if(s.cap2207_pdf_page)return `The UK register lists this spacecraft as ${kind}${s.operator?' under '+s.operator:''}.`;
  if(s.cap2208_pdf_page)return `The UK has a licensing record for this ${noun}. A licence alone does not establish UK registration.`;
  return `CelesTrak gives this ${noun} a UK owner code. The catalogue does not say where it was built.`;
}
function satelliteDetail(s){
  const m=find('mission',s.flight);
  const evidence=[];
  const references=[];
  const refs=['status','definitions','satcat'];
  const tags={40074:['ukube'],37789:['nigeria','nigeriaLaunch'],37790:['nigeria','nigeriaLaunch']};
  if(s.cap2207_pdf_page){
    evidence.push(`The Civil Aviation Authority lists this spacecraft on page ${s.cap2207_pdf_page} of the UK register.`);
    references.push([archiveSources.main+'#page='+s.cap2207_pdf_page,'UK register · PDF p. '+s.cap2207_pdf_page]);
  }
  if(s.cap2208_pdf_page){
    evidence.push(`The Civil Aviation Authority lists this spacecraft on page ${s.cap2208_pdf_page} of its supplementary list.`);
    references.push([archiveSources.supplement+'#page='+s.cap2208_pdf_page,'Supplementary list · PDF p. '+s.cap2208_pdf_page]);
  }
  if(s.owner_code==='UK')evidence.push(s.cap2207_pdf_page?'CelesTrak also assigns a UK owner code.':'This link comes from the catalogue owner code. We found no matching entry in the main UK register.');
  if(s.orbit)refs.push('earth');
  if(m)refs.push(...m.sources.filter(k=>!['active','main','satcat'].includes(k)));
  if(tags[s.norad]) refs.push(...tags[s.norad]);
  const other=flightId(s);
  const more=satellites.some(row=>row!==s&&flightId(row)===other);
  const note=s.decay_date?`Re-entered on ${pretty(s.decay_date)}.`:s.in_active_csv?`In CelesTrak’s active list on ${dateLabel}. This does not guarantee service today.`:`Outside CelesTrak’s active list on ${dateLabel}. No re-entry date was recorded. Orbit availability and operating status come from separate records and can differ.`;
  return `<div class="ar-feature${s.orbit?'':' ar-solo'}">
    <div>
      ${heading(s.name,`NORAD ${s.norad} · ${s.international_id}`,satelliteIntro(s,m))}
      ${s.norad===5580?replayLink:''}
      ${s.in_active_csv?action('/?sat='+s.norad+'#globe','Find on the globe'):''}
      <dl class="ar-data">
        ${fact('Launch date',pretty(s.launch_date))}${fact('Launch site',link('site',s.site))}
        ${fact('Catalogue status',esc(s.status))}${s.purpose?fact('Purpose',esc(s.purpose)):''}
        ${m?fact('Flight',link('mission',m.id))+fact('Rocket',link('vehicle',m.vehicle))+fact('Launch provider',link('provider',m.provider)):''}
        ${s.operator?fact('Registered owner / operator',esc(s.operator)):''}
      </dl>
      <p class="ar-small">${esc(note)}</p>
    </div>
    ${s.orbit?orbitFigure(s.orbit):''}
  </div>
  <h2>UK connection</h2>
  <p class="ar-copy">${esc(evidence.join(' '))}</p>
  ${more?action(href({tab:'satellites',on:other}),'Other records from this flight'):''}
  ${sources(refs,references)}`;
}
function detail({tab,type,record}){
  const back=`<a class="ar-back" href="${href({tab})}">${arrow} ${sections[tab]}</a>`;
  const body=!record?heading('Record unavailable',stamp,'This link does not match a record in this edition. Use the archive above to find another entry.'):
    type==='vehicle'?vehicleDetail(record):type==='mission'?missionDetail(record):type==='sat'?satelliteDetail(record):organisationDetail(type,record);
  return `<article class="wrap ar-page ar-detail">${back}${body}</article>`;
}
export function renderArchive(params=new URLSearchParams(),open=false){
  const r=route(params);
  return nav(r.tab)+(r.type?detail(r):r.tab==='compare'?compare(params,open):['satellites','missions'].includes(r.tab)?search(r.tab,params):indexPage(r.tab,params));
}
export const html=`<div id="archive">${drawings}<div id="ar-body">${renderArchive()}</div><noscript>Interactive records require JavaScript. <a href="/about/">Read the data notes.</a></noscript></div>`;
export function mount(){
  const root=document.getElementById('ar-body');
  const title=document.title;
  const state=()=>new URLSearchParams(location.search);
  const reduce=window.matchMedia('(prefers-reduced-motion: reduce)');
  const pressed=(el,on)=>el?.setAttribute('aria-pressed',String(on));
  const setDay=on=>{
    root.toggleAttribute('data-day',on);
    pressed(root.querySelector('[data-light]'),on);
  };
  setDay(document.documentElement.dataset.theme==='light');
  window.addEventListener('site-theme',e=>setDay(e.detail));
  const move=(el,frames,ms=530,delay=0)=>{
    if(!reduce.matches&&el?.animate)el.animate(frames,{duration:ms,delay,easing:'cubic-bezier(.17,.77,.2,1)',fill:'backwards'});
  };
  // Read all the old positions before replacing the lineup. A rocket that
  // changes columns glides across the pad and keeps the correct scale.
  const oldPositions=()=>{
    const old=new Map();
    if(!reduce.matches)for(const b of root.querySelectorAll('[data-rocket]')){
      old.set(b.dataset.rocket,b.querySelector('.ar-model svg').getBoundingClientRect());
    }
    return old;
  };
  const arrange=(old=new Map())=>{
    if(reduce.matches)return;
    const lineup=[...root.querySelectorAll('[data-rocket]')].map(b=>{
      const el=b.querySelector('.ar-model svg');
      return {el,before:old.get(b.dataset.rocket),after:el.getBoundingClientRect()};
    });
    lineup.forEach(({el,before,after},i)=>{
      if(before&&after.height){
        const x=before.left-after.left+(before.width-after.width)/2;
        const y=before.bottom-after.bottom;
        move(el,[{transform:`translate(${x}px,${y}px) scale(${before.height/after.height})`},{transform:'none'}],600);
      }else move(el,[{transform:'translateY(15%)',opacity:0},{transform:'none',opacity:1}],580,i*60);
    });
  };
  const focus=el=>{if(el){if(el.tagName==='H1')el.setAttribute('tabindex','-1');el.focus({preventScroll:true})}};
  let resizeGallery;
  matchMedia('(max-width: 720px)').addEventListener('change',()=>resizeGallery?.());
  const render=(open=false,old)=>{
    const params=state(),{record,tab}=route(params);
    root.innerHTML=renderArchive(params,open);
    resizeGallery=wireMuseum(root,reduce);
    pressed(root.querySelector('[data-light]'),root.hasAttribute('data-day'));
    document.title=tab==='compare'?title:`${record?.name||sections[tab]} · Archive · ${siteName}`;
    if(tab==='compare')arrange(old);
    else if(tab==='vehicles')move(root.querySelector('.ar-examine svg'),[{transform:'translateY(18px)',opacity:.2},{transform:'none',opacity:1}],480);
  };
  const update=(params)=>history.replaceState(history.state,'',location.pathname+(params.size?'?'+params:''));
  const lineup=(roster,selected)=>{
    const params=new URLSearchParams();
    if(roster.join()!==defaultTrio.join())params.set('compare',roster.join());
    params.set('select',selected);update(params);
  };
  const searchNow=()=>{
    const params=new URLSearchParams();
    for(const [key,v] of new FormData(root.querySelector('.ar-search'))){
      if(v.trim())params.set(key,v.trim().slice(0,100));
    }
    update(params);
    root.querySelector('#ar-filters span').textContent=filterName(params);
    root.querySelector('#ar-results').innerHTML=results(params.get('tab'),params);
  };
  const choose=(button,keyboard=false)=>{
    const {roster,selected}=trio(state()),id=button.dataset.rocket;
    if(keyboard)focus(button);
    if(id===selected)return;
    lineup(roster,id);
    for(const b of root.querySelectorAll('[data-rocket]'))pressed(b,b===button);
    const info=root.querySelector('.ar-info');
    info.innerHTML=summary(trio(state()));
    const direction=roster.indexOf(id)>roster.indexOf(selected)?1:-1;
    move(info,[{transform:`translateX(${direction*14}px)`,opacity:.18},{transform:'none',opacity:1}],375);
    move(button.querySelector('.ar-model svg'),[{filter:'brightness(1.5) drop-shadow(0 0 11px #a3eaff)'},{filter:'drop-shadow(-1px 0 1px #d8f3ff) drop-shadow(0 0 10px #87c9fd8c)'}],500);
    const capacity=root.querySelector('.ar-footnote .ar-action');
    capacity.setAttribute('href',launchCapacity(id));
    capacity.innerHTML=esc(find('vehicle',id).name)+' capacity '+arrow;
  };
  const changePart=(index)=>{
    const inspection=root.querySelector('.ar-inspect');
    inspection.dataset.part=String(index);
    const v=find('vehicle',inspection.dataset.vehicle);
    const caption=inspection.querySelector('.ar-skybar>span');
    caption.textContent=index===0?v.height+' m · '+v.name:details[v.id][index-1];
    move(caption,[{opacity:0},{opacity:1}],300);
    for(const option of inspection.querySelectorAll('[data-zoom]'))pressed(option,Number(option.dataset.zoom)===index);
    const button=inspection.querySelector('.ar-examine');
    if(v.id==='starship'){
      button.innerHTML=stageIllustration(index);
      const next=['View the ship','View the booster','Show the full rocket'][index];
      button.setAttribute('aria-label',stages[index][2]+'. '+stages[index][3]+' '+next);
      move(button.querySelector('svg'),[{opacity:.1},{opacity:1}],320);
      return;
    }
    // Render a true detail view so vector edges stay sharp at every scale.
    const model=button.querySelector('svg');
    const [left,,width]=model.getAttribute('viewBox').split(' ').map(Number);
    const height=v.height*10;
    model.setAttribute('viewBox',[left,index===2?height*.63:0,width,index?height*.37:height].join(' '));
    model.setAttribute('overflow','hidden');
    move(model,[{opacity:.25},{opacity:1}],280);
    button.setAttribute('aria-label',['Zoom in on the top','View the base','Show the full rocket'][index]);
  };
  let swipe=null,suppressUntil=0;
  root.addEventListener('pointerdown',e=>{
    if(e.isPrimary&&e.button===0&&e.target.closest('[data-rocket]')){
      swipe={id:e.pointerId,x:e.clientX,y:e.clientY};
    }
  });
  root.addEventListener('pointermove',e=>{
    if(reduce.matches||e.pointerType!=='mouse')return;
    const stage=e.target.closest('.ar-stage');
    if(!stage)return;
    const rect=stage.getBoundingClientRect();
    stage.style.setProperty('--wind',((e.clientX-rect.left)/rect.width-.5)*4+'%');
  });
  root.addEventListener('pointercancel',()=>{swipe=null});
  root.addEventListener('pointerup',e=>{
    if(!swipe||swipe.id!==e.pointerId)return;
    const x=e.clientX-swipe.x,y=e.clientY-swipe.y;
    swipe=null;
    if(Math.abs(x)<32||Math.abs(x)<Math.abs(y)*1.35)return;
    const options=[...root.querySelectorAll('[data-rocket]')];
    if(!options.length)return;
    const i=options.findIndex(b=>b.getAttribute('aria-pressed')==='true');
    choose(options[(i+(x<0?1:2))%3]);
    suppressUntil=performance.now()+330;
  });
  root.addEventListener('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey)return;
    const button=e.target.closest('[data-rocket],[data-zoom]');
    if(!button)return;
    const rocketChoice=button.hasAttribute('data-rocket');
    const controls=[...root.querySelectorAll(rocketChoice?'[data-rocket]':'[data-zoom]')],i=controls.indexOf(button);
    const next={ArrowRight:(i+1)%3,ArrowLeft:(i+2)%3,Home:0,End:2}[e.key];
    if(!Number.isInteger(next))return;
    e.preventDefault();
    if(rocketChoice)choose(controls[next],true);
    else {changePart(next);focus(controls[next])}
  });
  root.addEventListener('click',e=>{
    const filters=e.target.closest('#ar-filters');
    if(filters){
      filters.setAttribute('aria-expanded',String(filters.getAttribute('aria-expanded')!=='true'));
      return;
    }
    const light=e.target.closest('[data-light]');
    if(light){setDay(!root.hasAttribute('data-day'));return}
    const part=e.target.closest('[data-zoom],.ar-examine');
    if(part){
      const current=Number(part.closest('.ar-inspect').dataset.part);
      changePart(part.hasAttribute('data-zoom')?Number(part.dataset.zoom):(current+1)%3);
      return;
    }
    const change=e.target.closest('#ar-change');
    if(change){
      const choices=root.querySelector('#ar-adjust');choices.hidden=!choices.hidden;
      change.setAttribute('aria-expanded',String(!choices.hidden));
      change.innerHTML=picker+(choices.hidden?' Change rockets':' Done');return;
    }
    const button=e.target.closest('button[data-rocket]');
    if(button){
      if(!e.detail||performance.now()>suppressUntil)choose(button);
      return;
    }
    const a=e.target.closest('a');
    if(!a||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||a.target||a.origin!==location.origin||a.pathname!=='/archive/')return;
    e.preventDefault();
    const paging=a.closest('.ar-pages');
    const country=a.closest('.ar-country');
    const mapLink=a.closest('.ar-launch-map,.ar-map-switch');
    const plot=!!a.closest('.ar-plot');
    const preset=a.dataset.preset;
    const old=preset!==undefined?oldPositions():undefined;
    history.pushState(null,'',a.href);
    render(false,old);
    if(country){
      focus(root.querySelector('.ar-country a[aria-current]'));
    }else if(preset!==undefined){
      focus(root.querySelector(`[data-preset="${preset}"]`));
    }else if(mapLink){
      const next=a.dataset.region;
      const scope=plot?'.ar-plot':'.ar-locations';
      const dest=next?root.querySelector(scope+' [data-region="'+next+'"]'):root.querySelector('.ar-map-switch a');
      focus(dest);
    }else if(paging){
      const list=root.querySelector('#ar-results');
      list.scrollIntoView({block:'start',behavior:'instant'});
      focus(list.querySelector('.ar-row'));
    }else{
      window.scrollTo({left:0,top:0,behavior:'instant'});
      focus(root.querySelector('h1'));
    }
  });
  root.addEventListener('input',e=>{if(e.target.matches('.ar-search input[type="search"]')&&!e.isComposing)searchNow()});
  root.addEventListener('compositionend',e=>{if(e.target.matches('.ar-search input[type="search"]'))searchNow()});
  root.addEventListener('submit',e=>{if(e.target.matches('.ar-search')){e.preventDefault();searchNow()}});
  root.addEventListener('change',e=>{
    // Text input changes on blur, after pointerdown on a result. Re-rendering
    // that result before pointerup would discard the click.
    if(e.target.matches('.ar-search select')){searchNow();return}
    if(!e.target.matches('[data-slot]'))return;
    const {roster}=trio(state()),next=roster.slice(),i=Number(e.target.dataset.slot),id=e.target.value;
    const j=next.indexOf(id);
    if(j!==-1)next[j]=next[i];
    const old=oldPositions();
    next[i]=id;lineup(next,id);
    render(true,old);root.querySelector(`[data-slot="${i}"]`).focus({preventScroll:true});
  });
  window.addEventListener('popstate',()=>render());
  if(location.search)render();
  else arrange();
}
