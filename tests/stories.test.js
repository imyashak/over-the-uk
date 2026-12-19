import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {flights,sites,topics,costs,extent,position,readRoute,annual} from '../src/stories-model.js';
import {milestones,spaceports,sources} from '../src/stories-content.js';
import {campaign, strands, stepFor, firstAt} from '../src/stories-campaign.js';
import {html} from '../src/stories.js';
import {find} from '../src/archive-model.js';
import snapshot from '../content/snapshot.json' with {type:'json'};

test('Story batches reproduce the checked flight manifest and link to real records',()=>{
  assert.equal(flights.length,21);
  assert.deepEqual(flights,snapshot.oneweb_batches.map(b=>({
    id:b.international_launch_id,date:b.date_satcat,code:b.site_code,count:b.assigned_payloads
  })));
  for (const [i,f] of flights.entries()){
    const mission=find('mission',f.id);
    assert.equal(mission.date,f.date);
    assert.equal(mission.ids.length,f.count);
    const site=sites.find(s=>s.code===f.code);
    assert.equal(site.agency,snapshot.oneweb_batches[i].launch_agency);
    assert.equal(site.vehicle,snapshot.oneweb_batches[i].vehicle_family);
  }
  assert.equal(sites.reduce((n,s)=>n+s.count,0),688);
  assert.equal(new Set(sites.flatMap(s=>s.records.map(f=>f.id))).size,21);
  assert.equal(find('sat',5580).name,'PROSPERO (BLACK ARROW)');
  assert.equal(find('mission','cornwall').ids.length,0);
});

test('All story topics and six shareable sites are resolvable, including invalid input fallback',()=>{
  for(const key of Object.keys(topics)){
    assert.ok(html.includes('id="'+key+'"'));
    assert.deepEqual(readRoute('#'+key),{topic:key,site:0});
  }
  sites.forEach((s,i)=>assert.deepEqual(readRoute('#map/'+s.key),{topic:'map',site:i}));
  for (const hash of ['','#bad','#map/%','#map/<svg>','#constructor','#toString','#map/__proto__']){
    assert.deepEqual(readRoute(hash),{topic:'map',site:0});
  }
});

test('The static edition keeps accurate references, metric labels and dates',()=>{
  const ids=[...html.matchAll(/\sid="([^"]+)"/g)].map(m=>m[1]);
  assert.equal(new Set(ids).size,ids.length);
  for(const [,href] of Object.values(sources)){
    assert.equal(new URL(href).protocol,'https:');
    assert.ok(html.includes('href="'+href+'"'),href);
  }
  assert.ok(milestones.every(([year],i)=>!i||milestones[i-1][0]<year));
  assert.equal(Math.round(costs[0].shuttle/costs[0].falcon),20);
  assert.equal(Math.round(costs[1].shuttle/costs[1].falcon),4);
  assert.ok(html.includes('688 satellites'));
  assert.ok(!/undefined|NaN|\[object Object\]/.test(html));
});

test('Atlas controls project into the same frame as their original coastline maps',()=>{
  for (const [frame,locations] of [['world',sites],['britain',spaceports]]){
    const box=extent[frame];
    const svg=readFileSync(new URL('../public/art/stories/'+frame+'.svg',import.meta.url),'utf8');
    assert.ok(svg.includes('viewBox="0 0 '+box.w+' '+box.h+'"'));
    assert.deepEqual(position([box.west,box.north],box),[0,0]);
    assert.deepEqual(position([box.east,box.south],box),[1,1]);
    for(const {location} of locations){
      assert.ok(position(location,box).every(n=>n>0&&n<1));
    }
  }
});

test('CelesTrak series uses complete years and the same source as the archive',()=>{
  assert.equal(snapshot.sha256.satcat,'3f11019be07fb3637d464c4610006c373c6f5fe1f4df3537e738a15700f70ca2');
  const [,last,starlink]=annual.at(-1);
  assert.equal(Math.round(starlink/last*100),71);
  assert.ok((last-starlink)/annual[0][1]>7);
  assert.equal(annual.length,11);
  annual.forEach(([year,n,s],i)=>{
    assert.equal(year,2015+i);
    assert.ok(n>=s&&n<=4495);
  });
});

test('OneWeb replay steps preserve order, individual flights and cumulative launches',()=>{
  assert.equal(campaign.length,21);
  let count=0;
  for(const [i,step] of campaign.entries()){
    assert.equal(step.flight,flights[i]);
    assert.equal(step.index,i);
    if(i)assert.ok(step.flight.date>campaign[i-1].flight.date);
    count+=step.flight.count;
    assert.equal(step.launched,count);
    const route=readRoute(step.hash);
    assert.equal(route.topic,'map');
    assert.equal(route.site,step.place);
    assert.equal(stepFor(step.hash,route.site),step);
    assert.equal(step.site,sites[step.place]);
    assert.equal(Boolean(step.link),i>0&&step.place!==campaign[i-1].place);
  }
  assert.equal(count,688);
  assert.equal(campaign.at(-1).hash,'#map/vandenberg/2026-278');
  for(const [place,site] of sites.entries()){
    const first=firstAt(place);
    assert.equal(first.flight,site.records[0]);
    assert.equal(first.hash,'#map/'+site.key);
    assert.equal(stepFor(first.hash+'/bad',place),first);
  }
});

test('Five lines connect the distinct site pairs and skip repeated launches at the same site',()=>{
  assert.equal(strands.length,5);
  for(const {link,index} of campaign){
    if(!link)continue;
    const links=strands.filter(s=>s.link.key===link.key);
    assert.equal(links.length,1);
    assert.ok(links[0].index<=index);
    const numbers=link.d.match(/-?[\d.]+/g).map(Number);
    assert.equal(numbers.length,6);
    for(const [event,offset] of [[campaign[index-1],0],[campaign[index],4]]){
      const [x,y]=position(event.site.location,extent.world);
      assert.ok(Math.abs(numbers[offset]-x*extent.world.w)<.01);
      assert.ok(Math.abs(numbers[offset+1]-y*extent.world.h)<.01);
    }
  }
});

test('Static stories expose a labelled, keyboard-friendly replay with a working first flight',()=>{
  for(const id of ['st-play','st-scrub','st-reset','st-flight'])assert.ok(html.includes('id="'+id+'"'));
  assert.match(html,/type="range" min="1" max="21" step="1" value="1" id="st-scrub"/);
  assert.match(html,/aria-valuetext="Flight 1 of 21, 27 Feb 2019, Kourou, 6 satellites, 6 launched so far"/);
  assert.match(html,/id="st-flight" [^>]+href="\/archive\/\?mission=2019-010"/);
  assert.ok(html.includes('href="/tools/#capacity"'));
  assert.equal((html.match(/class="st-unit" data-flying="true"/g)||[]).length,40);
  assert.equal((html.match(/class="st-starlink"/g)||[]).length,annual.length);
});
