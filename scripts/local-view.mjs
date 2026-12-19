import {chromium,webkit} from 'playwright';
import {AxeBuilder} from '@axe-core/playwright';
import assert from 'node:assert/strict';
import {listen} from './serve.js';
import {mkdir} from 'node:fs/promises';
import {bundled} from '../src/feeds.js';

const name=process.env.BROWSER||'chromium',assets='qa/nearby-'+name;
const server=await listen(),host='http://127.0.0.1:'+server.address().port;
const b=await ({chromium,webkit})[name].launch({executablePath:name==='chromium'?process.env.CHROME_PATH:undefined});
const issues=[];
await mkdir(assets,{recursive:true});
try{
for(const [width,height] of [[1440,900],[390,844],[320,740],[820,1024]]){
  const allowed=width!==320;
  const context=await b.newContext({viewport:{width,height},locale:'en-GB',hasTouch:width<500,
    reducedMotion:width===390?'no-preference':'reduce',
    geolocation:{latitude:51.482584,longitude:-0.006932,accuracy:50},permissions:allowed?['geolocation']:[]});
  const p=await context.newPage(),get=s=>p.locator(s).first(),click=s=>get(s).click();
  const requests=[];
  p.setDefaultTimeout(14000);
  p.on('request',r=>requests.push(r.url()));
  p.on('pageerror',e=>{issues.push(e.message);console.log(e.message)});
  if(!allowed)await p.addInitScript(()=>Object.defineProperty(navigator,'geolocation',{value:{getCurrentPosition(ok,no){no({code:1})}}}));
  const t=Date.parse(bundled)+3600000;
  await p.clock.setFixedTime(t);
  await p.route('**/assets/compute-*.js',async route=>{
    const response=await route.fetch();
    await route.fulfill({response,body:'Date.now=()=>'+t+';\n'+await response.text()});
  });
  const shot=async label=>{
    await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(420);
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
    await p.evaluate(()=>document.getElementById('globe').scrollIntoView());
    await p.screenshot({path:assets+'/'+label+'-'+width+'.png'});
    if(name==='chromium'&&[1440,390].includes(width)){
      const a=await new AxeBuilder({page:p}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze();
      for(const v of a.violations)issues.push([label,width,v.id,v.nodes.map(x=>x.target+' '+x.failureSummary).slice(0,1)]);
    }
  };
  await p.goto(host+'/?city=belfast&sat=54128#globe');
  await p.waitForSelector('#world.ready');await p.waitForSelector('#next-prediction',{state:'attached'});
  assert.ok(!requests.some(s=>s.includes('uk-map.json')));
  await click('[data-speed="0"]');
  const loaded=p.waitForResponse(r=>r.url().endsWith('uk-map.json'));
  if(width===820)await get('.objects').press('Home');else await click('[data-zoom=home]');
  assert.equal((await loaded).status(),200);
  await p.waitForFunction(()=>!document.getElementById('local-status').innerText.includes('Finding'));
  await p.waitForSelector('#measurements dd',{state:'attached'});
  const waitForPass=()=>p.waitForFunction(()=>document.getElementById('pass-clock').textContent.length>0);
  await waitForPass();
  const status=await get('#local-status').textContent();
  console.log(width,status,await get('#local-hint').textContent());
  assert.match(await get('#pass-name').textContent(),/ONEWEB-0510/);
  assert.match(await get('#pass-kind').textContent(),/Paused/);
  assert.match(await get('#pass-when').textContent(),/\d{2}:\d{2}:\d{2} UK/);
  assert.match(await get('#pass-look').textContent(),/° up/);
  await shot('selected');
  assert.match(status,allowed?/device location/:/Belfast/);
  assert.equal(await get('#world-city').inputValue(),allowed?'device':'belfast');
  assert.equal(await get('#place').inputValue(),'belfast');
  assert.match(await get('#local-points').getAttribute('aria-label'),/24 km/);
  await click('#nearer');assert.match(await get('#local-points').getAttribute('aria-label'),/12 km/);
  await click('#farther');
  const clearSelected=async()=>click(width<=850?'#panel-reset':'#back-list');
  await clearSelected();
  if(await get('[data-area=above]').isVisible())await click('[data-area=above]');
  else await click('#panel-toggle');
  await p.waitForSelector('[data-cat]',{state:'attached'});
  await waitForPass();
  assert.match(await get('#pass-kind').textContent(),/Possible sighting/);
  assert.match(await get('#local-hint').textContent(),/Sunlit/);
  assert.equal(await get('#farther').getAttribute('aria-label'),'Zoom out to globe');
  await shot('area');
  if(width<=850&&!await get('#targets [data-cat]').isVisible())await click('#panel-toggle');
  await click('#targets [data-cat]');
  await p.waitForSelector('#measurements dd',{state:'attached'});
  await waitForPass();
  assert.match(await get('#pass-look').textContent(),/° up/);
  await shot('bearing');
  await clearSelected();
  await waitForPass();
  await click('#globe-theme');await shot('light');
  // Set the clock just before a real window, then move through it.
  const start=Date.parse(await get('#pass-when').getAttribute('datetime'));
  if(start>t+20000){
    await p.clock.setFixedTime(start-10500);
    await click('[data-speed="1"]');
    await p.waitForFunction(()=>/In 1[01]s/.test(document.getElementById('pass-clock').textContent));
    await p.clock.setFixedTime(start+2500);
    await p.waitForFunction(()=>/left/.test(document.getElementById('pass-clock').textContent));
    await shot('passing');
    await click('[data-speed="60"]');
    await p.waitForFunction(()=>document.getElementById('pass-kind').textContent.includes('Simulation'));
    await p.clock.setFixedTime(t);
    await click('[data-speed="1"]');
  }
  await click('#farther');
  assert.ok(await get('#local-view').isHidden());
  assert.ok(await get('.objects').isVisible());
  await click('[data-zoom=home]');
  await p.waitForFunction(()=>!document.getElementById('local-status').innerText.includes('Finding'));
  await get('#world-city').selectOption('edinburgh');
  await p.waitForFunction(()=>document.getElementById('counts').innerText.includes('Edinburgh'));
  assert.match(await get('#local-status').textContent(),/Edinburgh/);
  assert.equal(await get('#world-city [value=device]').count(),0);
  if(width===1440){
    await get('#local-points').focus();
    await get('#local-points').hover();
    await p.mouse.wheel(0,100);
  }else if(width===390){
    await get('#local-points').evaluate(el=>{
      for(const [type,x] of [['touchstart',210],['touchmove',150]]){
        const e=new Event(type,{cancelable:true,bubbles:true});
        Object.defineProperty(e,'touches',{value:[{clientX:50,clientY:130},{clientX:x,clientY:130}]});
        el.dispatchEvent(e);
      }
    });
  }else await get('#local-points').press('-');
  await get('#local-view').waitFor({state:'hidden'});
  await p.evaluate(()=>Object.defineProperty(navigator,'geolocation',{configurable:true,value:{getCurrentPosition(ok){window.delayedFix=ok}}})).catch(()=>{});
  if(allowed){
    await click('[data-zoom=home]');await get('#world-city').selectOption('cardiff');
    await p.evaluate(()=>window.delayedFix({coords:{latitude:50,longitude:-1}}));
    assert.equal(await get('#world-city').inputValue(),'cardiff');
    await click('#locate-again');
    await p.evaluate(()=>window.delayedFix({coords:{latitude:40.712819,longitude:-74.005912}}));
    await waitForPass();
    assert.match(await get('#local-status').textContent(),/directions only/);
    assert.ok(await get('#nearer').isDisabled());
    assert.match(await get('#pass-look').textContent(),/° up/);
    await get('#local-points').press('Escape');assert.ok(await get('#local-view').isHidden());
  }
  const persisted=await p.evaluate(()=>JSON.stringify(localStorage)+JSON.stringify(sessionStorage)+location.href);
  assert.doesNotMatch(requests.join(' ')+persisted,/51\.48258|0\.00693|40\.71281|74\.00591/);
  assert.equal(requests.filter(s=>s.includes('uk-map.json')).length,1);
  if(width===390){
    const stale=t+4*86400000;
    await p.clock.setFixedTime(stale);
    await p.unroute('**/assets/compute-*.js');
    await p.route('**/assets/compute-*.js',async route=>{
      const response=await route.fetch();
      await route.fulfill({response,body:'Date.now=()=>'+stale+';\n'+await response.text()});
    });
    await p.goto(host+'/?city=london#globe');
    await p.waitForSelector('#world.ready');
    await click('[data-zoom=home]');
    await waitForPass();
    assert.match(await get('#pass-kind').textContent(),/Replay/);
  }
  await context.close();
}
}finally{await b.close();server.close()}
assert.deepEqual(issues,[]);
console.log('Local zoom and countdown checks passed',name);
