import {remember,stored} from './ui.js';
const root=document.documentElement,theme=document.getElementById('site-theme');
function applyTheme(light){
  root.dataset.theme=light?'light':'dark';
  document.querySelector('meta[name="theme-color"]').content=light?'#ffffff':'#030811';
  const action=light?'Dark mode':'Light mode';
  theme.querySelector('span').textContent=action;
  theme.title='Switch site to '+action.toLowerCase();
  theme.setAttribute('aria-label',theme.title);
  theme.hidden=false;
}
function switchTheme(light){
  applyTheme(light);
  window.dispatchEvent(new CustomEvent('site-theme',{detail:light}));
}
applyTheme(root.dataset.theme==='light');
theme.addEventListener('click',()=>{
  const light=root.dataset.theme!=='light';
  remember('theme',light?'light':'dark');
  // A site choice also sets both scenes. Their controls can override it later.
  remember('globe',light?'light':'dark');
  switchTheme(light);
});
window.addEventListener('storage',event=>{
  if(event.key==='otuk-theme'||event.key===null)switchTheme(event.newValue==='light');
});
window.addEventListener('pageshow',event=>{
  if(!event.persisted)return;
  const saved=stored('theme');
  if(saved&&saved!==root.dataset.theme)switchTheme(saved==='light');
});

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
matchMedia('(max-width: 780px)').addEventListener('change',()=>setMenu(false));
window.addEventListener('pageshow',()=>setMenu(false));
const sky=document.getElementById('globe');
if(sky){
  const fly=document.getElementById('nav-fly'),globe=document.getElementById('nav-earth');
  const tonight=document.getElementById('tonight');
  function indicateSection(){
    const centre=innerHeight*.5;
    const watching=tonight&&tonight.getBoundingClientRect().top<=centre;
    const onGlobe=sky.getBoundingClientRect().top<=centre;
    const nightLink=document.getElementById('nav-tonight');
    for(const link of [fly,globe,nightLink]){
      if(link===(watching?nightLink:onGlobe?globe:fly))link.setAttribute('aria-current','location');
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
