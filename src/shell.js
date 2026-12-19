import {arrow,escape,iconPath,x} from './ui.js';
import {feature} from './flight.js';
export const logo='<svg width="36" height="36" viewBox="0 0 36 36" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M4 21A14 14 0 0 1 24 5M32 15a14 14 0 0 1-20 16M2 26Q18 14 34 10M6 30Q19 20 31 17"/><circle stroke="none" fill="currentColor" cx="29" cy="5" r="2.7"/></svg>';
const brand=`<a href="/" class="brand" aria-label="Over the UK home">${logo}Over the UK</a>`;
export const pages={
  home:['Satellite tracker and space archive','Watch a satellite pass over your UK city, turn a 3D globe and trace British spacecraft back to the rockets that launched them.'],
  archive:['Rocket and satellite archive','Compare launch vehicles at scale and browse UK-linked satellites, launch providers, spaceports and mission records.'],
  stories:['Space stories and maps','Follow OneWeb around the world, chart the history of spaceflight and explore the factories and launch sites behind British space.'],
  tools:['Spaceflight calculators','Compare payloads across 18 rockets including Starship, estimate launch cost, rotate a packed satellite and play back an orbit.'],
  about:['Data and methods','Find out how we estimate satellite passes and how UK launch and licensing records connect to spacecraft in orbit.'],
  missing:['Page not found','Find a satellite, browse the launch archive or return to Over the UK.']
};
function header(page){
 const home=page==='home';
 return `<header class="nav darknav"><div class="wrap">
  <a class="skip-link" href="#main">Skip to content</a>${brand}
  <div class="nav-tools">
    <div class="nav-clock">${iconPath('M21 12A9 9 0 1 1 3 12A9 9 0 1 1 21 12M12 6V12L15 14')}<time id="uk-time"></time><span>UK time</span></div>
    <button id="site-theme" type="button" aria-label="Switch site to light mode" hidden>
     ${iconPath('M17 12A5 5 0 1 1 7 12A5 5 0 1 1 17 12M12 1V3M12 21V23M1 12H3M21 12H23M4.2 4.2L5.7 5.7M18.3 18.3L19.8 19.8M18.3 5.7L19.8 4.2M4.2 19.8L5.7 18.3')}
     ${iconPath('M20.8 14.1A9 9 0 0 1 9.9 3.2 9 9 0 1 0 20.8 14.1Z')}
     <span>Light mode</span>
    </button>
  </div>
  <button id="menu-toggle" class="nav__toggle" aria-expanded="false" aria-controls="navigation" type="button"><span>Menu</span>${iconPath('M3 8H21M3 16H21')}${x}</button>
  <nav id="navigation" aria-label="Main">
    <a href="${home?'#flyover':'/'}" id="nav-fly" ${home?'aria-current="location"':''}>Flyover</a>
    <a href="${home?'#globe':'/#globe'}" id="nav-earth">Globe</a>
    ${['archive','stories','tools','about'].map(label=>`<a href="/${label}/" ${page===label?'aria-current="page"':''}>${label[0].toUpperCase()+label.slice(1)}</a>`).join('')}
  </nav>
 </div></header>`;
}
const links=[
 ['Archive',['Rocket comparison','/archive/'],['Launch map','/archive/?tab=missions&view=map'],['Satellites','/archive/?tab=satellites'],['Spaceports','/archive/?tab=sites']],
 ['Stories',['OneWeb flights','/stories/#map'],['Space history','/stories/#history'],['Satellite factories','/stories/#factories'],['UK launch plans','/stories/#future']],
 ['Tools',['Payload capacity','/tools/#capacity'],['Launch cost','/tools/#cost'],['Fairing fit','/tools/#fit'],['Orbit calculator','/tools/#orbit']]
];
const footer=`<footer class="closing"><div class="wrap">
 <div class="footnav">
  <div>${brand}<p>An independent guide to Britain’s place in space, by Yash Kumar.</p></div>
  ${links.map(([title,...items])=>`<div><h3>${title}</h3>${items.map(([label,url])=>`<a href="${url}">${label}</a>`).join('')}</div>`).join('')}
 </div>
 <div class="byline"><span>© ${new Date().getUTCFullYear()} Over the UK</span><a href="/about/#sources">Data &amp; image credits</a><a href="/about/#privacy">Privacy &amp; use</a><a href="https://github.com/imyashak/over-the-uk">GitHub</a></div>
</div></footer>`;
export function layout({page,css,js,theme,engine,html,origin}){
  const [name,desc]=pages[page],home=page==='home',title=home?'Over the UK · '+name:name+' · Over the UK';
  const path=home?'/':'/'+page+'/';
  return `<!doctype html>
<html lang="en-GB" data-type="software" data-radius="round" data-buttons="pill">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${escape(title)}</title><meta name="description" content="${escape(desc)}">
<meta name="page-type" content="software"><meta name="site-kind" content="software">
<meta name="theme-color" content="#030811">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<meta property="og:title" content="${escape(title)}"><meta property="og:description" content="${escape(desc)}">
<meta property="og:type" content="website"><meta property="og:site_name" content="Over the UK"><meta property="og:locale" content="en_GB">
<meta property="og:image" content="${origin}/share.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Over the UK satellite tracker with a night view of Europe from space">
<meta name="twitter:card" content="summary_large_image">
${page==='missing'?'<meta name="robots" content="noindex">':origin?`<link rel="canonical" href="${origin+path}"><meta property="og:url" content="${origin+path}">`:''}
<link rel="preload" href="/fonts/manrope.woff2" as="font" type="font/woff2" crossorigin>
${home?'<link rel="preload" href="/art/earth.webp" as="image" imagesrcset="/art/earth-small.webp 900w, /art/earth.webp 1640w" imagesizes="(max-width:630px) min(145vw, 59svh), (max-width:900px) 100vw, 86vw" fetchpriority="high">':'<link rel="preload" href="/fonts/instrument-sans.woff2" as="font" type="font/woff2" crossorigin>'}
<script src="${theme}"></script>
<link rel="stylesheet" href="${css}">
<script type="module" src="${js}"></script>
</head>
<body data-page="${page}" ${home?`data-engine="${engine}"`:''}>
${header(page)}
<main id="main">
${page!=='missing'&&page!=='about'?'<noscript><p>Enable JavaScript for interactive tracking, records and calculations. <a href="/about/">Read the data guide</a>.</p></noscript>':''}
${html}
${home?feature:''}
</main>
${footer}
</body>
</html>`
}
