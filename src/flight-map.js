import {extent,position,sites as oneweb} from './stories-model.js';
import {sites,filtered} from './archive-model.js';
import {escape as esc} from './ui.js';
const coordinates=new Map(oneweb.map(s=>[s.key==='florida'?'cape-canaveral':s.key,s.location]));
coordinates.set('langanes',[-15.28,66.25]);
coordinates.set('woomera',[136.46,-30.95]);
coordinates.set('cornwall',[-4.995,50.44]);
export function regions(params){
  const q=new URLSearchParams(params);q.delete('where');
  const flights=filtered('missions',q);
  const areas=[];
  for(const {id,name} of sites){
    const group=flights.filter(f=>f.site===id);
    if(!group.length)continue;
    const [x,y]=position(coordinates.get(id),extent.world);
    areas.push({id,name,x,y,count:group.length});
  }
  return areas.sort((a,b)=>b.count-a.count||a.name.localeCompare(b.name));
}
export function mapView(params){
  const places=regions(params),current=params.get('where');
  const to=(id)=>{
    const q=new URLSearchParams(params);
    if(id&&id!==current)q.set('where',id);else q.delete('where');
    q.delete('page');return '/archive/?'+esc(q.toString());
  };
  const links=places.map(({id,count,x,y,name})=>{
    const title=esc(name+' · '+count+(count===1?' launch':' launches'));
    const attrs=`href="${to(id)}" data-region="${id}" aria-label="${title}" ${current===id?'aria-current="location"':''}`;
    return {
      pin:`<a ${attrs} title="${title}" style="left:${(100*x).toFixed(2)}%;top:${(100*y).toFixed(2)}%"><span>${count}</span></a>`,
      name:`<a ${attrs}><span>${esc(name)}</span><b>${count}</b></a>`
    };
  });
  if(!places.length)return '';
  const active=places.find(o=>o.id===current);
  const total=places.reduce((n,s)=>n+s.count,0);
  return `<div class="ar-launch-map">
    <div class="ar-plot" role="group" aria-label="Launches by site">${links.map(x=>x.pin).join('')}</div>
    <div class="ar-locations"><a href="${to('')}" data-region="all" ${!current?'aria-current="location"':''}>All sites <b>${total}</b></a>${links.map(x=>x.name).join('')}</div>
    <p>${active?'Showing flights from <b>'+esc(active.name)+'</b>. Select All sites to reset.':'Choose a site to see its flights.'} Numbers count launches in this selection. Cornwall marks the carrier aircraft’s departure airport. <a href="/about/#launch-map">Map notes</a></p>
  </div>`;
}
