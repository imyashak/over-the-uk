import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {fields,readOrbit,checkFeed,bundled,clockMode,DAY} from '../src/feeds.js';
import {renew,prepare,lookup,positions,locate} from '../src/engine.js';
import {metadata,filterSats} from '../src/registry.js';
import {isUK,lit,sun,state,init,predict,observer} from '../src/orbits.js';
import {hm,dir,escape} from '../src/ui.js';
import {cities} from '../src/cities.js';
const iss='ISS (ZARYA),1998-067A,2026-12-17T12:20:24.534240,15.49907948,.0006962,51.6314,112.7510,138.7436,221.4080,0,U,25544,999,60017,.8459E-4,.436E-4,0';
const csv=readFileSync('public/api/orbits.csv','utf8');
const t=Date.parse(bundled)+3600000,city=locate('london');
const db=prepare(csv,bundled,t);
test('Decodes quoted names without accepting malformed numerics, dates or ids',()=>{
  assert.deepEqual(fields('"A, ""B""",42'),['A, "B"','42']);
  assert.deepEqual(fields('"open'),[]);
  assert.equal(readOrbit(iss.replace('25544','101605')).NORAD_CAT_ID,101605);
  for(const [a,b] of [['25544','0'],['51.6314','181'],['.0006962','1'],['112.7510','NaN'],['2026-12-17','BAD'],['15.49907948','-1']])assert.equal(readOrbit(iss.replace(a,b)),undefined);
  assert.equal(escape('<a>"&'), '&lt;a&gt;&quot;&amp;');
});
test('Rejects incomplete, repeated and stale data before rendering',()=>{
  const rows=checkFeed(csv,t);assert.ok(rows.count>14000);
  assert.throws(()=>checkFeed(csv.slice(0,600000),t));
  assert.throws(()=>checkFeed(csv.trim()+'\n'+rows.lines[1],t),/Invalid/);
  assert.throws(()=>checkFeed(csv,t+7*DAY),/stale/);
  assert.throws(()=>checkFeed(csv.replace('EPOCH','EPOC'),t));
});
test('Replay remains anchored to retrieval time after 72 h and when device clock is wrong',()=>{
  for(const now of [t+3*DAY,t-DAY]){
    const mode=clockMode(bundled,now);
    assert.equal(mode.replay,true);assert.equal(mode.start,Date.parse(bundled));
  }
  assert.equal(db.mode.replay,false);
  assert.equal(clockMode(bundled,t).start,t);
  assert.throws(()=>clockMode('invalid',t));
});
test('A long-running tab never falls back to an older snapshot, and switches to replay even offline',async()=>{
  const offline=async()=>{throw Error('offline')};
  assert.equal(await renew(db,t+DAY,offline),db);
  const older={...db,stamp:new Date(t-DAY).toISOString()};
  assert.equal(await renew(db,t,async()=>older),db);
  const next=await renew(db,t+4*DAY,offline);
  assert.equal(next.mode.replay,true);assert.equal(next.mode.start,Date.parse(db.stamp));
  const latest={...db,stamp:new Date(t+4*DAY).toISOString()};
  assert.equal(await renew(next,t+4*DAY,async()=>latest),latest);
});
test('Known ISS regression. Rise, peak, set, twilight and an in-progress pass',()=>{
  const sat=init(readOrbit(iss)),obs=observer(city),start=Date.parse('2026-12-18T01:50:00Z');
  const first=predict(sat,obs,start)[0],p=predict(sat,obs,start,{visible:true})[0];
  assert.equal(first.possible,false);assert.equal(hm(first.start),'04:02');
  assert.equal(hm(p.start),'05:37');assert.equal(hm(p.best),'05:40');assert.equal(hm(p.finish),'05:43');
  assert.ok(Math.abs(50.77-p.peak)<.1);assert.equal(dir(p.az1),'SW');
  for(const time of [p.start,p.finish]){
    const elevation=state(sat,obs,new Date(time))[3];
    assert.ok(elevation>=10&&elevation<10.001);
  }
  for(const time of [p.start-1,p.finish+1])assert.ok(state(sat,obs,new Date(time))[3]<10);
  const next=predict(sat,obs,p.best)[0];
  assert.ok(Math.abs(p.start-next.start)<400&&next.best<next.finish);
  assert.deepEqual(predict(sat,obs,start+15*DAY),[]);
});
test('Earth shadow, seasonal solar direction and daylight saving time',()=>{
  const s={x:1,y:0,z:0};
  assert.ok(!lit({x:-6800,y:0,z:0},s)&&lit({x:6800,y:0,z:0},s)&&lit({x:-500,y:6500,z:0},s));
  assert.ok(sun(Date.parse('2026-06-21')).z>.39&&sun(Date.parse('2026-12-21')).z<-.39);
  assert.equal(hm(Date.parse('2026-06-01T23:30:00Z')),'00:30');
  assert.equal(hm(Date.parse('2026-12-01T23:30:00Z')),'23:30');
});
test('UK geometry includes the selected cities, excludes Ireland, France and the North Sea',()=>{
  assert.ok(cities.every(c=>isUK(c.lat,c.lon)));
  for(const point of [[53.35,-6.26],[50.95,1.85],[56,2],[0,0]])assert.ok(!isUK(...point));
  assert.equal(locate('unknown').id,'london');
});
test('Filter totals reconcile with a full SGP4 frame. Positions and tracks stay finite',()=>{
  assert.ok(db.sats.length>13000&&db.byId.has(25544));
  assert.ok(db.sats.some(s=>s.id>99999));
  const {valid,up,uk,buffer,grouped}=positions(db,city,t);
  assert.ok(valid>13000&&up>0&&up<valid&&buffer.every(Number.isFinite));
  const index=db.names.map(metadata);
  for(const [area,count] of [['all',valid],['above',up-grouped],['land',uk]])assert.equal(filterSats(index,buffer,{area,q:''}).length,count);
  const selected=filterSats(index,buffer,{area:'all',q:'25544'});
  assert.ok(selected.some(m=>m.id===25544));
  const focus=lookup(db,25544,city,t,'focus');assert.equal(focus.points.length,193);
  assert.ok(focus.points.every(p=>p[2]>100&&p[2]<600&&p.every(Number.isFinite)));
  assert.deepEqual(lookup(db,-10,city,t,'focus'),{});
});
test('Identity match requires both identifiers. Launch agency, operator, location and altitude are independent',()=>{
  const nova=metadata([43619,'NovaSAR','2018-071B',0],0);
  assert.ok(nova.linked&&nova.built&&nova.registered&&nova.agency==='ISRO');
  assert.equal(metadata([43619,'NovaSAR','other',0],1).linked,false);
  const sample=[0,0,577,-40,0,0,0,0];
  const filter={area:'uk',q:'surrey',alt:'low',link:'built',agency:'ISRO'};
  assert.deepEqual(filterSats([nova],sample,filter),[nova]);
  for(const delta of [{agency:'SpaceX'},{area:'land'},{area:'above'},{alt:'med'}])assert.equal(filterSats([nova],sample,{...filter,...delta}).length,0);
});

import {eventText,nightOf} from '../src/flyover.js';
import {sightingLabel} from '../src/ui.js';
import {nightPass} from '../src/orbits.js';
// Fixed elements keep this case reproducible after a new live catalogue arrives.
const decemberISS=init(readOrbit('ISS (ZARYA),1998-067A,2026-12-19T03:01:34.896576,15.49920572,.00069193,51.6317,104.7647,144.0649,216.0806,0,U,25544,999,60042,.70952265E-4,.3584E-4,0'));
const reviewTime=Date.parse('2026-12-19T13:55:00Z');
test('London ISS leaves shadow after peak. Hero, globe and calendar share the sighting interval',()=>{
  const obs=observer(city),sat=decemberISS;
  const p=predict(sat,obs,reviewTime,{visible:true})[0],w=p.sighting;
  assert.equal(nightPass(sat,obs,p.best),false);
  assert.equal(nightPass(sat,obs,w.start),true);
  assert.ok(w.start>p.best&&w.finish<=p.finish&&w.finish-w.start>190000);
  assert.equal(dir(p.az1),'W');assert.equal(dir(w.az1),'SE');assert.equal(Math.round(w.el1),76);
  assert.equal(sightingLabel(w),'Sun 20 Dec · 05:40:50–05:44:03');
  const testDB={byId:new Map([[25544,sat]])};
  const focus=lookup(testDB,25544,city,reviewTime,'focus');
  assert.equal(focus.pass.possible,false);assert.equal(hm(focus.pass.start),'04:01');
  assert.deepEqual(focus.sighting,w);
  assert.deepEqual(lookup(testDB,25544,city,reviewTime,'hero').passes.find(x=>x.possible).sighting,w);
  const ics=eventText(sat,city,p,reviewTime);
  assert.match(ics,/DTSTART:20261220T054050Z\r\nDTEND:20261220T054403Z/);
  assert.match(ics,/Look south-east at 76°/);
  assert.ok(ics.split('\r\n').every(l=>Buffer.byteLength(l)<=75));
  assert.match(eventText(sat,city,focus.pass,reviewTime),/Unlikely to be visible/);
});
test('The observer’s location matters and an expired window cannot be suggested',()=>{
  const obs=observer(locate('belfast'));
  const p=predict(decemberISS,obs,reviewTime,{visible:true})[0];
  assert.equal(hm(p.start),'05:36');
  assert.equal(dir(p.sighting.az1),'SE');assert.equal(Math.round(p.sighting.el1),31);
  const [later]=predict(decemberISS,obs,p.finish+1000,{visible:true});
  assert.ok(later.sighting.start>p.finish);
  assert.equal(nightOf(Date.parse('2026-03-29T09:00:00Z')),'28 Mar 2026');
  assert.equal(nightOf(Date.parse('2026-03-29T11:00:00Z')),'29 Mar 2026');
  assert.equal(nightOf(Date.parse('2026-10-25T01:00:00Z')),'24 Oct 2026');
});
test('Globe search matches the public names and ranks a station ahead of incidental matches',()=>{
  const rows=[[99999,'SWISSCUBE'],[99998,'ISS OBJECT YS'],[25544,'ISS (ZARYA)'],[43619,'NOVASAR 1'],[101605,'ONEWEB-1001']].map(([id,name],i)=>metadata([id,name,'1998-067A',0],i));
  const data=new Float32Array(rows.length*8).fill(400);
  const first=q=>filterSats(rows,data,{area:'all',q})[0]?.id;
  for(const q of ['ISS','International Space Station','iss zarya','25544','I.S.S.'])assert.equal(first(q),25544);
  assert.equal(first('NovaSAR-1'),43619);assert.equal(first('oneweb 1001'),101605);
  assert.equal(first('!!!!'),undefined);
});

test('Group exact station matches for observers without hiding raw records or independent spacecraft',()=>{
  const rows=[[25544,'ISS'],[90002,'Visitor',25544],[90003,'Other'],[90004,'Dark']].map(([id,name,host],i)=>metadata([id,name,'',0,host],i));
  const data=rows.flatMap((_,i)=>[52,-1,400,20+i,0,0,0,0]),light=[3,3,3,1];
  const ids=(area,sky='',q='')=>filterSats(rows,data,{area,sky,q},light).map(m=>m.id);
  assert.deepEqual(ids('all'),[25544,90002,90003,90004]);
  assert.deepEqual(ids('above'),[90004,90003,25544]);
  assert.deepEqual(ids('above','sunlit'),[90003,25544]);
  assert.deepEqual(ids('above','bright'),[25544]);
  assert.deepEqual(ids('above','','Visitor'),[90002]);
  for(const sat of db.sats.filter(s=>s.station)){
    const host=db.byId.get(sat.station);
    assert.equal(host.epoch,sat.epoch);
    assert.deepEqual(state(sat,observer(city),new Date(t)),state(host,observer(city),new Date(t)));
  }
});
test('Common names find the space telescope and Tiangong ahead of partial matches',()=>{
  const rows=[[90001,'HUBBLE 6'],[20580,'HST'],[48274,'CSS (TIANHE)']].map(([id,name],i)=>metadata([id,name,'',0],i));
  const first=q=>filterSats(rows,Array(24).fill(50),{q,area:'all'})[0].id;
  for(const q of ['Hubble','HST','Hubble Space Telescope'])assert.equal(first(q),20580);
  for(const q of ['Tiangong','Tianhe','Chinese space station'])assert.equal(first(q),48274);
});

test('Long-period objects distinguish unchecked illumination from failed visibility',()=>{
  const distant=db.sats.find(s=>s.period>=600);
  assert.equal(lookup(db,distant.id,city,t,'focus').lightingChecked,false);
  assert.equal(lookup(db,25544,city,t,'focus').lightingChecked,true);
});
