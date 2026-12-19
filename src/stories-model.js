// The editorial edition is pinned to the 18 December 2026 snapshot.
// Keep the flight IDs and counts in sync via tests/stories.test.js.
export const flights = [
  ['2019-010','2019-02-27','FRGUI',6],
  ['2020-008','2020-02-06','TYMSC',34],
  ['2020-020','2020-03-21','TYMSC',34],
  ['2020-100','2020-12-18','VOSTO',36],
  ['2021-025','2021-03-25','VOSTO',36],
  ['2021-031','2021-04-25','VOSTO',36],
  ['2021-045','2021-05-28','VOSTO',36],
  ['2021-060','2021-07-01','VOSTO',36],
  ['2021-075','2021-08-21','TYMSC',34],
  ['2021-083','2021-09-14','TYMSC',34],
  ['2021-090','2021-10-14','VOSTO',36],
  ['2021-132','2021-12-27','TYMSC',36],
  ['2022-012','2022-02-10','FRGUI',34],
  ['2022-138','2022-10-22','SRILR',36],
  ['2022-166','2022-12-08','AFETR',40],
  ['2023-004','2023-01-10','AFETR',40],
  ['2023-029','2023-03-09','AFETR',40],
  ['2023-043','2023-03-26','SRILR',36],
  ['2023-068','2023-05-20','AFWTR',16],
  ['2024-188','2024-10-20','AFWTR',20],
  ['2026-278','2026-12-07','AFWTR',32]
].map(([id, date, code, count]) => ({id, date, code, count}));

export const sites = [
  {
    code:'FRGUI', name:'Kourou', region:'French Guiana', location:[-52.7,5.2], key:'kourou',
    vehicle:'Soyuz', agency:'Arianespace',
    line:'A French factory, a South American launch site and a Russian rocket. The first six satellites left Toulouse for Kourou. Three years later, another 34 lifted off from here.'
  },
  {
    code:'TYMSC', name:'Baikonur', region:'Kazakhstan', location:[63.31,45.965], key:'baikonur',
    vehicle:'Soyuz', agency:'Arianespace',
    line:'Florida’s production line supplied the first batch of 34 for Baikonur. That single flight in February 2020 carried more than five times as many satellites as the opening launch.'
  },
  {
    code:'VOSTO', name:'Vostochny', region:'Russia', location:[128.3,51.8], key:'vostochny',
    vehicle:'Soyuz', agency:'Arianespace',
    line:'Every flight here carried the same number of OneWeb satellites. Five loads of 36 in 2021 alone made this the busiest launch site in the network’s early years.'
  },
  {
    code:'SRILR', name:'Sriharikota', region:'India', location:[80.2,13.72], key:'sriharikota',
    vehicle:'LVM3', agency:'NSIL',
    line:'NSIL contracted both launches and India’s space agency, ISRO, flew them. On the second flight the rocket released its cargo in nine groups of four, leaving time for each group to drift clear.'
  },
  {
    code:'AFETR', name:'Florida', region:'United States', location:[-80.58,28.56], key:'florida',
    vehicle:'Falcon 9', agency:'SpaceX',
    line:'Three flights from Florida’s Space Coast each carried 40 satellites. These were the largest OneWeb batches in the record. All three launched between December 2022 and March 2023.'
  },
  {
    code:'AFWTR', name:'Vandenberg', region:'California, United States', location:[-120.61,34.63], key:'vandenberg',
    vehicle:'Falcon 9', agency:'SpaceX',
    line:'At this California base the batches grew from 16 to 20 to 32. The last flight, in December 2026, began the job of replacing the network’s first generation of satellites.'
  }
].map((site) => {
  const records = flights.filter(row => row.code === site.code);
  return {...site, records, count:records.reduce((sum, row) => sum + row.count, 0)};
});

export const extent = {
  world:{west:-165, east:165, south:-60, north:84, w:1100, h:512},
  britain:{west:-14, east:14, south:48, north:62.5, w:648, h:584}
};

export function position([lon,lat],box) {
  return [(lon-box.west)/(box.east-box.west), (box.north-lat)/(box.north-box.south)];
}

export const topics = {
  map:'Launch map',
  history:'Space history',
  'black-arrow':'Black Arrow',
  factories:'Manufacturing',
  costs:'Launch costs',
  future:'UK plans'
};

export function readRoute(hash) {
  const [key, pin] = hash.replace(/^#/, '').split('/');
  const topic = Object.hasOwn(topics,key) ? key : 'map';
  return {topic, site:topic === 'map' ? Math.max(0, sites.findIndex(s=>s.key===pin)) : 0};
}

// US dollars per kg as reported in Jones (2018). Falcon 9 includes Dragon
// only for the ISS scenario. Keep the cost bases distinct in the copy.
export const costs = [
  {label:'Low Earth orbit', shuttle:54500, falcon:2720, system:'Falcon 9',
    description:'At full capacity, launching a kilogram on Falcon 9 came to about a twentieth of the Shuttle estimate. Each figure divides the cost of a flight by the maximum cargo mass.'},
  {label:'Delivery to ISS', shuttle:93400, falcon:23300, system:'Falcon 9 with Dragon',
    description:'To deliver cargo to the International Space Station, Falcon 9 also needs a Dragon capsule. That adds cost and reduces room for cargo. The gap narrows to about four to one.'}
];

// Group SATCAT rows where OBJECT_TYPE = PAY by the first four characters
// of LAUNCH_DATE. A Starlink record here means OBJECT_NAME starts with
// STARLINK-. No decay or operating-status filter is applied.
// Rows are [year, all payloads, Starlink]. Source snapshot hash in tests.
export const annual = [
  [2015,174,0], [2016,176,0], [2017,390,0], [2018,413,0],
  [2019,457,120], [2020,1236,833], [2021,1783,989], [2022,2397,1684],
  [2023,2872,1984], [2024,2803,1964], [2025,4495,3169]
];
