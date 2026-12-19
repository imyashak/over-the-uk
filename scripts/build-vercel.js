// Preserve the portable static build. Only Vercel routes the live CSV to a function.
import { rename } from 'node:fs/promises';

const host = process.env.VERCEL_ENV === 'production'
  ? process.env.VERCEL_PROJECT_PRODUCTION_URL || 'over-the-uk.vercel.app'
  : process.env.VERCEL_URL;
if (host && !process.env.SITE_URL) process.env.SITE_URL = 'https://' + host;
await import('./build.js');
await import('./check-build.js');

// A static /api/orbits.csv would take precedence over the rewrite. The explicit
// snapshot request still works even when the function cannot be reached.
await rename('dist/api/orbits.csv', 'dist/api/snapshot.csv');
