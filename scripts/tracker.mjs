import {chromium,webkit,firefox} from 'playwright';
import {AxeBuilder} from '@axe-core/playwright';
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
import {listen} from './serve.js';
import {bundled} from '../src/feeds.js';
const name=process.env.BROWSER||'chromium';
const out=(process.env.QA_DIR||'qa')+'/'+name;
await mkdir(out,{recursive:true});
const browser=await ({chromium,webkit,firefox})[name].launch({executablePath:name==='chromium'?process.env.CHROME_PATH:undefined});
const server=process.env.TEST_URL?null:await listen();
const host=process.env.TEST_URL||'http://127.0.0.1:'+server.address().port;
const errors=[];
try{
 for(const [width,height] of [[1440,900],[390,844],[768,1024],[320,740]]){
  const ctx=await browser.newContext({viewport:{width,height},locale:'en-GB',reducedMotion:'reduce',hasTouch:width<500});
  const p=await ctx.newPage();
  p.setDefaultTimeout(22000);
  // Keep local calendar tests valid after the bundled file ages into replay.
  // Real hosts keep their own clock and feed.
  if(server){
    const when=Date.parse(bundled)+3600000;
    await p.clock.setFixedTime(when);
    await p.route('**/assets/compute-*.js',async route=>{
      const response=await route.fetch();
      await route.fulfill({response,body:'Date.now=()=>'+when+';\n'+await response.text()});
    });
  }
  const get=s=>p.locator(s).first(),click=s=>get(s).click();
  const shot=async(label)=>{
   await p.evaluate(()=>document.fonts.ready);
   assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),label+' overflow '+width);
   await p.screenshot({path:out+'/'+label+'-'+width+'.png'});
   if(name==='chromium'&&[1440,390].includes(width)){
    const a=await new AxeBuilder({page:p}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze();
    for(const x of a.violations)errors.push([label,width,x.id,x.nodes.map(n=>n.target+' '+n.failureSummary).slice(0,2)]);
   }
  };
  p.on('pageerror',e=>errors.push([width,e.message]));
  p.on('response',r=>{if(r.status()>=400)errors.push([width,r.status(),r.url()])});
  await p.goto(host+'/');
  await p.waitForSelector('#timeline.on');
  await shot('Flyover');
  if(width===1440){
   await click('#more-times');
   const save=p.waitForEvent('download');await click('[data-save]');
   assert.match((await save).suggestedFilename(),/pass-25544-london.ics/);
   await click('[data-show]');await click('#play');await click('#play');
   await get('#scrubber').fill('740');assert.equal(await get('#scrubber').inputValue(),'740');
  }
  await click('.hero a[href="#globe"]');
  await p.waitForSelector('#world.ready');await p.waitForSelector('[data-cat]',{state:'attached'});
  await p.waitForTimeout(250);
  const theme=get('#globe-theme');
  assert.equal(await theme.getAttribute('aria-pressed'),'false');
  await shot('Globe');
  await theme.focus();await p.keyboard.press('Enter');
  assert.equal(await theme.getAttribute('aria-pressed'),'true');
  await p.waitForTimeout(200);await shot('Light');
  await click('[data-area="above"]');await click('[data-speed="60"]');
  await click('[data-zoom="in"]');await click('[data-zoom="home"]');
  await click('#globe-theme');assert.equal(await get('[data-speed="60"]').getAttribute('aria-pressed'),'true');
  assert.equal(await get('[data-area="above"]').getAttribute('aria-pressed'),'true');
  await click('#globe-theme');await click('[data-speed="1"]');await click('[data-area="all"]');
  await get('#world-city').selectOption('belfast');
  await click('#filter-btn');await get('#uk-link').selectOption('built');await shot('Filters');await click('#apply');
  await get('#search-sat').fill('43619');await click('[data-cat="43619"]');
  if(width<=850)await click('#panel-selection');
  await p.waitForSelector('#next-prediction');await shot('Details');
  await p.reload();if(width<=850)await click('#panel-selection');await p.waitForSelector('#selected #copy-link');
  assert.equal(await theme.getAttribute('aria-pressed'),'true');
  assert.equal(await get('#place').inputValue(),'belfast');
  assert.match(await get('#selected').textContent(),/novasar/i);
  await click('#back-list');await click('#globe-theme');
  await p.goto(host+'/about/');await shot('Guide');
  console.log(name,width,'passed');await ctx.close();
 }
}finally{await browser.close();server?.close()}
assert.deepEqual(errors,[]);
