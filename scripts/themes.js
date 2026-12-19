import assert from 'node:assert/strict';

export async function themes({browser,watch,origin}){
 const ctx=await browser.newContext({viewport:{width:390,height:844},hasTouch:true});
 const p=await ctx.newPage();watch(p);
 const theme=p.locator('#site-theme'),html=p.locator('html');
 const check=async light=>{
   await theme.waitFor();
   assert.equal(await html.getAttribute('data-theme'),light?'light':'dark');
   assert.equal(await theme.getAttribute('aria-label'),light?'Switch site to dark mode':'Switch site to light mode');
   assert.equal(await p.locator('meta[name="theme-color"]').getAttribute('content'),light?'#ffffff':'#030811');
 };
 const go=async path=>p.goto(origin+path);
 try{
  await go('/');await check(false);
  await p.waitForSelector('#timeline.on');
  await p.locator('#place').selectOption('belfast');await p.waitForSelector('#timeline.on');
  await p.locator('#scrubber').fill('530');
  await theme.focus();await p.keyboard.press('Enter');await check(true);
  assert.equal(await p.locator('#place').inputValue(),'belfast');
  assert.equal(await p.locator('#scrubber').inputValue(),'530');
  assert.equal(await p.locator('#globe-theme').getAttribute('aria-pressed'),'true');
  await p.tap('#globe-theme');await check(true);
  await p.reload();await check(true);
  assert.equal(await p.locator('#globe-theme').getAttribute('aria-pressed'),'false');
  await p.tap('#menu-toggle');await theme.tap();await check(false);
  await theme.tap();await check(true);
  assert.ok(await p.locator('main').evaluate(el=>el.inert));
  await p.tap('#navigation a[href="/archive/"]');await p.waitForURL('**/archive/');
  await check(true);
  const sun=p.locator('[data-light]');
  assert.equal(await sun.getAttribute('aria-pressed'),'true');
  await sun.tap();await check(true);
  assert.equal(await sun.getAttribute('aria-pressed'),'false');
  await theme.tap();await theme.tap();
  assert.equal(await sun.getAttribute('aria-pressed'),'true');
  await go('/tools/#fit');await check(true);
  await p.locator('#tt-height').fill('1525');await theme.tap();
  await check(false);assert.equal(await p.locator('#tt-height').inputValue(),'1525');
  await theme.tap();await go('/stories/');await check(true);
  await p.locator('#st-scrub').fill('3');await p.tap('#st-play');
  await theme.tap();await check(false);
  assert.equal(await p.locator('#st-scrub').inputValue(),'3');
  assert.match(await p.innerText('#st-play'),/Pause/);
  await theme.tap();await go('/about/');await check(true);
  await go('/missing-test');await check(true);
  await theme.tap();await go('/');await check(false);
  assert.equal(await p.locator('#globe-theme').getAttribute('aria-pressed'),'false');
  await ctx.addInitScript(()=>Object.defineProperty(window,'localStorage',{get(){throw new Error('storage blocked')}}));
  await go('/tools/');await check(false);await theme.tap();await check(true);
  console.log('Theme persistence, independent lighting, menu, preserved controls, playback, 404 and blocked storage passed');
 }finally{await ctx.close()}
}
