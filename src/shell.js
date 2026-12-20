import {arrow,escape,iconPath,x} from './ui.js';
import {brandLink,siteName} from './brand.js';
const brand=brandLink();
export const pages={
  home:['Satellite tracker and space archive','Watch a satellite pass over your UK city, turn a 3D globe and trace British spacecraft back to the rockets that launched them.'],
  archive:['Rocket and satellite archive','Compare launch vehicles at scale and browse UK-linked satellites, launch providers, spaceports and mission records.'],
  stories:['Space stories and maps','Follow OneWeb around the world, chart the history of spaceflight and explore the factories and launch sites behind British space.'],
  tools:['Spaceflight calculators','Compare payloads across 18 rockets including Starship, estimate launch cost, rotate a packed satellite and play back an orbit.'],
  about:['Data and methods','Find out how we estimate satellite passes and how UK launch and licensing records connect to spacecraft in orbit.'],
  missing:['Page not found',`Find a satellite, browse the launch archive or return to ${siteName}.`]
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
    <a href="${home?'#tonight':'/#tonight'}" id="nav-tonight">Tonight</a>
    ${['archive','stories','tools','about'].map(label=>`<a href="/${label}/" ${page===label?'aria-current="page"':''}>${label[0].toUpperCase()+label.slice(1)}</a>`).join('')}
  </nav>
 </div></header>`;
}
const links=[
 ['Archive',['Rocket comparison','/archive/'],['Launch map','/archive/?tab=missions&view=map'],['Satellites','/archive/?tab=satellites'],['Spaceports','/archive/?tab=sites']],
 ['Stories',['OneWeb flights','/stories/#map'],['Space history','/stories/#history'],['Black Arrow','/stories/#black-arrow'],['Satellite factories','/stories/#factories'],['UK launch plans','/stories/#future']],
 ['Tools',['Payload capacity','/tools/#capacity'],['Launch cost','/tools/#cost'],['Fairing fit','/tools/#fit'],['Orbit calculator','/tools/#orbit']]
];
const footer=`<footer class="closing"><div class="wrap">
 <div class="footnav">
  <div>${brand}<p>An independent guide to Britain’s place in space, by Yash Kumar.</p></div>
  ${links.map(([title,...items])=>`<div><h3>${title}</h3>${items.map(([label,url])=>`<a href="${url}">${label}</a>`).join('')}</div>`).join('')}
 </div>
 <div class="byline"><span>© ${new Date().getUTCFullYear()} ${siteName}</span><a href="/about/#sources">Data &amp; image credits</a><a href="/about/#privacy">Privacy &amp; use</a><a href="https://github.com/imyashak/over-the-uk">GitHub</a></div>
</div></footer>`;
export function layout({page,css,js,theme,engine,html,origin}){
  const [name,desc]=pages[page],home=page==='home',title=home?siteName+' · '+name:name+' · '+siteName;
  const path=home?'/':'/'+page+'/';
  return `<!doctype html>
<html lang="en-GB" data-type="software" data-radius="round" data-buttons="pill">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${escape(title)}</title><meta name="description" content="${escape(desc)}">
<meta name="page-type" content="software"><meta name="site-kind" content="software">
<meta name="application-name" content="${siteName}">
<meta name="apple-mobile-web-app-title" content="${siteName}">
<meta name="theme-color" content="#030811">
<link rel="icon" href="/favicon-32.png?v=3" sizes="32x32" type="image/png">
<link rel="icon" href="/favicon.svg?v=3" sizes="any" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png?v=3" sizes="180x180">
<meta property="og:title" content="${escape(title)}"><meta property="og:description" content="${escape(desc)}">
<meta property="og:type" content="website"><meta property="og:site_name" content="${siteName}"><meta property="og:locale" content="en_GB">
<meta property="og:image" content="${origin}/share.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${siteName} satellite tracker with a night view of Europe from space">
<meta name="twitter:card" content="summary_large_image">
${page==='missing'?'<meta name="robots" content="noindex">':origin?`<link rel="canonical" href="${origin+path}"><meta property="og:url" content="${origin+path}">`:''}
<link rel="preload" href="/fonts/manrope.woff2" as="font" type="font/woff2" crossorigin>
${home?'<link rel="preload" href="/art/earth.webp" as="image" imagesrcset="/art/earth-small.webp 900w, /art/earth.webp 1640w" imagesizes="(max-width:630px) min(145vw, 59svh), (max-width:900px) 100vw, 86vw" fetchpriority="high">':''}
<script src="${theme}"></script>
<link rel="stylesheet" href="${css}">
<script type="module" src="${js}"></script>
</head>
<body data-page="${page}" ${home?`data-engine="${engine}"`:''}>
${header(page)}
<main id="main">
${page!=='missing'&&page!=='about'?'<noscript><p>Enable JavaScript for interactive tracking, records and calculations. <a href="/about/">Read the data guide</a>.</p></noscript>':''}
${html}
</main>
${footer}
</body>
</html>`
}
