// Orthographic silhouettes. All drawings are centred on x=64 at 10 units per metre.
// Mirrored fins and boosters are repeated parts, with a shared family of paint servers.
export const additionalDrawings=`
<linearGradient id="arSteel">
 <stop stop-color="#141923"/><stop offset=".025" stop-color="#798ca0"/><stop offset=".058" stop-color="#dee5ed"/>
 <stop offset=".14" stop-color="#405163"/><stop offset=".235" stop-color="#95a7ba"/><stop offset=".32" stop-color="#f9ffff"/>
 <stop offset=".37" stop-color="#cdd8e0"/><stop offset=".53" stop-color="#8c9cac"/><stop offset=".63" stop-color="#4e6070"/>
 <stop offset=".68" stop-color="#8393a0"/><stop offset=".75" stop-color="#f3eeeb"/><stop offset=".83" stop-color="#797c82"/>
 <stop offset=".92" stop-color="#323c49"/><stop offset=".98" stop-color="#a7b4c0"/><stop offset="1" stop-color="#353f4b"/>
</linearGradient>
<linearGradient id="arNozzle" x2="0" y2="1">
 <stop stop-color="#111727"/><stop offset=".45" stop-color="#727787"/><stop offset=".55" stop-color="#2e3038"/>
 <stop offset=".85" stop-color="#1b1e2a"/><stop offset=".92" stop-color="#8b8175"/><stop offset="1" stop-color="#0a1721"/>
</linearGradient>
<linearGradient id="arCeramic">
 <stop stop-color="#58667a"/><stop offset=".19" stop-color="#324151"/><stop offset=".46" stop-color="#0c1421"/><stop offset="1" stop-color="#141920"/>
</linearGradient>
<linearGradient id="arGold">
 <stop stop-color="#92420f"/><stop offset=".12" stop-color="#db731d"/><stop offset=".4" stop-color="#ffba5a"/><stop offset=".78" stop-color="#f89829"/><stop offset="1" stop-color="#844111"/>
</linearGradient>
<linearGradient id="arRed"><stop stop-color="#79202b"/><stop offset=".33" stop-color="#fb4c44"/><stop offset="1" stop-color="#90101d"/></linearGradient>
<pattern id="arRings" width="90" height="18" patternUnits="userSpaceOnUse">
 <path d="M0 0H90" fill="none" stroke="#000b20" stroke-width="2" opacity=".7"/>
 <path d="M0 1H90" fill="none" stroke="#fff" stroke-width=".8" opacity=".7"/>
 <path d="M0 17H90" fill="none" stroke="#1e2737" stroke-width=".6" opacity=".4"/>
 <path d="M0 7H90" fill="none" stroke="#f1c084" stroke-width="2" opacity=".22"/>
</pattern>
<pattern id="arHex" width="6" height="6" patternUnits="userSpaceOnUse">
 <path d="M1 0H4L5 3L4 6H1L0 3ZM5 3H6" fill="none" stroke="#778297" stroke-width=".5"/>
</pattern>
<pattern id="arSlots" width="9" height="7" patternUnits="userSpaceOnUse">
 <rect width="7" height="5" fill="#111b27" rx="1"/>
</pattern>
<path id="arTank" d="M19 487V179Q19 97 49 26Q57 5 64 0Q71 5 79 26Q109 97 109 179V487Z"/>
<g id="arShipFin">
 <path d="M25 91L2 129V169L23 162Z" fill="url(#arSteel)" stroke="#384451"/>
 <path d="M23 102L3 130V167L20 161Z" fill="url(#arCeramic)" opacity=".77"/>
 <path d="M24 94L21 171" fill="none" stroke="#aeb8c6" stroke-width="4"/>
 <path d="M21 308L-6 383L-8 478L22 488Z" fill="url(#arCeramic)" stroke="#283446" stroke-width="2"/>
 <path d="M20 321L-4 390V473L19 480Z" fill="url(#arSteel)"/>
 <path d="M-4 404L18 352M-4 429L18 378M-4 457L18 406" fill="none" stroke="#13202e" stroke-width="1.2"/>
 <rect x="16" y="314" width="8" height="164" rx="3" fill="url(#arSteel)"/>
</g>
<g id="arShipPipe">
 <rect x="22" y="681" width="5" height="463" rx="2" fill="url(#arSteel)" stroke="#596370" stroke-width=".8"/>
 <path d="M25 680L33 632M25 1141L31 1168" stroke="#29303b" stroke-width="3"/>
 <path d="M24 693V1131" fill="none" stroke="#fff" stroke-width=".7"/>
 <path d="M19 1100H13V1223H24V1112Z" fill="url(#arSteel)" stroke="#5e6a72"/>
 <path d="M17 1129V1214" fill="none" stroke="#b1b7bc" stroke-width="2"/>
</g>
<g id="arShipBell"><path d="M0 0H9L11 20H-2Z" fill="url(#arNozzle)" stroke="#0f1420" stroke-width=".6"/></g>
<g id="arShipBody">
 <use href="#arShipFin"/><use href="#arShipFin" transform="translate(128 0) scale(-1 1)"/>
 <use href="#arTank" fill="url(#arSteel)" stroke="#566474" stroke-width="1.2"/>
 <use href="#arTank" fill="url(#arRings)" opacity=".85"/>
 <path d="M64 0Q109 58 109 179V487H84L89 352V170Q91 72 64 0" fill="url(#arCeramic)"/>
 <path d="M77 33Q109 91 109 179V487H84L89 352V170Q91 93 77 33" fill="url(#arHex)" opacity=".5"/>
 <path d="M26 109Q26 161 26 170H81M27 180H82M19 234H86M19 239H86M19 355H85M19 468H83" fill="none" stroke="#203048" stroke-width="2.4" opacity=".75"/>
 <path d="M35 185H78Q80 185 80 188V196H33V188Q33 185 35 185Z" fill="#233244"/>
 <path d="M35 188H76M35 191H76" stroke="#b7cad3" stroke-width="1.1"/>
</g>
<g id="arShipBooster">
 <path d="M19 478H109V1226H19Z" fill="url(#arSteel)" stroke="#38424c" stroke-width="1"/>
 <path d="M19 478H109V1226H19Z" fill="url(#arRings)"/>
 <path d="M19 486H109V516H19Z" fill="url(#arSlots)"/>
 <path d="M19 483H109M19 519H109M19 560H109M19 635H109M19 908H109M19 1063H109M19 1146H109M19 1225H109" stroke="#243142" stroke-width="3"/>
 <path d="M19 531L1 528L-4 537L-4 556L19 558H109L132 556V537L127 528L109 531Z" fill="url(#arCeramic)" stroke="#101a28"/>
 <path d="M-2 532L0 552L19 555M130 532L128 552L109 555" fill="none" stroke="#979fab" stroke-width="2"/>
 <path d="M21 532H107V554H21Z" fill="url(#arSteel)"/>
 <path d="M49 529H76V556H49Z" fill="url(#arCeramic)"/><path d="M49 529H76V556H49Z" fill="url(#arHex)"/>
 <use href="#arShipPipe"/><use href="#arShipPipe" transform="translate(128 0) scale(-1 1)"/>
 <path d="M19 597H14V622H19ZM109 597H114V622H109Z" fill="url(#arCeramic)"/>
 <path d="M48 693H80V714H48Z" fill="#d5dade"/>
 <path d="M48 694H80M48 698H80M48 702H80M48 706H80M48 710H80M48 714H80" stroke="#af3f37" stroke-width="2"/>
 <path d="M48 693H62V704H48Z" fill="#223c63"/>
 <path d="M54 1077L47 1137V1226H81V1137L74 1077Z" fill="url(#arSteel)" stroke="#4d575e"/>
 <path d="M19 1163H109V1224H19Z" fill="url(#oRib)"/><path d="M19 1207H109V1218H19Z" fill="url(#arCeramic)"/>
 <use href="#arShipBell" x="21" y="1224"/><use href="#arShipBell" x="34" y="1224"/><use href="#arShipBell" x="47" y="1224"/>
 <use href="#arShipBell" x="60" y="1224"/><use href="#arShipBell" x="73" y="1224"/><use href="#arShipBell" x="86" y="1224"/><use href="#arShipBell" x="99" y="1224"/>
</g>
<g id="arShipUpper">
 <use href="#arShipBody"/>
 <path d="M21 478H107V488H21Z" fill="url(#arCeramic)"/>
 <path d="M27 488H41L45 512H23ZM57 488H71L75 512H53ZM87 488H101L105 512H83Z" fill="url(#arNozzle)" stroke="#243142" stroke-width="1.2"/>
 <path d="M24 508H44M54 508H74M84 508H104" stroke="#aabcca" stroke-width="2"/>
</g>
<g id="drawing-starship"><use href="#arShipBody"/><use href="#arShipBooster"/></g>
<g id="arHeavyBooster">
 <path d="M3 339V288Q3 268 21 239Q40 268 40 288V685H3Z" fill="url(#oSilver)" stroke="#748292"/>
 <path d="M3 273H40V289H3Z" fill="url(#oCarbon)"/>
 <path d="M2 282L-2 285V310L2 321M40 282L44 285V310L40 321" fill="#151c27"/>
 <path d="M3 321H40M3 397H40M3 454H40M3 549H40M3 661H40M13 317V650M31 318V650" stroke="#737c88" stroke-width="1"/>
 <path d="M3 558L-3 657V685H15ZM40 558L44 663V685H28ZM21 556L12 684H29Z" fill="url(#oCarbon)"/>
 <path d="M3 674H40V690H3Z" fill="url(#oCarbon)"/>
 <use href="#oMerlin" x="4" y="690"/><use href="#oMerlin" x="13" y="690"/><use href="#oMerlin" x="22" y="690"/><use href="#oMerlin" x="31" y="690"/>
</g>
<g id="drawing-falcon-heavy">
 <path d="M8 307H120V322H8ZM8 647H120V673H8Z" fill="#202533"/>
 <use href="#arHeavyBooster"/><use href="#arHeavyBooster" x="85"/>
 <use href="#drawing-falcon-9"/>
</g>
<g id="arP160">
 <path d="M-16 0Q-9 3-1 22V200H-32V45Q-32 12-16 0" fill="url(#oSilver)" stroke="#98a4b5"/>
 <path d="M-31 39H-1M-31 70H-1M-31 133H-1M-31 174H-1M-28 41V185" fill="none" stroke="#73808f" stroke-width="1.4"/>
 <path d="M-31 42H-1V47H-31ZM-32 167H-1V173H-32Z" fill="#3675ba"/>
 <path d="M-31 186H-1V199H-31ZM-23 199H-9L-6 215H-27Z" fill="url(#arNozzle)"/>
</g>
<g id="drawing-ariane-64">
 <path d="M37 592V62Q37 28 64 0Q91 28 91 62V592Z" fill="url(#oSilver)" stroke="#778294"/>
 <path d="M64 1V199M37 71H91M37 194H91M37 217H91M37 268H91M37 296H91M37 387H91M37 402H91M37 516H91M37 545H91" fill="none" stroke="#748497" stroke-width="1.3"/>
 <path d="M37 199H91V211H37ZM37 289H91V311H37ZM37 571H91V591H37Z" fill="url(#arBlue)"/>
 <path d="M38 270H90V289H38ZM38 328H90V350H38Z" fill="url(#oRib)"/>
 <path d="M49 592H79L84 620H44Z" fill="url(#arNozzle)"/>
 <text transform="translate(70 183) rotate(-90)" font-family="Arial" font-weight="700" font-size="20" fill="#1c508d">ariane 6</text>
 <path d="M46 92H82M46 95H82" stroke="#367bb9" stroke-width="1"/>
 <use href="#arP160" x="38" y="393"/><use href="#arP160" x="123" y="393"/>
 <path d="M38 377H91M38 564H91" stroke="#1a3558" stroke-width="8"/>
 <use href="#arP160" x="80" y="393"/>
</g>
<g id="drawing-new-glenn">
 <path d="M29 959V92Q29 46 54 9Q64-8 74 9Q99 46 99 92V959Z" fill="url(#oSilver)" stroke="#758394" stroke-width="1"/>
 <path d="M64 0V218M29 71H99M29 182H99M29 213H99M29 247H99M29 391H99M29 542H99M29 596H99M29 773H99M29 816H99M29 930H99" fill="none" stroke="#798492" stroke-width="1.35"/>
 <path d="M29 211H99V225H29ZM29 362H99V483H29ZM29 840H99V955H29Z" fill="url(#arBlue)"/>
 <path d="M42 365H48V469H42ZM86 365H80V469H86Z" fill="#a2b9d9"/>
 <path d="M30 384L7 378L4 397L29 464ZM98 384L121 378L124 397L99 464Z" fill="url(#arBlue)" stroke="#57718a"/>
 <path d="M29 724L4 818V883L29 856ZM99 724L124 818V883L99 856Z" fill="url(#arBlue)" stroke="#617c96"/>
 <path d="M29 834L4 818L4 882L29 856ZM99 834L124 818L124 882L99 856Z" fill="url(#oSilver)"/>
 <path d="M32 827V939M52 823V939M73 823V939M94 827V939" stroke="#aec1d9" stroke-width="3"/>
 <path d="M41 915V928H87V915M29 937H99" stroke="#6b83a0" fill="none" stroke-width="2"/>
 <path d="M52 182Q48 131 79 96L59 144L76 124L57 163L74 150L54 182ZM51 194L78 95" fill="#326bb3" stroke="#2b5994" stroke-width="1.5"/>
 <text transform="translate(71 739) rotate(-90)" fill="#194e92" font-size="25" letter-spacing="2" font-family="Arial" font-weight="700">BLUE ORIGIN</text>
 <path d="M30 955H42L45 980H27ZM47 955H59L62 980H44ZM69 955H81L84 980H66ZM86 955H98L101 980H83Z" fill="url(#arNozzle)"/>
</g>
<g id="arGem">
 <path d="M0 30Q1 14 8 0Q15 14 16 30V207H0Z" fill="url(#oSilver)" stroke="#929eac"/>
 <path d="M0 42H16M0 89H16M0 145H16M0 168H16" stroke="#9398a0" stroke-width=".9"/>
 <path d="M0 174H16V186H0Z" fill="url(#oRib)"/><path d="M0 200H16V207H0ZM5 207H11L15 219H1Z" fill="url(#arNozzle)"/>
</g>
<g id="drawing-vulcan-vc6">
 <path d="M37 592V62Q37 22 64 0Q91 22 91 62V592Z" fill="url(#oSilver)" stroke="#758394"/>
 <path d="M64 4V153M37 50H91M37 105H91M37 162H91M37 185H91M37 278H91M37 315H91M37 395H91M37 519H91M37 572H91" fill="none" stroke="#858d9a" stroke-width="1.3"/>
 <path d="M37 151H91V158H37ZM37 267H91V308H37ZM37 565H91V594H37Z" fill="url(#arBlue)"/>
 <path d="M37 303L91 303V377L62 435L37 371Z" fill="url(#arRed)"/>
 <path d="M46 320L64 380L82 320H72L64 353L55 320Z" fill="#f6f9fa"/>
 <path d="M46 594H61L64 616H41ZM68 594H83L87 616H64Z" fill="url(#arNozzle)"/>
 <text transform="translate(70 251) rotate(-90)" fill="#214076" font-size="17" font-family="Arial" font-weight="700">ULA</text>
 <use href="#arGem" x="18" y="382"/><use href="#arGem" x="94" y="382"/>
 <use href="#arGem" x="37" y="387"/><use href="#arGem" x="75" y="387"/>
</g>
<g id="arSRB3">
 <path d="M0 38Q0 18 13 0L25 34V154H0Z" fill="url(#oSilver)" stroke="#9ba3b2"/>
 <path d="M0 36H25M0 65H25M0 88H25M0 117H25M0 132H25M3 40V143" fill="none" stroke="#515d65" stroke-width="1.6"/>
 <path d="M0 125H25V130H0ZM0 141H25V157H0ZM7 157H18L23 172H2Z" fill="url(#oCarbon)"/>
</g>
<g id="drawing-h3">
 <path d="M38 606V56Q38 19 64 0Q90 19 90 56V606Z" fill="url(#oSilver)" stroke="#9099ac"/>
 <path d="M38 181H90V226H38ZM38 293H90V582H38Z" fill="url(#arGold)"/>
 <path d="M38 174H90V182H38ZM38 242H90V260H38ZM38 281H90V304H38ZM38 550H90V586H38ZM38 594H90V608H38Z" fill="url(#oCarbon)"/>
 <path d="M64 2V166M38 50H90M38 138H90M38 246H90M38 252H90M38 317H90M38 391H90M38 406H90M38 422H90M38 518H90M43 308V558M84 308V558" fill="none" stroke="#735039" stroke-width="1.2"/>
 <path d="M38 382H90V423H38ZM38 151H90V173H38Z" fill="url(#oRib)"/>
 <circle cx="64" cy="93" r="10" fill="#cf3438"/>
 <text transform="translate(70 365) rotate(-90)" font-size="15" font-family="Arial" font-weight="700" fill="#3e4962">JAPAN</text>
 <path d="M44 605H60L63 630H40ZM68 605H84L88 630H65Z" fill="url(#arNozzle)"/>
 <use href="#arSRB3" x="9" y="449"/><use href="#arSRB3" x="94" y="449"/><use href="#arSRB3" x="51.5" y="449"/>
</g>
<g id="drawing-neutron">
 <path d="M29 414L39 137V67Q39 23 64 0Q89 23 89 67V137L99 414Z" fill="url(#oCarbon)" stroke="#222c3e"/>
 <path d="M39 135V67Q39 23 64 0Q89 23 89 67V135Z" fill="url(#oSilver)"/>
 <path d="M64 1V122M39 68H89M39 116H89M42 139L33 394M86 139L95 394M37 194H91M36 221H92M31 337H97" fill="none" stroke="#525e72" stroke-width="1.5"/>
 <path d="M38 121H90V136H38ZM30 394H98V404H30Z" fill="url(#arRed)"/>
 <path d="M35 268L10 376V406L30 399ZM93 268L118 376V406L98 399ZM62 275L54 399H73Z" fill="url(#oSilver)"/>
 <path d="M29 412H99V419H29Z" fill="url(#oCarbon)"/>
 <path d="M32 419H43L45 430H29ZM48 419H59L62 430H45ZM68 419H79L82 430H65ZM84 419H95L98 430H81Z" fill="url(#arNozzle)"/>
 <text transform="translate(67 265) rotate(-90)" fill="#d7e2f2" font-size="12" letter-spacing="1.4" font-family="Arial" font-weight="700">NEUTRON</text>
</g>
<g id="drawing-firefly-alpha">
 <path d="M55 307V59L53 48V21Q53 7 64 0Q75 7 75 21V48L73 59V307Z" fill="url(#oCarbon)" stroke="#656c78" stroke-width=".6"/>
 <path d="M53 47V21Q53 7 64 0Q75 7 75 21V47Z" fill="url(#oSilver)"/>
 <path d="M53 42H75V48H53ZM55 79H73V84H55ZM55 109H73V114H55ZM55 283H73V287H55Z" fill="url(#arGold)"/>
 <path d="M55 22H73M55 61H73M55 91H73M55 98H73M55 167H73M55 220H73M55 254H73M55 297H73M58 119V278" fill="none" stroke="#8b95a4" stroke-width=".9"/>
 <text transform="translate(67 222) rotate(-90)" font-size="8" font-family="Arial" font-weight="700" fill="#fff" letter-spacing="1.8">FIREFLY</text>
 <path d="M56 307H61L63 317H53ZM66 307H71L74 317H64Z" fill="url(#arNozzle)"/>
</g>`;
