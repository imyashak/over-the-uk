import test from 'node:test';
import assert from 'node:assert/strict';
import {fields, defaults, fieldError, estimate, profiles, diameterAt, checkFit, circularOrbit, durationText} from '../src/tools-model.js';
import {costPlot, fitPlot, orbitPlot, dollars} from '../src/tools-figures.js';
import {html} from '../src/tools.js';

test('input limits and numeric precision apply equally at render time and in the models', () => {
  for (const [key, spec] of Object.entries(fields)) {
    for (const n of [spec.min, spec.value, spec.max]) assert.equal(fieldError(key, n), '');
    for (const bad of [undefined, NaN, Infinity, '', '0', null, spec.min - 1, spec.max + 1, spec.min + .01]) {
      assert.ok(fieldError(key, bad), key + ': ' + String(bad));
    }
  }
  for (let tenth = 1; tenth <= 3000; tenth++) assert.equal(fieldError('mass', tenth / 10), '');
  assert.throws(() => estimate({mass: 0}), RangeError);
  assert.throws(() => estimate({mass: 80, base: -1}), RangeError);
  assert.throws(() => estimate({mass: 80, rate: NaN}), RangeError);
  assert.throws(() => checkFit({...defaults, height:0}), RangeError);
  assert.throws(() => checkFit({...defaults, profile:'toString'}), RangeError);
  assert.throws(() => circularOrbit('420'), RangeError);
  assert.throws(() => circularOrbit(40001), RangeError);
});

test('rideshare price keeps the minimum charge, includes the exact limit, and charges only the excess', () => {
  assert.deepEqual(estimate({mass:25}), {total:350000, surcharge:0, extra:0, perKg:14000});
  assert.equal(estimate({mass:50}).total, 350000);
  assert.equal(estimate({mass:50.1}).total, 350700);
  assert.deepEqual(estimate(defaults), {total:560000, surcharge:210000, extra:30, perKg:7000});
  assert.equal(estimate({mass:300}).total, 2100000);
  assert.equal(estimate({mass:100, base:1500, included:20, rate:0}).total, 1500);
  assert.equal(estimate({mass:20.3, base:1500, included:20, rate:1}).total, 1500.3);
  assert.equal(dollars(1500.3), '$1,500.30');
});

test('Electron profile stations match the published drawings and interpolate monotonically', () => {
  for (const [key, rows] of Object.entries(profiles)) {
    for (const [z,d] of rows) assert.ok(Math.abs(diameterAt(key,z) - d) < 1e-8);
    let prev = Infinity;
    for (let z = 0; z <= rows.at(-1)[0]; z++) {
      const diameter = diameterAt(key,z);
      assert.ok(diameter <= prev && diameter > 0);
      prev = diameter;
    }
    assert.equal(diameterAt(key,rows.at(-1)[0] + .1), null);
  }
  assert.equal(diameterAt('standard',717), 1042.1);
  assert.equal(diameterAt('standard',1924.6), 278.3);
  assert.equal(diameterAt('extended',2624.6), 278.3);
  assert.equal(diameterAt('extended',1417.1), 1042.1);
  assert.equal(diameterAt('standard', (1320.8+1471.8)/2), (767.9+667)/2);
});

test('fit is limited by top corners, not the individual edge lengths or the shell diameter', () => {
  const fit = checkFit(defaults);
  assert.equal(fit.status,'within');
  assert.equal(fit.diagonal,750);
  assert.ok(Math.abs(fit.radialGap - 69.9666887) < 1e-6);
  assert.equal(checkFit({...defaults,width:750,depth:750,height:500}).status,'wide');
  assert.equal(checkFit({...defaults,height:1500}).status,'wide');
  assert.equal(checkFit({...defaults,height:1500,profile:'extended'}).status,'within');
  const tall = checkFit({...defaults,width:1,depth:1,height:1925});
  assert.equal(tall.status,'tall');
  assert.equal(tall.radialGap,null);
  assert.equal(checkFit({...defaults,width:1,depth:1,height:1924}).status,'within');
  assert.equal(checkFit({...defaults,width:1,depth:1,height:2625,profile:'extended'}).status,'tall');
});

test('ideal orbits recover space-station speed and the sidereal day within one second', () => {
  const low = circularOrbit(400);
  assert.ok(Math.abs(low.speed - 7.669) < .001);
  assert.ok(Math.abs(low.period - 5554) < 1);
  assert.ok(Math.abs(low.orbitsPerDay - 15.5574) < .001);
  const sync = circularOrbit(35786);
  assert.ok(Math.abs(sync.period - 86164) < 1);
  assert.equal(durationText(sync.period), '23 h 56 min 4 s');
  assert.equal(durationText(7199.7), '2 h 0 min 0 s');
  assert.equal(durationText(5553.6), '1 h 32 min 34 s');
  assert.ok(circularOrbit(160).speed > low.speed && low.speed > sync.speed);
});

test('generated markup and diagrams are finite, labelled and stable at boundary cases', () => {
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]);
  assert.equal(ids.length,new Set(ids).size);
  for (const id of ['cost','fit','orbit']) assert.ok(ids.includes(id));
  assert.match(html,/\$560,000/);
  assert.match(html,/1 h 32 min 34 s/);
  assert.match(html,/Inside the outline/);
  assert.doesNotMatch(html,/NaN|Infinity|undefined/);
  for (const bound of ['min','max']) {
    const v = Object.fromEntries(Object.entries(fields).map(([k,s]) => [k,s[bound]]));
    const fit = {...v, profile:'extended'};
    const diagrams = [costPlot(v, estimate(v)), fitPlot(fit, checkFit(fit)), orbitPlot(circularOrbit(v.altitude))];
    for (const diagram of diagrams) {
      assert.match(diagram,/role="img" aria-label=/);
      assert.doesNotMatch(diagram,/NaN|Infinity|undefined|null/);
    }
  }
});
