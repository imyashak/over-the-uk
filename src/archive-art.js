import {additionalDrawings} from './archive-fleet.js';
// Original simplified longitudinal drawings at 10 drawing units per metre.
// Drawings share paint servers and symbols, even when the trio changes.
export const drawings=`<svg width="0" height="0" class="ar-defs" aria-hidden="true"><defs>
<linearGradient id="oSilver"><stop stop-color="#777e8c"/><stop offset=".06" stop-color="#d4d8e0"/><stop offset=".23" stop-color="#fff"/><stop offset=".42" stop-color="#f9faf9"/><stop offset=".77" stop-color="#c4c9ce"/><stop offset=".95" stop-color="#818b95"/><stop offset="1" stop-color="#495664"/></linearGradient>
        <linearGradient id="oGrey"><stop stop-color="#21272a"/><stop offset=".14" stop-color="#535955"/><stop offset=".33" stop-color="#777971"/><stop offset=".57" stop-color="#595d57"/><stop offset=".91" stop-color="#232823"/><stop offset="1" stop-color="#474940"/></linearGradient>
        <linearGradient id="oBurn"><stop stop-color="#763308"/><stop offset=".26" stop-color="#f79b44"/><stop offset=".58" stop-color="#ec6d20"/><stop offset="1" stop-color="#8d390e"/></linearGradient>
        <linearGradient id="oCarbon"><stop stop-color="#101216"/><stop offset=".25" stop-color="#39454d"/><stop offset=".57" stop-color="#181e28"/><stop offset="1" stop-color="#04080e"/></linearGradient>
        <pattern id="oRib" width="3" height="4" patternUnits="userSpaceOnUse"><path d="M1 0V4" stroke="#080d14" stroke-opacity=".39" stroke-width=".9"/></pattern>
        <g id="oSoybell"><path d="M0 0H5L7 9H-2Z" fill="url(#oCarbon)"/><path d="M-2 6H7" stroke="#cc7341" stroke-width=".8"/></g>
        <g id="oSide">
         <path d="M0 0 -9 34 -20 78 -25 111 -25 186H5L0 160Z" fill="url(#oGrey)" stroke="#272b2d"/>
         <path d="M-24 119H3V131H-24Z" fill="url(#oBurn)"/>
         <path d="M-25 109H1M-25 114H1M-24 151H2M-25 182H4" stroke="#252c2d" stroke-width="2"/>
         <path d="M-26 166H3V184H-26Z" fill="url(#oRib)"/>
         <path d="M-22 155H1V166H-23Z" fill="url(#oBurn)"/>
         <path d="M-25 174 -35 186H-26ZM-10 28 -8 8 -4 20Z" fill="#282c2d"/>
         <path d="M-21 102 -21 152" stroke="#c8c5ae" stroke-width="1.1"/>
         <use href="#oSoybell" x="-24" y="186"/><use href="#oSoybell" x="-15" y="186"/><use href="#oSoybell" x="-6" y="186"/>
        </g>
<g id="oMerlin"><path d="M0 0H7L8 10H-1Z" fill="url(#oCarbon)"/><path d="M0 4H7M-1 8H8" stroke="#55606a"/></g>
<g id="oS200">
         <path d="M0 0 Q-14 10-14 35V271H16V36L8 11Z" fill="url(#oSilver)" stroke="#8e9698"/>
         <path d="M-14 39H16V51H-14ZM-14 130H16V141H-14ZM-14 250H16V264H-14Z" fill="url(#oCarbon)"/>
         <path d="M-14 65H16V73H-14ZM-14 78H16V82H-14Z" fill="url(#oBurn)"/>
         <path d="M-13 36H15M-13 96H15M-13 101H15M-13 173H15M-13 203H15M-13 244H15" stroke="#747a7a" stroke-width="2"/>
         <path d="M-12 52V249M10 52V249" stroke="#80858a" stroke-width="1.2"/>
         <path d="M-9 271H11L17 286H-15Z" fill="url(#oCarbon)"/>
         <path d="M-7 269H10M-12 281H15" stroke="#493f39" stroke-width="2"/>
        </g>
<g id="drawing-soyuz"><path d="M44 115V54Q46 25 64 0 82 25 84 54V115L78 138H50Z" fill="url(#oSilver)" stroke="#929ca9"/>
       <path d="M64 3V113M44 55H84M44 114H84" stroke="#717b83" stroke-width="1.1" opacity=".75"/>
       <path d="M49 135H79V190H49Z" fill="url(#oGrey)"/><path d="M49 141H79V151H49ZM49 175H79V182H49Z" fill="url(#oBurn)"/>
       <path d="M49 190 79 206V190L49 206V190L64 205 79 190M49 205H79" stroke="#343d3d" stroke-width="3" fill="none"/>
       <path d="M49 206H79V337L84 399V454H44V401L49 333Z" fill="url(#oGrey)"/>
       <path d="M49 216H79V241H49Z" fill="url(#oBurn)"/><path d="M49 242H79V282H49Z" fill="url(#oRib)"/>
       <use href="#oSide" transform="translate(49 268)"/><use href="#oSide" transform="translate(79 268) scale(-1 1)"/>
       <path d="M64 268 50 371V455H78V371Z" fill="url(#oGrey)" stroke="#333934"/>
       <path d="M50 387H78V399H50ZM50 423H78V434H50Z" fill="url(#oBurn)"/>
       <path d="M50 373H78M50 417H78M49 451H79" stroke="#1c2429" stroke-width="2"/>
       <path d="M50 435H78V451H50Z" fill="url(#oRib)"/>
       <use href="#oSoybell" x="52" y="454"/><use href="#oSoybell" x="61" y="454"/><use href="#oSoybell" x="70" y="454"/>
       <path d="M53 70H63V76H53Z" fill="#193c84"/><path d="M53 73H63V76H53Z" fill="#d34c2a"/>
       <path d="M69 71H76V74H69Z" fill="#2a60cc"/>
       <path d="M50 93H78M50 96H78" stroke="#203756" stroke-width="1.4"/></g>
<g id="drawing-falcon-9"><path d="M37.5 122V54Q39 26 53 8 59 0 64 0T75 8Q89 27 90.5 54V122L82.5 137H45.5Z" fill="url(#oSilver)" stroke="#9ea6b4" stroke-width="1.1"/>
       <path d="M64 0V134M38 54H90M38 122H90" stroke="#888f94" opacity=".62"/>
       <path d="M45.5 137H82.5V689H45.5Z" fill="url(#oSilver)" stroke="#929da7" stroke-width="1"/>
       <path d="M46 141H82M46 154H82M46 220H82M46 239H82M46 339H82M46 410H82M46 585H82M46 630H82" stroke="#727d81" stroke-width="1" opacity=".68"/>
       <path d="M45 253H83V321H45Z" fill="url(#oCarbon)"/>
       <path d="M48 256V318M78 256V318" stroke="#586369" stroke-width="1.5"/>
       <path d="M45 305H40V328L45 339M83 305H88V328L83 339" fill="#0b1218"/>
       <path d="M46 326H82M44 331H84" stroke="#111927" stroke-width="3"/>
       <path d="M77 340V657" stroke="#878e90" stroke-width="2.5"/>
       <path d="M49 331V658" stroke="#fafbfa" stroke-width="2"/>
       <g fill="#0c294b" transform="translate(55 351)" font-family="Arial" font-weight="700" font-size="16"><text x="9" y="15" text-anchor="middle">S</text><text x="9" y="33" text-anchor="middle">P</text><text x="9" y="51" text-anchor="middle">A</text><text x="9" y="69" text-anchor="middle">C</text><text x="9" y="87" text-anchor="middle">E</text><text x="9" y="105" text-anchor="middle">X</text></g>
       <path d="M54 520H74V533H54Z" fill="#e7e8df"/><path d="M54 520H74M54 523H74M54 526H74M54 529H74M54 532H74" stroke="#b6312b" stroke-width="1.45"/><rect x="54" y="519" width="9" height="8" fill="#172d59"/>
       <path d="M45 560 38 654 39 679 58 681ZM83 560 90 654 89 679 70 681ZM63 555 55 678H73Z" fill="url(#oCarbon)"/>
       <path d="M63 573 62 657M44 592 41 653M84 592 87 653" stroke="#595e61" stroke-width="1.2"/>
       <path d="M42 673H86V692H42Z" fill="url(#oCarbon)"/><path d="M43 681H85M43 687H85" stroke="#53595a" stroke-width="2"/>
       <use href="#oMerlin" x="43" y="690"/><use href="#oMerlin" x="52" y="690"/><use href="#oMerlin" x="61" y="690"/><use href="#oMerlin" x="70" y="690"/><use href="#oMerlin" x="79" y="690"/></g>
<g id="drawing-lvm3"><path d="M39 102V36Q41 15 64 0 87 15 89 36V102L84 125H44Z" fill="url(#oSilver)" stroke="#8d9ca4"/>
       <path d="M40 45H88M40 102H88M64 0V101" stroke="#9aa3ae"/>
       <path d="M44 120H84V413H44Z" fill="url(#oSilver)" stroke="#909a9d"/>
       <path d="M43 119H85V127H43ZM43 135H85V142H43ZM43 213H85V226H43ZM43 396H85V416H43Z" fill="url(#oCarbon)"/>
       <path d="M44 169H84V181H44ZM44 358H84V391H44Z" fill="url(#oBurn)"/>
       <path d="M44 305H84M44 329H84M44 335H84M44 186H84" stroke="#626468" stroke-width="2"/>
       <path d="M51 58H77V74H51Z" fill="#fff"/><path d="M51 60H77" stroke="#ef792c" stroke-width="5"/><path d="M51 72H77" stroke="#1d7446" stroke-width="5"/><circle fill="#222a61" cx="64" cy="66" r="2.3"/>
       <path d="M49 410H60L63 432H46ZM68 410H79L82 432H65Z" fill="url(#oCarbon)"/>
       <use href="#oS200" transform="translate(25.5 149)"/><use href="#oS200" transform="translate(100.5 149)"/>
       <text transform="translate(58 318) rotate(-90)" font-family="Arial" font-weight="700" font-size="12" letter-spacing="3" fill="#213e72">INDIA</text>
       <text transform="translate(75 315) rotate(-90)" font-family="Arial" font-weight="700" font-size="12" letter-spacing="3" fill="#ca5e29">ISRO</text></g>
<linearGradient id="arBlue"><stop stop-color="#071233"/><stop offset=".25" stop-color="#24417d"/><stop offset=".75" stop-color="#0e1e3d"/><stop offset="1" stop-color="#071126"/></linearGradient>
<linearGradient id="ba-red">
 <stop stop-color="#a54a35"/><stop offset=".18" stop-color="#f17a58"/><stop offset=".32" stop-color="#db553b"/><stop offset=".78" stop-color="#a3322c"/><stop offset="1" stop-color="#762e2a"/>
</linearGradient>
<linearGradient id="ba-shell">
 <stop stop-color="#b3a898"/><stop offset=".15" stop-color="#fff0d8"/><stop offset=".33" stop-color="#fbf3df"/><stop offset=".72" stop-color="#cfc2aa"/><stop offset="1" stop-color="#86786b"/>
</linearGradient>
<linearGradient id="ba-al">
 <stop stop-color="#5f6263"/><stop offset=".08" stop-color="#d4c6a8"/><stop offset=".2" stop-color="#d7d4c4"/><stop offset=".42" stop-color="#a3a19c"/><stop offset=".64" stop-color="#797771"/><stop offset=".85" stop-color="#5c5b59"/><stop offset="1" stop-color="#847c70"/>
</linearGradient>
<g id="drawing-black-arrow">
 <path d="M57 34V17Q57 7 64 0 Q71 7 71 17V34Z" fill="url(#ba-red)"/>
 <path d="M57 34H71V57L74 70H54L57 57Z" fill="url(#ba-shell)" stroke="#493932" stroke-width=".24"/>
 <path d="M54 70H74V127H54Z" fill="url(#ba-al)" stroke="#363c40" stroke-width=".24"/>
 <path d="M54 70H74M54 104H74M54 126H74" stroke="#282725" stroke-width="1.55"/>
 <path d="M55 70Q66 71 74 80M54 98Q62 104 69 104" fill="none" stroke="#211e1e" stroke-width="1.5"/>
 <path d="M64 71V104M65.5 72V104M71 77V104M54 82H74M54 84H74M54 114H74M54 123H74M57 36H71M57 54H71M56 62H72M69 35V57L71 66" fill="none" stroke="#37312d" stroke-width=".34"/>
 <path d="M58.1 36V54M69.7 36V54M54.6 108H74M54.6 121H74M54.6 124H74" stroke="#34302d" stroke-dasharray=".9 1.8" stroke-width=".84"/>
 ${[...'BLACKARROW'].map((c,i)=>`<text x="64" y="${38.5+i*1.85+(i>=5?.6:0)}" text-anchor="middle" font-size="1.78" font-family="Arial,sans-serif" font-weight="700" fill="#25221e">${c}</text>`).join('')}
 <path d="M57 126H71V128H57ZM57 128L56 130H60L59 128ZM62 128L61 130H65L64 128ZM68 128L67 130H71L70 128Z" fill="url(#oCarbon)"/>
</g>
<g id="drawing-pslv">
 <path d="M50 97L48 82V42Q48 23 64 0Q80 23 80 42V82L78 97V428H50Z" fill="url(#oSilver)" stroke="#8291a5" stroke-width=".8"/>
 <path d="M64 0V88M48 39H80M48 81H80M50 100H78M50 124H78M50 132H78M50 187H78M50 198H78M50 250H78M50 326H78M50 368H78M50 418H78" fill="none" stroke="#625344" stroke-width="1"/>
 <path d="M49 86H79V96H49ZM50 140H78V150H50ZM50 170H78V179H50ZM50 249H78V277H50ZM50 400H78V424H50Z" fill="url(#oBurn)"/>
 <path d="M50 99H78V115H50ZM50 159H78V167H50ZM50 222H78V241H50ZM49 278H79V286H49ZM50 384H78V398H50ZM50 419H78V430H50Z" fill="url(#oCarbon)"/>
 <path d="M50 309H78V365H50Z" fill="url(#oRib)"/>
 <path d="M49 206V410M79 210V412" stroke="#a16136" stroke-width="2.6"/>
 <path d="M55 429H73L76 440H52Z" fill="url(#oGrey)"/>
 <path d="M55 45H73V55H55Z" fill="#fff"/><path d="M55 46H73" stroke="#ef7428" stroke-width="3"/><path d="M55 54H73" stroke="#1d7446" stroke-width="3"/>
 <text transform="translate(68 218) rotate(-90)" font-family="Arial" font-weight="700" font-size="10" letter-spacing="1.2" fill="#173985">INDIA</text>
</g>
<g id="drawing-skylark-l">
 <path d="M60.5 112V19Q61 10 64 0Q67 10 67.5 19V112Z" fill="url(#oSilver)" stroke="#727c89" stroke-width=".32"/>
 <path d="M60.5 21H67.5V26H60.5ZM60.5 75H67.5V80H60.5ZM60.5 101H67.5V112H60.5Z" fill="url(#arBlue)"/>
 <path d="M60.5 27H67.5M60.5 84H67.5M60.5 97H67.5M61 110H67" stroke="#2282bb" stroke-width="1.5"/>
 <path d="M60.5 96L55 110V113L60.5 111ZM67.5 96L73 110V113L67.5 111ZM62 112H66L67 116.5H61Z" fill="url(#oCarbon)"/>
 <text transform="translate(65.5 64) rotate(-90)" font-family="Arial" font-weight="700" font-size="3.9" letter-spacing=".6" fill="#1d5286">SKYRORA</text>
</g>
<g id="drawing-sr75">
 <path d="M60.8 121V20Q61.1 9 64 0Q66.9 9 67.2 20V121Z" fill="url(#oSilver)" stroke="#808794" stroke-width=".32"/>
 <path d="M60.8 23H67.2V27H60.8ZM60.8 68H67.2V70H60.8ZM60.8 81H67.2V85H60.8ZM60.8 105H67.2V126H60.8Z" fill="url(#oCarbon)"/>
 <path d="M60.8 21H67.2M60.8 29H67.2M60.8 80H67.2M60.8 102H67.2M60.8 122H67.2" stroke="#ea7032" stroke-width="1.1"/>
 <path d="M61 109L56 123V127L61 124ZM67 109L72 123V127L67 124Z" fill="url(#oBurn)"/>
 <path d="M64 110V126" stroke="#7a7a7a" stroke-width=".4"/>
 <path d="M62 126H66L67 130H61Z" fill="url(#oGrey)"/>
 <text transform="translate(65.5 58) rotate(-90)" font-family="Arial" font-weight="700" font-size="3.7" letter-spacing=".7" fill="#131d33">SR75</text>
</g>
<g id="drawing-rfa-one">
 <path d="M51 63V21Q53 9 64 0 Q75 9 77 21V63L74 69V293H54V69Z" fill="url(#oSilver)" stroke="#8494a2" stroke-width=".8"/>
 <path d="M51 23H77M51 62H77M54 87H74M54 125H74M54 160H74M54 184H74M54 223H74M54 255H74M54 277H74" stroke="#51575c" stroke-width="1"/>
 <path d="M54 115H74V137H54ZM54 282H74V294H54ZM55 294H58L59 300H54ZM60 294H63L64 300H59ZM65 294H68L69 300H64ZM70 294H73L74 300H69Z" fill="url(#oCarbon)"/>
 <path d="M55 79V279M72 146V282" stroke="#858882" stroke-width="1.5"/>
 <path d="M51 50H77V59H51ZM54 139H74V143H54Z" fill="#419dc8"/>
 <text transform="translate(67 208) rotate(-90)" font-family="Arial" font-weight="700" font-size="10" letter-spacing="2" fill="#102133">RFA</text>
</g>
<g id="drawing-launcherone">
 <path d="M55 56V27Q55 14 64 0 Q73 14 73 27V56L72 61V207H56V61Z" fill="url(#arBlue)"/>
 <path d="M55 48V27Q55 14 64 0 Q73 14 73 27V48Z" fill="url(#oSilver)" stroke="#898c9a" stroke-width=".45"/>
 <path d="M56 88H72V98H56ZM56 201H72V208H56ZM60 207H68L70 213H58Z" fill="url(#oCarbon)"/>
 <path d="M56 189L49 205V208H56ZM72 189L79 205V208H72ZM56 181H72V187H56Z" fill="#c43c37"/>
 <path d="M55 44H73M56 83H72M56 104H72M56 187H72M59 64V186" stroke="#cedaec" stroke-width=".62"/>
 <text transform="translate(67 155) rotate(-90)" font-family="Arial" font-weight="700" font-size="5.7" fill="#eff4fb">LAUNCHERONE</text>
</g>
<g id="drawing-electron">
 <path d="M57.3 32V14Q58 3 64 0Q70 3 70.7 14V32L70 35V176H58V35Z" fill="url(#oCarbon)"/>
 <path d="M58 38H70M58 43H70M58 65H70M58 76H70M58 118H70M58 159H70M58 173H70M59 38V167" stroke="#939faa" stroke-width=".45"/>
 <path d="M57.3 31H70.7V34H57.3ZM58 70H70V73H58ZM58 168H70V171H58Z" fill="#bc232d"/>
 <path d="M58 176H61L61.3 180H57.7ZM61.4 176H64L64.3 180H61ZM64.5 176H67L67.3 180H64ZM67.5 176H70L70.4 180H67Z" fill="url(#oGrey)"/>
 <text transform="translate(66.5 115) rotate(-90)" font-family="Arial" font-weight="700" font-size="6" fill="#eaffff">ELECTRON</text>
</g>
${additionalDrawings}
</defs></svg>`;

export const rocket=v=>{
  // Trim side margins for short vehicles, so all heights share one scale on mobile.
  const width=({starship:174,'falcon-heavy':148,'new-glenn':132,'vulcan-vc6':112,'ariane-64':136,h3:128,neutron:118,'firefly-alpha':62,pslv:58})[v.id]??(v.height<22?40:v.height<=30?60:112);
  return `<svg aria-hidden="true" viewBox="${64-width/2} 0 ${width} ${v.height*10}" preserveAspectRatio="xMidYMax meet"><use href="#drawing-${v.id}"/></svg>`;
};
