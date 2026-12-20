import {chromium,webkit} from 'playwright';
import assert from 'node:assert/strict';
import {readFile,mkdir} from 'node:fs/promises';
import {listen} from './serve.js';
import {bundled} from '../src/feeds.js';

const name=process.env.BROWSER||'chromium';
const server=await listen(),host='http://127.0.0.1:'+server.address().port;
const browser=await ({chromium,webkit})[name].launch({executablePath:name==='chromium'?process.env.CHROME_PATH:undefined});
const dir='qa/phone-'+name;
await mkdir(dir,{recursive:true});
const errors=[];
try{
 // Safari's short and tall viewports, including two simultaneous windows.
 // https://webkit.org/blog/18486/
 const duo=[[382,580],[382,618],[594,368],[594,406],[669,867],[669,902],[951,585],[951,620],[385,571],[385,609]];
 const sizes=[[390,844],...duo,[320,568],[430,932],[768,1024]];
 const ctx=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,locale:'en-GB',
   permissions:['geolocation'],geolocation:{latitude:51.482,longitude:-0.01,accuracy:50}});
 const page=await ctx.newPage();
 page.setDefaultTimeout(15000);
 const item=s=>page.locator(s).first(),click=s=>item(s).click(),press=(s,k)=>item(s).press(k);
 // Hit-test at the actual finger position. Locator clicks can force-scroll
 // an animated sheet or a sticky header to the centre of the viewport.
 const tap=async selector=>{
   const el=item(selector);
   await el.waitFor({state:'visible'});
   const r=await el.boundingBox();
   assert.ok(r.y>=0&&r.y+r.height<=page.viewportSize().height,selector+' must be on screen');
   await page.touchscreen.tap(r.x+r.width/2,r.y+r.height/2);
 };
 page.on('pageerror',e=>errors.push(e.message));
 const t=Date.parse(bundled)+3600000;
 await page.clock.setFixedTime(t);
 await page.route('**/assets/compute-*.js',async route=>{
   const response=await route.fetch();
   await route.fulfill({response,body:'Date.now=()=>'+t+';\n'+await response.text()});
 });
 const block=async id=>page.evaluate(id=>document.getElementById(id).scrollIntoView({block:'start',behavior:'instant'}),id);
 const bounds=async(width,height,stage)=>{
   const report=await page.evaluate(()=>{
     const q=sel=>document.querySelector(sel),rect=sel=>q(sel).getBoundingClientRect();
     const nav=rect('.nav').bottom,globe=rect('#globe'),bar=rect('.browser-pane');
     const problems=[];
     if(Math.abs(globe.top-nav)>2)problems.push(['misaligned',globe.top,nav]);
     if(Math.abs(bar.bottom-innerHeight)>34||bar.bottom>innerHeight)problems.push(['bottom controls',bar.bottom,innerHeight]);
     if(document.documentElement.scrollWidth>innerWidth+1)problems.push(['document overflow']);
     const controls=[...document.querySelectorAll('#globe button,#globe input,#globe select')].filter(el=>el.offsetWidth);
     for(const el of controls){
       const b=el.getBoundingClientRect();
       if(b.left< -1||b.right>innerWidth+1||b.top<nav-1||b.bottom>innerHeight+1)problems.push(['clipped',el.id||el.textContent,b.x,b.y]);
       if(b.height<43)problems.push(['small target',el.id,b.height]);
       const top=document.elementFromPoint(b.x+b.width/2,b.y+b.height/2);
       if(!el.contains(top))problems.push(['blocked',el.id||el.textContent,top?.id||top?.tagName]);
     }
     if(q('#world.local')&&rect('#local-terrain').height<150)problems.push(['map too small',rect('#local-terrain').height]);
     return problems;
   });
   if(report.length){console.log(width,height,stage,JSON.stringify(report));errors.push([width,height,stage,report])}
 };
 const shoot=key=>page.screenshot({path:dir+'/'+key+'.png'});
 await page.goto(host+'/');
 await page.waitForSelector('#world.ready');
 await page.waitForSelector('#night-list button');
 await page.evaluate(()=>document.fonts.ready);
 // A scroll close to the next screen should settle below the sticky header.
 if(name==='chromium'){
   await page.mouse.move(170,420);
   const length=await item('#flyover').evaluate(el=>el.offsetHeight);
   await page.mouse.wheel(0,length-50);
   await page.waitForTimeout(850);
   await bounds(390,844,'snap');
   await page.mouse.wheel(0,540);await page.waitForTimeout(650);
   assert.ok((await item('#tonight').boundingBox()).y<500,'The globe must release the page on the next scroll');
   await block('flyover');
 }
 await click('.hero a[href="#globe"]');
 await page.waitForTimeout(350);
 await bounds(390,844,'anchor');
 const dateLabel=new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'short',timeZone:'Europe/London'}).format(Date.parse(bundled));
 assert.ok((await item('#data-state').innerText()).includes(dateLabel));
 await page.setViewportSize({width:594,height:368});await page.waitForTimeout(350);
 await click('[data-area=above]');await tap('#panel-toggle');
 await page.waitForSelector('#targets button[data-cat]');await page.waitForTimeout(300);
 const topResult=await item('#targets button[data-cat]').first().boundingBox(),sheet=await item('#matches').boundingBox();
 assert.ok(topResult.y>=sheet.y&&topResult.y+topResult.height<=sheet.y+sheet.height,'First satellite fully visible on cover screen');
 await tap('#panel-toggle');await click('[data-area=uk]');
 await page.setViewportSize({width:390,height:844});await page.waitForTimeout(350);
 await click('#search-sat');
 await item('#search-sat').fill('ISS');
 await click('[data-cat="25544"]');
 assert.ok(await item('#panel-selection').isVisible());
 await click('#panel-selection');await page.waitForSelector('#next-prediction');
 await press('#panel-selection','Escape');
 assert.ok(await item('#selected').isHidden());
 for(const [width,height] of sizes){
   await page.setViewportSize({width,height});await page.waitForTimeout(275);
   await bounds(width,height,'resize');
   assert.match(await item('#panel-selection').innerText(),/International Space Station/);
   if(duo.some(([w,h])=>w===width&&h===height))await shoot('globe-'+width+'-'+height);
 }
 await click('#panel-reset');
 await click('[data-zoom=home]');
 await page.waitForSelector('#pass-clock');
 for(const [width,height] of sizes){
   await page.setViewportSize({width,height});await page.waitForTimeout(265);
   await bounds(width,height,'local');
   assert.equal(await item('#world-city').inputValue(),'device');
   if(width===594||width===385||width===390)await shoot('map-'+width+'-'+height);
 }
 await click('#farther');await click('[data-area=all]');
 await tap('#filter-btn');await tap('#panel-toggle');
 assert.equal(await item('#filter-btn').getAttribute('aria-expanded'),'false');
 await tap('#filter-btn');await item('#uk-link').selectOption('built');
 await tap('#apply');await page.waitForSelector('#targets [data-cat]');
 await tap('#panel-toggle');
 await page.setViewportSize({width:390,height:844});await page.waitForTimeout(350);
 await bounds(390,844,'after filters');
 await tap('#site-theme');
 await page.waitForTimeout(350);
 assert.equal(await item('html').getAttribute('data-theme'),'light');
 await bounds(390,844,'theme tap');
 await shoot('light');
 await block('tonight');
 assert.ok((await item('.night-note a').boundingBox()).height>=44);
 if(await item('[data-order=bright]').isEnabled())assert.equal(await item('#night-object').innerText(),'ISS');
 assert.ok((await item('#night-start').innerText()).includes((await item('#night-rise').innerText()).split(' · ')[0]));
 await click('[data-order=height]');
 assert.equal(await item('[data-order=height]').getAttribute('aria-pressed'),'true');
 if(await item('[data-order=bright]').isEnabled()){
   await click('[data-order=bright]');
   assert.equal(await item('#night-list .night-good').count(),await item('#night-list button').count());
 }
 await click('[data-order=time]');
 await click('#night-list li:nth-child(2) button');
 assert.equal(await item('#night-object').innerText(),await item('#night-list li:nth-child(2) strong').innerText());
 await click('#night-play');await page.waitForFunction(()=>document.getElementById('night-scrub').valueAsNumber>0);
 await click('#night-play');
 await press('#night-scrub','End');
 assert.equal(await item('#night-scrub').inputValue(),'1000');
 await press('#night-scrub','Home');
 assert.equal(await item('#night-scrub').inputValue(),'0');
 const file=page.waitForEvent('download');
 await click('#night-calendar');
 const ics=await readFile(await (await file).path(),'utf8');
 assert.match(ics,/SUMMARY:.+ pass over Your location/);
 assert.doesNotMatch(ics,/51\.482|-0\.01/);
 const picked=(await item('#night-rise').innerText()).split(' · ')[0];
 await click('#night-track-sat');await page.waitForTimeout(350);
 await bounds(390,844,'from Tonight');
 assert.ok(await item('#panel-selection').isVisible());
 await page.waitForFunction(t=>document.getElementById('world-time').textContent.includes(t),picked);
 assert.ok((await item('#chosen-pass').innerText()).includes(picked));
 assert.ok(!page.url().includes('pass='),'Device pass times stay out of links');
 await click('#panel-selection');
 assert.ok((await item('#next-prediction').innerText()).includes(picked));
 await press('#panel-selection','Escape');
 await click('#chosen-pass');
 await block('tonight');
 await item('#night-city').selectOption('belfast');
 await page.waitForSelector('#night-list button');
 assert.equal(await item('#place').inputValue(),'belfast');
 assert.equal(await item('#world-city').inputValue(),'belfast');
 await block('flyover');
 await page.evaluate(()=>window.scrollBy(0,280));
 await page.waitForTimeout(350);
 assert.ok(await page.evaluate(()=>parseFloat(document.getElementById('flyover').style.getPropertyValue('--drift'))>0));
 await page.emulateMedia({reducedMotion:'reduce'});await page.waitForTimeout(200);
 assert.equal(await page.evaluate(()=>document.getElementById('flyover').style.getPropertyValue('--drift')),'0px');
 for(const source of ['?sat=5580','?vehicle=black-arrow','?mission=prospero']){
   await page.goto(host+'/archive/'+source);
   await click('main a[href="/stories/#black-arrow"]');
   await page.waitForSelector('#ba-play');
   await item('#ba-pace').selectOption('3');
   await click('#ba-play');await page.waitForTimeout(400);
   const caption=await item('#ba-line').boundingBox(),film=await item('.ba-window').boundingBox();
   assert.ok(caption.y+caption.height<=844&&film.y>=0,'Caption and animation visible together');
   await click('.st-nav a[href="#history"]');
   await click('.st-nav a[href="#black-arrow"]');
   assert.doesNotMatch(await item('#ba-play').innerText(),/Pause/);
 }
 console.log('Fold, resize, bottom controls, GPS, Tonight, calendar and story links exercised in',name);
}finally{await browser.close();server.close()}
assert.deepEqual(errors,[]);
