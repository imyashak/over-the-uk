// Direct source links, grouped beside each article. The snapshots describe
// reported events and intentions at the date shown. No countdown to unflown tests.
export const sources = {
  network:['UK government · OneWeb’s UK link','https://www.gov.uk/government/publications/government-response-to-the-house-of-lords-uk-engagement-with-space-committee-report-the-space-economy-act-now-or-lose-out/government-response-to-the-house-of-lords-uk-engagement-with-space-committee-report-the-space-economy-act-now-or-lose-out'],
  flights:['Eutelsat · 2025/26 launch table, p. 31 (PDF)','https://www.eutelsat.com/system/files/2026-10/DOC_Group_URD-Eutelsat-2025-26_EN_261025.pdf#page=31'],
  origin:['Eutelsat · the first factories','https://www.eutelsat.com/group/about-eutelsat/eutelsats-history'],
  batch:['Airbus · the February 2020 batch (PDF)','https://www.airbus.com/sites/g/files/jlcbta136/files/1af810f20a1b934f611c29d7159561da_EN-Airbus-SpS-Press-Release-OneWeb-lifts-off-Next-Batch-ready-to-launch.pdf'],
  release:['ISRO · India’s second flight, March 2023','https://www.isro.gov.in/ISRO_EN/LVM3_M3_OneWeb_India2_mission_successful.html'],
  renewal:['Eutelsat · December 2026 deployment','https://www.eutelsat.com/media-press/media-centre/news/eutelsat-successfully-launches-32-new-satellites-opening-a-new'],
  capacity:['Spire · company update, 17 December 2026','https://spire.com/press-release/spire-global-closes-2026-with-multi-year-contract-wins-and-expanded-satellite-manufacturing/'],
  glasgow:['UK Space Agency · Glasgow manufacturing, March 2026','https://www.gov.uk/government/news/scottish-space-companies-pioneer-next-generation-satellite-communications-with-spacex-launch'],
  order:['Airbus · OneWeb production programme, 2026 (PDF)','https://mediaassets.airbus.com/pm_38_946_946371-m2y4s6v7cr.pdf#page=6'],
  environment:['ESA · Space Environment Report 2026','https://www.esa.int/articles/esa-space-environment-report-2026'],
  satcat:['CelesTrak · satellite catalogue field definitions','https://celestrak.org/satcat/satcat-format.php'],
  mirror:['CelesTrak mirror · latest files on GitHub','https://github.com/2048lr/celestrak-mirror'],
  nasa:['Harry W. Jones, NASA Ames · launch costs, 2018','https://ntrs.nasa.gov/citations/20200001093'],
  rideshare:['SpaceX · advertised rideshare pricing','https://www.spacex.com/rideshare/'],
  sso:['ESA · Sun-synchronous orbits','https://www.esa.int/articles/about-us/directorates/space-transportation/types-of-orbits'],
  evidence:['UK Parliament · oral evidence, 9 December 2026, Q212','https://committees.parliament.uk/oralevidence/18454/html/'],
  grants:['UK Space Strategy · funding for SaxaVord, 2026','https://www.gov.uk/government/publications/uk-space-strategy/uk-space-strategy-technical-delivery-annex'],
  licences:['CAA · launch and spaceport licences','https://www.caa.co.uk/space/about-the-space-team/licences-granted-and-registers-of-space-objects/'],
  rfa:['Rocket Factory Augsburg · RFA One targets','https://www.rfa.space/rfa-one/'],
  skyrora:['CAA · Skylark L licence, 2025','https://www.caa.co.uk/newsroom/news/regulator-grants-first-space-launch-licence-for-a-uk-based-rocket-company/'],
  aaib:['Air Accidents Investigation Branch · findings, 2024','https://www.gov.uk/aaib-reports/aaib-statement-on-launcherone-launch-failure'],
  cornwall:['UK Space Agency · the Cornwall attempt, 2023','https://www.gov.uk/government/case-studies/first-launch-from-the-uk'],
  sputnik:['NASA · Sputnik and the origins of the space age','https://www.nasa.gov/history/sputnik/sputorig.html'],
  spaceflight:['ESA · first flights to Earth orbit and the Moon','https://www.esa.int/articles/about-us/who-we-are/history/50-years-of-access-to-space'],
  gagarin:['ESA · the flight of Vostok 1','https://www.esa.int/articles/about-us/who-we-are/history/the-flight-of-vostok-1'],
  ariel:['UK government · 50 years since Ariel 1, 2012','https://www.gov.uk/government/news/uk-secures-1-2-billion-package-of-space-investment'],
  juno:['ESA · Helen Sharman’s flight to Mir','https://www.esa.int/articles/about-us/directorates/science/18-may'],
  apollo:['NASA · the Apollo 11 crew’s account','https://www.nasa.gov/wp-content/uploads/static/history/ap11ann/FirstLunarLanding/ch-1.html'],
  prospero:['UK space register · Prospero and Black Arrow (PDF)','https://assets.publishing.service.gov.uk/media/60a66d4fe90e071b5a7c001a/UK_Registry_of_Space_Objects_May_2021.pdf#page=6'],
  arrow:['Ministry of Defence · the British rocket programme','https://www.gov.uk/government/news/history-of-mod-in-space'],
  surrey:['Surrey Satellite Technology · building UoSAT-1','https://www.sstl.co.uk/about-us'],
  station:['NASA · Expedition 1 aboard the ISS','https://www.nasa.gov/humans-in-space/expedition-1-kicks-off-science-aboard-international-space-station/']
};

// [year, UK connection, event, narrative, optional internal destination]
export const milestones = [
  [1957,false,'A radio signal from space','On 4 October, the Soviet Union launched Sputnik 1, the first artificial satellite. A radio beacon inside its silver sphere sent out regular beeps as it circled Earth.'],
  [1961,false,'Yuri Gagarin circles Earth','On 12 April, Vostok 1 lifted off from Baikonur with a single passenger. Gagarin became the first person to orbit Earth.'],
  [1962,true,'British science flies from Florida','An American rocket launched Ariel 1 from Cape Canaveral. The project put British scientific experiments in orbit years before a British rocket could carry them.'],
  [1969,false,'Two astronauts land on the Moon','On 20 July, Neil Armstrong and Buzz Aldrin landed the lunar module Eagle at Tranquility Base. Michael Collins stayed in lunar orbit aboard Columbia.'],
  [1971,true,'A British rocket launches Prospero','On 28 October, a Black Arrow rocket carried the British satellite Prospero into orbit. Britain built both the rocket and the satellite. The launch took place in Woomera, Australia.',['/archive/?sat=5580','Find Prospero in the archive']],
  [1981,true,'A satellite from a university lab','The University of Surrey team designed circuit boards on a kitchen table. With NASA’s help they launched UoSAT-1 and showed what a small lab could do with commercial components.'],
  [1991,true,'Helen Sharman flies to Mir','The first Briton in space left Earth on 18 May. Two days later Sharman and her crewmates docked their Soyuz spacecraft with the Mir space station.'],
  [2000,false,'The space station gets its first residents','The Expedition 1 crew arrived at the International Space Station on 2 November. Their stay began a continuous human presence aboard the outpost.'],
  [2019,true,'OneWeb starts with six','The first six satellites of the UK-based broadband network launched from French Guiana. The next flight would carry 34.',['#map','Follow the launch sites']],
  [2023,true,'A rocket leaves Cornwall by air','The UK’s first orbital launch attempt started on a runway. A jumbo jet dropped LauncherOne over the Atlantic. The rocket reached space but fell short of orbit, losing all its satellites.',['/archive/?mission=cornwall','See the Cornwall mission']],
  [2026,true,'OneWeb starts replacing satellites','On 7 December a Falcon 9 launched 32 new OneWeb satellites from California. Keeping the network in service means building fresh spacecraft as the originals age.']
];

export const spaceports = [
  {name:'SaxaVord',region:'Unst, Shetland',location:[-.76,60.82],tag:'Vertical launch',
    copy:'The Civil Aviation Authority licensed the spaceport in December 2023. From this northern island, rockets can head out over open sea towards orbits that pass close to both poles.',
    extra:'In 2026 the government earmarked £30 million to help prepare the site for polar and Sun-synchronous missions.'},
  {name:'Cornwall',region:'Newquay, England',location:[-4.995,50.44],tag:'Air launch',
    copy:'On 9 January 2023 the modified 747 Cosmic Girl took off from Newquay with Virgin Orbit’s rocket under its wing. It released LauncherOne over the Atlantic.',
    extra:'The second stage shut down early. The rocket fell back to Earth and the jet returned safely. The regulator now lists Virgin Orbit as defunct.'}
];
