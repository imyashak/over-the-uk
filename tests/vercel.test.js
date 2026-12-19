import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHandler } from '../api/orbits.js';
import { bundled, source } from '../src/feeds.js';

const csv = readFileSync('public/api/orbits.csv', 'utf8');
const base = Date.parse(bundled);
const later = base + 3 * 3600_000;
const request = (suffix = '', method = 'GET') =>
  new Request('https://example.test/api/orbits.csv' + suffix, { method });
const stamp = response => response.headers.get('X-Orbits-As-Of');

function setup() {
  const state = { now: later, calls: 0, records: new Map(), responses: [], warnings: [] };
  const cache = {
    async get(key) { return state.records.get(key); },
    async set(key, item) {
      assert.ok(JSON.stringify(item).length < 2_000_000);
      state.records.set(key, item);
    }
  };
  const download = async (url, options) => {
    state.calls++;
    assert.equal(url, source);
    assert.ok(options.signal);
    assert.equal(options.redirect, 'manual');
    return state.responses.shift() ?? new Response(csv);
  };
  state.start = (live = true) => createHandler({
    live, download, cache, clock: () => state.now, warn: (...args) => state.warnings.push(args)
  });
  state.cache = cache;
  return state;
}

test('Preview, explicit backup, fresh bundle, HEAD and unsupported methods use no upstream', async () => {
  const state = setup(), serve = state.start();
  const local = await state.start(false)(request());
  assert.equal(stamp(local), bundled);
  assert.equal(await local.text(), csv);
  const backup = await serve(request('?snapshot=1'));
  assert.equal(stamp(backup), bundled);
  assert.equal(await backup.text(), csv);
  const post = await serve(request('', 'POST'));
  assert.equal(post.status, 405);
  assert.equal(post.headers.get('Allow'), 'GET, HEAD');
  state.now = later - 1;
  const head = await serve(request('', 'HEAD'));
  assert.equal(head.body, null);
  assert.equal(stamp(head), bundled);
  assert.equal(state.calls, 0);
});

test('Production coalesces refreshes and validates the cached copy on another instance', async () => {
  const state = setup(), serve = state.start();
  const [first, second] = await Promise.all([serve(request()), serve(request())]);
  assert.equal(stamp(first), new Date(later).toISOString());
  assert.equal(stamp(second), stamp(first));
  assert.equal(first.headers.get('X-Orbits-Source'), 'celestrak');
  assert.match(first.headers.get('Content-Type'), /^text\/csv/);
  assert.equal(first.headers.get('X-Content-Type-Options'), 'nosniff');
  assert.equal(await first.text(), csv);
  const cold = await state.start()(request());
  assert.equal(stamp(cold), stamp(first));
  assert.equal(await cold.text(), csv);
  assert.equal(state.calls, 1);
  assert.equal(state.warnings.length, 0);
  const backup = await serve(request('?snapshot=1'));
  assert.equal(stamp(backup), bundled);
});

test('A broken feed cannot overwrite good data or advance its timestamp', async () => {
  const state = setup();
  const first = await state.start()(request());
  state.now += 4 * 3600_000;
  state.responses.push(new Response(csv.replace('OBJECT_NAME', 'BAD_HEADER')));
  const next = await state.start()(request());
  assert.equal(stamp(next), stamp(first));
  assert.equal(await next.text(), csv);
  assert.equal(state.warnings.length, 1);
  assert.equal(stamp(await state.start()(request())), stamp(first));
  assert.equal(state.calls, 2);
});

test('Upstream HTTP errors pause requests across instances and retain the bundle stamp', async () => {
  const state = setup();
  state.responses.push(new Response('busy', { status: 429 }));
  assert.equal(stamp(await state.start()(request())), bundled);
  state.now += 5 * 3600_000;
  assert.equal(stamp(await state.start()(request())), bundled);
  assert.equal(state.calls, 1);
  assert.match(state.warnings[0][1], /429/);
});

test('Missing shared cache cannot trigger a wave of upstream requests', async () => {
  const state = setup();
  state.cache.get = async () => { throw Error('offline'); };
  assert.equal(stamp(await state.start()(request())), bundled);
  assert.equal(state.calls, 0);
});

test('Deployment uses a separate static snapshot and carries the site security headers', () => {
  const config = JSON.parse(readFileSync('vercel.json', 'utf8'));
  assert.equal(config.outputDirectory, 'dist');
  assert.equal(config.git.deploymentEnabled['codex/full-site-redesign'], false);
  assert.equal(config.functions['api/orbits.js'].includeFiles, 'public/api/orbits.csv');
  assert.equal(config.rewrites[0].has[0].key, 'snapshot');
  assert.equal(config.rewrites[0].destination, '/api/snapshot.csv');
  assert.equal(config.rewrites[1].destination, '/api/orbits');
  const staticHeaders = readFileSync('public/_headers', 'utf8');
  for (const { key, value } of config.headers[0].headers) assert.ok(staticHeaders.includes(key + ': ' + value));
});
