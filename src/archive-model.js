import catalogue from '../content/snapshot.json' with {type:'json'};
import tags from '../content/tags.json' with {type:'json'};
import orbits from './archive-orbits.json' with {type:'json'};

export const edition = catalogue.scope.checked_utc;
export const pretty = iso => new Date(iso+'T12:00:00Z').toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
export const archiveSources = {
  ...catalogue.sources,
  // ST27 has its own mission kit. ST29 was the later December flight.
  oneweb2:'https://www.starsem.com/news/images/ST27-launch-kit_EN.pdf',
  oneweb2time:'https://www.airbus.com/sites/g/files/jlcbta136/files/1af810f20a1b934f611c29d7159561da_EN-Airbus-SpS-Press-Release-OneWeb-lifts-off-Next-Batch-ready-to-launch.pdf',
  sites:'https://celestrak.org/satcat/launchsites.php',
  s27:'https://www.starsem.com/news/images/ST27-launch-kit_EN.pdf#page=7',
  soyuz:'https://spacelaunchnow.app/launch/soyuz-stbfregat-oneweb-13/',
  f9:'https://www.spacex.com/vehicles/falcon-9/',
  fleet:'https://content.spacex.com/cms-assets/FINAL_Documents%20and%20Updates/SpaceX%20-%20EU%20Prospectus%20%28Approved%20by%20Bafin%29%20-%20June%205%2C%202026.pdf#page=107',
  starship:'https://www.spacex.com/vehicles/starship/',
  heavy:'https://www.spacex.com/vehicles/falcon-heavy/',
  launchServices:'https://www.nasa.gov/launch-services-program-rockets/',
  a64:'https://www.esa.int/articles/about-us/directorates/space-transportation/ariane/more-power-first-ariane-6-with-four-boosters-lifts-off',
  p160:'https://newsroom.arianespace.com/arianespace-to-launch-36-amazon-leo-satellites-with-an-ariane-64-equipped-with-advanced-boosters-on-june-17-2026/',
  glenn:'https://www.blueorigin.com/new-glenn',
  vulcan:'https://www.ulalaunch.com/rockets/vulcan-centaur',
  vulcanGuide:'https://www.ulalaunch.com/docs/default-source/rockets/vulcancentaur.pdf#page=1',
  h3:'https://www.mhi.com/business/products-services/space-defense/launch-service/launch-vehicles',
  h3Config:'https://www.rocket.jaxa.jp/rocket/h3/system.html',
  neutron:'https://rocketlabcorp.com/launch/neutron/',
  alpha:'https://fireflyspace.com/alpha/',
  lvm:'https://www.isro.gov.in/GSLVmk3_CON.html',
  pslv:'https://www.isro.gov.in/PSLV_CON.html',
  black:'https://www.gov.uk/government/news/50-years-since-black-arrow-launched-the-uk-into-space',
  prospero:'https://assets.publishing.service.gov.uk/media/5a7ec76ae5274a2e8ab48265/space-uk-issue-32.pdf#page=7',
  launcher:'https://spinoff.nasa.gov/Spinoff2020/t_3.html',
  skylarkSpec:'https://skyrora.com/product/skylark-l/',
  skyroraFlights:'https://skyrora.com/suborbital-launch-vehicles/',
  rfa:'https://www.rfa.space/rfa-one/',
  rfaLicence:'https://www.caa.co.uk/newsroom/news/uks-first-vertical-launch-approved-by-civil-aviation-authority/',
  rfaLog:'https://www.rfa.space/rfa-ships-stages-to-saxavord-spaceport/',
  ukLicences:'https://www.caa.co.uk/space/about-the-space-team/licences-granted-and-registers-of-space-objects/',
  sr75:'https://consultations.caa.co.uk/space/hyimpulse-uk-limited-hyimpulse-launch-operator-ass/',
  sr75Licence:'https://www.caa.co.uk/publication/download/29840#page=2',
  hyimpulse:'https://www.hyimpulse.de/sr75',
  electron:'https://rocketlabcorp.com/launch/electron/',
  electronGuide:'https://rocketlabcorp.com/assets/Electron-Payload-User-Guide-7.0-v6.pdf#page=23',
  c28:'https://www.isro.gov.in/mission_PSLV_C28.html?timeline=timeline',
  tyche:'https://www.gov.uk/government/news/uk-space-command-successfully-launches-first-military-satellite',
  hydro:'https://www.esa.int/Space_in_Member_States/United_Kingdom/UK-built_HydroGNSS_launched',
  forge:'https://www.spaceforge.com/press-releases/the-forge-awakens-space-forge-successfully-launches-forgestar-1-the-uks-first-in-space-manufacturing-satellite',
  t14:'https://spaceflightnow.com/2025/06/22/live-coverage-spacex-to-launch-falcon-9-rocket-on-transporter-14-smallsat-rideshare-mission/',
  hot:'https://www.sstl.co.uk/media-hub/latest-news/2026/hotsat-3-reaches-orbit-as-sstl-marks-80th-satellite-and-50th-launch',
  t18:'https://www.spacex.com/launches/transporter18/',
  ukube:'https://assets.publishing.service.gov.uk/media/5a7dbafeed915d2ac884d348/suk-41-10-14.pdf#page=6',
  nigeria:'https://assets.publishing.service.gov.uk/media/5a81c901e5274a2e87dbf775/space-uk-issue-30.pdf#page=8',
  nigeriaLaunch:'https://assets.publishing.service.gov.uk/media/5a7483be40f0b616bcb17182/space-uk-issue-33.pdf#page=8',
  earth:'https://nssdc.gsfc.nasa.gov/planetary/factsheet/earthfact.html'
};
export const titles = {
  main:'UK register · CAP 2207', supplement:'UK supplementary list · CAP 2208', active:'CelesTrak active list · latest CSV',
  satcat:'Satellite catalogue · latest mirror CSV', definitions:'CelesTrak field guide', status:'CelesTrak status codes', sites:'Launch site codes',
  cornwall:'UK Space Agency launch account', skylark:'Skyrora flight account', skyrora:'CAA launch licence',isro:'ISRO mission report',
  sstl:'SSTL mission records',clyde:'AAC Clyde Space flight report',oneweb18:'ISRO India-2 report',
  oneweb2:'ST27 launch kit',oneweb2time:'Airbus flight report',renewal:'Eutelsat renewal flight',carbsar:'SSTL launch report',
  eutelsat_flights:'Eutelsat flight table · p. 31',oneweb14:'ISRO India-1 report',oneweb8:'Arianespace flight report',
  s27:'Starsem flight guide',soyuz:'Space Launch Now specifications',f9:'Falcon 9 specifications',lvm:'ISRO LVM3 specifications',
  fleet:'SpaceX fleet table · June 2026, PDF p. 107',starship:'SpaceX · Starship',heavy:'SpaceX · Falcon Heavy',launchServices:'NASA launch services',
  a64:'ESA · Ariane 64 first flight',p160:'Arianespace · P160C boosters',glenn:'Blue Origin specifications',
  vulcan:'ULA performance table',vulcanGuide:'ULA dimensions · PDF',h3:'Mitsubishi launch services',h3Config:'JAXA specifications · Japanese',
  neutron:'Rocket Lab · Neutron',alpha:'Firefly specifications',
  pslv:'ISRO PSLV specifications',black:'UK Space Agency history',launcher:'NASA LauncherOne profile',skylarkSpec:'Skyrora specifications',
  prospero:'UK Space Agency · Prospero experiments',
  ukLicences:'CAA licence register',sr75:'CAA · SR75 dimensions',sr75Licence:'CAA · SR75 licence, PDF p. 2',hyimpulse:'HyImpulse · SR75 configurations',
  skyroraFlights:'Skyrora flight programme',rfa:'RFA ONE specifications',rfaLicence:'CAA launch licence',rfaLog:'RFA delivery to Shetland',
  electron:'Rocket Lab specifications',electronGuide:'Electron payload guide',c28:'ISRO mission report',tyche:'UK Space Command flight report',
  hydro:'ESA mission account',forge:'Space Forge flight report',t14:'Spaceflight Now launch report',hot:'SSTL flight report',
  t18:'SpaceX Transporter-18',ukube:'UK Space Agency report',nigeria:'UK Space Agency build report',nigeriaLaunch:'UK Space Agency launch account',
  earth:'NASA Earth radius'
};

// Performance figures have different destinations and configuration assumptions.
// Never rank launch vehicles by these numbers without a common reference orbit.
export const vehicles = [
  {id:'falcon-9', name:'Falcon 9', company:'spacex', height:70, role:'Orbital', capacity:'22,800 kg to low Earth orbit',
    note:'Nine engines lift Falcon 9 off the pad. The first stage can return to land while the second stage carries the satellites into orbit.',
    sources:['f9'], tool:'cost'},
  {id:'soyuz', name:'Soyuz', company:'arianespace', height:46.3, role:'Orbital', capacity:'5,689 kg on OneWeb flight ST27, including the dispenser',
    note:'Four tapered boosters surround the core. For OneWeb, a restartable upper stage called Fregat released satellites in groups. The height shown is for Soyuz ST-B with Fregat.',
    sources:['s27','soyuz']},
  {id:'lvm3', name:'LVM3', company:'nsil', height:43.5, role:'Orbital', capacity:'4,000 kg to geostationary transfer orbit',
    note:'India’s heavy launcher has two solid boosters and an upper stage fuelled by liquid hydrogen. The satellite compartment sits inside a fairing five metres across.',
    sources:['lvm','oneweb18']},
  {id:'black-arrow', name:'Black Arrow', company:'black-arrow', height:13, role:'Historic orbital',capacity:'One satellite on the 1971 orbital flight',
    note:'Black Arrow began at the Royal Aircraft Establishment in Farnborough. Its first stage had a single engine with eight combustion chambers. The third stage carried Prospero into orbit.',
    sources:['black']},
  {id:'skylark-l', name:'Skylark L', company:'skyrora', height:11.65, role:'Suborbital', capacity:'Design target of 50 kg to 102 km altitude',
    note:'Skyrora designed Skylark L to carry experiments briefly into space. A suborbital flight comes back to Earth without building up the speed to stay in orbit.',
    sources:['skylarkSpec','skylark','skyrora']},
  {id:'sr75', name:'SR75', company:'hyimpulse', height:13, role:'Suborbital', capacity:'Experiments in microgravity and atmospheric research',
    note:'SR75 carries experiments on a short flight using a single hybrid engine. The Shetland design is about 13 metres tall. The version tested in Australia in 2024 measured 11 metres.',
    sources:['sr75','sr75Licence','hyimpulse']},
  {id:'rfa-one', name:'RFA ONE', company:'rfa', height:30, role:'Orbital design',capacity:'Design target of 1,300 kg to a 500 km Sun-synchronous orbit',
    note:'Rocket Factory Augsburg shipped the first two stages to Shetland in March 2026. The manufacturer’s target is for an orbit that passes each location at a consistent local solar time.',
    sources:['rfa','rfaLog','rfaLicence']},
  {id:'launcherone', name:'LauncherOne', company:'virgin-orbit', height:21.3, role:'Historic air launch',capacity:'About 300–500 kg depending on orbit',
    note:'LauncherOne travelled under the wing of a Boeing 747. The aircraft carried it to around 10.7 km before release. The diagram shows the rocket alone, with its approximate length drawn vertically.',
    sources:['launcher','cornwall']},
  {id:'pslv', name:'PSLV', company:'isro', height:44, role:'Orbital',capacity:'Up to 1,750 kg to a 600 km Sun-synchronous polar orbit',
    note:'India’s Polar Satellite Launch Vehicle has four stages. Different versions use different numbers of side boosters. The illustration shows the core alone and the height is rounded for the family.',
    sources:['pslv','isro','c28']},
  {id:'electron',name:'Electron',company:'rocket-lab',height:18,role:'Small orbital',capacity:'300 kg to low Earth orbit',
    note:'Rocket Lab uses carbon composite structures and electrically pumped engines. An extra stage can make the final manoeuvres to release a satellite into a precise orbit. Try its two fairing sizes in the fit tool.',
    sources:['electron','electronGuide'],tool:'fit'},
  {id:'starship',name:'Starship',company:'spacex',height:124.4,role:'Super heavy lift',capacity:'Design target of 100 tonnes or more to low Earth orbit',
    note:'The ship sits on top of the Super Heavy booster. Together they stand nearly seven times as tall as Electron. The drawing uses SpaceX’s June 2026 dimensions for the complete stack.',
    sources:['fleet','starship','electron']},
  {id:'falcon-heavy',name:'Falcon Heavy',company:'spacex',height:70,role:'Heavy lift',capacity:'Up to 63,800 kg to low Earth orbit',
    note:'Falcon Heavy stands as tall as Falcon 9. Its extra lifting power comes from two more boosters strapped to the central core. Together, the three cores have 27 engines.',
    sources:['fleet','heavy','launchServices']},
  {id:'ariane-64',name:'Ariane 64',company:'arianespace',height:62,role:'Heavy lift',capacity:'About 22,000 kg to low Earth orbit with P160C boosters',
    note:'This version of Europe’s Ariane 6 surrounds the core with four solid boosters. Its long nose fairing alone measures 20 metres. The original P120C version could carry about 21.6 tonnes to low Earth orbit.',
    sources:['a64','p160']},
  {id:'new-glenn',name:'New Glenn',company:'blue-origin',height:98,role:'Heavy lift',capacity:'45,000 kg to low Earth orbit',
    note:'The 7×2 version takes its name from seven engines on the first stage and two on the second. A seven-metre-wide fairing shelters the payload on the way up.',
    sources:['glenn','launchServices']},
  {id:'vulcan-vc6',name:'Vulcan VC6',company:'ula',height:61.6,role:'Heavy lift',capacity:'27,200 kg to a 200 km orbit inclined at 28.7°',
    note:'Six solid boosters surround the core of this Vulcan. The drawing shows its standard fairing. Switching to the longer one increases the overall height to 67.4 metres.',
    sources:['vulcan','vulcanGuide']},
  {id:'h3',name:'H3-24L',company:'mhi',height:63,role:'Orbital',capacity:'6,500 kg to geostationary transfer orbit under Mitsubishi’s reference conditions',
    note:'Japan’s H3 comes in several configurations. The 24L model combines two first-stage engines, four solid boosters and a long fairing that extends the rocket by six metres.',
    sources:['h3','h3Config']},
  {id:'neutron',name:'Neutron',company:'rocket-lab',height:43,role:'Medium lift design',capacity:'Design target of 13,000 kg to low Earth orbit',
    note:'Neutron’s body widens towards the base. Rocket Lab designed it around methane-fuelled Archimedes engines and a five-metre fairing for groups of satellites.',
    sources:['neutron']},
  {id:'firefly-alpha',name:'Firefly Alpha',company:'firefly',height:31.7,role:'Small orbital',capacity:'1,030 kg to a 300 km low Earth orbit',
    note:'Alpha’s fairing is five metres tall and 2.2 metres across. Firefly quotes different payload limits for different destinations, including 630 kg for a 500 km Sun-synchronous orbit.',
    sources:['alpha']}
];
export const agencies = [
  ['skyrora','Skyrora','United Kingdom','Launch company','Skyrora tested a Scottish rocket from Iceland. Its 2025 UK licence allows up to 16 suborbital flights a year from SaxaVord, subject to conditions.',['skylark','skyrora','ukLicences']],
  ['hyimpulse','HyImpulse UK','United Kingdom','Launch company','The Scottish company holds a licence for SR75 at SaxaVord. The licence allows one suborbital flight per 12 months, subject to conditions and any changes the regulator agrees in writing.',['sr75Licence','ukLicences','sr75']],
  ['black-arrow','Black Arrow programme','United Kingdom','Public programme','The Royal Aircraft Establishment worked with industry on the British launcher. The programme developed four rockets between 1969 and 1971.',['black']],
  ['rfa','Rocket Factory Augsburg','Germany','Launch company','The UK regulator granted RFA a vertical launch licence in January 2025 for SaxaVord in Shetland. The licence is a regulatory milestone. Only verified flights enter the launch list.',['rfaLicence','rfaLog']],
  ['virgin-orbit','Virgin Orbit','United States','Air launch company','The carrier aircraft Cosmic Girl took off from Cornwall for the UK’s first orbital launch attempt. The rocket separated from the aircraft out at sea.',['cornwall','launcher']],
  ['spacex','SpaceX','United States','Launch company','Falcon 9 carried OneWeb spacecraft from both sides of the United States. On separate shared flights it also launched British spacecraft including Tyche and ForgeStar-1.',['f9','eutelsat_flights','tyche','forge']],
  ['arianespace','Arianespace','France','Launch services','Arianespace arranged the first thirteen OneWeb flights. The launch sites spanned French Guiana, Kazakhstan and Russia. Starsem worked with Arianespace on flights including ST27.',['eutelsat_flights','oneweb2']],
  ['nsil','NSIL','India','Commercial agency','NewSpace India Limited contracted the two OneWeb launches on LVM3. The Indian Space Research Organisation flew the rockets.',['oneweb14','oneweb18']],
  ['isro','ISRO','India','Space agency','The Indian Space Research Organisation flew the PSLV missions under agreements with Antrix. It also flew the two LVM3 missions contracted through NSIL.',['isro','c28','oneweb18']],
  ['rocket-lab','Rocket Lab','United States','Launch company','Rocket Lab’s two rockets serve different markets. Electron carries small satellites. Neutron is designed to carry whole groups of them on a single flight.',['electron','electronGuide','neutron']],
  ['blue-origin','Blue Origin','United States','Launch company','Blue Origin builds New Glenn and the BE-4 engines that lift it off the pad. The same engine family powers Vulcan’s core.',['glenn','vulcan']],
  ['ula','United Launch Alliance','United States','Launch company','United Launch Alliance offers Vulcan with up to six solid boosters. Customers can choose between two fairing lengths to protect their satellites during ascent.',['vulcan','vulcanGuide']],
  ['mhi','Mitsubishi Heavy Industries','Japan','Launch services','Mitsubishi Heavy Industries and Japan’s space agency JAXA developed H3 together. The choice of motors and fairing depends on the mission.',['h3','h3Config']],
  ['firefly','Firefly Aerospace','United States','Launch company','Firefly offers dedicated and shared flights on Alpha. Its published launch options include sites on both coasts of the United States.',['alpha']]
].map(([id,name,country,role,note,sources])=>({id,name,country,role,note,sources}));

// The SATCAT Eastern and Western range codes are broader than individual pads.
export const sites = [
  ['cornwall','Cornwall','United Kingdom','','Newquay Airport was the departure and return point for Cosmic Girl. The actual rocket release happened over the sea.',['cornwall']],
  ['saxavord','SaxaVord','United Kingdom','','Three operators hold licences at this Shetland spaceport. Rocket Factory Augsburg aims for orbit. Skyrora and HyImpulse UK plan shorter flights that bring experiments back to Earth.',['ukLicences','rfaLicence','skyrora','sr75Licence']],
  ['woomera','Woomera','Australia','WOMRA','The British Black Arrow programme built a launch complex here. In 1971 it sent Prospero into Earth orbit.',['black']],
  ['langanes','Langanes','Iceland','','Skyrora moved a mobile launch system to Iceland for its 2022 Skylark L attempt.',['skylark']],
  ['kourou','Kourou','French Guiana','FRGUI','Europe’s spaceport in South America hosted the first six OneWeb satellites in 2019.',['eutelsat_flights']],
  ['baikonur','Baikonur','Kazakhstan','TYMSC','The catalogue also calls this site Tyuratam. The first large batch of OneWeb satellites left here in 2020.',['oneweb2']],
  ['vostochny','Vostochny','Russia','VOSTO','Each OneWeb flight in the archive from this site carried 36 satellites.',['eutelsat_flights']],
  ['sriharikota','Sriharikota','India','SRILR','ISRO’s Satish Dhawan Space Centre launched the British-built satellites NovaSAR-1 and SSTL S1-4 together in 2018.',['isro']],
  ['cape-canaveral','Florida Space Coast','United States','AFETR','The catalogue groups Florida launches in the Eastern Range. This can include both Cape Canaveral and the Kennedy Space Center. Transporter-6 flew from Cape Canaveral.',['clyde']],
  ['vandenberg','Vandenberg','United States','AFWTR','California’s Western Range is the starting point for many shared UK payload flights in this archive.',['hydro','carbsar']],
  ['tanegashima','Tanegashima','Japan','TANSC','The catalogue records this Japanese space centre as the launch site of Inmarsat 6-F1.',[]],
  ['dombarovskiy','Dombarovskiy','Russia','DLS','The catalogue links the NigeriaSat pair to this launch site. Both spacecraft were built in the UK.',['nigeria','nigeriaLaunch']],
  ['sea-launch','Sea Launch','Mobile platform','SEAL','This code refers to a floating platform that could move between launches.',[]],
  ['plesetsk','Plesetsk','Russia','PLMSC','The UK-DMC disaster monitoring satellite left this site in 2003.',[]]
].map(([id,name,country,code,note,sources])=>({id,name,country,code,note,sources:code?[...sources,'sites','satcat']:sources}));

const custom = [
  ['prospero','Prospero','black-arrow','woomera',[5580],'British launcher','The government had cancelled Black Arrow, but one rocket stood ready for flight. In 1971 the team launched it from Australia with the British satellite Prospero on board.',['black','main','prospero']],
  ['c28','PSLV-C28','pslv','sriharikota',[40715,40716,40717,40718,40719],'Surrey','Three matching Earth-imaging satellites shared this launch with Carbonite-1 and DeOrbitSail. Together the five UK spacecraft weighed about 1,440 kg.',['c28']],
  ['tyche','Transporter-11 · Tyche','falcon-9','vandenberg',[60496],'SSTL','Surrey Satellite Technology designed and built Tyche in Britain. It was UK Space Command’s first satellite for daytime Earth imagery.',['tyche']],
  ['forgestar','Transporter-14 · ForgeStar-1','falcon-9','vandenberg',[64546],'Space Forge','Built in Wales, ForgeStar-1 carried a materials experiment. Space Forge wanted to test manufacturing in low Earth orbit.',['forge','t14']],
  ['hydrognss','Transporter-15 · HydroGNSS','falcon-9','vandenberg',[66762,66763],'SSTL','Two spacecraft built in Guildford collect signals from navigation satellites after they reflect off the surface of Earth. The reflections tell scientists about water on the ground.',['hydro']],
  ['hotsat3','Transporter-18 · HotSat-3','falcon-9','vandenberg',[100924],'SSTL','Engineers in Guildford built HotSat-3 for SatVu. Its infrared instrument measures heat from orbit.',['hot','t18']]
];
const statusLabels = {'+':'Operational','-':'Non-operational',P:'Partly operational',B:'Standby',D:'Re-entered',S:'Spare',X:'Extended mission'};
export const flightId = s => s.international_id.replace(/[A-Z]+$/,'');
export const satellites = [...catalogue.candidates,...catalogue.historical_examples].map(row=>{
  const t=tags[row.norad] || {};
  const ow=row.oneweb_batch_id;
  return {
    ...row, ...t, id:String(row.norad),
    site:sites.find(s=>s.code===row.site_code)?.id,
    operator:t.operator || (ow&&row.cap2207_pdf_page?'Network Access Associates Ltd':''),
    purpose:t.purpose || (ow?'Communications':''),
    status:statusLabels[row.status_code] || 'Unknown',
    orbit:orbits[row.norad]
  };
});
const byNumber = new Map(satellites.map(s=>[s.norad,s]));
const bySiteCode = new Map(sites.map(s=>[s.code,s.id]));
const agencyId = name=>agencies.find(a=>a.name===name)?.id;
const vehicleId = name=>vehicles.find(v=>v.name===name)?.id;
function fromEvent(e){
  const {id, title:name, international_launch_id:launchId, selected_norad_ids:ids, date_utc:date, uk_link:connection, outcome, source_keys:sources, manifest_lost:lost} = e;
  const site = e.site==='Cornwall'?'cornwall':e.site==='Langanes'?'langanes':bySiteCode.get(byNumber.get(ids[0])?.site_code);
  const note = {
    transporter6:'Clyde Space appears in two UK register entries from this shared flight. NSL-2 re-entered in July 2024. AAC-AIS-SAT1 appears in the active catalogue.',
    c42:'India’s space agency launched two British-built satellites on the same rocket. NovaSAR-1 maps Earth with radar, while SSTL S1-4 takes optical images.'
  }[id]||e.detail;
  return {id,name,launchId,ids,date,connection,outcome,sources,lost,site,note,provider:agencyId(e.provider),vehicle:vehicleId(e.vehicle)};
}
function fromBatch(row,index) {
  const {international_launch_id:launchId, norad_ids:ids, date_satcat:date, source_keys, site_code, launch_agency, vehicle_family}=row;
  const extra=catalogue.events.find(e=>e.international_launch_id===launchId);
  const num=index+1;
  const note = {
    1:'Six spacecraft left Kourou on a single rocket. This was the first of the OneWeb launches in this archive.',
    8:'The flight deployed 36 spacecraft. Two of them, OneWeb-0251 and OneWeb-0265, re-entered the atmosphere in 2022.',
    14:'The first of two OneWeb launches arranged by NSIL. India’s space agency flew 36 satellites on one LVM3 rocket. The Indian local launch date was 23 October.',
    15:'The first Falcon 9 flight for OneWeb carried 40 satellites from Florida.',
    19:'A smaller batch of 16 OneWeb spacecraft shared the flight with other payloads.',
    21:'OneWeb began renewing its network with this flight of 32 satellites. They launched after the August edition of the UK register.'
  }[num] || extra?.detail || `Flight ${num} added ${ids.length} spacecraft to OneWeb’s satellite communications network. The catalogue records a UK owner code for each one.`;
  return {id:extra?.id||launchId,name:extra?.title||`OneWeb flight ${num}`,num,launchId,ids,date,
    connection:'OneWeb',outcome:'Reached orbit',site:bySiteCode.get(site_code),
    sources:[...new Set([...(extra?.source_keys||[]),...source_keys])],
    vehicle:vehicleId(vehicle_family), provider:agencyId(launch_agency),note};
}
const batches=catalogue.oneweb_batches.map(fromBatch);
const batchIds=new Set(batches.map(m=>m.launchId));
export const missions=[
  ...batches,
  ...catalogue.events.filter(e=>!batchIds.has(e.international_launch_id)).map(fromEvent),
  ...custom.map(([id,name,vehicle,site,ids,connection,note,sources])=>{
    const sat=byNumber.get(ids[0]);
    return {id,name,vehicle,site,ids,connection,note,sources,
      provider:vehicles.find(r=>r.id===vehicle).company,launchId:flightId(sat),
      date:sat.launch_date,outcome:'Reached orbit'};
  })
].sort((a,b)=>b.date.localeCompare(a.date));

export const sections = {compare:'Compare',vehicles:'Rockets',providers:'Providers',missions:'Launches',sites:'Sites',satellites:'Satellites'};
export const collections={vehicle:vehicles, provider:agencies, site:sites, mission:missions, sat:satellites};
export const recordTab={vehicle:'vehicles',provider:'providers',mission:'missions',site:'sites',sat:'satellites'};
const lookup=new Map(Object.entries(collections).map(([type,all])=>[type,new Map(all.map(r=>[r.id,r]))]));
for(const m of missions) {
  if(m.launchId)lookup.get('mission').set(m.launchId,m);
  m.payloads=m.ids.map(id=>byNumber.get(id));
  m.active=m.payloads.filter(s=>s.in_active_csv).length;
  m.flightOrg=m.provider==='nsil'?'isro':m.provider;
  for(const s of m.payloads) s.record=m.id;
}
// Campaign totals count selected payloads. Derive passenger links separately.
for(const s of satellites){
  const m=lookup.get('mission').get(flightId(s));
  if(m?.launchId===flightId(s)&&m.date===s.launch_date&&m.site===s.site)s.flight=m.id;
}
for(const m of missions)m.passengers=satellites.filter(s=>s.flight===m.id);
lookup.get('site').set('florida',lookup.get('site').get('cape-canaveral'));
lookup.get('provider').set('rocket-factory-augsburg',lookup.get('provider').get('rfa'));
export function find(type,id){return lookup.get(type)?.get(String(id))}
export function related(type,id) {
  return missions.filter(m=>m[type]===id||type==='provider'&&m.flightOrg===id);
}
export const defaultTrio = ['soyuz','falcon-9','lvm3'];
export const saxavordTrio = ['skylark-l','rfa-one','sr75'];
export const starshipTrio = ['electron','starship','falcon-9'];
export function trio(params){
  const ids=(params.get('compare')||'').split(',');
  const roster=ids.length===3&&new Set(ids).size===3&&ids.every(id=>find('vehicle',id))?ids:defaultTrio;
  const selected=params.get('select');
  return {roster,selected:roster.includes(selected)?selected:roster[1],oneweb:defaultTrio.every(id=>roster.includes(id))};
}
export function route(params){
  for(const [type,tab] of Object.entries(recordTab)){
    if(params.has(type))return {type,tab,record:find(type,params.get(type))};
  }
  const tab=params.get('tab');
  return {tab:Object.hasOwn(sections,tab)?tab:'compare'};
}

const norm = value=>String(value??'').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');
const rowText = m=>[m.name,m.launchId,m.connection,m.date,m.num?'OneWeb flight '+m.num:'',find('vehicle',m.vehicle).name,
  find('provider',m.provider).name,find('provider',m.flightOrg).name,find('site',m.site).name,m.note];
const indexes=new Map();
for(const m of missions){
  indexes.set(m,[...rowText(m),...(m.lost||[]),...m.passengers.flatMap(s=>[s.name,s.norad,s.international_id])].map(norm));
}
for(const s of satellites){
  const m=find('mission',s.flight);
  indexes.set(s, [s.name,s.norad,s.international_id,s.operator,s.purpose,s.oneweb_batch_id,s.launch_date,find('site',s.site)?.name,...(m?rowText(m):[])].map(norm));
}
export function filtered(tab,params){
  const q=norm(params.get('q'));
  const status=params.get('status'),by=params.get('by'),kind=params.get('kind'),linked=params.get('linked'),listed=params.get('listed'),where=params.get('where'),on=params.get('on');
  const include=row=>!q||indexes.get(row).some(v=>v.includes(q));
  const byAgency=m=>!by||m?.provider===by||m?.flightOrg===by;
  if(tab==='missions')return missions.filter(m=>include(m)&&byAgency(m)&&(!where||m.site===where)&&
    (!kind||(kind==='oneweb'?!!m.num:kind==='uk'?['skyrora','black-arrow'].includes(m.provider):kind==='domestic'?m.site==='cornwall':kind==='attempt'?m.outcome!=='Reached orbit':!m.num)));
  return satellites.filter(s=>include(s)&&(!status||s.status===status)&&byAgency(find('mission',s.flight))&&(!on||flightId(s)===on)&&(!where||s.site===where)&&
    (!linked||({__proto__:null,built:s.built,register:s.cap2207_pdf_page,supplement:s.cap2208_pdf_page,code:s.owner_code==='UK',operator:s.operator})[linked])&&
    (!listed||({__proto__:null,active:s.in_active_csv,inactive:!s.in_active_csv&&!s.decay_date,decayed:s.decay_date})[listed]));
}
export function pageFor(records,params,perPage=20){
  const last=Math.max(1,Math.ceil(records.length/perPage));
  const page=Math.min(last,Math.max(1,Math.floor(Number(params.get('page'))||1)));
  return {page,last,rows:records.slice((page-1)*perPage,page*perPage)};
}
