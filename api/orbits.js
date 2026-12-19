import { readFile } from 'node:fs/promises';
import { gzipSync, gunzipSync } from 'node:zlib';
import { getCache } from '@vercel/functions';
import { bundled, checkFeed, source } from '../src/feeds.js';

const HOUR = 3600;
const interval = 3 * HOUR;
const latestKey = 'over-the-uk:gp:v1';
const nextKey = latestKey + ':next';
const maxBytes = 4_400_000;
const snapshot = { stamp: bundled, source: 'snapshot' };
const file = () => readFile('public/api/orbits.csv', 'utf8');

async function retrieve(download, now, previous) {
  const response = await download(source, {
    redirect: 'manual',
    headers: { Accept: 'text/csv', 'Accept-Encoding': 'gzip, br' },
    signal: AbortSignal.timeout(10_000)
  });
  if (response.status !== 200) {
    await response.body?.cancel();
    throw Object.assign(new Error('CelesTrak HTTP ' + response.status), { status: response.status });
  }
  const csv = await response.text();
  if (Buffer.byteLength(csv) > maxBytes) throw Error('CSV too large for the endpoint');
  const { count } = checkFeed(csv, now);
  if (previous.count && count < previous.count * .9) throw Error('Unexpected fall in record count');
  return { stamp: new Date(now).toISOString(), csv, count, source: 'celestrak' };
}

function unpack(entry, now) {
  const t = Date.parse(entry?.stamp);
  if (!(t > Date.parse(bundled) && t <= now)) return snapshot;
  const csv = gunzipSync(Buffer.from(entry.data, 'base64'), { maxOutputLength: maxBytes }).toString('utf8');
  const { count } = checkFeed(csv, t);
  return { stamp: entry.stamp, csv, count, source: 'celestrak' };
}

// Keep catalogue data and the next allowed attempt separate. A failed download
// must neither replace the last good CSV nor advance its observation timestamp.
export function createHandler({
  cache = getCache(), download = fetch, clock = Date.now, warn = console.warn,
  live = process.env.VERCEL_ENV === 'production'
} = {}) {
  let current = snapshot;
  let pending;
  let deferUntil = 0;

  async function update(now) {
    if (now < deferUntil || now - Date.parse(current.stamp) < interval * 1000) return current;
    try {
      const [entry, next] = await Promise.all([cache.get(latestKey), cache.get(nextKey)]);
      try {
        const prior = unpack(entry, now);
        if (Date.parse(prior.stamp) > Date.parse(current.stamp)) current = prior;
      } catch (err) {
        warn('Orbit cache discarded:', err.message);
      }
      if (now < next || now - Date.parse(current.stamp) < interval * 1000) return current;

      // Share a cooldown across warm and cold starts, even on timeouts.
      deferUntil = now + interval * 1000;
      await cache.set(nextKey, deferUntil, { ttl: interval });
      const fresh = await retrieve(download, now, current);
      // Runtime cache entries have a 2 MB limit. A compressed copy also keeps
      // the Vercel response independent of the client's compression support.
      const data = gzipSync(fresh.csv).toString('base64');
      if (data.length > 1_990_000) throw Error('GP file too large for shared cache');
      await cache.set(latestKey, { stamp: fresh.stamp, data }, { ttl: 7 * 24 * HOUR });
      current = fresh;
    } catch (err) {
      warn('Orbit update skipped:', err.message);
      // Do not retry an upstream rejection on every visitor. Hold until an
      // operator has investigated it and cleared the runtime cache.
      if (err.status) {
        deferUntil = Number.MAX_SAFE_INTEGER;
        await cache.set(nextKey, deferUntil).catch(() => warn('Could not persist CelesTrak pause'));
      }
    }
    return current;
  }

  return async function handle(request) {
    if (!['GET', 'HEAD'].includes(request.method)) {
      return new Response(null, { status: 405, headers: { Allow: 'GET, HEAD' } });
    }
    let record = snapshot;
    if (live && !new URL(request.url).searchParams.has('snapshot')) {
      pending ??= update(clock()).finally(() => { pending = undefined; });
      record = await pending;
    }
    const body = request.method === 'HEAD' ? null : record.csv ?? await file();
    return new Response(body, { headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'X-Orbits-As-Of': record.stamp,
      'X-Orbits-Source': record.source,
      'X-Content-Type-Options': 'nosniff',
      'Cache-Control': 'public, max-age=300',
      'Vercel-CDN-Cache-Control': 'public, max-age=600, stale-while-revalidate=120'
    } });
  };
}

export default { fetch: createHandler() };
