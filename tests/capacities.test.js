import test from 'node:test';
import assert from 'node:assert/strict';
import { capacities } from '../src/capacities.js';
import { vehicles } from '../src/archive-model.js';

const spec = id => capacities.find(vehicle => vehicle.id === id);
const checkSource = url => {
  const parsed = new URL(url);
  assert.equal(parsed.protocol, 'https:');
  assert.ok(parsed.hostname && parsed.pathname.length > 1, url);
};

test('each archive vehicle maps to one capacity entry, even where the manufacturer gives conflicting values', () => {
  assert.deepEqual(capacities.map(v => v.id).sort(), vehicles.map(v => v.id).sort());
  assert.equal(new Set(capacities.map(v => v.id)).size, capacities.length);
  assert.deepEqual(spec('sr75').figures, []);
  assert.match(spec('sr75').note, /different payload/);
});

test('every payload reference has a source, meaningful configuration, units and evidence type', () => {
  for (const v of capacities) {
    assert.ok(v.name && v.provider && v.note, v.id);
    checkSource(v.source);
    if (v.noteSource) checkSource(v.noteSource);
    assert.ok(['operational','development','retired','suborbital'].includes(v.status), v.id);
    const options = new Set();
    for (const f of v.figures) {
      checkSource(f.source);
      assert.ok(f.label && f.condition, v.id);
      assert.ok(Number.isFinite(f.kg) && f.kg > 0, v.id);
      assert.ok(['leo','sso','gto','suborbital'].includes(f.orbit), v.id);
      assert.ok(['published','target','historical','demonstrated'].includes(f.kind), v.id);
      assert.equal(f.orbit === 'suborbital', v.status === 'suborbital', v.id);
      if (v.status === 'development') assert.equal(f.kind, 'target', v.id);
      if (v.status === 'retired') assert.ok(['historical','demonstrated'].includes(f.kind), v.id);
      if (f.orbit === 'sso') assert.match(f.condition, /\d+ km|altitude unspecified/, v.id);
      if (f.bound) assert.equal(f.bound, 'minimum', v.id);
      const key = f.orbit + '/' + f.condition;
      assert.ok(!options.has(key), v.id + ' duplicate selector option ' + key);
      options.add(key);
    }
  }
});

test('Starship targets remain separate from the actual count deployed on Flight 14', () => {
  const starship = spec('starship');
  assert.deepEqual(starship.figures.map(f => [f.orbit, f.kg, f.kind]), [
    ['leo', 100000, 'target'], ['leo', 200000, 'target']
  ]);
  assert.match(starship.figures[0].condition, /V3/);
  assert.match(starship.figures[1].condition, /Future.*V4/);
  assert.match(starship.note, /26 Starlink/);
  assert.match(starship.noteSource, /flight-14/);
});

test('lower bounds and actual flown masses are distinguishable from commercial ratings', () => {
  assert.ok(spec('h3').figures.every(f => f.bound === 'minimum'));
  const future = spec('new-glenn').figures.find(f => f.kg === 70000);
  assert.equal(future.kind, 'target');
  assert.equal(future.bound, 'minimum');
  assert.deepEqual(capacities.flatMap(v => v.figures.filter(f => f.kind === 'demonstrated')
    .map(f => [v.id, f.kg])).sort(), [['black-arrow', 66], ['soyuz', 5689]]);
});

test('polar, Sun-synchronous and transfer missions stay distinct', () => {
  const neutron = spec('neutron').figures;
  assert.deepEqual(neutron.filter(f => f.orbit === 'leo' && f.condition.includes('90°')).map(f => f.kg), [10100, 6200, 11800]);
  assert.deepEqual(neutron.filter(f => f.orbit === 'gto').map(f => f.kg), [1800, 2800]);
  assert.ok(!neutron.some(f => f.orbit === 'sso'));
  assert.deepEqual(spec('pslv').figures.map(f => f.orbit), ['sso']);
  assert.deepEqual(spec('ariane-64').figures.filter(f => f.orbit === 'leo').map(f => f.kg), [21600, 22000]);
  const v = spec('vulcan-vc6').figures.find(f => f.orbit === 'sso');
  assert.match(v.condition, /VC6L.*555 km/);
  assert.equal(v.kg, 22300);
});
