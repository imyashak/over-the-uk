import {chromium,firefox,webkit} from 'playwright';
import {listen} from './serve.js';
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import {AxeBuilder} from '@axe-core/playwright';
const engine=process.env.BROWSER||'chromium';
const browser=await ({chromium,firefox,webkit})[engine].launch({headless:true,executablePath:(engine==='chromium'&&process.env.CHROME_PATH)||undefined});
const server=await listen();
const origin='http://127.0.0.1:'+server.address().port;
const errors=[],axeFindings=[];
const shots=process.env.QA_DIR||'qa';
const quick=!!process.env.QUICK,light=process.env.THEME==='light';
await fs.mkdir(shots,{recursive:true});
const views=quick?[[1440,900],[390,844]]:[[1440,900],[1024,768],[820,1180],[768,1024],[390,844],[320,740]];
const routes={blackarrow:'/stories/#black-arrow',tonight:'/#tonight',starfit:'/tools/?vehicle=starship#fit',home:'/',globe:'/#globe',archive:'/archive/',map:'/stories/',capacity:'/tools/',cost:'/tools/#cost',starship:'/archive/?vehicle=starship',lineup:'/archive/?compare=electron,starship,falcon-9&select=starship',factories:'/stories/#factories',ports:'/stories/#future',history:'/stories/#history',trends:'/stories/#costs',fit:'/tools/#fit',orbit:'/tools/#orbit',missions:'/archive/?tab=missions',launchmap:'/archive/?tab=missions&view=map',satellite:'/archive/?sat=43619',launch:'/archive/?mission=c42',profile:'/archive/?vehicle=black-arrow',site:'/archive/?site=cornwall',agency:'/archive/?provider=spacex',sites:'/archive/?tab=sites',satellites:'/archive/?tab=satellites',vehicles:'/archive/?tab=vehicles',about:'/about/'};
function watch(page){
 page.setDefaultTimeout(10500);
 page.on('pageerror',e=>errors.push([page.url(),e.message]));
 page.on('response',r=>{if(r.status()>=400&&!r.url().includes('missing-test'))errors.push([page.url(),'HTTP '+r.status()+' '+r.url()])});
 page.on('console',e=>{if(e.type()==='error'&&!e.text().includes('404'))errors.push([page.url(),e.text().slice(0,225)])});
}
async function assess(page,key,width){
  await page.evaluate(()=>document.fonts.ready);
  const state=await page.evaluate(()=>{
    const issues=[];
    if(!document.title.includes('Orbit Watch'))issues.push(['Incorrect page title',document.title]);
    const brands=[...document.querySelectorAll('.brand')];
    const identity=brands.map(link=>{
      const svg=link.querySelector('svg'),css=getComputedStyle(link);
      const colours=[getComputedStyle(svg.querySelector('g path')).stroke,getComputedStyle(svg.querySelector('g circle')).fill];
      if(link.pathname!=='/'||link.getAttribute('aria-label')!=='Orbit Watch home'||colours[0]===colours[1]||colours.includes('none'))
        issues.push(['Invalid home link or logo contrast',colours]);
      return [css.fontSize,css.fontWeight,getComputedStyle(svg).width,...colours].join('|');
    });
    if(identity.length!==2||identity[0]!==identity[1])issues.push(['Header and footer logo mismatch',identity]);
    // Verify the actual loaded family, including labels, controls and chapter titles.
    const faces=[...document.fonts].filter(face=>face.status==='loaded');
    if(!faces.some(face=>face.family==='Manrope'))issues.push(['Manrope did not load']);
    const headline='main h1:not(.tool-nav h1),.geo-heading h2,.ba-intro h2,.space-stories .st-lead h2,.space-tools .tool-entry h2,#pc-title';
    for(const el of document.querySelectorAll('header a,main :is(h1,h2,h3,p,label,button,input,select),footer a')){
      if(!el.offsetWidth)continue;
      const style=getComputedStyle(el),size=parseFloat(style.fontSize);
      if(style.fontFamily.split(',')[0]!=='Manrope')issues.push(['Wrong font',el.tagName,style.fontFamily]);
      if(!el.matches(headline))continue;
      const tracking=parseFloat(style.letterSpacing)/size,leading=parseFloat(style.lineHeight)/size;
      if(style.fontWeight!=='650'||!(Math.abs(tracking+.063)<.001)||!(Math.abs(leading-(innerWidth<=630?1.06:1.1))<.001))
        issues.push(['Heading differs from Flyover',el.textContent.slice(0,35),style.fontWeight,tracking,leading]);
    }
    for(const el of document.querySelectorAll('main button,main input,main select,main h1,main h2,main a,header button,header a')){
      if(el.closest('[hidden]')||el.offsetWidth===0)continue;
      const r=el.getBoundingClientRect();
      if(r.left< -1||r.right>innerWidth+1)issues.push([el.textContent.slice(0,35),Math.round(r.left),Math.round(r.right)]);
    }
    return {issues,over:document.documentElement.scrollWidth-innerWidth,title:document.querySelector('h1')?.textContent.slice(0,25)};
  });
  if(state.over>1||state.issues.length||!state.title)errors.push([key,width,state]);
  if(!quick&&engine==='chromium'&&(width===1440||width===390)){
    const a=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze();
    for(const issue of a.violations)axeFindings.push({width,key,rule:issue.id,impact:issue.impact,nodes:issue.nodes.slice(0,6).map(n=>n.target.join(',')+' '+n.failureSummary.slice(0,185))});
  }
}
try{
for(const [width,height] of (process.env.JOURNEYS_ONLY||process.env.CONTROLS_ONLY?[]:views)){
 const context=await browser.newContext({viewport:{width,height},reducedMotion:'reduce',locale:'en-GB',timezoneId:'America/Los_Angeles',hasTouch:width<500});
 if(light)await context.addInitScript(()=>localStorage.setItem('otuk-theme','light'));
 const page=await context.newPage();watch(page);
 for(const [key,path] of Object.entries(routes)){
  if(quick&&width===390&&!['blackarrow','tonight','home','globe','archive','map','capacity','lineup','starship','cost','fit','satellite','ports','history','launchmap'].includes(key))continue;
  await page.goto(origin+path);
  if(key==='archive')await page.waitForSelector('[data-rocket]');
  if(key==='tonight')await page.waitForSelector('#night-body:visible, #night-empty:visible');
  if(key==='home'||key==='globe'){
    await page.locator('#timeline.on').waitFor({state:'attached'});
    if(key==='globe'){await page.locator('#world.ready').waitFor({state:'attached'});await page.waitForSelector('[data-cat]',{state:'attached'})}
  }
  await page.waitForSelector('#site-theme');
  assert.equal(await page.locator('html').getAttribute('data-theme'),light?'light':'dark');
  if(key==='globe')assert.equal(await page.locator('#globe-theme').getAttribute('aria-pressed'),String(light));
  await assess(page,key,width);
  if(key==='globe'&&width<=780){
    await page.locator('#globe-theme').click();
    await page.locator('#menu-toggle').click();
    const menu=await page.locator('#navigation').boundingBox();
    assert.deepEqual(menu,{x:0,y:66,width,height:height-66},'Menu must cover the entire page below the header');
    assert.equal(await page.locator('#navigation a:visible').count(),7);
    assert.ok(await page.locator('main').evaluate(el=>el.inert));
    await page.keyboard.press('Escape');
    assert.equal(await page.locator('#navigation').isVisible(),false);
    assert.ok(await page.locator('#menu-toggle').evaluate(el=>el===document.activeElement));
    await page.locator('#globe-theme').click();
    await page.evaluate(()=>document.querySelector('#globe').scrollIntoView());
  }
  if(quick||[320,390,1440].includes(width)||['home','globe','archive','map','cost'].includes(key))await page.screenshot({path:shots+'/'+key+'-'+width+'.png',fullPage:!['home','globe'].includes(key)});
 }
 console.log('Checked',width,'px',errors.length,'issues');await context.close();
}
if(!quick){
  if(!light&&!process.env.CONTROLS_ONLY){const {journeys}=await import('./journeys.js');await journeys({browser,watch,origin,shots})}
  const {controls}=await import('./controls.js');await controls({browser,watch,origin,shots,light});
  const {themes}=await import('./themes.js');await themes({browser,watch,origin});
}
}finally{
  await fs.writeFile(shots+'/a11y.json',JSON.stringify(axeFindings,null,2));
  console.log('Accessibility flags',axeFindings.length);
  console.log('Errors',JSON.stringify(errors).slice(0,2400));await browser.close();server.close();
}
assert.deepEqual(errors,[]);
assert.deepEqual(axeFindings.filter(o=>['serious','critical'].includes(o.impact)),[]);
