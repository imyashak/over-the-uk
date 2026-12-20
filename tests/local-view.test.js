import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {locate,positions,nearby} from '../src/engine.js';
import {observer,nightPass,init} from '../src/orbits.js';
import {readOrbit,bundled} from '../src/feeds.js';
import {passGuide,remaining} from '../src/local-pass.js';
import {cities} from '../src/cities.js';
import {deviceSite,mapped,mapScale,bearingVector,viewHint} from '../src/local-geometry.js';

test('The globe keeps device coordinates separate from named flyovers',()=>{
  const coords={longitude:0,latitude:51.482,accuracy:11};
  assert.deepEqual(locate('device',coords),{id:'device',name:'Your location',lon:0,lat:51.482});
  assert.equal(locate('belfast',coords).name,'Belfast');
  for(const bad of [{}, {latitude:91,longitude:0},{latitude:1,longitude:Infinity},{latitude:NaN,longitude:0},{latitude:'51',longitude:2}]){
    assert.equal(deviceSite(bad),null);assert.throws(()=>locate('device',bad));
  }
  assert.equal(mapped(locate('device',{latitude:1,longitude:1})),false);
});
test('Local projection anchors the observer at every zoom and keeps north up',()=>{
  for(const site of cities)for(const extent of [12,24]){
    assert.ok(mapped(site));
    const {xy,pixels}=mapScale(site,390,420,extent);
    assert.deepEqual(xy(site.lon,site.lat),[195,210]);
    assert.ok(xy(site.lon,site.lat+.01)[1]<210);
    assert.ok(xy(site.lon+.01,site.lat)[0]>195);
    assert.equal(pixels*extent,390);
  }
});
test('Map directions run clockwise from north, independent of ground positions',()=>{
  assert.deepEqual(bearingVector(0,90),[0,-90]);
  assert.equal(bearingVector(90,60)[0],60);
  assert.equal(bearingVector(270,30)[0],-30);
  assert.equal(bearingVector(180,90)[1],90);
  assert.match(viewHint(-8,3),/Below/);
  assert.match(viewHint(9,3),/Low/);
  assert.match(viewHint(10,1),/bright/);
  assert.match(viewHint(35,2),/shadow/);
  assert.match(viewHint(60,3),/faint/);
  assert.match(viewHint(60,3,25544),/bright moving light/);
  assert.match(viewHint(60,3,43619),/brightness unknown/);
});
test('Local light estimates agree with the ISS sighting calculation',()=>{
  const row=readFileSync('public/api/orbits.csv','utf8').split('\n').find(line=>line.includes(',25544,'));
  const sat=init(readOrbit(row)),site=locate('london'),obs=observer(site);
  const seen=new Set();
  for(let minute=0;minute<60*24*3;minute+=2){
    const t=Date.parse(bundled)+minute*60000;
    const {buffer,light}=positions({sats:[sat]},site,t);
    if(buffer[3]<0){assert.equal(light[0],0);continue}
    seen.add(light[0]);
    assert.equal(light[0]===3,nightPass(sat,obs,t));
  }
  assert.ok(seen.size>=2);
});
test('Local maps ship with the site and geolocation is restricted to this origin',()=>{
  const read=f=>readFileSync(f,'utf8');
  const map=JSON.parse(read('public/art/uk-map.json'));
  for(const layer of ['places','urban_areas','roads','land','lakes','rivers_lake_centerlines'])assert.ok(map[layer].length);
  for(const file of ['public/_headers','vercel.json'])assert.ok(read(file).includes('geolocation=(self)'));
});

test('A predicted sighting uses a sunlit window in darkness from the chosen location',()=>{
  const lines=readFileSync('public/api/orbits.csv','utf8').trim().split('\n').slice(1);
  const byId=new Map();
  for(const line of lines){
    const row=readOrbit(line);
    if(row&&[25544,27424,39634,54128,48274,42063].includes(row.NORAD_CAT_ID))byId.set(row.NORAD_CAT_ID,init(row));
  }
  const t=Date.parse(bundled)+3600000;
  const starts=[];
  for(const site of [locate('london'),locate('belfast')]){
    const {events}=nearby({byId},null,site,t);
    assert.ok(events.length);
    starts.push(events[0].start);
    if(events.some(e=>e.finish-e.start>=60000))assert.ok(events.every(e=>e.finish-e.start>=60000));
    for(const [i,e] of events.entries()){
      assert.ok(e.finish>t&&e.start<e.finish);
      if(i)assert.ok(events[i-1].start<=e.start);
      assert.ok(e.possible);
      const sat=byId.get(e.id),mid=Math.round((e.start+e.finish)/2);
      assert.ok(nightPass(sat,observer(site),mid));
      assert.ok(positions({sats:[sat]},site,mid).buffer[3]>=10);
      assert.ok(e.el1>=9.9&&e.az1>=0&&e.az1<=360);
    }
  }
  assert.notEqual(...starts);
  const chosen=nearby({byId},54128,locate('london'),t);
  assert.ok(chosen.events.length&&chosen.events.every(e=>e.id===54128));
  assert.deepEqual(nearby({byId},12345678,locate('london'),t).events,[]);
});

test('Countdown uses the start, current bearing, finish and then the next window',()=>{
  const start=Date.parse('2026-07-19T21:10:00Z');
  const window={start,finish:start+60000,id:25544,sat:{index:0},possible:true,el1:19,az1:90,az2:270};
  const forecast={events:[window,{...window,id:27424,start:start+90000,finish:start+119000}]};
  const scene={data:[10,21,100,60,135],light:[3]};
  const before=passGuide(forecast,start-65500,scene);
  assert.equal(before.clock,'In 1m 06s');
  assert.match(before.when,/22:10:00 UK/);
  assert.equal(before.name,'ISS');
  assert.equal(before.az,90);
  assert.match(before.look,/east, 19°/);
  const during=passGuide(forecast,start+5000,scene);
  assert.equal(during.az,135);
  assert.match(during.look,/south-east, 60°/);
  assert.equal(during.clock,'55s left');
  assert.equal(passGuide(forecast,start+60000,scene).name,'Aqua');
  assert.equal(passGuide(forecast,start+120000,scene).clock,undefined);
  assert.equal(remaining(3600001),'1h 00m 01s');
  assert.equal(remaining(1),'01s');
});

test('Low visibility, continuous or unavailable orbits do not promise a sighting',()=>{
  const e={id:99,sat:{index:0,display:'Example'},start:1000,finish:31000,el1:10,az1:20,az2:220,possible:false};
  for(const shadow of [true,false]){
    const g=passGuide({events:[{...e,shadow}]},0);
    assert.match(g.kind,shadow?/shadow/:/Bright sky/);
    assert.match(g.hint,/Unlikely/);
  }
  for(const value of [null,{failed:true},{continuous:true},{events:[]}]){
    const g=passGuide(value,0);
    assert.ok(g.kind);
    assert.equal(g.clock,undefined);
    assert.equal(g.az,undefined);
  }
});
