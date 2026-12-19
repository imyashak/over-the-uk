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
  new IntersectionObserver(es=>{
    const yes=es[0].isIntersecting;
    (yes?fly:globe).removeAttribute('aria-current');(yes?globe:fly).setAttribute('aria-current','location');
  },{rootMargin:'-35% 0px -35% 0px'}).observe(sky);
}
const time=document.getElementById('uk-time');
const clock=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/London',hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:false});
function tick(){if(!document.hidden)time.textContent=clock.format(new Date())}
tick();setInterval(tick,1000);
