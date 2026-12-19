// Original orthographic artwork based on the R3 flight photographs, 28 October 1971.
// The shelter, launcher, two pivoting arms and their hoses are separate assemblies.
const count=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const shell=`<g transform="translate(24 82)">
 <path fill="#332e2e" d="M0 316V42L22 13L95 0L157 23L166 60V316Z"/>
 <path d="M38 42H143V200H36Z" fill="url(#ba-shade)"/>
 <path d="M72 291L74 130L90 121L98 291" fill="#ccbeaa" opacity=".58"/>
 <path d="M82 277L80 168M70 156L90 149M94 200L69 212M73 220L94 235M90 194L69 190" stroke="#302e2b" stroke-width="3"/>
 <g stroke="#211e1c" fill="none">
  <path d="M38 53H127V278M41 82H150M59 20V152H119M48 40V91M126 38V98L93 114V262H145M48 233H121" stroke-width="3"/>
  <path d="M86 38Q95 51 93 87L91 129M106 54L116 86V215M89 40V54H120V177M126 47L120 77L98 88V246" stroke-width="1.2"/>
 </g>
 <path d="M0 316V42L22 13L95 0L157 23L166 60V316H113V119H106V43L96 27H84L73 41V119H63V316Z" fill="url(#ba-skin)"/>
 <path d="M0 316V42L22 13L95 0L157 23L166 60V316H113V119H106V43L96 27H84L73 41V119H63V316Z" fill="url(#ba-ribs)" opacity=".65"/>
 <path d="M0 314V42L22 13L40 20V315" fill="#e9e2d2" opacity=".45"/>
 <path d="M0 43L22 12L95 0L157 23L40 21Z" fill="#5e5e60"/>
 <path d="M0 42L19 15L43 18L27 44Z" fill="#eceadc"/>
 <path d="M1 40L23 13L95 0L156 22L42 19L28 43V313M23 16L43 19M40 18V315M156 22V311M164 59V309M111 27V117H156M71 29V118H38" stroke="#443e3a" stroke-width="2" fill="none"/>
 ${count(6,i=>`<g transform="translate(0 ${69+42*i})">
  <path d="M0 5L40 0H${i<2?75:65}M${i<2?105:112} 0H166" stroke="#252c32" fill="none" stroke-width="3.2"/>
  <path d="M0 4L40-1H${i<2?75:65}M${i<2?105:112}-1H166" stroke="#e2c2a0" fill="none" stroke-width=".8"/>
 </g>`)}
 <path fill="none" d="M0 300V47H27V293M2 104L25 68L1 47M1 302L27 269L1 230L27 192L1 151L27 105M29 223L1 258M7 175H29" stroke="#393532" stroke-width="1.5"/>
 <path d="M63 144V301M40 127V311M113 119V300M155 21V308M27 42V306" stroke="#282b31" stroke-width="2.2"/>
 <path d="M22 45V128M25 48L6 52V117M43 58H57M44 266H62M132 184H152M112 37V85M2 54H27" fill="none" stroke="#e2c5a0" stroke-width="1.5"/>
 <path d="M7 28V7M5 8H10M158 111L196 110M159 116H192M153 163H176M166 193H178V196H166M165 61H175" stroke="#4d4944" stroke-width="1.1" fill="none"/>
 <path d="M79 29L108 18L112 24L95 32L84 43Z" fill="#9f372c" stroke="#522f26"/>
 <path d="M90 31V71H97M104 28V54" fill="none" stroke="#1b252c" stroke-width="1.4"/>
 <path d="M0 298H165V319H0Z" fill="#625240"/>
 <path d="M-11 310H175V316H-11Z" fill="#342e2c"/>
 <path d="M-9 310V289H33V310M33 289H168V310M-9 300H168${count(9,i=>'M'+(6+i*18)+' 289V310')}" fill="none" stroke="#ded5bd" stroke-width="1.9"/>
 <path d="M-7 317H177" stroke="#bbbbad" stroke-width="3"/>
 <path d="M70 319H88V296H112V319M148 319V305H159V319" fill="#4e4538" stroke="#231f1e" stroke-width="1.5"/>
</g>`;
const base=`<g transform="translate(322 408)" stroke="#302b28">
 <path d="M-110 4H140V11H-110Z" fill="#ada18f"/>
 <path d="M-93 1H114V5H-93Z" fill="#5f5350"/>
 <path d="M-25 0L-21-15H19L24 0Z" fill="#676564"/>
 ${[1,-1].map(side=>`<g transform="scale(${side} 1)">
  <path d="M10 0L30-26L39-27L45 0Z" fill="#312d2d"/>
  <path d="M0-5L26-30H34L43-35V-29L31-23L15-5Z" fill="#514943"/>
  <path d="M45-34L41-3L52-9M17-27L31-20M16-34L29-26L36-6M8-1L32-26L37-42" stroke-width="2.4" fill="none"/>
  <path d="M41-28L43-2H68V-7M14-4L39-30M36-3L30-20" fill="none" stroke="#989690" stroke-width="1.8"/>
  <circle cx="31" cy="-26" r="4" fill="#72665c"/>
  <path d="M60 0H80V-7H77V-13H66V-6H60Z" fill="#4b4947"/>
 </g>`).join('')}
</g>`;
const connections=`<g id="ba-mast">
 <path d="M418 414L395 412L399 362L409 347H416Z" fill="#443e3d"/>
 <path d="M408 362L417 214L410 132" stroke="#342f2e" stroke-width="9" fill="none"/>
 <path d="M406 363L415 215L408 128" stroke="#9f9381" stroke-width="4.5" fill="none"/>
 <path d="M404 363L413 215L407 127" stroke="#dfcbaf" stroke-width="1.6" fill="none"/>
 <path d="M414 137Q405 113 388 130L387 222M414 150Q401 160 411 222L404 333M411 162Q395 227 380 173C376 158 380 138 362 133L341 126" fill="none" stroke="#342e2e" stroke-width="2.1"/>
 <path d="M389 132Q396 115 412 130L421 147L415 175" fill="none" stroke="#242529" stroke-width="4"/>
 <path d="M410 218Q382 217 374 210L367 244L379 247M411 181L419 181M403 320H414M406 286H417M409 241H420M410 209H422M409 152H417" stroke="#302e2c" stroke-width="2.1" fill="none"/>
 <path d="M410 302L416 224L417 153M396 374V411M415 366V407" fill="none" stroke="#373a39" stroke-width="1.3"/>
</g>
<g id="ba-arm" fill="none">
 <path d="M363 383L378 231L346 217M353 381L362 231L373 231L349 227" stroke="#211f21" stroke-width="2.9"/>
 <path d="M354 374L364 236L372 247L362 260L370 274L360 287L367 300L358 314L365 329L356 343L363 357L354 371" stroke="#342f2c" stroke-width="1.6"/>
 <path d="M376 235L362 381M369 232L349 222" stroke="#aa8c72" stroke-width="1"/>
 <path d="M367 208L362 228M373 237L361 235L344 214L347 205" stroke="#262321" stroke-width="1.3"/>
</g>`;
const dust=(()=>{
 let seed=85;
 const rand=()=>((seed=(seed*48271)%2147483647)/2147483647);
 // Fine gravel, scrub and a distant level horizon in the South Australian desert.
 return ['#4d3c31','#f5d89f','#663d2d'].map((fill,i)=>{
   let d='';
   for(let k=0;k<350;k++){
     const x=rand()*660-10,y=rand()**2*166+354,w=(1+(y-354)*.035)*rand()*3;
     d+='M'+x.toFixed(1)+' '+y.toFixed(1)+'h'+w.toFixed(1);
   }
   return `<path d="${d}" fill="none" stroke="${fill}" stroke-width="${i===1?.7:1.15}" opacity=".34"/>`;
 }).join('');
})();
export const landscape=`<g id="ba-ground">
 <defs>
  <linearGradient id="ba-soil" x2="0" y2="1"><stop stop-color="#997657"/><stop offset=".12" stop-color="#c69872"/><stop offset=".31" stop-color="#b98160"/><stop offset=".49" stop-color="#c89169"/><stop offset="1" stop-color="#865337"/></linearGradient>
  <linearGradient id="ba-skin"><stop stop-color="#878078"/><stop offset=".18" stop-color="#e3dacc"/><stop offset=".34" stop-color="#c3b5a4"/><stop offset=".55" stop-color="#837265"/><stop offset=".9" stop-color="#a69982"/><stop offset="1" stop-color="#5c554e"/></linearGradient>
  <linearGradient id="ba-shade" x2=".27" y2="1"><stop stop-color="#241e17"/><stop offset=".5" stop-color="#725347"/><stop offset="1" stop-color="#221f1d"/></linearGradient>
  <pattern id="ba-ribs" width="3.5" height="6" patternUnits="userSpaceOnUse"><path d="M0 0V6" stroke="#24272c" stroke-width="1"/><path d="M1.5 0V6" stroke="#fcf6ea" stroke-width=".85"/></pattern>
 </defs>
 <path d="M-2 356L58 354L89 356H167L180 357L210 355L246 356L263 354L299 355L318 354L356 356L430 355L446 353L483 352L518 355L529 354L536 356L581 355L600 353L642 354V525H-2Z" fill="url(#ba-soil)"/>
 ${dust}
 <path d="M0 390L382 385L650 379V412L428 419L224 428L0 417Z" fill="#bda993"/>
 <path d="M0 402L165 399L277 411L194 416L0 421ZM183 416L394 414L640 420V426L416 420L310 423Z" fill="#44392e" opacity=".72"/>
 <path d="M477 382V362H510V355H539V383Z" fill="#6f685b"/>
 <path d="M484 381V358H512L527 353H568V385Z" fill="#c7bb9b"/>
 <path d="M472 384H638V389H480M526 354H565M474 371H533M483 380H524" fill="none" stroke="#61574a" stroke-width="2.4"/>
 <path d="M629 381V316M618 330H648M566 384V376H604V368M441 397V371H476V397M441 381H489M453 396V372M461 396V372" fill="none" stroke="#4b443c" stroke-width="1.6"/>
 <path d="M217 389V350L229 349V392H217Z M233 386V381H270M244 385V379H261V387" fill="#726253" stroke="#3d3936"/>
 ${shell}${connections}${base}
 <path d="M0 434L376 428L471 430L194 434M94 454L532 435L564 437L236 452M178 481L640 449V452Z" fill="#f4c9a0" opacity=".49"/>
 <path d="M-10 501L473 441L609 437L15 516ZM-8 427L126 429L290 434L-8 436Z" fill="#6f4534" opacity=".5"/>
 <path d="M95 484L350 452L197 471M237 431H350M481 466L650 450M458 443L650 433" fill="none" stroke="#503729" stroke-width="2"/>
</g>`;
export const clouds=count(22,i=>`<g opacity=".7">${count(5,j=>`<circle cx="${(j%2?1:-1)*(5+((i*13+j*5)%20))}" cy="${-j*3}" r="${15+(i*4+j*12)%23}" fill="url(#ba-fog)"/>`)}</g>`);
