// A fictional coastal launch site. The terrain, towers and sky are separate
// layers so the rocket baseline and the measuring scale stay fixed on resize.
import {iconPath} from './ui.js';
const sun=iconPath('M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5M17 12a5 5 0 1 1-10 0a5 5 0 1 1 10 0');
const moon=iconPath('M20.8 13A9 9 0 1 1 11 3.2A7 7 0 0 0 20.8 13Z');
export function stageHeader(title){
  return `<div class="ar-skybar"><span aria-live="polite">${title}</span><button type="button" data-light aria-label="Day and night lighting" aria-pressed="false"><span>${sun} Day</span><span>${moon} Night</span></button></div>`;
}
function stars(){
  let seed=1101;
  function sample(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
  return [1,2,3].map((i)=>{
    let d='';
    for(let j=0;j<250/i**2;j++)d+=`M${Math.round(sample()*1080)} ${Math.round(sample()*552)}h.1`;
    return `<path d="${d}" opacity="${i===1?.58:.87}" stroke-width="${i}"/>`;
  }).join('');
}
const steelwork=Array.from({length:10},(_,i)=>{const y=111+19*i;
  return `<g transform="translate(0 ${y})">
   <path d="M17 0H50M18 2H49L18 19M18 0L49 19M34 0L50 19" fill="none" stroke="currentColor" stroke-width="1.9"/>
   <path d="M18 1L48 19M34 0L48 16M21 1H49" fill="none" stroke="#b6c6ca" stroke-width=".8" opacity=".48"/>
   ${i%2===0?`<path d="M12-2H54V3H12Z" fill="currentColor"/><path d="M12 0V-6H54V0M18-6V0M45-6V0" stroke="currentColor" stroke-width="1" fill="none"/>
   <path d="M16-1H25M40-1H48" stroke="#f7c38d" stroke-width="1.5"/>`:''}
  </g>`;
}).join('');
const tower=`<svg viewBox="0 0 66 314" aria-hidden="true" preserveAspectRatio="xMidYMax meet">
 <g fill="currentColor">
  <path d="M16 103H20V310H16ZM31 100H36V310H31ZM47 104H51V310H47ZM6 300H60V314H6ZM10 294H56V301H10Z"/>
  <path d="M39 164H47V296H39ZM31 111V59H36V111M25 99V70H29V99Z"/>
  <path d="M14 102H53V107H14ZM19 86H49V89H19ZM24 63H43V67H24Z"/>
 </g>
 <path d="M31 97V11M37 99V53M26 64L31 15L36 64M29 45L35 40M31 51L36 57M18 101L27 64H40L48 103M20 90L42 72L25 72L43 87M14 102V98H52V102M23 122L21 286M26 121V289M18 231L7 300M48 227L60 300" stroke="currentColor" stroke-width="1.7" fill="none"/>
 <path d="M40 97V291M43 114V296M16 114V293" stroke="#8eb1c6" stroke-width="1" fill="none" opacity=".75"/>
 ${steelwork}
 <path d="M35 112V298M37 153V298" stroke="#96aabe" stroke-width="1.2" opacity=".57"/>
 <circle cx="31" cy="11" r="2.3" fill="#ff6d52"/>
 <circle cx="31" cy="11" r="7" fill="#ff350e" opacity=".13"/>
 <circle cx="31" cy="11" r="1" fill="#fff5c5"/>
</svg>`;
export const scenery=`<div class="ar-landscape" aria-hidden="true">
  <div class="ar-day"></div>
  <svg viewBox="0 0 1080 680" preserveAspectRatio="xMidYMid slice" class="ar-stars">
    <g fill="none" stroke="#d4e6ff" stroke-linecap="round">${stars()}</g>
    <g fill="#fff">
      <path d="M292 118l1.3 6 5 .7-5 1-1.3 6-1-6-5-1 5-.7ZM829 312l1.1 6 5 .7-5 1-1.1 6-1-6-5-1 5-.7Z"/>
    </g>
  </svg>
  <svg viewBox="0 0 52 52" class="ar-moon">
   <defs>
    <radialGradient id="arLunar" cx=".3" cy=".34" r=".7"><stop stop-color="#ffffff"/><stop offset=".74" stop-color="#cadeee"/><stop offset="1" stop-color="#96b9d4"/></radialGradient>
   </defs>
   <circle cx="26" cy="26" r="23" fill="url(#arLunar)"/>
   <g fill="#566887" opacity=".19">
    <path d="M13 15L21 18L22 23L17 28L13 25L10 19ZM19 36L23 31L31 31L33 38L31 43L24 43L21 42ZM7 28L10 30L15 36L12 39L8 34Z"/>
    <circle cx="31" cy="15" r="4"/><circle cx="21" cy="23" r="2"/>
   </g>
   <path d="M21 3.6A23 23 0 0 1 32 48.2C49 39 42 7 21 3.6Z" fill="#3c5d87" opacity=".25"/>
  </svg>
  <svg class="ar-horizon" viewBox="0 0 1000 266" preserveAspectRatio="none">
    <defs>
      <linearGradient id="arMist" x1="0" y1=".8" x2="1" y2="0"><stop stop-color="#ffcda1"/><stop offset=".54" stop-color="#fff4dc" stop-opacity=".55"/><stop offset="1" stop-color="#e0f7ff" stop-opacity=".2"/></linearGradient>
      <linearGradient id="arSea" x2="0" y2="1"><stop stop-color="#8db5d1"/><stop offset=".33" stop-color="#49779d"/><stop offset="1" stop-color="#192e4a"/></linearGradient>
      <radialGradient id="arGlow"><stop stop-color="#ffbd71"/><stop offset=".3" stop-color="#ff873a" stop-opacity=".4"/><stop offset="1" stop-color="#ffa568" stop-opacity="0"/></radialGradient>
      <g id="arCrane" stroke="currentColor" fill="none" stroke-width="1.5">
        <path d="M0 0V-60L5-75V0M-10-58H56V-54H-10ZM-10-58L5-75L54-58M8-59L4-34L1-30L6-22L0-14L5-6M48-53V-32"/>
      </g>
      <g id="arTankSite">
        <path d="M0 0V-29Q11-37 22-29V0ZM23 0V-18Q36-27 48-18V0ZM51-7V-15Q63-24 76-15V-7Z"/>
        <path d="M2-21H22M24-10H48M2-13H22M58-16V-23H70V-16" fill="none" stroke="#A0C5D7" opacity=".4"/>
      </g>
    </defs>
    <g class="ar-mist" fill="url(#arMist)">
      <path d="M-20 33Q26 31 89 34L141 38L208 36L218 40L268 41L313 47L219 48L141 44L123 50L70 50L40 46L-20 50ZM745 42L828 37L877 27L926 25L945 20L1010 16V38L916 37L826 43ZM131 76L361 80L372 77L446 81L467 84L582 85L433 91L265 83L138 82ZM672 96L823 90L894 83L909 88L1000 81V97L896 97L819 93Z"/>
      <path d="M53 61L234 65L281 68L204 68ZM608 70L706 62L798 62L754 67ZM534 108L582 105L612 109L824 107L847 113L582 113ZM90 113L220 104L268 104L282 110L323 110L262 115Z" opacity=".4"/>
    </g>
    <path d="M0 124L24 131L50 127L66 132L94 127L126 145L171 144L218 162L323 166L381 148L421 154L477 151L518 158L632 146L667 148L729 133L763 137L780 129L804 135L875 114L942 120L1000 103V240H0Z" fill="var(--distant)"/>
    <path d="M0 163L114 148L184 161L220 159L260 171L288 169L402 180L549 176L617 167L687 175L712 171L753 166L798 146L858 145L872 131L881 134L919 128L938 139L1000 130V235H0Z" fill="var(--hills)"/>
    <path d="M0 182H1000V228H0Z" fill="url(#arSea)"/>
    <path d="M152 185H394M87 192H256M98 202H319M469 205H555M548 191H763M268 195H405M777 201H855M514 186H670M423 192H517M731 188H844" fill="none" stroke="#e7fafa" stroke-width="1.4" opacity=".41"/>
    <g fill="var(--shore)" color="var(--shore)">
      <use href="#arCrane" transform="translate(910 198) scale(-1 1)"/>
      <use href="#arCrane" transform="translate(894 198) scale(-.72 .72)"/>
      <use href="#arTankSite" x="71" y="210"/>
      <use href="#arTankSite" x="365" y="215"/>
      <path d="M0 185L31 187V173H49V176H55V192L165 206L200 211L382 207L488 211L550 209H631L661 200V188H670V185H698V202L737 206L815 203V191H832V188H854V177H905V182H919V153H984V190H1000V245H0Z"/>
      <path d="M633 211V180H637V211M647 201V166H652V201M332 208V180H340V208M320 208V153H324V208M343 210V191H353V210"/>
      <path d="M372 211V183H417V209M317 157H328M652 176H691V196M645 170H659M839 196V155M847 197V161M856 195V175M172 217V179H181V218M114 207V161M118 197V171M130 200V163" fill="none" stroke="currentColor" stroke-width="1.6"/>
    </g>
    <g class="ar-lights">
      <path d="M24 195H32M35 195H40M117 204H134M135 205H146M186 208H191M334 197H338M364 204H373M383 198H386M396 198H401M674 191H687M697 191H700M849 186H872M891 184H898M874 189H883M971 160H981M923 175H953M948 179H982" stroke="#ffbf73" stroke-width="2.6"/>
      <path d="M79 203H307M338 214H620M711 204H841M851 200H999" stroke="#fdf1d7" stroke-width="3" stroke-dasharray="2 11 5 31 2 8"/>
      <ellipse cx="146" cy="206" rx="94" ry="47" fill="url(#arGlow)"/>
      <ellipse cx="699" cy="202" rx="74" ry="42" fill="url(#arGlow)"/>
      <ellipse cx="926" cy="187" rx="76" ry="38" fill="url(#arGlow)"/>
    </g>
    <path d="M0 191L78 202L103 203L122 215L251 221L411 217L455 220L493 222L567 221L639 214L690 215L719 211L760 209L789 213L826 208L899 197L952 201L972 194L1000 193V266H0Z" fill="var(--quay)"/>
    <path d="M0 235H1000M0 244H1000" stroke="#9fc7e4" stroke-width="1.25" opacity=".25"/>
    <path d="M0 250H1000" stroke="#f5dfb6" stroke-width="2" opacity=".65" stroke-dasharray="2 23"/>
  </svg>
  <div class="ar-tower">${tower}</div>
  <div class="ar-tower ar-east">${tower}</div>
</div>`;
