import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {nightPlan,nightOf,samplePass,rankedPasses,overlaps,skyHeight,brighterPass,passKey,savedPass,maxHeight} from '../src/night-model.js';
import {nightForecast,locate} from '../src/engine.js';
import {observer,nightPass,init,state} from '../src/orbits.js';
import {readOrbit,bundled} from '../src/feeds.js';
import {html as home} from '../src/home.js';
import {html as stories} from '../src/stories.js';

test('Only Stories embeds the flight, Tonight follows the globe on Home',()=>{
  assert.ok(home.includes('id="globe"')&&home.indexOf('id="tonight"')>home.indexOf('id="globe"'));
  assert.doesNotMatch(home,/id="ba-play"|id="black-arrow"/);
  assert.match(stories,/id="ba-play"/);
});

test('Observing nights follow the UK calendar even when the clocks change',()=>{
  for(const [date,evening,noon] of [['2026-03-29','28 Mar 2026',11],['2026-10-25','24 Oct 2026',12]]){
    const start=Date.parse(date+'T00:00Z');
    for(let h=-3;h<noon;h++)assert.equal(nightOf(start+h*3600000),evening);
    assert.notEqual(nightOf(start+noon*3600000),evening);
  }
});

test('Ongoing sightings survive midnight, expire, and roll over to the next evening',()=>{
  const t=Date.parse('2026-12-19T00:00Z');
  const current={start:t-60000,finish:t+60000},later={start:t+20*3600000,finish:t+20*3600000+90000};
  assert.deepEqual(nightPlan([current,later],t).passes,[current]);
  assert.deepEqual(nightPlan([current,later],current.finish).passes,[later]);
  assert.deepEqual(nightPlan([current,later],later.finish).passes,[]);
  const short={start:t+61000,finish:t+63000};
  assert.deepEqual(nightPlan([current,short],t).passes,[current]);
  assert.deepEqual(nightPlan([current,short],current.finish).passes,[short]);
});

test('Chart interpolation uses the short arc across north in either direction',()=>{
  for(const samples of [[[20,350],[40,10]],[[40,10],[20,350]]]){
    const pass={start:0,finish:200,samples};
    assert.deepEqual(samplePass(pass,.5),{at:100,elevation:30,bearing:0,direction:'N'});
    assert.equal(samplePass(pass,0).bearing,samples[0][1]);
    assert.equal(samplePass(pass,1).elevation,samples[1][0]);
  }
});

test('Night paths follow the orbit in the sunlit part of a dark-sky pass',()=>{
  const byId=new Map(),site=locate('london'),obs=observer(site),now=Date.parse(bundled)+3600000;
  assert.deepEqual(nightForecast({byId},site,now).events,[]);
  for(const line of readFileSync('public/api/orbits.csv','utf8').trim().split('\n').slice(1)){
    const row=readOrbit(line);
    if([25544,27424,39634,48274,49260].includes(row?.NORAD_CAT_ID))byId.set(row.NORAD_CAT_ID,init(row));
  }
  const {events}=nightForecast({byId},site,now);
  assert.ok(events.length);
  for(const [i,e] of events.entries()){
    assert.ok(e.start<e.finish&&e.finish>now);
    if(i)assert.ok(e.start>=events[i-1].start);
    const sat=byId.get(e.id);
    assert.equal(e.samples.length,65);
    assert.ok(e.el1>=10&&e.el2>=10);
    const peak=samplePass(e,(e.peakAt-e.start)/(e.finish-e.start));
    const max=state(sat,obs,new Date(e.peakAt));
    assert.ok(Math.abs(peak.elevation-max[3])<.0001);
    assert.ok(Math.abs(maxHeight(e)-max[3])<.0001);
    assert.ok(e.samples.every(([el])=>el<=e.peak+.001));
    const mid=samplePass(e,.5);
    assert.ok(nightPass(sat,obs,mid.at));
    const pt=state(sat,obs,new Date(mid.at));
    assert.ok(Math.abs(mid.elevation-pt[3])<.001&&Math.abs(mid.bearing-pt[4])<.001);
    assert.ok(mid.elevation>=10);
    assert.deepEqual(e.samples[32].slice(2),Array.from(pt.slice(0,3)));
  }
});

test('A high pass need not be bright and touching windows do not overlap',()=>{
  const early={id:43619,start:10,finish:50,samples:[[15],[80]]};
  const station={id:25544,start:20,finish:40,samples:[[15],[30]]};
  const later={id:49260,start:40,finish:90,samples:[[29],[63]]};
  const all=[early,station,later];
  assert.deepEqual(rankedPasses(all,'height'),[early,later,station]);
  assert.deepEqual(rankedPasses(all,'bright'),[station]);
  assert.deepEqual(rankedPasses(all,'time'),[early,station,later]);
  assert.deepEqual(overlaps(station,all),[early]);
  assert.deepEqual(overlaps(early,all),[station,later]);
  assert.match(skyHeight(14),/low/);
  assert.match(skyHeight(85),/overhead/);
});

test('An overlapping ISS pass takes priority over an earlier unrelated pass',()=>{
  const first={id:25544,start:1,finish:5},second={id:25544,start:22,finish:40};
  const nova={id:43619,start:21,finish:32};
  const all=[first,nova,second];
  assert.equal(brighterPass(nova,all),second);
  assert.equal(brighterPass(second,all),undefined);
  assert.equal(brighterPass(nova,[first,nova]),first);
});

test('Saved city passes survive slight ephemeris updates but never switch orbits silently',()=>{
  const old={id:25544,start:1000000},chosen={id:25544,start:7000230},other={id:48274,start:7000230};
  const key=passKey(chosen);
  assert.equal(savedPass([old,other,chosen],key),chosen);
  assert.equal(savedPass([old,other],key),undefined);
  assert.equal(savedPass([{...chosen,start:7010000}],key).id,25544);
  assert.equal(savedPass([old,chosen],'25544-NaN'),undefined);
});

test('A near-zenith peak between animation samples appears in the chart and ranking',()=>{
  const e={start:0,finish:1000,peakAt:420,peak:87.56,peakBearing:25,samples:[[80,350],[86.36,72],[72,90]]};
  assert.equal(Math.round(maxHeight(e)),88);
  assert.equal(samplePass(e,.42).elevation,87.56);
  assert.equal(samplePass(e,.42).bearing,25);
  assert.equal(samplePass(e,.5).elevation,86.36);
});
