import {test} from 'node:test';
import assert from 'node:assert/strict';
import {regions,mapView} from '../src/flight-map.js';
import {missions,agencies,filtered} from '../src/archive-model.js';
const params=(extra={})=>new URLSearchParams({tab:'missions',view:'map',...extra});
test('Every flight appears at a single site inside the projection',()=>{
  const all=regions(params());
  assert.equal(all.length,9);
  assert.equal(all.reduce((sum,p)=>sum+p.count,0),missions.length);
  for(const {x,y} of all)assert.ok(x>0&&x<1&&y>0&&y<1);
  assert.deepEqual(regions(params({kind:'uk'})).map(v=>v.id).sort(),['langanes','woomera']);
  assert.deepEqual(regions(params({kind:'domestic'})).map(v=>v.id),['cornwall']);
  assert.equal(regions(params({kind:'oneweb'})).length,6);
});
test('Map, search and provider counts reconcile. Site filters retain alternative sites',()=>{
  for(const {id} of agencies){
    const q=params({by:id});
    const places=regions(q);
    assert.equal(places.reduce((a,p)=>a+p.count,0),filtered('missions',q).length);
    for(const {id:site,count} of places){
      q.set('where',site);assert.equal(filtered('missions',q).length,count);
      assert.deepEqual(regions(q),places);assert.match(mapView(q),/aria-current="location"/);
    }
  }
  assert.equal(mapView(params({q:'no such mission'})),'');
});
