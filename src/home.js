import {nightSection} from './tonight.js';
import {cities} from './cities.js';
import {arrow,down,iconPath,x} from './ui.js';
import {icon} from './illustrations.js';
import {startTracker} from './tracker.js';
const locations=cities.map(c=>`<option value="${c.id}" ${c.id==='london'?'selected':''}>${c.name}</option>`).join('');
export const html=`
<section class="hero" id="flyover" data-enter aria-label="Satellite flyover">
 <div class="wrap hero-wrap">
  <div class="planet-shell" aria-hidden="true">
    <img srcset="/art/earth-small.webp 900w, /art/earth.webp 1640w" sizes="(max-width:630px) min(145vw, 59svh), (max-width:900px) 100vw, 86vw" fetchpriority="high" alt="" width="1640" height="1240" src="/art/earth.webp">
    <svg class="orbit-path" viewBox="0 0 820 620" fill="none">
      <defs><linearGradient id="ice"><stop stop-color="#a4eaff" stop-opacity=".03"/><stop offset=".35" stop-color="#a4eaff"/><stop offset=".7" stop-color="#fff"/><stop offset="1" stop-color="#b5cbff" stop-opacity=".13"/></linearGradient></defs>
      <path id="track-under" stroke="#030711" opacity=".35" stroke-width="4"/>
      <path id="track-line" stroke="url(#ice)" stroke-width="1.7"/>
    </svg>
    <div id="local-pin"><span>London</span></div><div class="ship-path"><div id="ship">${icon(0)}</div></div>
  </div>
  <div class="hero-text">
    <label class="target">
      <span id="target-name" aria-hidden="true">International Space Station</span>
      <select id="target" aria-label="Choose spacecraft"><option value="25544">International Space Station</option><option value="43619">NovaSAR-1</option><option value="101605">OneWeb-1001</option></select>${down}
    </label>
    <h1 id="hero-h">A pass over<br>
     <label class="place"><span id="city-name" aria-hidden="true">London</span><select id="place" title="Choose the nearest UK location" aria-label="Choose your nearest UK location">${locations}</select>${down}</label>
    </h1>
    <div class="pass-info">
      <p id="pass-text" role="status">Finding the next pass above your horizon…</p>
      <div class="hero-guide">
       <a class="more-times" href="#tonight">What can I see tonight? ${arrow}</a>
       <button type="button" class="more-times" id="more-times" disabled aria-haspopup="dialog"><span id="schedule-label">Pass schedule</span></button>
      </div>
    </div>
    <div class="hero-actions">
      <button class="btn btn--primary" id="play" disabled type="button"><svg viewBox="0 0 16 16" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M2 1 15 8 2 15Z"/></svg><span>Play flyover</span></button>
      <a href="#globe" class="btn btn--secondary">Explore Earth ${down}</a>
    </div>
  </div>
  <div class="timeline" id="timeline">
   <div class="telemetry">
    <div><label id="pass-time" for="scrubber">Flyover time</label><span id="pass-date"></span></div>
    <div id="pass-orbit"><b id="pass-height"></b> km altitude <span>·</span> <b id="pass-speed"></b> km/s</div>
   </div>
   <div class="ruler"><div id="sighting-bar" hidden></div><div id="progress"></div><input id="scrubber" type="range" min="0" max="1000" value="280" aria-label="Flyover time" disabled></div>
   <div class="ticks"><span id="start-time"></span><span id="peak-time">Pass preview</span><span id="end-time"></span></div>
  </div>
 </div>
 <dialog id="schedule" aria-labelledby="schedule-title" class="ou-dialog"><div>
    <button type="button" id="close-schedule" class="dialog-x" aria-label="Close schedule">${x}</button>
    <p id="schedule-object"></p><h2 id="schedule-title">Pass schedule</h2>
    <div id="night-guide"></div>
    <div id="schedule-views" hidden role="group" aria-label="Choose schedule">
      <button type="button" id="sightings-only">Possible sightings</button>
      <button type="button" id="full-schedule">All listed passes</button>
    </div>
    <div id="passes"></div>
    <p class="smallprint" id="visibility-note"></p><a href="/about/#predictions">How pass times work ${arrow}</a>
 </div></dialog>
</section>
<section id="globe" aria-labelledby="globe-title">
 <div class="wrap tracker">
  <div class="geo-heading">
    <div><div class="globe-heading-line"><h2 id="globe-title" tabindex="-1">Satellite globe</h2>
      <button type="button" id="globe-theme" aria-label="Light mode for the globe" aria-pressed="false" title="Switch to light mode">
        ${iconPath('M17 12A5 5 0 1 1 7 12A5 5 0 1 1 17 12M12 1V3M12 21V23M1 12H3M21 12H23M4.2 4.2L5.7 5.7M18.3 18.3L19.8 19.8M4.2 19.8L5.7 18.3M18.3 5.7L19.8 4.2')}
        ${iconPath('M21 14A9 9 0 1 1 10 3A9 9 0 0 0 21 14Z')}
      </button></div><p id="counts">Calculating orbits…</p></div>
    <div class="time-console">
      <div id="world-time">UK time</div>
      <div class="speeds" role="group" aria-label="Simulation speed">
        <button data-speed="0" aria-label="Pause clock" aria-pressed="false">${iconPath('M8 6V18M16 6V18')}</button><button data-speed="1" aria-pressed="true">Now</button><button data-speed="60" aria-pressed="false">60×</button><button data-speed="600" aria-pressed="false">600×</button>
      </div>
    </div>
  </div>
  <div id="observation">
   <div class="map-shell">
    <div class="scope" role="group" aria-label="Satellite group">
     <button data-area="uk" aria-pressed="true">UK-linked</button><button data-area="above" aria-pressed="false">Above me</button><button data-area="land" aria-pressed="false">Over UK land</button><button data-area="all" aria-pressed="false">All</button>
    </div>
    <a id="chosen-pass" href="#tonight" hidden><span></span><span>Back to Tonight ${arrow}</span></a>
    <p id="scope-help"></p>
    <p id="local-status" role="status" hidden></p>
    <div id="world">

      <canvas class="surface" aria-hidden="true"></canvas>
      <canvas class="objects" role="img" tabindex="0" aria-label="Interactive 3D globe. Use arrow keys to rotate. Plus and minus zoom. Home opens your local view. Select a satellite from the list for details."></canvas>
      <div class="pointer-tag" hidden></div><span class="texture-alert" hidden>Earth imagery unavailable</span>
      <div class="map-buttons">
        <button type="button" data-zoom="in" aria-label="Zoom in">${iconPath('M5 12H19M12 5V19')}</button>
        <button type="button" data-zoom="out" aria-label="Zoom out">${iconPath('M5 12H19')}</button>
        <button type="button" data-zoom="home" aria-label="Zoom to my location" title="Zoom to my location">${iconPath('M20 12A8 8 0 1 1 4 12A8 8 0 1 1 20 12M12 1V6M12 18V23M1 12H6M18 12H23M11 12H13')}</button>
      </div>
      <div id="local-view" hidden>
        <div class="local-forecast" role="group" aria-label="Local pass forecast">
          <div id="pass-kind"></div>
          <div class="pass-line"><strong id="pass-name"></strong><span id="pass-clock" role="timer"></span></div>
          <time id="pass-when"></time>
          <div id="pass-look"></div>
        </div>
        <div id="local-terrain">
         <canvas id="local-map" aria-hidden="true"></canvas>
         <canvas id="local-points" role="img" tabindex="0" aria-label="Local satellite view" aria-describedby="pass-look local-hint"></canvas>
         <div id="area-zoom" class="map-buttons">
           <button type="button" id="nearer" aria-label="Zoom local map in">${iconPath('M5 12H19M12 5V19')}</button>
           <button type="button" id="farther" aria-label="Zoom local map out">${iconPath('M5 12H19')}</button>
           <button type="button" id="locate-again" aria-label="Update my location" title="Update my location">${iconPath('M20 12A8 8 0 1 1 4 12A8 8 0 1 1 20 12M12 1V6M12 18V23M1 12H6M18 12H23M11 12H13')}</button>
         </div>
        </div>
      </div>
    </div>
    <p id="local-hint"></p>
    <div class="map-key"><span class="legend"><i></i>UK-linked</span><span class="legend"><i></i>Other</span><span class="legend"><i></i>Station</span><span class="legend"><i></i>City</span><span>Drag to rotate</span></div>
   </div>
   <div class="browser-pane">
    <div id="explore-list">
      <div class="search-rail">
       <label>${iconPath('M18 10.5A7.5 7.5 0 1 1 3 10.5A7.5 7.5 0 1 1 18 10.5M16 16 21 21')}<input id="search-sat" type="search" placeholder="Name or catalogue ID"  aria-label="Find a satellite by name, NORAD or launch designation" autocomplete="off" maxlength="90"></label>
       <button id="filter-btn" aria-label="Filters" type="button" aria-expanded="false" aria-controls="filters">${iconPath('M3 7H8M13 7H21M11 4A3 3 0 1 0 11 10A3 3 0 1 0 11 4M3 17H12M18 17H21M15 14A3 3 0 1 0 15 20A3 3 0 1 0 15 14')}<span>Filters</span></button>
       <button type="button" id="panel-toggle" aria-expanded="false" aria-controls="matches filters" aria-label="Open satellite list" title="Open satellite list">${iconPath('M8 6H20M8 12H20M8 18H20M3.5 6H4M3.5 12H4M3.5 18H4')}${x}</button>
      </div>
      <div id="filters" hidden>
       <label>UK connection<select id="uk-link"><option value="">Any</option><option value="built">Built in the UK</option><option value="operator">UK owner / operator on record</option><option value="registered">UK register</option><option value="ukCode">UK catalogue code</option></select></label>
       <label>Launch provider or agency<select id="agency"><option value="">Any</option></select></label>
       <label>Mission<select id="purpose"><option value="">Any</option></select></label>
       <label>Altitude<select id="altitude"><option value="">All heights</option><option value="low">Under 2,000 km</option><option value="med">2,000 to &lt;30,000 km</option><option value="high">30,000 km and up</option></select></label>
       <p>Filters use documented links in the <a href="/archive/">archive</a>. Only some records have a documented builder or operator.</p>
       <div><button type="button" id="clear-filters">Reset</button><button type="button" id="apply">Show results</button></div>
      </div>
      <div id="matches">
        <div id="sky-choices" hidden>
         <label>Above me<select id="sky-filter" aria-label="Visibility above me">
          <option value="">All above 10°</option>
          <option value="sunlit">Sunlit in a dark sky</option>
          <option value="bright">Likely visible · ISS</option>
         </select></label>
         <p id="sky-hint"></p><span id="sky-short"></span><a href="#tonight"><span>Plan a sighting tonight</span><b>Tonight</b> ${arrow}</a>
        </div>
        <div class="results-label"><label for="search-sat" id="results-total">Satellite list</label><button id="list-reset" type="button" hidden>Reset</button></div>
        <div id="targets"></div>
        <div class="pager"><button id="previous" aria-label="Previous satellites">${arrow}</button><span id="page-number" aria-live="polite"></span><button id="following" aria-label="Next satellites">${arrow}</button></div>
      </div>
    </div>
    <div id="panel-current" hidden>
      <button id="panel-selection" type="button" aria-controls="selected" aria-expanded="false"><strong></strong> ${down}</button>
      <button id="panel-reset" type="button" aria-label="Clear satellite selection">${x}</button>
    </div>
    <div id="selected" hidden></div>
   </div>
  </div>
  <div class="data-row">
    <label>${iconPath('M19 10C19 15 12 22 12 22S5 15 5 10A7 7 0 1 1 19 10M14.5 10A2.5 2.5 0 1 1 9.5 10A2.5 2.5 0 1 1 14.5 10')}<select id="world-city" aria-label="Globe location">${locations}</select></label>
    <a id="data-state" href="/about/#orbits">CelesTrak orbit estimates</a>
  </div>
  <p id="error-notice" role="alert" hidden></p>
 </div>
</section>
${nightSection(locations)}`;
export function mount(){
  // Keep old replay bookmarks working after moving the film into Stories.
  function legacyFlight(){
    if(location.hash!=='#black-arrow')return false;
    location.replace('/stories/#black-arrow');return true;
  }
  if(legacyFlight())return;
  window.addEventListener('hashchange',legacyFlight);
  startTracker();
}
