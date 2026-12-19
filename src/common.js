const toggle=document.getElementById('menu-toggle'),nav=document.getElementById('navigation');
function setMenu(on){
  toggle.setAttribute('aria-expanded',on);
  toggle.querySelector('span').textContent=on?'Close':'Menu';
  nav.classList.toggle('opened',on);
  document.documentElement.classList.toggle('show-menu',on);
  document.getElementById('main').inert=on;document.querySelector('footer').inert=on;
}
toggle.addEventListener('click',()=>setMenu(!nav.classList.contains('opened')));
nav.addEventListener('click',e=>{if(e.target.closest('a'))setMenu(false)});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&nav.classList.contains('opened')){setMenu(false);toggle.focus()}
});
matchMedia('(min-width: 781px)').addEventListener('change',()=>setMenu(false));
window.addEventListener('pageshow',()=>setMenu(false));
const sky=document.getElementById('globe');
if(sky){
  const fly=document.getElementById('nav-fly'),globe=document.getElementById('nav-earth');
  const replay=document.getElementById('black-arrow');
  function indicateSection(){
    const centre=innerHeight*.5;
    const watching=replay&&replay.getBoundingClientRect().top<=centre;
    const onGlobe=sky.getBoundingClientRect().top<=centre;
    for(const link of [fly,globe]){
      if(!watching&&link===(onGlobe?globe:fly))link.setAttribute('aria-current','location');
      else link.removeAttribute('aria-current');
    }
  }
  indicateSection();
  window.addEventListener('scroll',indicateSection,{passive:true});
  window.addEventListener('resize',indicateSection);
  window.addEventListener('pageshow',indicateSection);
}
const time=document.getElementById('uk-time');
const clock=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/London',hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:false});
function tick(){if(!document.hidden)time.textContent=clock.format(new Date())}
tick();setInterval(tick,1000);
