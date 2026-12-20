"""Optional offline cross-check of the bundled forecast with Skyfield and DE421.

Run in a Python environment with Skyfield and skyfield-data installed.
The two propagators share orbital elements. This checks geometry and lighting
at predicted times, not orbit accuracy, completeness or apparent magnitude.
"""
import csv
import json
from datetime import datetime, timezone
from importlib.resources import files
from pathlib import Path
import subprocess

import numpy as np
from skyfield.api import EarthSatellite, load, load_file, wgs84

ROOT = Path(__file__).resolve().parents[1]
SCRIPT = """
import {readFileSync} from 'node:fs';
import {bundled} from './src/feeds.js';
import {cities} from './src/cities.js';
import {prepare,nightForecast} from './src/engine.js';
import {nightPlan} from './src/night-model.js';
const at=Date.parse(bundled.slice(0,10)+'T23:40:00Z');
const db=prepare(readFileSync('public/api/orbits.csv','utf8'),bundled,at);
const result=cities.map(site=>[site,nightPlan(nightForecast(db,site,at).events,at).passes]);
console.log(JSON.stringify(result));
"""


def main():
    forecasts = json.loads(subprocess.check_output(
        ['node', '--input-type=module', '-e', SCRIPT], cwd=ROOT))
    ts = load.timescale(builtin=True)
    # Only the planetary ephemeris is used from this package. Time data
    # come from the built-in tables of the installed Skyfield version.
    eph = load_file(str(files('skyfield_data') / 'data' / 'de421.bsp'))
    ids = {p['id'] for _, passes in forecasts for p in passes}
    with (ROOT / 'public/api/orbits.csv').open(encoding='utf-8-sig') as src:
        sats = {int(r['NORAD_CAT_ID']): EarthSatellite.from_omm(ts, r)
                for r in csv.DictReader(src) if int(r['NORAD_CAT_ID']) in ids}

    errors, mismatches = [], []
    for place, passes in forecasts:
        observer = wgs84.latlon(place['lat'], place['lon'], elevation_m=50)
        for p in passes:
            satellite = sats[p['id']]
            samples = p['samples']
            instants = list(np.linspace(p['start'], p['finish'], len(samples))) + [p['peakAt']]
            times = ts.from_datetimes([datetime.fromtimestamp(t/1000, timezone.utc) for t in instants])
            alt, az, _ = (satellite - observer).at(times).altaz()
            # Angular separation is well behaved even when azimuth wraps at north
            # or swings rapidly as the satellite passes nearly overhead.
            el, bearing = np.radians(np.array([s[:2] for s in samples] + [
                [p['peak'], p['peakBearing']]])).T
            cos_angle = (np.sin(el)*np.sin(alt.radians) +
                         np.cos(el)*np.cos(alt.radians)*np.cos(bearing-az.radians))
            errors.extend(np.degrees(np.arccos(np.clip(cos_angle, -1, 1))))
            mid = times[len(samples)//2]
            solar_alt = (eph['earth'] + observer).at(mid).observe(eph['sun']).apparent().altaz()[0]
            if not satellite.at(mid).is_sunlit(eph) or solar_alt.degrees >= -6:
                mismatches.append((place['name'], p['id'], mid.utc_iso()))

    count = sum(len(passes) for _, passes in forecasts)
    if not count:
        raise SystemExit('No qualifying windows to check')
    print(f'{len(forecasts)} locations, {count} windows, {len(errors)} directions')
    print(f'Maximum sky separation {max(errors):.5f} degrees')
    print(f'Midpoint lighting disagreements: {len(mismatches)}')
    if mismatches or not np.isfinite(errors).all() or max(errors) > 0.1:
        raise SystemExit(f'Review angular errors or midpoint lighting for {mismatches}')


if __name__ == '__main__':
    main()
