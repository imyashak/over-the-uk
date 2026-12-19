import {paintRange} from './transport.js';
import {capacityPanel,wirePayload} from './payload.js';
import {viewer,wireFit,wireOrbit,wirePrice,orbitalCanvas} from './lab.js';
import { profileNames,orientations,fields, defaults, fieldError, estimate, checkFit, circularOrbit, durationText } from './tools-model.js';
import { costPlot, fitPlot, orbitPlot, dollars, numberText } from './tools-figures.js';

const arrow = '<svg aria-hidden="true" viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M1 10h17m-7-7 7 7-7 7"/></svg>';
const checked = 'Checked 18 December 2026.';
const ref = (url, text) => `<a href="${url}" rel="noopener" target="_blank">${text}</a>`;
const related = (url, text) => `<a href="${url}">${text}${arrow}</a>`;

function numeric(key) {
  const {label, unit, min, max, step = 1, value} = fields[key];
  return `<div class="tool-field">
    <label for="tt-${key}">${label}</label>
    <div class="tool-number">
      <input id="tt-${key}" name="${key}" type="number" inputmode="${step === 1 ? 'numeric' : 'decimal'}"
        required value="${value}" min="${min}" max="${max}" step="${step}"
        aria-describedby="tt-${key}-unit tt-${key}-error">
      <span id="tt-${key}-unit">${unit}</span>
    </div>
    <div class="tool-issue" id="tt-${key}-error" hidden></div>
  </div>`;
}

function slider(key) {
  const {label, unit, min, max, step = 1, value} = fields[key];
  return `<div class="tool-slide">
    <input type="range" min="${min}" max="${max}" step="${step}" value="${value}" data-range="${key}" aria-label="Adjust ${label.toLowerCase()} in ${unit}">
    <div aria-hidden="true">
      <span>${numberText(min)} ${unit}</span>
      <strong data-reading></strong>
      <span>${numberText(max)} ${unit}</span>
    </div>
  </div>`;
}

const specs = {
  cost: {
    title: 'Launch cost',
    question: 'Launch cost',
    intro: 'Estimate a shared flight to sun-synchronous orbit using SpaceX’s 2026 rates, or enter your own.',
    controls: `
      ${numeric('mass')}
      ${slider('mass')}
      <details class="tool-rates">
        <summary>Edit pricing</summary>
        <div class="tool-prices">${numeric('base')}${numeric('included')}${numeric('rate')}</div>
      </details>`,
    note: 'Illustrative launch fee only. Prices vary by flight, hardware and payment terms.',
    method: `
      <p>SpaceX advertised a starting price of $350,000 for up to 50 kg in 2026. For each kilogram above that, add $7,000. This model charges fractional kilograms proportionally. The 300 kg slider limit is a modelling choice.</p>
      <p>Use the mass the provider will bill, including any required mounting hardware. Check the actual rate and available space with the provider. Budget separately for manufacture, testing, integration, insurance and licensing.</p>
      <p>${ref('https://www.spacex.com/rideshare/', 'SpaceX rideshare programme')} · ${ref('https://rideshare.spacex.com/external-search', 'SpaceX flight prices')} · ${checked}</p>`,
    links: related('/stories/#costs', 'How launch prices changed') + related('/archive/?vehicle=falcon-9', 'Explore Falcon 9'),
    calculate(values) {
      const {mass, included, base, rate} = values;
      const result = estimate(values);
      const custom = base !== defaults.base || rate !== defaults.rate || included !== defaults.included;
      const spare = numberText(included - mass);
      const baseNote = mass < included ? 'The minimum covers ' + spare + ' kg more at the same price.' : 'You’re at the included mass.';
      return {
        label: custom ? 'Custom estimate · USD' : 'Estimated launch fee · USD',
        value: dollars(result.total),
        hint: result.extra > 0
          ? dollars(base) + ' base + ' + numberText(result.extra) + ' kg at ' + dollars(rate) + ' per kg.'
          : baseNote,
        diagram: costPlot(values, result),
        stats: [['Up to ' + included + ' kg', dollars(base)], ['Extra mass fee', dollars(result.surcharge)], ['Average per kg', result.perKg < 0.01 ? 'Under $0.01' : dollars(Math.round(result.perKg * 100) / 100)]],
      };
    },
  },
  fit: {
    title: 'Fairing fit',
    question: 'Fairing clearance',
    intro: 'The fairing protects the payload during launch. Test a packed box against its inside outline, then turn the box to try another side.',
    controls: `
      <fieldset class="tool-options">
        <legend>Rocket</legend>
        <select id="tt-profile" aria-label="Select a rocket envelope"><option value="electron">Rocket Lab Electron</option><option value="falcon">Falcon 9 / Heavy · Test zone</option><option value="starship">Starship · 2020 concept</option></select>
        <div id="lab-electron">
        ${['standard', 'extended'].map((profile, i) => `<label>
          <input type="radio" name="profile" value="${profile}" ${i ? '' : 'checked'}>
          <span>${i ? 'Extended' : 'Standard'}</span>
        </label>`).join('')}
        </div>
        <p id="lab-profile-note"></p><p id="lab-sample" role="status"></p><p id="lab-missing" hidden></p></fieldset>
      <div class="tool-dims">${numeric('width')}${numeric('depth')}${numeric('height')}</div>
      ${slider('height')}
      <p id="lab-verdict" aria-hidden="true"></p>
      <div class="lab-packing"><button type="button" id="lab-flip">Turn box</button><button type="button" id="lab-best">Find best fit</button><button type="button" id="lab-example">Try wider load</button></div>
      <p id="lab-found" role="status"></p>`,
    note: 'Include folded panels and mounting hardware. This checks the shape only. The provider must confirm compatibility.',
    method: `
      <p>Assume one upright, centred box resting on the base. The widest measurement is the diagonal across its top face. The model compares that diagonal with the available diameter at the top of the box, where the fairing is narrowest for this payload.</p>
      <p>Turn box cycles through the three faces you can use as the base. Find best fit picks the position with the greatest clearance at its tightest point, comparing vertical and radial gaps. If none fit, the dimensions stay unchanged.</p>
      <p>We join Rocket Lab’s published dimensions with straight lines and conservatively cap the lower diameter at 1,042.1 mm. The standard outline ends at 1,924.6 mm and the extended one at 2,624.6 mm. Each view scales independently. Values are rounded after the comparison.</p>
      <p>The Starship model uses the dynamic envelope in figure 4 of the ${ref('https://web.mit.edu/2.70/Reading%20Materials/SpaceX%20%20Starship_users_guide_v1.pdf#page=3','2020 Starship Users Guide')} with each radius doubled to obtain the usable diameter. This early concept is independent of the later mass targets.</p>
      <p>The Falcon test zone is our illustrative 4.2 m × 6.4 m cylinder in the lower barrel, based on the scale of the ${ref('https://www.spacex.com/assets/cad/FAIRING_KEEP_IN_RECOVERABLE_WITH_BLANKETS_1575_PAF_A-1.stp','1,575 mm interface model (STEP)')}. It omits the upper taper, adapter and local restrictions. A box outside this cylinder may still fit the real vehicle. See the ${ref('https://www.spacex.com/assets/media/falcon-users-guide-2025-05-09.pdf#page=27','Falcon guide §4.1.3')} for the distinction between shell and usable space.</p>
      <p>Allowances for vibration, separation, loading, tolerance and access require a separate engineering review. Do not infer a rideshare allocation from an envelope. The price tool models a separate service.</p>
      <p>Rocket Lab, Electron Payload User Guide v7.0 · ${ref('https://rocketlabcorp.com/assets/Electron-Payload-User-Guide-7.0-v6.pdf#page=23', 'Standard, p. 23 (PDF)')} · ${ref('https://rocketlabcorp.com/assets/Electron-Payload-User-Guide-7.0-v6.pdf#page=28', 'Extended, p. 28 (PDF)')} · ${checked}</p>`,
    links: '<a id="lab-capacity" href="/tools/?vehicle=electron#capacity">Compare mass limits '+arrow+'</a>'+related('/archive/', 'Compare rockets'),
    calculate(values) {
      const result = checkFit(values);
      const {status, radialGap, headroom, diameter, diagonal} = result;
      const mm = n => numberText(n, 1) + ' mm';
      const gap = Math.abs(radialGap);
      let hint;
      if (status === 'tall') hint = 'The box extends ' + mm(-headroom) + ' above the modelled space.';
      else if (gap < 0.05) hint = 'The corners are within 0.05 mm of the modelled boundary.';
      else if (status === 'wide') hint = 'Each top corner extends ' + mm(gap) + ' beyond the outline.';
      else hint = 'There’s about ' + mm(gap) + ' to spare at each top corner.';
      const stats = [['Box diagonal', mm(diagonal)]];
      if (diameter !== null) stats.push(['Inside diameter at top', mm(diameter)]);
      stats.push(['Model height', mm(headroom + values.height)]);
      return {
        label: profileNames[values.profile],
        value: values.profile==='falcon'&&status!=='within'?'Outside test zone':{within:'Inside the outline', tall:'Too tall', wide:'Too wide'}[status],
        warning: status !== 'within',
        hint,
        diagram: fitPlot(values, result),
        stats,
      };
    },
  },
  orbit: {
    title: 'Orbit time',
    question: 'Orbital period',
    intro: 'Start around the height of the space station. Try 35,786 km to see a satellite keep pace with Earth’s rotation.',
    controls: `
      ${numeric('altitude')}
      ${slider('altitude')}
      <div class="tool-presets" role="group" aria-label="Example altitudes in kilometres">
        ${[400, 1200, 20200, 35786].map(n => `<button type="button" data-alt="${n}" aria-pressed="${n === defaults.altitude}">${numberText(n)} km</button>`).join('')}
      </div>`,
    note: 'This model assumes a perfectly circular path and ignores atmospheric drag. Real spacecraft have slightly varying speeds.',
    method: `
      <p>Add altitude to Earth’s equatorial radius of 6,378.1366 km to get the orbital radius. Divide Earth’s gravitational parameter (398,600.435507 km³/s²) by that radius and take the square root to find speed. Divide the circumference by speed to get the time for one orbit.</p>
      <p>This north polar view shows a prograde equatorial orbit. The amber point is fixed to Earth’s equator. Radius and Earth use the same scale. Playback compresses one day into 30 seconds. At 35,786 km the period is about 23 hours, 56 minutes and 4 seconds. Only an equatorial orbit in the direction of Earth’s rotation at that period appears stationary.</p>
      <p>${ref('https://ssd.jpl.nasa.gov/planets/phys_par.html','JPL radii')} · ${ref('https://ssd.jpl.nasa.gov/astro_par.html','JPL gravity')} · ${ref('https://pwg.gsfc.nasa.gov/stargaze/Lkepl3rd.htm','NASA orbital equations')} · ${ref('https://www.esa.int/articles/about-us/directorates/space-transportation/types-of-orbits','ESA orbit guide')} · ${checked}</p>`,
    links: related('/archive/?sat=43619', 'Meet NovaSAR-1') + related('/archive/?tab=satellites', 'Find a satellite'),
    calculate(values) {
      const orbit = circularOrbit(values.altitude);
      return {
        label: 'Time around Earth',
        value: durationText(orbit.period),
        hint: 'At ' + numberText(values.altitude) + ' km above the equator.',
        diagram: orbitPlot(orbit),
        stats: [['Speed', numberText(orbit.speed, 2) + ' km/s'], ['Distance per orbit', numberText(2 * Math.PI * orbit.radius, 0) + ' km'], ['Orbits in 24 hours', numberText(orbit.orbitsPerDay, 3)]],
      };
    },
  },
};

function readout(result) {
  return `<div class="tool-result-label">${result.label}</div>
    <div class="tool-value${result.warning ? ' tool-warning' : ''}">${result.value}</div>
    <p class="tool-hint">${result.hint}</p>`;
}

function facts(result) {
  return result.stats.map(([key, value]) => `<div><dt>${key}</dt><dd>${value}</dd></div>`).join('');
}

function panel(key, spec) {
  const initial = spec.calculate({...defaults, profile:'standard'});
  return `<section id="${key}" class="tool-panel" aria-labelledby="tt-title-${key}" hidden>
    <div class="tool-desk">
      <div class="tool-entry">
        <div class="tool-context">${({cost:'SpaceX  /  Rideshare',orbit:'Earth  /  Circular orbit',fit:'Payload  /  Dimensions'})[key]}</div>
        <h2 id="tt-title-${key}">${spec.question}</h2>
        <p class="tool-intro">${spec.intro}</p>
        <form autocomplete="off" novalidate>
          <fieldset class="tool-controls" disabled>
            <legend class="tool-sr">${spec.title} inputs</legend>
            ${spec.controls}
            <button type="reset" class="tool-reset" aria-label="Reset ${spec.title.toLowerCase()}">
              <svg aria-hidden="true" viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 4v5h5M3.2 8.7A7 7 0 1 1 5.3 15"/></svg>
              Reset
            </button>
          </fieldset>
        </form>
        <div class="tool-live" aria-hidden="true"></div>
        ${key==='cost'?`<div class="lab-money"><div class="tool-field"><label for="lab-budget">What can my budget launch?</label><div class="tool-number"><input type="number" min="0" max="120000000" step="1" id="lab-budget" value="500000" inputmode="numeric"><span>USD</span></div></div><p id="lab-budget-result" role="status"></p><button id="lab-budget-use" type="button">Use this mass ${arrow}</button></div>`:''}
        ${key==='orbit'?'<p class="lab-key">The amber dot rotates with Earth. At 35,786 km, the satellite stays almost directly above it.</p>':''}
      </div>
      <div class="tool-sheet">
        <div class="tool-result" role="status" aria-atomic="true">${readout(initial)}</div>
        <div class="tool-diagram">${key==='fit'?viewer:key==='orbit'?orbitalCanvas:initial.diagram}</div>
        ${key==='cost'?'<p class="lab-drag">Drag across the line to change payload mass</p>':''}
        <dl class="tool-facts">${facts(initial)}</dl>
      </div>
    </div>
    <p class="tool-note">${spec.note}</p>
    <div class="tool-bottom">
      <details><summary>How it works and sources</summary>${spec.method}</details>
      <div class="tool-links">${spec.links}</div>
    </div>
  </section>`;
}

export const html = `<div class="space-tools">
  <div class="wrap">
    <div class="tool-nav section-nav">
      <h1>Tools</h1>
      <nav aria-label="Calculators"><a href="#capacity" aria-current="location">Payload</a>
        ${Object.entries(specs).map(([key, spec]) => `<a href="#${key}">${spec.title}</a>`).join('')}
      </nav>
    </div>
    ${capacityPanel}
    <noscript>Enable JavaScript to change the example or switch calculators.</noscript>
    ${Object.entries(specs).map(([key, spec]) => panel(key, spec)).join('')}
  </div>
</div>`;

function wirePanel(section, spec) {
  const form = section.querySelector('form');
  const controls = form.querySelector('.tool-controls');
  const fields = Array.from(form.querySelectorAll('input[type=number]'));
  const slider = form.querySelector('[data-range]');
  const resultNode = section.querySelector('.tool-result');
  const diagram = section.querySelector('.tool-diagram');
  const stats = section.querySelector('.tool-facts');
  const presets = Array.from(form.querySelectorAll('[data-alt]'));
  const customRates = form.querySelector('.tool-rates');
  controls.disabled = false;

  const isFit=section.id==='fit',isCost=section.id==='cost';
  const lab=isFit?wireFit(section):isCost?wirePrice(section):wireOrbit(section);
  const profile=section.querySelector('#tt-profile');
  const samples={electron:[600,450,1100],falcon:[2900,2300,5150],starship:[5000,4200,10300]};
  const match=()=>fields.every((f,i)=>f.valueAsNumber===samples[profile.value][i]);
  let boxes=[];
  function refresh(reset=false,sliding=false) {
    const values = {};
    const errors = [];
    for (const field of fields) {
      const value = field.valueAsNumber;
      const message = fieldError(field.name, value);
      const warning = form.querySelector('#' + field.id + '-error');
      warning.textContent = message;
      warning.hidden = !message;
      field.setAttribute('aria-invalid', String(!!message));
      if (message) errors.push(message);
      else {
        values[field.name] = value;
        if (field.name === slider.dataset.range) slider.value = value;
      }
    }
    if(isFit){
      const mode=profile.value;
      section.querySelector('#lab-sample').textContent=match()?'Example box · Edit the dimensions below.':'Custom box · Mass is checked separately.';
      values.profile=mode==='electron'?form.elements.namedItem('profile').value:mode;
      section.querySelector('#lab-electron').hidden=mode!=='electron';
      section.querySelector('#lab-profile-note').textContent={
        starship:'An early design from 2020. Current flight geometry may differ.',
        falcon:'Illustrative lower cylinder only. The actual envelope extends higher.',
        electron:'Based on Rocket Lab’s payload guide, revision 7.'
      }[mode];
      const back=new URL(location.href),original=back.searchParams.get('vehicle');
      const vehicle=mode==='falcon'?(original==='falcon-heavy'?original:'falcon-9'):mode;
      if(original!==vehicle){back.searchParams.set('vehicle',vehicle);back.searchParams.delete('config');back.searchParams.delete('orbit')}
      back.hash='capacity';
      section.querySelector('#lab-capacity').href=back.pathname+back.search+back.hash;
      const limit={starship:20000,falcon:8500,electron:3000}[mode];
      if(!sliding)slider.max=Math.max(limit,values.height||0);
      slider.parentElement.querySelector('span:last-child').textContent=numberText(+slider.max)+' mm';
      if(values.height)slider.value=values.height;
      section.querySelector('#lab-example').textContent=match()?'Try wider load':'Try sample load';
      section.querySelector('#lab-best').disabled=!!errors.length;
      section.querySelector('#lab-verdict').textContent='';
      section.querySelector('#lab-found').textContent='';
      if(!errors.length)boxes=orientations(values);
      section.querySelector('#lab-flip').disabled=errors.length>0||values.height>fields[0].max;
      section.querySelector('#lab-flip').title=values.height>fields[0].max?'The height exceeds the width input limit.':'Use the next face as the base';
    }
    const field=fields.find(f=>f.name===slider.dataset.range);
    paintRange(slider,numberText(slider.valueAsNumber,field.step==='0.1'?1:0)+' '+section.querySelector('#'+field.id+'-unit').textContent);
    for (const button of presets) {
      button.setAttribute('aria-pressed', String(Number(button.dataset.alt) === values.altitude));
    }
    if (customRates) {
      const custom = ['base', 'included', 'rate'].some(k => defaults[k] !== values[k]);
      customRates.querySelector('summary').textContent = custom ? 'Edit custom pricing' : 'Edit pricing';
    }
    if (errors.length) {
      section.querySelector('.tool-live').textContent='Check your inputs';
      resultNode.innerHTML = '<div class="tool-value tool-warning">Check your inputs</div><p class="tool-hint"></p>';
      resultNode.querySelector('.tool-hint').textContent = errors.join(' ');
      diagram.hidden=true;
      if(!isFit)lab(null);
      stats.replaceChildren();
      return;
    }
    const result = spec.calculate(values);
    section.querySelector('.tool-live').textContent=result.label+' · '+result.value;
    resultNode.innerHTML = readout(result);
    if(isFit)section.querySelector('#lab-verdict').textContent=result.value+' · '+result.hint;
    diagram.hidden=false;
    if(isCost)diagram.innerHTML=result.diagram;
    lab(values,reset);
    stats.innerHTML = facts(result);
  }

  form.addEventListener('submit', event => event.preventDefault());
  form.addEventListener('input', event => {
    if(isFit&&event.target===profile)section.querySelector('#lab-missing').hidden=true;
    if (event.target === slider) form.elements.namedItem(slider.dataset.range).value = slider.value;
    refresh(false,event.target===slider);
  });
  form.addEventListener('reset', event => {
    // Synchronise the reset with the diagram in this same interaction.
    event.preventDefault();
    for (const field of fields) field.value = field.defaultValue;
    for (const radio of form.querySelectorAll('input[type=radio]')) radio.checked = radio.defaultChecked;
    if(customRates)customRates.open=false;
    if(isFit){
      profile.value='electron';section.querySelector('#lab-missing').hidden=true;const a=section.querySelector('#lab-angle');a.value=32;
      section.querySelector('[data-view="3d"]').click();
    }
    refresh(true);
  });
  if(isFit){
    function choose(id){
      const useSample=match();
      const missing=section.querySelector('#lab-missing');
      missing.hidden=['electron','standard','extended','starship','falcon'].includes(id);
      missing.textContent=missing.hidden?'':'No outline here for the selected rocket. Showing Electron as a separate example.';
      profile.value=['starship','falcon'].includes(id)?id:'electron';
      if(id==='standard'||id==='extended')form.elements.namedItem('profile').value=id;
      if(useSample)applyBox(samples[profile.value]);
      else refresh();
    }
    document.querySelector('.space-tools').addEventListener('click',e=>{
      const a=e.target.closest('[data-fairing]');if(!a||e.metaKey||e.ctrlKey)return;
      choose(a.dataset.fairing);
    });
    section.querySelector('#lab-flip').onclick=()=>{
      const [w,d,h]=fields.map(f=>f.valueAsNumber);
      applyBox([h,w,d]);
    };
    function applyBox(dims){
      fields.forEach((field,i)=>field.value=dims[i]);refresh();
    }
    section.querySelector('#lab-example').onclick=()=>{
      const [w,d,h]=samples[profile.value];
      const wide={electron:1060,falcon:4200,starship:8000};
      applyBox([match()?wide[profile.value]:w,d,h]);
    };
    section.querySelector('#lab-best').onclick=()=>{
      const fitting=boxes.filter(b=>b.status==='within').sort((a,b)=>b.margin-a.margin);
      const status=section.querySelector('#lab-found');
      if(!fitting.length){
        status.textContent=boxes.length===3?'None of the three orientations fits this model.':'Too tall. Turning this box would exceed the width limit.';
        return;
      }
      const {width,depth,height}=fitting[0].box;
      applyBox([width,depth,height]);
      status.textContent='Best clearance at '+numberText(height)+' mm upright. '+fitting.length+' of '+boxes.length+' orientations fit.';
    };
    const requested=new URLSearchParams(location.search).get('vehicle');
    if(requested&&location.hash==='#fit')choose(requested.startsWith('falcon-')?'falcon':requested);
  }
  for (const button of presets) {
    button.addEventListener('click', () => {
      form.elements.namedItem('altitude').value = button.dataset.alt;
      refresh();
    });
  }
  refresh();
}

export function mount() {
  const root = document.querySelector('.space-tools');
  if (!root || root.dataset.ready) return;
  root.dataset.ready = 'true';
  const links = root.querySelectorAll('.tool-nav a');
  const sections = root.querySelectorAll('.tool-panel');
  function route() {
    const key = location.hash.slice(1);
    const current = Object.hasOwn(specs, key) ? key : 'capacity';
    if(current!=='capacity') payload.end();
    root.dataset.tool=current;
    for (const section of sections) section.hidden = section.id !== current;
    for (const link of links) {
      if (link.hash === '#' + current) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
  }
  const payload=wirePayload();
  for (const section of sections) if(section.id!=='capacity')wirePanel(section, specs[section.id]);
  for (const link of links) {
    link.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
      event.preventDefault();
      if (location.hash !== link.hash) history.pushState(null, '', link.hash);
      route();
      window.scrollTo({top:0,behavior:"instant"});
    });
  }
  window.addEventListener('hashchange', route);
  window.addEventListener('popstate', ()=>{route();if(!location.hash||location.hash==='#capacity')payload.restore()});
  route();
}
