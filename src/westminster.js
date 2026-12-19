// Architectural elevation in decimetres. Parliament's 96 m tower provides
// the datum. Dial diameter 7 m, centre 55 m above ground. Architectural
// details are interpreted at screen scale, not a measured conservation plan.
const series=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const span=(x,y,w,h,fill)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"/>`;
const course=(y,width=125,thick=5)=>`<g transform="translate(${-width/2} ${y})">
 ${span(1,0,width-2,thick+4,'#483f34')}${span(0,0,width,thick,'url(#wt-stone)')}
 <path d="M0 0H${width}M3 ${thick*.6}H${width-5}" stroke="#faedc5" stroke-width="1.3"/>
</g>`;
const finial=(x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s})">
 <path d="M-5 0L-4-21L0-45L4-21L5 0" fill="#997b4d" stroke="#d0b383" stroke-width="1.2"/>
 <path d="M-3 0V-21L0-44M-5-22H5M-5-4H5" stroke="#ffe2a5" stroke-width="1.5"/>
 <path d="M1 0V-20L3-23L1-29" stroke="#443929" stroke-width="2"/>
 <circle cy="-44" r="1.9" fill="#dfb16b"/>
</g>`;
const dial=`<g transform="translate(0 410)">
 <rect x="-44" y="-44" width="88" height="88" fill="#544e41"/>
 ${series(4,i=>`<g transform="rotate(${i*90})" stroke="#dfb777" fill="none" stroke-width="1.25">
   <path d="M-41-9V-41H-10Q-35-36-41-9Z"/><path d="M-39-39L-27-27M-40-29L-20-40"/>
   <circle cx="-34" cy="-34" r="4.8"/><circle cx="-36" cy="-25" r="2.6"/>
 </g>`)}
 <circle r="38" fill="#1f303b" stroke="#efce8d" stroke-width="2"/>
 <circle r="35" fill="#eee9d8" stroke="#b39662"/>
 <g stroke="#213345" fill="none">
 ${series(60,i=>`<path d="M0-35V-${i%5?33:31}" transform="rotate(${6*i})" stroke-width="${i%5?.64:1.55}"/>`)}
 <circle r="32"/><circle r="23" stroke-width="1.1"/><circle r="20" stroke-width=".7"/>
 ${['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'].map((label,i)=>`<g transform="rotate(${i*30})">
 <text text-anchor="middle" x="0" y="-24" font-size="9" font-weight="700" fill="#152f40" stroke="none" font-family="Times New Roman,serif">${label}</text>
 <path d="M0-20V-5M0-14L5-19" stroke-width=".45"/></g>`).join('')}
 <path d="M-21-13L-1 0L26-16" stroke-width="2.6"/>
 </g><circle r="3.4" fill="#ad8546"/>
</g>`;
const shafts=series(6,i=>`<g transform="translate(0 ${480+i*74})">
 ${series(6,j=>`<g transform="translate(${-46+15*j} 0)">
  <path d="M1 70V13L7 5L13 13V70Z" fill="#665d50" stroke="#c6b18d" stroke-width="1.3"/>
  <path d="M2 67V16L7 8L12 16V67Z" fill="url(#wt-glass)"/>
  <path d="M7 9V69M1 27H13M1 53H13M1 35H13" stroke="#a99a80" stroke-width="1.2"/>
  <path d="M0 71V4h1V71M13 71V4" stroke="#f1d9b4" stroke-width="1.25"/>
 </g>`)}
 ${course(0,105,3)}
</g>`);
const ribs=series(2,i=>`<g transform="translate(${i?52:-52} 0)">
 ${span(-8,347,16,603,'url(#wt-edge)')}
 ${series(8,j=>`<path d="M-9 ${405+j*73}h18v5H-9Z" fill="url(#wt-edge)" stroke="#6d604c" stroke-width="1"/>`)}
 <path d="M-6 941V355L0 333L6 355V941" fill="none" stroke="#dfcfad" stroke-width="2"/>
 <path d="M0 350V945" stroke="#64513b" stroke-width="1.8"/>
 ${finial(0,354,1.85)}
</g>`);
export const tower=`<svg viewBox="-74 0 148 960" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
 <defs>
 <linearGradient id="wt-stone"><stop stop-color="#b6a48c"/><stop offset=".18" stop-color="#e5d4aa"/><stop offset=".64" stop-color="#bfa982"/><stop offset="1" stop-color="#7e705e"/></linearGradient>
 <linearGradient id="wt-edge"><stop stop-color="#695d50"/><stop offset=".18" stop-color="#f1deba"/><stop offset=".54" stop-color="#aa9370"/><stop offset=".76" stop-color="#e8cda3"/><stop offset="1" stop-color="#514231"/></linearGradient>
 <linearGradient id="wt-glass" x2=".1" y2="1"><stop stop-color="#2f322f"/><stop offset=".36" stop-color="#805f37"/><stop offset=".4" stop-color="#53493e"/><stop offset="1" stop-color="#292e32"/></linearGradient>
 <linearGradient id="wt-slate"><stop stop-color="#769098"/><stop offset=".4" stop-color="#405361"/><stop offset=".7" stop-color="#243a49"/><stop offset="1" stop-color="#142738"/></linearGradient>
 <pattern id="wt-ashlar" width="16" height="10" patternUnits="userSpaceOnUse"><path d="M0 0H16M0 5H16M2 0V5M10 5V10" fill="none" stroke="#674e39" stroke-width=".8"/></pattern>
 <pattern id="wt-louvre" width="10" height="4.6" patternUnits="userSpaceOnUse"><rect width="10" height="4.6" fill="#151d20"/><path d="M0 0H10" stroke="#af9676" stroke-width="1.7"/></pattern>
 </defs>
 ${span(-60,319,120,641,'url(#wt-stone)')}
 ${span(-60,319,120,641,'url(#wt-ashlar)')}
 ${shafts}${dial}${ribs}
 ${course(455,118,4)}${course(469,132,6)}
 ${span(-45,462,90,7,'#5b4934')}
 <path d="M-42 465H42" stroke="#ebc576" stroke-width="4" stroke-dasharray="2 1 1.5 1"/>
 ${course(350,130,5)}${course(361,122,3)}${course(919,129,5)}
 ${span(-59,925,118,35,'url(#wt-edge)')}
 ${series(7,i=>`<path d="M${-53+i*15.6} 953v-15l6-7 6 7v15Z" fill="#3b3b35" stroke="#d2b993" stroke-width="2"/>`)}
 ${course(951,129,6)}
 <path d="M-48 320V232H48V320" fill="url(#wt-slate)"/>
 ${series(8,i=>`<g transform="translate(${-48+i*12} 0)">
 ${span(1,246,10,67,'url(#wt-louvre)')}
 <path d="M0 314V236M2 304V251L6 242L10 251V304" stroke="#c1a677" stroke-width="1.65" fill="none"/>
 </g>`)}
 ${course(311,109,6)}${course(325,126,5)}${course(342,133,5)}
 ${series(12,i=>`<path d="M${-56+i*9.6} 342v-8l3-3 3 3v8Z" fill="#27333c"/>`)}
 <path d="M-55 238L-22 133H22L55 238Z" fill="url(#wt-slate)" stroke="#cfa773" stroke-width="1.5"/>
 ${series(9,i=>`<path d="M${-50+12.5*i} 235L${-22+5.5*i} 137" stroke="#c2a778" stroke-width="1.4"/>`)}
 ${series(12,i=>`<path d="M${-24-i*2.6} ${142+i*8}H${24+i*2.6}" stroke="#172b3c" stroke-width="1.4"/>`)}
 ${course(229,112,4)}${course(240,105,3)}
 ${[-46,-24,0,24,46].map(x=>finial(x,229,.82)).join('')}
 ${span(-22,88,44,50,'url(#wt-edge)')}
 ${series(5,i=>`<path d="M${-17+i*7.5} 130V104L${-15+i*7.5} 97L${-13+i*7.5} 104V130Z" fill="#253946"/>`)}
 ${course(133,56,5)}${course(90,54,4)}
 <path d="M-26 90L0 16L26 90Z" fill="url(#wt-slate)" stroke="#cbab75" stroke-width="2"/>
 <path d="M-13 90L0 22L13 90M0 0V90M-21 80H21M-11 50H11" fill="none" stroke="#c6a678" stroke-width="1.9"/>
 <circle cy="17" r="3.2" fill="#dec682"/>
</svg>`;
