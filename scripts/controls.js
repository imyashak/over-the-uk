import assert from 'node:assert/strict';

// Native pointer drags with animation enabled. Filling an input alone cannot
// catch a timer racing the pointer or a handle that jumps during a resize.
export async function controls({browser,watch,origin,shots,light}){
 const ctx=await browser.newContext({viewport:{width:521,height:754},reducedMotion:'no-preference'});
 if(light)await ctx.addInitScript(()=>localStorage.setItem('otuk-theme','light'));
 const p=await ctx.newPage();watch(p);
 const el=q=>p.locator(q).first(),value=async q=>Number(await el(q).inputValue());
 const go=async path=>{await p.goto(origin+path);await p.evaluate(()=>document.fonts.ready)};
 async function drag(q,to,handle=20){
   const input=el(q);
   const r=await input.boundingBox();
   const frac=await input.evaluate(n=>(n.valueAsNumber-n.min)/(n.max-n.min));
   const x=f=>r.x+handle/2+(r.width-handle)*f,y=r.y+r.height/2;
   await p.mouse.move(x(frac),y);await p.mouse.down();
   await p.mouse.move(x(to),y,{steps:9});
   const held=await value(q);
   await p.waitForTimeout(130);
   assert.equal(await value(q),held,q+' must hold the frame during a drag');
   await p.mouse.up();
   return held;
 }
 async function advance(q,prev){
   await p.waitForFunction(([q,n])=>document.querySelector(q).valueAsNumber>n,[q,prev],{timeout:3500});
 }
 try{
   await go('/#globe');await el('#world.ready').waitFor();
   await el('#globe-theme').click();await el('#menu-toggle').click();
   assert.equal((await el('#navigation').boundingBox()).width,521);
   await p.setViewportSize({width:781,height:754});
   await p.waitForFunction(()=>!document.querySelector('main').inert);
   assert.equal(await el('#menu-toggle').isVisible(),false);
   await p.setViewportSize({width:521,height:754});
   await go('/');
   // Keep the replay and globe in the same type system as Flyover, with the date in the introduction.

   const type=selector=>el(selector).evaluate(n=>{
     const s=getComputedStyle(n);
     return [s.fontFamily,s.fontWeight,s.letterSpacing,s.fontSize,s.lineHeight];
   });
   const hero=await type('.hero h1');
   const globe=await type('.geo-heading h2');
   await go('/stories/#black-arrow');
   assert.equal(await el('.ba-intro h1').textContent(),'How Britain launched its own satellite');
   assert.equal(await el('.ba-intro p time').getAttribute('datetime'),'1971-10-28');
   assert.deepEqual(await type('.ba-intro h1'),globe);
   assert.deepEqual(globe.slice(0,2),hero.slice(0,2));
   await el('.ba-screen').evaluate(n=>n.scrollIntoView({block:'center'}));
   const startY=(await el('.ba-window').boundingBox()).y;
   for(let i=0;i<6;i++){
     await el('[data-scene="'+i+'"]').click();
     assert.equal(await value('#ba-seek'),i*200);
     assert.ok(Math.abs((await el('.ba-window').boundingBox()).y-startY)<2,'Chapter changes must leave the scene in place');
     assert.equal(await el('[data-scene="'+i+'"]').getAttribute('aria-pressed'),'true');
   }
   await el('#ba-play').click();await advance('#ba-seek',0);
   const held=await drag('#ba-seek',.6);
   assert.ok(Math.abs(held-600)<8);await advance('#ba-seek',held);
   await el('#ba-play').click();await drag('#ba-seek',.8);
   assert.match(await el('#ba-name').innerText(),/third stage/);
   assert.match(await el('#ba-play').innerText(),/Resume/);
   await el('#ba-seek').press('Home');assert.equal(await value('#ba-seek'),0);
   await go('/tools/?units=59&orbit=leo&vehicle=electron#capacity');
   assert.equal(await el('#pc-controls [data-reading]').innerText(),'59 payloads');
   await el('#pc-units').fill('450');
   await el('#pc-range').evaluate(n=>n.scrollIntoView({block:'center'}));
   const units=await drag('#pc-range',.42);
   assert.equal(await el('#pc-range').getAttribute('max'),'500');
   assert.equal(await value('#pc-units'),units);
   assert.ok(Math.abs(units-210)<4);
   assert.equal(Number(new URL(p.url()).searchParams.get('units')),units);
   await go('/tools/#fit');
   await el('#tt-height').fill('6100');
   const height='[data-range="height"]';
   await el(height).evaluate(n=>n.scrollIntoView({block:'center'}));
   const h=await drag(height,.58);
   assert.equal(await el(height).getAttribute('max'),'6100');
   assert.ok(Math.abs(h-3538)<30);assert.equal(await value('#tt-height'),h);
   await el(height).press('ArrowLeft');assert.equal(await value('#tt-height'),h-1);
   await go('/tools/?vehicle=starship#capacity');
   await el('.pc-launch').evaluate(n=>n.scrollIntoView({block:'center'}));
   await el('#pc-play').click();await advance('#pc-seek',0);
   await el('#pc-play').click();assert.match(await el('#pc-play').innerText(),/Resume/);
   await drag('#pc-seek',.91);
   assert.ok(await el('#pc-particles i').evaluate(n=>Number(getComputedStyle(n).opacity)>.8));
   assert.equal(await el('#pc-flight').evaluate(n=>Number(getComputedStyle(n).opacity)),0);
   await drag('#pc-seek',.14);
   assert.equal(await el('#pc-particles i').evaluate(n=>Number(getComputedStyle(n).opacity)),0);
   await el('#pc-play').click();await advance('#pc-seek',180);
   await go('/stories/');
   await el('.st-replay').evaluate(n=>n.scrollIntoView({block:'center'}));
   await el('#st-pace').selectOption('2000');
   await el('#st-play').click();
   await p.waitForFunction(()=>parseFloat(document.querySelector('.st-player').style.getPropertyValue('--phase'))>.05);
   const flight=await drag('#st-scrub',.55);
   assert.equal(flight,12);await advance('#st-scrub',flight);
   await el('#st-play').click();
   await el('#st-scrub').press('End');assert.equal(await value('#st-scrub'),21);
   await el('#st-reset').click();assert.equal(await value('#st-scrub'),1);
   console.log('Open menu, real pointer drags, player pause/resume, keyboard and stable scales passed');
 }catch(e){
   await p.screenshot({path:shots+'/controls-failure.png'});throw e;
 }finally{await ctx.close()}
}
