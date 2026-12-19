import {feature,setupFlight} from './flight.js';
import {siteName} from './brand.js';
import { arrow, down, fmt } from './ui.js';
import { topics, readRoute, sites, flights, position, extent, costs, annual } from './stories-model.js';
import { spaceports, sources, milestones } from './stories-content.js';
import { connections, controls, connectReplay } from './stories-campaign.js';
import { historyPlate } from './stories-art.js';

const edition = '18 December 2026';
const records = flights.reduce((n,f) => n + f.count, 0);
const date = iso => new Date(iso+'T12:00:00Z').toLocaleDateString('en-GB',{
  day:'numeric', month:'short', year:'numeric', timeZone:'UTC'
});
const related = ([href,text]) => `<a class="st-related" href="${href}">${text} ${arrow}</a>`;

function references(keys) {
  return `<details class="st-sources">
    <summary>Sources and dates ${down}</summary>
    <p>Checked ${edition}. The figures reflect the dates in the text.</p>
    <ul>${keys.map(key=>{
      const [title,url]=sources[key];
      return `<li><a href="${url}" rel="noopener" target="_blank">${title} <span aria-hidden="true">↗</span></a></li>`;
    }).join('')}</ul>
  </details>`;
}

function article(key, title, intro, content, refs, next) {
  // One heading in the static document. The active chapter owns it after navigation.
  const level=key==='map'?'h1':'h2';
  return `<article id="${key}" aria-labelledby="st-${key}" class="st-chapter">
    <div class="st-lead" data-enter>
      <div class="st-cover" aria-hidden="true"></div>
      <div class="st-label">${({map:'OneWeb  /  2019–2026',history:'Spaceflight  /  1957 onwards',factories:'Industry  /  Satellite design',costs:'Economics  /  Launch prices',future:'Spaceports  /  United Kingdom'})[key]}</div>
      <${level} id="st-${key}" tabindex="-1">${title}</${level}>
      <p>${intro}</p>
    </div>
    ${content}
    <div class="st-end">${references(refs)}${related(next)}</div>
  </article>`;
}

function buttons(group, labels, name, initial=0) {
  return `<div class="st-buttons" data-st-group="${group}" role="group" aria-label="${name}">
    ${labels.map((label,i)=>`<button type="button" data-index="${i}" aria-pressed="${i===initial}">${label}</button>`).join('')}
  </div>`;
}

// Markers use the same cropped extents as the coastlines in scripts/stories-maps.mjs.
function mapArt(type,markers,label) {
  const frame = extent[type];
  return `<div class="st-map st-${type}" role="group" aria-label="${label}" data-st-group="${type}">
    <div class="st-view">
      <img alt="" src="/art/stories/${type}.svg" width="${frame.w}" height="${frame.h}" ${type==='britain'?'loading="lazy"':''}>
      ${type==='world'?connections:''}
      ${markers.map((site,i)=>{
        const [x,y] = position(site.location,frame);
        return `<button class="st-pin st-pin-${i}" type="button" data-index="${i}" aria-pressed="${i===0}" aria-label="${site.name}, ${site.region}"
          style="left:${(x*100).toFixed(3)}%;top:${(y*100).toFixed(3)}%">
          <span>${site.name}</span>
        </button>`;
      }).join('')}
    </div>
  </div>`;
}

function totals(i) {
  const site = sites[i];
  return `<p class="st-eyebrow">${site.region}</p>
    <h2>${site.name}</h2>
    <p class="st-total"><span class="st-load">${site.records[0].count}</span> satellites on this flight</p>
    <p class="st-vehicle">${site.vehicle} rocket · ${site.agency}</p>
    <p class="st-copy"><strong>About this site</strong> · ${site.line}</p>`;
}

function flightLog(site) {
  return `<ul>${site.records.map(f=>`<li>
      <a href="/archive/?mission=${f.id}">
        <time datetime="${f.date}">${date(f.date)}</time>
        <span>${f.count} satellites ${arrow}</span>
      </a>
    </li>`).join('')}</ul>`;
}

const logLabel=site=>`${site.name} · ${site.records.length} flights · ${site.count} satellites`;
const launchMap = article('map','OneWeb’s six launch sites',
  `Follow ${records} satellites across ${flights.length} flights for a UK broadband network. The lines connect launch sites in date order.`,
  `<div class="st-spread st-places">
    <div class="st-replay">
      ${mapArt('world',sites,'OneWeb launch sites, in order of first flight')}
      ${controls}
    </div>
    <div class="st-side">
      <div id="st-fact" aria-live="polite" aria-atomic="true">${totals(0)}</div>
      <a id="st-flight" class="st-related" href="/archive/?mission=${flights[0].id}">Open this flight ${arrow}</a>
      <div class="st-paging">
        <button type="button" id="st-back" aria-label="Previous launch site">${arrow}</button>
        <span id="st-place">Site 1 of 6</span>
        <button type="button" id="st-next" aria-label="Next launch site">${arrow}</button>
      </div>
    </div>
  </div>
  <details class="st-log">
    <summary><span id="st-location">${logLabel(sites[0])}</span> ${down}</summary>
    <div id="st-flight-list">${flightLog(sites[0])}</div>
  </details>
  <p class="st-note">Select a site or play the flights in sequence. Dates use UTC. Counts include all OneWeb satellites launched through 7 December 2026, including those since retired. Florida’s pads are grouped together. Coastlines from Natural Earth.</p>
  <noscript>${sites.slice(1).map((site,i)=>totals(i+1)+flightLog(site)).join('')}</noscript>`,
  ['network','flights','origin','batch','release','renewal'],['#history','Travel back to 1957']);

const history = article('history','Britain in the space age',
  'A Soviet radio beacon, a British satellite launched from Australia and a rocket on a jumbo jet. Follow the timeline or pick out the British milestones.',
  `<div class="st-spread st-history">
    ${historyPlate}
    <div>
      ${buttons('events',['All milestones','UK connections'],'Milestones to show')}
      <ol class="st-years">${milestones.map(([year,british,title,description,link])=>
        `<li data-uk="${british}">
          <time datetime="${year}">${year}</time>
          <div><h2>${title}</h2><p>${description}</p>${link?related(link):''}</div>
        </li>`).join('')}
      </ol>
    </div>
  </div>`,
  ['sputnik','spaceflight','gagarin','ariel','apollo','prospero','arrow','surrey','juno','station','origin','cornwall','aaib','renewal'],
  ['#factories','Visit the production line']);

const sampleFlights = [flights[0], flights[1], flights[14], flights.at(-1)];
const slots = Math.max(...sampleFlights.map(f=>f.count));
function batchHead(flight){
  const site = sites.find(s=>s.code===flight.code);
  return `<h2>${flight.count} satellites</h2>
    <p>${site.name} · ${date(flight.date)} · ${site.vehicle}</p>`;
}
function batchDisplay(i) {
  const flight = sampleFlights[i];
  return `<div class="st-stack-head">${batchHead(flight)}</div>
  <svg class="st-fleet" viewBox="0 0 640 330" aria-hidden="true">
    <defs>
      <pattern id="st-cells" width="7" height="6" patternUnits="userSpaceOnUse">
        <rect width="7" height="6" fill="#173fb7"/><path d="M0 0V6H7" stroke="#adc7fc" stroke-width="1.5" fill="none"/>
      </pattern>
      <g id="st-bus">
        <path d="M3 13H55" stroke="#112b49" stroke-width="3"/>
        <path d="M0 5H19V20H0ZM39 5H58V20H39Z" fill="url(#st-cells)" stroke="#0d349d"/>
        <path d="M21 2H37V24H21Z" fill="#c07817" stroke="#182539" stroke-width="1.5"/>
        <path d="M21 2H37L34 15H23ZM23 18H33V21H23Z" fill="#ffcd6b"/>
        <circle cx="29" cy="9" r="6" stroke="#fff" stroke-width="1.5" fill="#192f4a"/>
      </g>
    </defs>
    ${Array.from({length:slots},(_,k)=>`<g transform="translate(${10+80*(k%8)} ${18+66*Math.floor(k/8)})">
      <path class="st-empty" d="M23 13H35M29 7V19" stroke="#bdcada" stroke-width="2.4"/>
      <g class="st-unit" data-flying="${k<flight.count}" style="--st-delay:${k*8}ms"><use href="#st-bus" transform="rotate(-18 29 13)"/></g>
    </g>`).join('')}
  </svg>
  ${related(['/archive/?mission='+flight.id,'Open this flight'])}`;
}

const trendNotes=[
  'In 2025, 3,169 of the 4,495 payloads carried the Starlink name. That one network accounts for about 71% of the total.',
  'Without Starlink, the catalogue still shows 1,326 payloads in 2025, more than seven times the 2015 figure.'
];
const trendWidth=n=>(100*n/Math.max(...annual.map(record=>record[1]))).toFixed(4)+'%';
function series() {
  return `<p class="st-series-note" aria-live="polite">${trendNotes[0]}</p>
    <div class="st-key" aria-hidden="true"><span>Other payloads</span><span>Starlink</span></div>
    <ol class="st-series" aria-label="Annual worldwide payloads">
      ${annual.map(([year,n,count],i)=>`<li aria-label="${year}, ${fmt(n)} payloads including ${fmt(count)} Starlink">
        <time datetime="${year}">${year}</time>
        <div class="st-length" aria-hidden="true">
          <div style="width:${trendWidth(n-count)}"></div>
          <div class="st-starlink" style="width:${trendWidth(count)};--st-delay:${i*16}ms"></div>
        </div>
        <strong>${fmt(n)}</strong>
      </li>`).join('')}
    </ol>`;
}

const manufacturing = article('factories','Satellites on the assembly line',
  'The first OneWeb flight carried six satellites. Three years later, a single rocket carried 40. Pick a year to compare four flights.',
  `<div class="st-spread st-factories">
    <div class="st-batch">
      ${buttons('batch',sampleFlights.map(f=>f.date.slice(0,4)),'Selected OneWeb flight by launch year',2)}
      <div id="st-production" aria-live="polite">${batchDisplay(2)}</div>
    </div>
    <div class="st-reading">
      <h2>A repeatable design</h2>
      <p>Instead of starting each spacecraft from scratch, engineers settled on a common platform. It could carry different instruments using the same connections. OneWeb started in Toulouse, then opened a second factory in Florida. By February 2020 Airbus reported a rate of up to two satellites a day.</p>
      <h2>What a factory can deliver</h2>
      <p>Glasgow is home to both AAC Clyde Space and Spire. In December 2026, Spire put its combined capacity across Glasgow, Munich and Boulder at 300 to 400 satellites a year. It reported launching 32 in 2026. Manufacturing capacity and actual launches measure different things.</p>
      <h2>The next order</h2>
      <p>In 2026 Eutelsat authorised work on 229 more OneWeb satellites on top of 440 already contracted. Only the first 32 in that renewal programme had flown by 7 December. Smaller batches can signal a new generation entering service.</p>
      <h2>A busier sky</h2>
      <p>The European Space Agency counted over 4,000 new payloads reaching orbit worldwide in 2025. When fleets grow this quickly, safe retirement matters as much as launch. Old spacecraft can still cross the paths of their replacements.</p>
      ${related(['/tools/#capacity','Compare how much rockets can carry'])}
    </div>
  </div>
  <div class="st-spread st-trend">
    <div class="st-reading">
      <h2>Payloads launched worldwide</h2>
      <p>How much of the growth comes from a single network? Take Starlink out of the count and compare the remaining payloads on the same scale.</p>
      ${buttons('trend',['All payloads','Without Starlink'],'Annual payloads to include')}
    </div>
    <div id="st-records">${series()}</div>
  </div>
  <p class="st-note">Each bar counts payloads by launch year, including those since retired. We grouped CelesTrak catalogue entries marked PAY and identified Starlink by names beginning with STARLINK-. The December 2026 snapshot covers eleven complete years here. These are launch records, so they cannot tell us how many satellites a factory built in a given year.</p>`,
  ['origin','batch','glasgow','capacity','order','renewal','environment','flights','satcat','mirror'],['#costs','Compare launch costs']);

function priceChart(i){
  const entry=costs[i];
  return `<div class="st-chart">
    <h2>Cost per kilogram</h2><p>US dollars · 2018 estimates</p>
    <div class="st-ratio"><strong>${(entry.shuttle/entry.falcon).toFixed(1)}×</strong><span>as much per kg on the Shuttle as on ${entry.system}</span></div>
    ${[['Space Shuttle',entry.shuttle],[entry.system,entry.falcon]].map(([system,value])=>`
      <div class="st-price"><div><span>${system}</span><strong>$${fmt(value)}</strong></div>
      <div class="st-rail" aria-hidden="true"><div style="width:${(100*value/93400).toFixed(4)}%"></div></div></div>`).join('')}
    <p class="st-explainer">${entry.description}</p>
  </div>`;
}

const costsStory = article('costs','The price of a kilo in orbit',
  'How much cheaper was Falcon 9 than the Space Shuttle? Change the destination to compare NASA’s 2018 estimates.',
  `<div class="st-spread st-costs">
    <div class="st-batch">
      ${buttons('prices',costs.map(c=>c.label),'Cargo destination')}
      <div id="st-comparison" aria-live="polite">${priceChart(0)}</div>
    </div>
    <div class="st-reading">
      <h2>What the numbers mean</h2>
      <p>NASA Ames researcher Harry Jones used an estimated Shuttle flight cost of $1.5 billion and an advertised Falcon 9 price of $62 million. The Shuttle also carried people. These figures compare different vehicles at full capacity. They are historical estimates, and a customer booking a small slot pays a different rate.</p>
      <h2>Buying a share of a flight</h2>
      <p>In December 2026, SpaceX advertised rideshare slots to Sun-synchronous orbit from $350,000 for up to 50 kg, plus $7,000 per extra kilogram. In that orbit, a satellite can revisit places under similar lighting, useful when comparing photos of a changing coastline.</p>
      <p>At the starting rate, a 10 kg payload costs $35,000 per kilogram. A 50 kg payload brings that down to $7,000. The minimum fee stays the same. Integration and hardware can add to the bill.</p>
      ${related(['/tools/#cost','Estimate your launch fee'])}
    </div>
  </div>`,
  ['nasa','rideshare','sso'],['#future','Look ahead to UK launches']);

function portInfo(i) {
  const site=spaceports[i];
  return `<p class="st-eyebrow">${site.tag}</p><h2>${site.name}</h2>
    <p class="st-total">${site.region}</p>
    <p class="st-copy">${site.copy}</p><p class="st-copy">${site.extra}</p>
    ${i?related(['/archive/?mission=cornwall','Open the Cornwall flight']):''}`;
}

const future = article('future','What’s next for UK launch?',
  'Cornwall started with a runway. Shetland has a vertical launch pad. Choose a site to compare Britain’s two approaches to reaching orbit.',
  `<div class="st-spread st-future">
    ${mapArt('britain',spaceports,'UK launch locations')}
    <div class="st-side">
      ${buttons('ports',spaceports.map(p=>p.name),'Spaceport')}
      <div id="st-port" aria-live="polite" aria-atomic="true">${portInfo(0)}</div>
      <noscript>${portInfo(1)}</noscript>
    </div>
  </div>
  <div class="st-plans">
    <div><p class="st-eyebrow">${edition}</p><h2>Three licences to watch</h2>
      <p>The UK Civil Aviation Authority lists three vertical launch operators. A licence allows an attempt. Dates follow the CAA’s online register. Launch schedules can change.</p></div>
    <dl>
      <div><dt>Rocket Factory Augsburg</dt><dd><time datetime="2025-01-14">14 January 2025</time> · Orbital</dd>
        <dd>The company is preparing a test flight at SaxaVord. Its goal is for RFA One to carry 1,300 kg to a Sun-synchronous orbit 500 km above Earth.</dd></div>
      <div><dt>Skyrora</dt><dd><time datetime="2025-07-24">24 July 2025</time> · Suborbital</dd>
        <dd>Scotland’s Skyrora holds a licence for Skylark L at SaxaVord. A suborbital rocket can carry experiments high above Earth before falling back, without the speed to stay in orbit.</dd></div>
      <div><dt>HyImpulse UK</dt><dd><time datetime="2026-10-01">1 October 2026</time> · Suborbital</dd>
        <dd>On 9 December, ministers told Parliament that HyImpulse was preparing for a suborbital launch in Shetland.</dd></div>
    </dl>
  </div>`,
  ['licences','evidence','rfa','grants','skyrora','cornwall','aaib'],['/archive/?compare=skylark-l,rfa-one,sr75&amp;select=rfa-one','Compare rockets']);

export const html = `<div class="space-stories">
  <div class="wrap">
    <div class="st-nav section-nav">
      <span class="stories-name">Stories</span>
      <nav aria-label="Stories">
        ${Object.entries(topics).map(([key,label])=>`<a href="#${key}">${label}</a>`).join('')}
      </nav>

    </div>
    ${launchMap}${history}${feature}${manufacturing}${costsStory}${future}
  </div>
</div>`;

export function mount(){
  const root=document.querySelector('.space-stories');
  if(!root || root.dataset.ready)return;
  const one = selector=>root.querySelector(selector);
  const all = selector=>Array.from(root.querySelectorAll(selector));
  const setPressed=(key,index)=>{
    all(`[data-st-group="${key}"] button`).forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.index)===index));
  };
  const pauseFlight=setupFlight();
  let place = 0;
  const player=connectReplay(one,all,(step,changed)=>{
    const {site,flight}=step;
    place=step.place;
    if(changed){
      setPressed('world',place);
      one('#st-fact').innerHTML=totals(place);
      one('#st-place').textContent='Site '+(place+1)+' of '+sites.length;
      one('#st-location').textContent=logLabel(site);
      one('#st-flight-list').innerHTML=flightLog(site);
    }
    one('#st-fact .st-load').textContent=flight.count;
    one('#st-fact .st-vehicle').textContent=step.day+' · '+site.vehicle+' · '+site.agency;
    const sameSite=site.records.indexOf(flight);
    if(sameSite>0){
      const local=site.records.slice(0,sameSite+1).reduce((sum,f)=>sum+f.count,0);
      one('#st-fact .st-copy').textContent=`This was OneWeb’s ${['first','second','third','fourth','fifth','sixth','seventh','eighth'][sameSite]||'next'} flight from ${site.name}. The site had now sent ${local} of the network’s ${step.launched} satellites into orbit.`;
    }else if(!changed)one('#st-fact .st-copy').innerHTML=`<strong>About this site</strong> · ${site.line}`;
    one('#st-flight').href='/archive/?mission='+flight.id;
    all('#st-flight-list a').forEach(a=>{
      if(a.href===one('#st-flight').href)a.setAttribute('aria-current','step');
      else a.removeAttribute('aria-current');
    });
  });
  const showSite=n=>player.visit((n+sites.length)%sites.length);
  function showPort(index) {
    setPressed('britain',index);
    setPressed('ports',index);
    one('#st-port').innerHTML=portInfo(index);
  }
  function display(focus=false) {
    const {topic,site}=readRoute(window.location.hash);
    const live=one('#'+topic);
    for(const chapter of all('.st-chapter')){
      chapter.hidden=chapter!==live;
      const heading=chapter.querySelector(':is(.st-lead,.ba-intro) :is(h1,h2)');
      const level=chapter===live?'h1':'h2';
      if(heading.localName!==level){
        const next=document.createElement(level);
        next.id=heading.id;next.tabIndex=-1;next.textContent=heading.textContent;
        heading.replaceWith(next);
      }
    }
    document.title=live.querySelector('h1').textContent+' · '+siteName;
    all('.st-nav a').forEach(a=>{
      if(a.hash==='#'+topic)a.setAttribute('aria-current','page');
      else a.removeAttribute('aria-current');
    });
    if(topic!=='black-arrow')pauseFlight();
    if(topic==='map') player.restore(window.location.hash,site);
    else player.pause();
    if(focus) {
      live.querySelector('h1').focus({preventScroll:true});
      window.scrollTo({top:0,behavior:'instant'});
    }
  }
  const navigate=hash=>{
    if(hash!==window.location.hash)window.history.pushState(null,'',hash);
    display(true);
  };
  function showPrices(index) {
    const entry=costs[index];
    one('.st-ratio strong').textContent=(entry.shuttle/entry.falcon).toFixed(1)+'×';
    one('.st-ratio span').textContent='as much per kg on the Shuttle as on '+entry.system;
    all('.st-price').forEach((bar,i)=>{
      const value=i?entry.falcon:entry.shuttle;
      if(i)bar.querySelector('span').textContent=entry.system;
      bar.querySelector('strong').textContent='$'+fmt(value);
      bar.querySelector('.st-rail div').style.width=(100*value/93400)+'%';
    });
    one('.st-explainer').textContent=entry.description;
  }
  function showBatch(index) {
    const flight=sampleFlights[index];
    one('.st-stack-head').innerHTML=batchHead(flight);
    one('#st-production a').href='/archive/?mission='+flight.id;
    all('.st-unit').forEach((unit,i)=>{
      unit.dataset.flying=String(i<flight.count);
    });
  }
  function showTrend(index) {
    one('.st-series-note').textContent=trendNotes[index];
    one('#st-records').dataset.excluded=String(index===1);
    all('.st-series li').forEach((item,i)=>{
      const [year,n,count]=annual[i];
      const value=index?n-count:n;
      item.querySelector('strong').textContent=fmt(value);
      item.setAttribute('aria-label',index?`${year}, ${fmt(value)} payloads excluding Starlink`:`${year}, ${fmt(n)} payloads including ${fmt(count)} Starlink`);
    });
  }
  function showMilestones(index) {
    const uk=index===1;
    all('.st-years [data-uk="false"]').forEach(item=>item.hidden=uk);
    one('.st-poster').dataset.uk=String(uk);
    one('.st-beacon').setAttribute('aria-hidden',String(uk));
    one('#st-caption').textContent=uk?'Black Arrow · 1971':'Sputnik 1 · 1957';
  }
  const actions={
    world:showSite,
    britain:showPort,
    ports:showPort,
    prices:showPrices,
    batch:showBatch,
    trend:showTrend,
    events:showMilestones
  };
  root.addEventListener('click',event=>{
    const button=event.target.closest('[data-index]');
    if(button) {
      const key=button.closest('[data-st-group]').dataset.stGroup;
      const i=Number(button.dataset.index);
      setPressed(key,i);
      actions[key](i);
      return;
    }
    const link=event.target.closest('a[href^="#"]');
    if(!link || event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button!==0)return;
    event.preventDefault();
    navigate(link.hash);
  });
  one('#st-next').addEventListener('click',()=>showSite(place+1));
  one('#st-back').addEventListener('click',()=>showSite(place-1));
  window.addEventListener('hashchange',()=>display());
  window.addEventListener('popstate',()=>display());
  display();
  root.dataset.ready='true';
}
