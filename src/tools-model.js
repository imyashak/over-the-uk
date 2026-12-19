// Educational models only. All dimensions refer to a single upright payload.
// The field descriptions also supply HTML hints and input constraints.
export const fields = {
  mass:     { label: 'Payload mass', unit: 'kg', min: 0.1, max: 300, step: 0.1, value: 80 },
  base:     { label: 'Base price', unit: 'USD', min: 1, max: 10000000, value: 350000 },
  included: { label: 'Mass included', unit: 'kg', min: 1, max: 300, value: 50 },
  rate:     { label: 'Extra mass', unit: 'USD/kg', min: 0, max: 100000, value: 7000 },
  width:    { label: 'Width', unit: 'mm', min: 1, max: 12000, value: 600 },
  depth:    { label: 'Depth', unit: 'mm', min: 1, max: 12000, value: 450 },
  height:   { label: 'Height', unit: 'mm', min: 1, max: 20000, value: 1100 },
  altitude: { label: 'Altitude', unit: 'km', min: 160, max: 40000, value: 400 },
};

export const defaults = Object.fromEntries(Object.entries(fields).map(([key, spec]) => [key, spec.value]));

export function fieldError(key, value) {
  const {label, unit, min, max, step = 1} = fields[key];
  if (!Number.isFinite(value) || value < min || value > max) {
    return 'Enter ' + label.toLowerCase() + ' between ' + min.toLocaleString('en-GB') +
      ' and ' + max.toLocaleString('en-GB') + ' ' + unit + '.';
  }
  if (step === 1 ? !Number.isInteger(value) : !Number.isInteger(value * 10)) {
    return label + (step === 1 ? ' needs a whole number.' : ' allows one decimal place.');
  }
  return '';
}

function validate(values) {
  for (const [key, value] of Object.entries(values)) {
    const message = fieldError(key, value);
    if (message) throw new RangeError(message);
  }
}

// SpaceX's advertised smallsat SSO benchmark. Prices in US dollars.
// Charging tenths of a kilogram is an illustration, not a billing policy.
export function estimate({mass, base = defaults.base, included = defaults.included, rate = defaults.rate}) {
  validate({mass, base, included, rate});
  const extraTenths = Math.max(0, mass * 10 - included * 10);
  const surcharge = extraTenths * rate / 10;
  const total = (base * 10 + extraTenths * rate) / 10;
  return {extra: extraTenths / 10, surcharge, total, perKg: total / mass};
}

// Rocket Lab Electron Payload User Guide v7.0 pp 23 and 28.
// [height above the base, usable diameter] in mm. Both profiles use the
// smaller 1,042.1 mm diameter throughout the base for consistency. The
// broader 1,070 mm station lacks a labelled elevation on the standard view.
export const profileNames={standard:'Electron · Standard',extended:'Electron · Extended',falcon:'Falcon 9 / Heavy · Test cylinder',starship:'Starship · 2020 concept'};
export const profiles = {
  // Illustrative lower cylinder, deliberately smaller than the main Falcon
  // barrel. No nose taper, local exclusions or adapter below station zero.
  falcon:[[0,4200],[6400,4200]],
  // Starship Users Guide rev 1 (2020), fig 4. Convert metre radii to mm diameters.
  starship:[[0,8000],[8000,8000],[9000,7700],[10000,7360],[11000,6980],[12000,6540],[13000,6080],[14000,5560],[15000,5020],[16000,4400],[17240,3600]],
  standard: [
    [0, 1042.1], [717, 1042.1], [868, 992.2], [1018.9, 930], [1169.9, 855.4],
    [1320.8, 767.9], [1471.8, 667], [1622.7, 552.3], [1773.7, 423], [1924.6, 278.3],
  ],
  extended: [
    [0, 1042.1], [1417.1, 1042.1], [1568, 992.2], [1719, 930], [1869.9, 855.4],
    [2020.9, 767.9], [2171.8, 667], [2322.8, 552.3], [2473.7, 423], [2624.6, 278.3],
  ],
};

// Linear interpolation between known stations only. No extrapolation at
// the nose, where the guide stops describing a usable payload volume.
export function diameterAt(profile, height) {
  if (!Object.hasOwn(profiles, profile) || !Number.isFinite(height) || height < 0) {
    throw new RangeError('Select a known fairing and a non-negative height.');
  }
  const rows = profiles[profile];
  for (let i = 1; i < rows.length; i++) {
    const [z1, d1] = rows[i];
    if (height > z1) continue;
    const [z0, d0] = rows[i - 1];
    return d0 + (d1 - d0) * ((height - z0) / (z1 - z0));
  }
  return null;
}

// At the top of a centred rectangular box, its corners are the limiting
// points. In a non-widening circular profile this bounds the whole box.
export function checkFit({width, depth, height, profile = 'standard'}) {
  validate({width, depth, height});
  const diameter = diameterAt(profile, height);
  const diagonal = Math.hypot(width, depth);
  const headroom = profiles[profile].at(-1)[0] - height;
  const radialGap = diameter === null ? null : (diameter - diagonal) / 2;
  const status = diameter === null ? 'tall' : radialGap < 0 ? 'wide' : 'within';
  return {diameter, diagonal, radialGap, headroom, status};
}

// JPL DE440, units km and seconds. A sphere with Earth's equatorial
// radius puts the circular synchronous example near 35,786 km.
export const earthRadius = 6378.1366;
export const earthGM = 398600.435507;

export function circularOrbit(altitude) {
  validate({altitude});
  const radius = earthRadius + altitude;
  const speed = Math.sqrt(earthGM / radius);
  const period = 2 * Math.PI * radius / speed;
  return {radius, speed, period, orbitsPerDay: 86400 / period};
}

export function affordableMass(budget,{base,included,rate}){
  validate({base,included,rate});
  if(!Number.isFinite(budget)||budget<0||budget>120000000)throw RangeError('budget');
  if(budget<base)return 0;
  return rate===0?fields.mass.max:Math.min(fields.mass.max,included+Math.floor((budget-base)*10/rate+1e-8)/10);
}
export function durationText(period) {
  const seconds = Math.round(period);
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor(seconds / 60) % 60;
  const sec = seconds % 60;
  return (hours ? hours + ' h ' : '') + minutes + ' min ' + sec + ' s';
}

// A centred rectangular payload has three distinct heights. Turning the
// footprint through 90° in a round fairing cannot affect its corner radius.
export function orientations({width,depth,height,profile='standard'}){
  return [[width,depth,height],[height,width,depth],[depth,height,width]]
    .filter(([w,d])=>w<=fields.width.max&&d<=fields.depth.max)
    .map(([w,d,h])=>{
      const box={width:w,depth:d,height:h,profile};
      const f=checkFit(box);
      const margin=Math.min(f.headroom,f.radialGap??0);
      return {box,margin,status:f.status};
    });
}
