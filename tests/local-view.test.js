import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {locate,positions} from '../src/engine.js';
import {observer,nightPass,init} from '../src/orbits.js';
import {readOrbit,bundled} from '../src/feeds.js';
import {cities} from '../src/cities.js';
import {deviceSite,mapped,mapScale,skyPoint,viewHint} from '../src/local-geometry.js';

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
  for(const site of cities)for(const extent of [12,24,48,80,160,320]){
    assert.ok(mapped(site));
    const {xy,pixels}=mapScale(site,390,420,extent);
    assert.deepEqual(xy(site.lon,site.lat),[195,210]);
    assert.ok(xy(site.lon,site.lat+.01)[1]<210);
    assert.ok(xy(site.lon+.01,site.lat)[0]>195);
    assert.equal(pixels*extent,390);
  }
});
test('Sky compass plots elevation, independent of ground position',()=>{
  assert.deepEqual(skyPoint(0,0,90),[0,-90]);
  assert.ok(Math.abs(skyPoint(30,90,90)[0]-60)<1e-9);
  assert.ok(Math.abs(skyPoint(60,270,90)[0]+30)<1e-9);
  assert.equal(Math.hypot(...skyPoint(90,230,90)),0);
  assert.equal(skyPoint(-.1,0,90),null);
  assert.match(viewHint(-8,3),/Below/);
  assert.match(viewHint(9,3),/Low/);
  assert.match(viewHint(10,1),/bright/);
  assert.match(viewHint(35,2),/shadow/);
  assert.match(viewHint(60,3),/faint/);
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
