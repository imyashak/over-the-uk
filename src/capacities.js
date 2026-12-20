// Reviewed 18 December 2026. These are reference missions, not interchangeable ceilings.
// Keep each reference with its orbit, configuration, evidence type and source.
// An optional minimum is a lower bound on capability, never an upper mass limit.
const figure = (orbit, kg, condition, source, label, kind = 'published', bound) =>
  ({orbit, kg, condition, source, label, kind, ...(bound ? {bound} : {})});

const falcon = 'https://www.spacex.com/vehicles/falcon-9/';
const heavy = 'https://www.spacex.com/vehicles/falcon-heavy/';
const spacexFleet = 'https://content.spacex.com/cms-assets/FINAL_Documents%20and%20Updates/SpaceX%20IPO%20Roadshow%20Presentation.pdf#page=25';
const soyuz = 'https://newsroom.arianespace.com/four-decades-of-setting-the-launch-service-standards-is-celebrated-by-arianespace/';
const lvm3 = 'https://www.isro.gov.in/GSLVmk3_CON.html';
const pslv = 'https://www.isro.gov.in/PSLV_CON.html';
const skylark = 'https://skyrora.com/product/skylark-l/';
const rfa = 'https://www.rfa.space/rfa-one/';
const launcherOne = 'https://public.ksc.nasa.gov/lspeducation/venture-class-launch-services/';
const electron = 'https://rocketlabcorp.com/launch/electron/';
const ariane = 'https://www.esa.int/articles/about-us/directorates/space-transportation/ariane/more-power-first-ariane-6-with-four-boosters-lifts-off';
const arianeGuide = 'https://www.arianespace.com/app/uploads/sites/4/2024/10/Mua-6_Issue-2_Revision-0_March-2021.pdf';
const glenn = 'https://www.blueorigin.com/news/endurosat-signs-multi-launch-agreement';
const vulcan = 'https://www.ulalaunch.com/rockets/vulcan-centaur';
const h3 = 'https://www.mhi.com/business/products-services/space-defense/launch-service/launch-vehicles';
const neutronGuide = 'https://rocketlabcorp.com/assets/Uploads/Rocket-Lab-Neutron-PUG-reduced-final.pdf#page=17';
const alpha = 'https://fireflyspace.com/alpha/';

export const capacities = [
  {
    id: 'falcon-9', name: 'Falcon 9', provider: 'SpaceX', status: 'operational',
    note: 'The headline low-orbit figure assumes the booster is expended. A return flight needs fuel for recovery.',
    source: falcon, noteSource: spacexFleet,
    figures: [
      figure('leo', 22800, 'Expendable booster · altitude unspecified', falcon, 'SpaceX · Falcon 9'),
      figure('gto', 8300, 'Published maximum · no recovery allowance stated', falcon, 'SpaceX · Falcon 9')
    ]
  },
  {
    id: 'soyuz', name: 'Soyuz', provider: 'Arianespace / Starsem', status: 'retired',
    note: 'This entry covers the former Arianespace service. The ST27 example includes the dispenser for 34 OneWeb satellites.',
    source: soyuz,
    noteSource: 'https://www.starsem.com/news/images/ST29-launchkit-EN.pdf#page=2',
    figures: [
      figure('leo', 5689, 'ST27 flight load · 450 km, 87.4° · includes dispenser',
        'https://www.starsem.com/news/images/ST27-launch-kit_EN.pdf#page=4', 'Starsem · ST27 launch kit', 'demonstrated'),
      figure('sso', 4400, 'Former Arianespace service · altitude unspecified', soyuz, 'Arianespace · 2020 fleet', 'historical'),
      figure('gto', 3250, 'Former Arianespace service · transfer orbit unspecified', soyuz, 'Arianespace · 2020 fleet', 'historical')
    ]
  },
  {
    id: 'lvm3', name: 'LVM3', provider: 'NSIL / ISRO', status: 'operational',
    note: 'ISRO quotes its low-orbit performance at 600 km. A higher orbit generally takes more energy to reach.',
    source: lvm3,
    figures: [
      figure('leo', 8000, 'C25 upper stage · 600 km', lvm3, 'ISRO · LVM3'),
      figure('gto', 4000, 'C25 upper stage · GSAT-class mission', lvm3, 'ISRO · LVM3')
    ]
  },
  {
    id: 'black-arrow', name: 'Black Arrow', provider: 'UK Black Arrow programme', status: 'retired',
    note: 'The figure is the mass of Prospero, the satellite Black Arrow placed in orbit from Woomera in October 1971.',
    source: 'https://www.gov.uk/government/news/50-years-since-black-arrow-launched-the-uk-into-space',
    figures: [
      figure('leo', 66, 'Prospero flight load · 552 × 1,540 km, 82°',
        'https://www.nasa.gov/wp-content/uploads/2023/04/1971.pdf#page=310', 'NASA · Astronautics and Aeronautics 1971', 'demonstrated')
    ]
  },
  {
    id: 'skylark-l', name: 'Skylark L', provider: 'Skyrora', status: 'suborbital',
    note: 'This research flight would carry experiments briefly above 100 km before returning to Earth.',
    source: skylark,
    figures: [figure('suborbital', 50, 'Design peak altitude · 102 km', skylark, 'Skyrora · Skylark L', 'target')]
  },
  {
    id: 'sr75', name: 'SR75', provider: 'HyImpulse', status: 'suborbital',
    note: 'HyImpulse gives two different payload and altitude pairs for SR75. A single reliable limit is unavailable.',
    source: 'https://www.hyimpulse.de/sr75',
    figures: []
  },
  {
    id: 'rfa-one', name: 'RFA ONE', provider: 'Rocket Factory Augsburg', status: 'development',
    note: 'RFA lists a separate polar mission at 2,000 km. The Sun-synchronous target here uses the lower 500 km orbit.',
    source: rfa,
    figures: [
      figure('sso', 1300, 'Design mission · 500 km', rfa, 'RFA · RFA ONE', 'target'),
      figure('gto', 450, 'Design mission · transfer orbit unspecified', rfa, 'RFA · RFA ONE', 'target')
    ]
  },
  {
    id: 'launcherone', name: 'LauncherOne', provider: 'Virgin Orbit', status: 'retired',
    note: 'LauncherOne dropped from a carrier aircraft before igniting its engines. These are historical service ratings.',
    source: launcherOne,
    figures: [
      figure('leo', 500, 'Air launch · altitude unspecified', launcherOne, 'NASA · Venture Class Launch Services', 'historical'),
      figure('sso', 300, 'Air launch · 500 km',
        'https://ntrs.nasa.gov/api/citations/20205007927/downloads/Persistent%20Platform%20AIAA%20paper%20V7.pdf#page=9',
        'NASA · Persistent Platform study', 'historical')
    ]
  },
  {
    id: 'pslv', name: 'PSLV', provider: 'ISRO', status: 'operational',
    note: 'ISRO also describes a lower-energy transfer orbit called sub-GTO. That mission is excluded from the GTO comparison.',
    source: pslv,
    figures: [figure('sso', 1750, 'Polar Sun-synchronous orbit · 600 km', pslv, 'ISRO · PSLV')]
  },
  {
    id: 'electron', name: 'Electron', provider: 'Rocket Lab', status: 'operational',
    note: 'Rocket Lab quotes separate performance for a circular Sun-synchronous orbit at 500 km.',
    source: electron,
    figures: [
      figure('leo', 300, 'Published maximum · altitude unspecified', electron, 'Rocket Lab · Electron'),
      figure('sso', 200, 'Circular · 500 km', 'https://rocketlabcorp.com/assets/Rocket-Lab-Electron-Payload-User-Guide-8.0.pdf#page=12',
        'Rocket Lab · Electron guide 8.0')
    ]
  },
  {
    id: 'starship', name: 'Starship', provider: 'SpaceX', status: 'development',
    note: 'Both masses are design targets. On its first orbital flight in September 2026, Starship deployed 26 Starlink V3 satellites.',
    source: spacexFleet, noteSource: 'https://www.spacex.com/launches/starship-flight-14/',
    figures: [
      figure('leo', 100000, 'V3 reusable · design target', spacexFleet, 'SpaceX · 2026 investor presentation', 'target', 'minimum'),
      figure('leo', 200000, 'Future reusable · as early as V4', spacexFleet, 'SpaceX · 2026 investor presentation', 'target')
    ]
  },
  {
    id: 'falcon-heavy', name: 'Falcon Heavy', provider: 'SpaceX', status: 'operational',
    note: 'The low-orbit maximum assumes all three booster cores are expended. Payload varies with the recovery plan.',
    source: heavy, noteSource: spacexFleet,
    figures: [
      figure('leo', 63800, 'Expendable cores · altitude unspecified', heavy, 'SpaceX · Falcon Heavy'),
      figure('gto', 26700, 'Published maximum · no recovery allowance stated', heavy, 'SpaceX · Falcon Heavy')
    ]
  },
  {
    id: 'ariane-64', name: 'Ariane 64', provider: 'Arianespace', status: 'operational',
    note: 'Ariane 64 uses four boosters. The Sun-synchronous and transfer figures come from the 2021 manual, before the P160C upgrade.',
    source: ariane,
    figures: [
      figure('leo', 21600, 'Four P120C boosters · approximate', ariane, 'ESA · first Ariane 64'),
      figure('leo', 22000, 'Four P160C boosters · approximate',
        'https://newsroom.arianespace.com/arianespace-to-launch-36-amazon-leo-satellites-with-an-ariane-64-equipped-with-advanced-boosters-on-june-17-2026/',
        'Arianespace · P160C upgrade'),
      figure('sso', 15500, 'Original design · 500 km, 97.4°', arianeGuide + '#page=35', 'Ariane 6 manual · §2.4.2'),
      figure('gto', 11500, 'Standard · 250 × 35,786 km, 6°', arianeGuide + '#page=33', 'Ariane 6 manual · §2.4.1.1'),
      figure('gto', 10700, 'GTO+ · 2,200 × 35,486 km, 6°', arianeGuide + '#page=33', 'Ariane 6 manual · §2.4.1.2')
    ]
  },
  {
    id: 'new-glenn', name: 'New Glenn', provider: 'Blue Origin', status: 'operational',
    note: 'The 7×2 has seven engines on the first stage and two on the second. Blue Origin describes the future 9×4 as exceeding 70 tonnes.',
    source: glenn,
    figures: [
      figure('leo', 45000, '7×2 reusable · altitude unspecified', glenn, 'Blue Origin · New Glenn 7×2'),
      figure('leo', 70000, 'Future 9×4 · target above this mass',
        'https://www.blueorigin.com/news/new-glenn-upgraded-engines-subcooled-components-drive-enhanced-performance',
        'Blue Origin · 9×4 roadmap', 'target', 'minimum'),
      figure('gto', 13000, '7×2 reusable · transfer orbit unspecified', glenn, 'Blue Origin · New Glenn 7×2')
    ]
  },
  {
    id: 'vulcan-vc6', name: 'Vulcan VC6', provider: 'United Launch Alliance', status: 'operational',
    note: 'These profiles use six solid boosters. The Sun-synchronous example uses the long fairing. ULA’s main table leaves fairing length open.',
    source: vulcan,
    figures: [
      figure('leo', 27200, 'Reference · circular 200 km, 28.7°', vulcan, 'ULA · Vulcan performance'),
      figure('leo', 25800, 'ISS orbit · circular 407 km, 51.6°', vulcan, 'ULA · Vulcan performance'),
      figure('leo', 23900, 'Polar · circular 200 km, 90°', vulcan, 'ULA · Vulcan performance'),
      figure('sso', 22300, 'ULA reference case · VC6L long fairing · circular 555 km, 98.75° · compare only at these conditions',
        'https://www.ulalaunch.com/docs/default-source/rockets/2023_vulcan_user_guide.pdf#page=20', 'ULA · Vulcan guide, table 2.2.2-1'),
      figure('gto', 14500, 'Six boosters · 185 × 35,786 km, 27°', vulcan, 'ULA · Vulcan performance')
    ]
  },
  {
    id: 'h3', name: 'H3', provider: 'Mitsubishi Heavy Industries / JAXA', status: 'operational',
    note: 'Mitsubishi says H3 can lift at least these masses with the right configuration. The archive illustrates the four-booster H3-24L.',
    source: h3, noteSource: 'https://www.mhi.com/technology/review/pdf/e624/e624120.pdf#page=2',
    figures: [
      figure('sso', 4000, 'H3 family · at least this mass to 500 km circular', h3, 'Mitsubishi · H3 launch service', 'published', 'minimum'),
      figure('gto', 6500, 'H3 family · at least this mass with 1,500 m/s left to GEO', h3, 'Mitsubishi · H3 launch service', 'published', 'minimum')
    ]
  },
  {
    id: 'neutron', name: 'Neutron', provider: 'Rocket Lab', status: 'development',
    note: 'Rocket Lab models launches from Wallops Island. Bringing the first stage back to the pad takes more fuel than landing downrange.',
    source: 'https://rocketlabcorp.com/launch/neutron/',
    figures: [
      figure('leo', 13000, 'Downrange landing · 500 km, 40°', neutronGuide, 'Neutron guide · table 2', 'target'),
      figure('leo', 8500, 'Return to launch site · 500 km, 40°', neutronGuide, 'Neutron guide · table 2', 'target'),
      figure('leo', 15000, 'Expendable · 500 km, 40°', neutronGuide, 'Neutron guide · table 2', 'target'),
      figure('leo', 10100, 'Downrange landing · polar 500 km, 90°', neutronGuide, 'Neutron guide · table 2', 'target'),
      figure('leo', 6200, 'Return to launch site · polar 500 km, 90°', neutronGuide, 'Neutron guide · table 2', 'target'),
      figure('leo', 11800, 'Expendable · polar 500 km, 90°', neutronGuide, 'Neutron guide · table 2', 'target'),
      figure('gto', 1800, 'Downrange landing · 40°', neutronGuide, 'Neutron guide · table 2', 'target'),
      figure('gto', 2800, 'Expendable · 40°', neutronGuide, 'Neutron guide · table 2', 'target')
    ]
  },
  {
    id: 'firefly-alpha', name: 'Firefly Alpha', provider: 'Firefly Aerospace', status: 'operational',
    note: 'Firefly quotes two different altitudes. The low-orbit mission is 200 km lower than its Sun-synchronous example.',
    source: alpha,
    figures: [
      figure('leo', 1030, 'Low orbit · 300 km', alpha, 'Firefly · Alpha'),
      figure('sso', 630, 'Sun-synchronous · 500 km', alpha, 'Firefly · Alpha')
    ]
  }
];
