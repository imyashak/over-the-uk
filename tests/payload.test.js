import test from 'node:test';
import assert from 'node:assert/strict';
import {defaults,loadPlan,calculateLoad,reportCSV,compare,recommend,byID,destinations} from '../src/payload-model.js';
import {defaults as prices,affordableMass,estimate,diameterAt,checkFit,profiles} from '../src/tools-model.js';
import {cutaway} from '../src/lab.js';

const resolve=plan=>compare(plan).find(r=>r.m.id===plan.vehicle);

test('Shareable loads keep their selected destination, configuration and decimal values',()=>{
  const p=loadPlan('?vehicle=starship&unit=2.3&units=30&hardware=2&config=1');
  assert.equal(p.config,1);
  assert.equal(resolve(p).stats.load,71);
  assert.equal(resolve(p).f.kind,'target');
  assert.equal(resolve(p).f.kg,200000);
  assert.deepEqual(loadPlan('?vehicle=__proto__&orbit=constructor&config=1.2&unit=1.22&units=2.9&hardware=-1'),defaults);
  assert.equal(resolve(loadPlan('vehicle=starship&orbit=gto')).stats.verdict,'unknown');
  assert.equal(resolve(loadPlan('vehicle=pslv&orbit=leo')).stats.verdict,'unknown');
  assert.equal(resolve(loadPlan('vehicle=sr75')).stats.verdict,'unknown');
});
test('Repeated adapter mass, indivisible satellites and tenth-kg boundaries',()=>{
  const e=byID('electron').figures.find(x=>x.orbit==='leo');
  const p={...defaults,unit:99.9,units:4,hardware:.3};
  const fit=calculateLoad(p,e);
  assert.equal(fit.perFlight,3);
  assert.equal(fit.flights,2);
  assert.equal(fit.verdict,'split');
  assert.equal(calculateLoad({...p,hardware:.4,units:5},e).flights,3);
  assert.equal(calculateLoad({...p,hardware:200.2},e).verdict,'over');
  assert.equal(calculateLoad({...p,hardware:200.2},e).flights,null);
  assert.equal(calculateLoad({...p,units:3},e).difference,0);
  for(const bad of [NaN,Infinity,-5,0,.01,500001])assert.throws(()=>calculateLoad({...p,unit:bad},e),RangeError);
});
test('A lower bound or a historical flight cannot rule out a larger payload',()=>{
  const p={...defaults,unit:100,units:2,hardware:0};
  const f={kg:100,orbit:'leo',kind:'published',bound:'minimum'};
  assert.equal(calculateLoad(p,f).verdict,'threshold');
  assert.equal(calculateLoad(p,f).flights,undefined);
  assert.equal(calculateLoad({...p,units:1},f).verdict,'within');
  assert.equal(calculateLoad(p,{...f,kind:'demonstrated'}).verdict,'flown');
  assert.equal(calculateLoad(p,{...f,kind:'demonstrated'}).perFlight,undefined);
});
test('Sorted comparisons and exports preserve every vehicle, variant and source',()=>{
  for(const orbit of Object.keys(destinations)){
    const p={...defaults,orbit};
    const ranked=compare(p);
    assert.equal(ranked.length,18);
    const mass=ranked.map(r=>r.f?.kg||0);
    assert.deepEqual(mass,[...mass].sort((a,b)=>b-a));
    const rows=reportCSV(p).trim().split('\r\n').slice(1);
    assert.equal(rows.length,ranked.reduce((s,r)=>s+Math.max(1,r.variants.length),0));
    for(const row of rows)assert.match(row,/,"https:\/\/[^"]+"$/);
  }
});
test('Budget solver returns the greatest affordable tenth in the 300 kg range',()=>{
  for(const rate of [0,1,4609,7000,99999]){
    for(const budget of [0,349999,350000,350001,500000,745123,120000000]){
      const terms={...prices,rate};
      const mass=affordableMass(budget,terms);
      if(!mass){assert.ok(budget<terms.base);continue}
      assert.ok(estimate({...terms,mass}).total<=budget);
      if(mass<300)assert.ok(estimate({...terms,mass:(mass*10+1)/10}).total>budget);
    }
  }
  assert.throws(()=>affordableMass(NaN,prices),RangeError);
});
test('Starship 2020 upper taper and illustrative Falcon cylinder end at the defined boundary',()=>{
  assert.equal(diameterAt('starship',8000),8000);
  assert.equal(diameterAt('starship',10500),7170);
  assert.equal(diameterAt('starship',17240),3600);
  assert.equal(diameterAt('starship',17241),null);
  assert.equal(diameterAt('falcon',6400),4200);
  assert.equal(diameterAt('falcon',6401),null);
  assert.equal(checkFit({width:5000,depth:4200,height:10300,profile:'starship'}).status,'within');
  assert.equal(checkFit({width:10300,depth:4200,height:5000,profile:'starship'}).status,'wide');
});
test('Camera projection remains finite for thin, tall and oversized payloads',()=>{
  for(const profile of Object.keys(profiles)){
    for(const angle of [0,45,90,175,275,360]){
      for(const [width,depth,height] of [[1,1,1],[5000,4200,10300],[12000,12000,20000],[1,2500,3]]){
        const svg=cutaway({width,depth,height,profile},angle);
        assert.doesNotMatch(svg,/NaN|Infinity|undefined/);
        assert.match(svg,/aria-label=/);
      }
    }
  }
});

import {remember,selectedConfig,filterResults} from '../src/payload-model.js';
import {orientations} from '../src/tools-model.js';

test('Remember non-default choices across vehicles, destinations and a shared URL',()=>{
  const p=loadPlan('vehicle=starship&config=1&unit=150000&units=1&hardware=0');
  remember(p);p.vehicle='black-arrow';p.config=0;
  const q=loadPlan(new URLSearchParams(p));
  const ship=compare(q).find(x=>x.m.id==='starship');
  assert.equal(ship.stats.verdict,'within');
  assert.equal(ship.index,1);
  assert.equal(selectedConfig(q,'starship','gto'),0);
  q.vehicle='starship';q.config=0;remember(q);
  assert.equal(selectedConfig(q,'starship','leo'),0);
  const bad=loadPlan('refs=starship.leo.99,__proto__.constructor.0,new-glenn.leo.-1');
  assert.equal(bad.refs,undefined);
});
test('Filters compare individual configurations even when another variant is selected',()=>{
  for(const config of [0,1]){
    const p=loadPlan('vehicle=new-glenn&config='+config);
    const select=scope=>filterResults(compare(p),p,scope).filter(r=>r.m.id===p.vehicle);
    assert.equal(select('rated')[0].f.kg,45000);
    assert.equal(select('targets')[0].f.kg,70000);
    assert.equal(select('configurations').length,2);
  }
});
test('Show full mass across flights, including each dispenser and last partial batch',()=>{
  const row=resolve(loadPlan('vehicle=rfa-one'));
  assert.equal(row.stats.load,6250);assert.equal(row.stats.flights,6);
  assert.equal(row.stats.batch.total,7500);
  assert.equal(row.stats.batch.last,5);
  const experiment=resolve(loadPlan('vehicle=skylark-l'));
  assert.equal(experiment.stats.load,15);assert.equal(experiment.stats.verdict,'within');
});
test('Try all three box orientations and respect dimensions exceeding the turn limit',()=>{
  const options=orientations({width:600,depth:1000,height:450,profile:'standard'});
  assert.deepEqual(options.filter(x=>x.status==='within').map(x=>x.box.height),[1000]);
  assert.equal(orientations({width:500,depth:1000,height:13500,profile:'starship'}).length,1);
});

test('Starship V3 stays a lower design bound in the calculator and exported data',()=>{
  const plan={...defaults,unit:100001,units:1,hardware:0};
  const {f,stats}=resolve(plan);
  assert.equal(f.kg,100000);
  assert.equal(f.bound,'minimum');
  assert.equal(stats.verdict,'threshold');
  assert.equal(stats.flights,undefined);
  assert.match(reportCSV(plan),/"At least · Design target","100000".*"threshold"/);
  assert.equal(recommend(plan),undefined);
});
test('Mass suggestions favour fewer launches then the smallest operational published option',()=>{
  const small={...defaults,unit:85,units:1,hardware:0};
  assert.equal(recommend(small).m.id,'electron');
  assert.equal(recommend(defaults).m.id,'lvm3');
  assert.notEqual(recommend({...small,hardware:240}).m.id,'electron');
});
