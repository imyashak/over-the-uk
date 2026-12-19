import {test} from 'node:test';
import assert from 'node:assert/strict';
import {html,renderArchive} from '../src/archive.js';
import {archiveSources,titles,missions,vehicles,satellites,agencies,sites,related,flightId,find,filtered,route,trio,pageFor,collections,defaultTrio} from '../src/archive-model.js';

const query=s=>new URLSearchParams(s);
const get=(tab,s)=>filtered(tab,query(s));
const render=s=>renderArchive(query(s));

test('Archive reconciles the register, active catalogue and historical re-entries',()=>{
  assert.equal(satellites.length,882);
  assert.equal(new Set(satellites.map(s=>s.norad)).size,882);
  assert.equal(satellites.filter(s=>s.in_active_csv).length,822);
  assert.equal(satellites.filter(s=>s.record).length,704);
  assert.equal(satellites.filter(s=>s.orbit).length,878);
  assert.equal(satellites.filter(s=>s.built).length,16);
  assert.equal(get('satellites','listed=inactive').length,57);
  assert.equal(get('satellites','listed=decayed').length,3);
  assert.equal(get('satellites','linked=supplement').length,66);
  assert.equal(get('satellites','linked=register').length,766);
  for(const s of satellites){
    assert.ok(find('site',s.site));
    assert.ok(s.owner_code==='UK'||s.cap2207_pdf_page||s.cap2208_pdf_page);
    if(s.operator)assert.ok(s.cap2207_pdf_page);
    if(s.record)assert.ok(find('mission',s.record).ids.includes(s.norad));
    if(s.mission)assert.equal(s.mission,s.record);
    if(s.orbit){
      const [period,inclination,high,low]=s.orbit;
      assert.ok(period>0&&inclination>=0&&inclination<=180&&high>=low&&low>0);
      assert.equal(s.decay_date,null);
    }
    if(s.decay_date)assert.ok(!s.in_active_csv);
  }
});

test('Mission joins preserve payload identity, flight organisation, sales agency and failed launches',()=>{
  assert.equal(missions.length,32);
  assert.equal(new Set(missions.filter(m=>m.launchId).map(m=>m.launchId)).size,30);
  for (const m of missions){
    assert.ok(find('vehicle',m.vehicle)&&find('provider',m.provider)&&find('site',m.site));
    assert.ok(m.sources.length);
    assert.equal(m.ids.length,m.payloads.length);
    for(const s of m.payloads){
      assert.equal(s.record,m.id);
      assert.equal(m.launchId,flightId(s));
      assert.equal(m.date,s.launch_date);
      assert.equal(m.site,s.site);
      if(s.agency)assert.equal(find('provider',m.provider).name,s.agency);
    }
  }
  const ind=find('mission','2023-043');
  assert.equal(ind.flightOrg,'isro');
  assert.equal(ind.provider,'nsil');
  assert.equal(ind.id,'india2');
  assert.equal(related('provider','isro').length,4);
  assert.equal(related('provider','nsil').length,2);
  assert.equal(find('mission','2023-001').id,'transporter6');
  assert.equal(find('mission','cornwall').lost.length,9);
  assert.equal(find('mission','cornwall').ids.length,0);
  assert.equal(find('mission','skylark').ids.length,0);
  assert.equal(get('missions','kind=domestic')[0].id,'cornwall');
  assert.deepEqual(get('missions','kind=uk').map(m=>m.id),['skylark','prospero']);
  assert.equal(get('missions','kind=attempt').length,2);
});

test('All 21 OneWeb launches counted exactly once on both lookup paths',()=>{
  const ow=get('missions','kind=oneweb');
  assert.equal(ow.length,21);
  assert.equal(new Set(ow.flatMap(m=>m.ids)).size,688);
  for(const m of ow){
    assert.equal(find('mission',m.id),find('mission',m.launchId));
    assert.ok(m.payloads.every(s=>s.oneweb_batch_id===m.launchId&&s.oneweb_agency===find('provider',m.provider).name));
  }
  for(const [company,trips,total,active] of [['arianespace',13,428,423],['spacex',6,188,188],['nsil',2,72,72]]){
    const filteredOW=get('missions','kind=oneweb&by='+company);
    assert.equal(filteredOW.length,trips);
    assert.equal(filteredOW.flatMap(m=>m.ids).length,total);
    assert.equal(filteredOW.reduce((n,m)=>n+m.active,0),active);
  }
});

test('Rocket comparison accepts unique trios and rejects missing, duplicate or unknown IDs',()=>{
  assert.equal(vehicles.length,18);
  assert.equal(agencies.length,14);
  assert.equal(sites.length,14);
  for(const v of vehicles){
    assert.ok(html.includes('id="drawing-'+v.id+'"'));
    assert.ok(find('provider',v.company));
    assert.ok(v.height>0&&v.height<=124.4);
  }
  for(const bad of ['','compare=soyuz,soyuz,pslv','compare=x,y,z&select=z','compare=__proto__,isro,skylark-l']){
    assert.deepEqual(trio(query(bad)).roster,defaultTrio);
  }
  const q=query('compare=electron,skylark-l,black-arrow&select=electron');
  assert.equal(trio(q).oneweb,false);
  assert.equal(trio(q).selected,'electron');
  assert.match(renderArchive(q),/--rocket-height:90%/);
  assert.match(renderArchive(q),/20 m/);
});

test('All archive detail views have an identity, valid sources and accurate globe availability',()=>{
  for(const [key,title] of Object.entries(titles)){
    assert.ok(title);
    assert.equal(new URL(archiveSources[key]).protocol,'https:');
  }
  for (const [type,items] of Object.entries(collections)){
    assert.equal(new Set(items.map(v=>v.id)).size,items.length);
    for(const rec of items){
      const s=type+'='+rec.id;
      assert.equal(route(query(s)).record,rec);
      const markup=render(s);
      assert.match(markup,/<h1>.+<\/h1>/);
      assert.match(markup,/<h2>Sources<\/h2>/);
      assert.doesNotMatch(markup,/undefined|NaN|Infinity|Record unavailable|href="null"/);
      if(type==='sat')assert.equal(markup.includes('/?sat='+rec.norad+'#globe'),rec.in_active_csv);
    }
  }
  assert.equal(render('mission=2023-043'),render('mission=india2'));
  assert.match(render('mission=cornwall'),/Payloads lost/);
  assert.match(render('site=cornwall'),/9 payloads lost/);
  assert.match(render('sat=55067'),/11 Jul 2024/);
  assert.match(render('sat=4493'),/Outside CelesTrak/);
});

test('Search, catalogue filters, pagination and malicious query handling',()=>{
  assert.equal(get('satellites','q=novaSAR-1')[0].norad,43619);
  assert.equal(get('satellites','q=101605')[0].name,'ONEWEB-1001');
  assert.equal(get('satellites','q=2018-071B')[0].norad,43619);
  assert.equal(get('satellites','by=nsil').length,72);
  assert.equal(get('satellites','on=2023-001').length,2);
  assert.equal(get('missions','q=FORGESTAR-0')[0].id,'cornwall');
  assert.equal(get('satellites','q=no-recognised-payload').length,0);
  assert.equal(pageFor(satellites,query('page=-32')).page,1);
  assert.equal(pageFor(satellites,query('page=Infinity')).page,45);
  assert.equal(pageFor(satellites,query('page=45')).rows.length,2);
  assert.equal(pageFor([],query('page=9')).page,1);
  assert.match(render('sat=unknown'),/Record unavailable/);
  assert.equal(route(query('tab=constructor')).tab,'compare');
  const xss=render('tab=satellites&q='+encodeURIComponent('"><script>bad()</script>'));
  assert.doesNotMatch(xss,/<script>/);
  assert.match(xss,/&lt;script&gt;/);
});

test('Profiles introduce spacecraft and UK connections ahead of the status caveat',()=>{
  const radar=render('sat=43619');
  assert.match(radar,/Guildford.+radar.+forests/);
  assert.ok(radar.indexOf('Guildford')<radar.indexOf('guarantee service'));
  assert.match(render('sat=5580'),/panels in different colours/);
  assert.match(render('sat=101605'),/broadband network.*UK owner code/);
  assert.match(render('mission=c42'),/drawing-pslv/);
  for(const tab of ['compare','satellites','providers','vehicles','sites','missions']){
    assert.equal(render('tab='+tab).match(/aria-current="page"/g).length,1);
  }
});

test('SaxaVord comparison covers the three licensed vehicles separately from the flight log',()=>{
  const lineup=render('compare=skylark-l,rfa-one,sr75&select=rfa-one');
  const site=render('site=saxavord');
  for(const id of ['skylark-l','rfa-one','sr75']){
    assert.ok(lineup.includes('drawing-'+id));
    assert.ok(site.includes('?vehicle='+id));
    assert.match(render('vehicle='+id),/site=saxavord/);
  }
  assert.equal(find('vehicle','sr75').height,13);
  assert.equal(find('provider','hyimpulse').country,'United Kingdom');
  assert.equal(related('site','saxavord').length,0);
  assert.match(lineup,/UK launch plans/);
  assert.doesNotMatch(lineup,/Flights here/);
});

test('New launchers have dimensioned artwork, sources, inspection views and working capacity links',()=>{
  const lineup=render('compare=electron,starship,falcon-9&select=starship');
  assert.match(lineup,/Super Heavy/);
  assert.match(lineup,/6.91×/);
  assert.match(lineup,/data-light/);
  assert.match(lineup,/130 m/);
  assert.match(lineup,/\/tools\/\?vehicle=starship#capacity/);
  assert.match(render('vehicle=starship'),/>Booster<\/button>/);
  const heights={starship:124.4,'falcon-heavy':70,'ariane-64':62,'new-glenn':98,'vulcan-vc6':61.6,h3:63,neutron:43,'firefly-alpha':31.7};
  for(const v of vehicles){
    const view=render('vehicle='+v.id);
    if(Object.hasOwn(heights,v.id))assert.equal(v.height,heights[v.id]);
    assert.ok(v.sources.length>0&&v.sources.every(id=>archiveSources[id]&&titles[id]));
    assert.ok(view.includes('/tools/?vehicle='+v.id+'#capacity'));
    assert.equal(view.match(/data-zoom=/g).length,3);
    assert.ok(view.includes('href="#drawing-'+v.id+'"'));
  }
  const ids=[...html.matchAll(/ id="([^"]+)"/g)].map(m=>m[1]);
  assert.equal(ids.length,new Set(ids).size);
  for(const m of html.matchAll(/<use href="#([^"]+)"/g))assert.ok(ids.includes(m[1]));
});


test('UK-only directories filter by location and preserve their active archive tab',()=>{
  for(const [tab,records,field] of [['providers',agencies,'provider'],['sites',sites,'site']]){
    const scoped=render('tab='+tab+'&country=uk');
    const all=render('tab='+tab);
    assert.equal(scoped.match(/aria-current="page"/g).length,1);
    for(const item of records){
      const href='/archive/?'+field+'='+item.id;
      assert.ok(all.includes(href),item.name);
      assert.equal(scoped.includes(href),item.country==='United Kingdom',item.name);
    }
    assert.equal(render('tab='+tab+'&country=unknown'),all);
  }
});

test('OneWeb shares use the complete launch manifest, including since-retired satellites',()=>{
  const flights=missions.filter(m=>m.num);
  const total=flights.reduce((n,m)=>n+m.ids.length,0);
  assert.equal(total,688);
  for(const id of defaultTrio){
    const n=flights.filter(m=>m.vehicle===id).reduce((n,m)=>n+m.ids.length,0);
    assert.ok(render('select='+id).includes('>'+ (n*100/total).toFixed(1)+'%</b>'));
  }
  assert.doesNotMatch(render('compare=electron,starship,falcon-9&select=starship'),/ar-share/);
});

import {metadata} from '../src/registry.js';
test('Co-passengers remain discoverable by provider and mission without changing editorial counts',()=>{
 const other=satellites.filter(s=>s.flight&&!s.record);
 assert.deepEqual(other.map(s=>s.norad).sort((a,b)=>a-b),[60470,66689,66744,66745,66767,100900]);
 for(const s of other){
   const id=flightId(s),m=find('mission',id);
   assert.equal(m.provider,'spacex');
   assert.deepEqual(get('satellites','on='+id+'&by=spacex'),get('satellites','on='+id));
   assert.ok(get('missions','q='+s.norad).includes(m));
   assert.ok(render('sat='+s.norad).includes('mission='+m.id));
   assert.equal(metadata([s.norad,s.name,s.international_id,0],0).agency,'SpaceX');
   assert.ok(m.passengers.includes(s)&&!m.payloads.includes(s));
 }
 assert.equal(satellites.filter(s=>s.flight).length,710);
});
test('Operating status, archive evidence and orbit-feed membership filter independently',()=>{
 for(const [status,n] of [['Operational',805],['Partly operational',14],['Standby',3]]){
   assert.equal(get('satellites','listed=active&status='+encodeURIComponent(status)).length,n);
 }
 assert.ok(get('satellites','listed=inactive&status=Operational').some(s=>s.norad===57483));
 assert.match(render('tab=satellites'),/16 of 882/);
 assert.match(render('sat=57483'),/separate records/);
 assert.match(render('vehicle=starship'),/while still attached/);
});
