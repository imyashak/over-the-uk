import {$} from './ui.js';

// Follow the actual window on fold, rotation and split view. No device detection.
export function mobileTracker(onClose,toggleFilters){
  const compact=matchMedia('(max-width:850px), (max-width:1024px) and (pointer:coarse) and (max-height:700px)');
  const motion=matchMedia('(prefers-reduced-motion: no-preference)');
  const pane=document.querySelector('.browser-pane');
  const hero=$('flyover'),globe=$('globe'),search=$('search-sat');
  const list=$('panel-toggle'),detail=$('panel-selection');
  let frame=0,wasAligned=false,lastHeight=innerHeight;
  function align(){
    const top=globe.getBoundingClientRect().top;
    return Math.abs(top-document.querySelector('.nav').offsetHeight)<=3;
  }
  function paint(){
    frame=0;
    if(!compact.matches)return;
    wasAligned=align();
    const fraction=motion.matches?Math.min(1,Math.max(0,scrollY/hero.offsetHeight)):0;
    if(fraction<1||scrollY<hero.offsetHeight+innerHeight){
      hero.style.setProperty('--drift',fraction*46+'px');
      hero.style.setProperty('--stars',fraction*106+'px');
    }
  }
  function queue(){if(!frame)frame=requestAnimationFrame(paint)}
  function keyboard(){
    const vp=window.visualViewport;
    const raised=compact.matches&&document.activeElement===search&&vp&&vp.height<innerHeight*.78&&vp.scale===1;
    pane.classList.toggle('typing',!!raised);
    if(raised){
      pane.style.setProperty('--visible-bottom',vp.offsetTop+vp.height+'px');
      pane.style.setProperty('--visible-height',vp.height+'px');
    }
  }
  function resize(){
    search.placeholder=compact.matches&&innerWidth<1000?'Find a satellite':'Name or catalogue ID';
    const keep=wasAligned&&compact.matches&&document.activeElement!==search;
    const rotated=Math.abs(lastHeight-innerHeight)>90;
    lastHeight=innerHeight;
    keyboard();
    if(keep&&rotated)requestAnimationFrame(()=>globe.scrollIntoView({block:'start',behavior:'instant'}));
    queue();
  }
  function show(open){
    pane.classList.toggle('expanded',open);
    for(const b of [list,detail])b.setAttribute('aria-expanded',open);
    list.title=open?'Close satellite list':'Open satellite list';
    list.setAttribute('aria-label',list.title);
    if(!open){
      if(compact.matches)toggleFilters(false);
      if(document.activeElement===search)search.blur();
    }
    keyboard();
  }
  function dismiss(){
    if(!compact.matches)return;
    show(false);
    ($('selected').hidden?list:detail).focus({preventScroll:true});
  }
  function selection(sat){
    $('panel-current').hidden=!sat;
    if(sat)detail.querySelector('strong').textContent=sat.display;
    if(compact.matches)show(false);
  }
  function expand(){
    if(!compact.matches)return;
    show(true);
    if(!align()&&document.activeElement!==search)globe.scrollIntoView({block:'start'});
  }
  list.onclick=detail.onclick=()=>{
    if(pane.classList.contains('expanded'))dismiss();
    else expand();
  };
  $('panel-reset').onclick=()=>{onClose(false);dismiss()};
  search.addEventListener('focus',expand);
  search.addEventListener('click',expand);
  search.addEventListener('input',expand);
  search.addEventListener('blur',keyboard);
  $('filter-btn').addEventListener('click',expand);
  document.addEventListener('pointerdown',e=>{
    if(compact.matches&&!pane.contains(e.target)&&pane.classList.contains('expanded'))show(false);
  });
  pane.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&pane.classList.contains('expanded')){
      e.preventDefault();dismiss();
    }
  });
  compact.addEventListener('change',()=>{
    if(!compact.matches){
      hero.style.removeProperty('--drift');hero.style.removeProperty('--stars');
    }
    if(pane.contains(document.activeElement))show(compact.matches);
    queue();
  });
  motion.addEventListener('change',queue);
  window.addEventListener('resize',resize);
  window.addEventListener('scroll',queue,{passive:true});
  window.visualViewport?.addEventListener('resize',keyboard);
  window.visualViewport?.addEventListener('scroll',keyboard);
  resize();
  return {get compact(){return compact.matches},expand,selection,dismiss};
}
