// Keep the native range for touch, keyboard and assistive technology.
export function paintRange(input,label){
  const min=+input.min,max=+input.max;
  input.style.setProperty('--through',100*(input.valueAsNumber-min)/(max-min||1)+'%');
  if(label!==undefined){
    input.setAttribute('aria-valuetext',label);
    const out=input.parentElement.querySelector('[data-reading]');
    if(out)out.textContent=label;
  }
}

// A playing timeline holds its frame while the pointer is down. The final
// input arrives before pointerup. Keyboard seeks leave the chosen frame still.
export function bindScrub(input,{playing,pause,seek,resume}){
  let drag;
  input.addEventListener('pointerdown',e=>{
    if(e.button!==0||!e.isPrimary)return;
    drag={id:e.pointerId,wasPlaying:playing(),start:input.valueAsNumber};
    pause();
  });
  input.addEventListener('input',()=>{
    if(!drag)pause();
    seek(input.valueAsNumber);
  });
  function finish(e){
    if(!drag||drag.id!==e.pointerId)return;
    const {wasPlaying,start}=drag;
    drag=null;
    if(e.type==='pointercancel')seek(start);
    if(wasPlaying&&!document.hidden&&input.valueAsNumber<+input.max)resume();
  }
  window.addEventListener('pointerup',finish,true);
  window.addEventListener('pointercancel',finish,true);
  window.addEventListener('blur',()=>{drag=null});
}

// Make the film and its controls visible once, on an explicit play or jump.
// Do not follow playback with scroll events or move the page during a drag.
export function revealPlayer(first,last=first){
  const top=first.getBoundingClientRect().top;
  const bottom=last.getBoundingClientRect().bottom;
  const nav=document.querySelector('.nav').getBoundingClientRect();
  const sub=first.closest('main')?.querySelector('.section-nav');
  const header=nav.bottom+(sub&&getComputedStyle(sub).position==='sticky'?sub.offsetHeight:0);
  const margin=12;
  const available=innerHeight-header-2*margin;
  let offset=0;
  if(bottom-top>available)offset=bottom-innerHeight+margin;
  else if(top<header)offset=top-header-margin;
  else if(bottom>innerHeight)offset=bottom-innerHeight+margin;
  if(Math.abs(offset)>1)window.scrollBy({top:offset,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'});
}
