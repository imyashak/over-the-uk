// Manual refresh for a subsequent static build, independent from the Worker.
// The archival evidence and coverage date are intentionally left intact.
import {readFile,writeFile,rename} from 'node:fs/promises';
import {checkFeed,source,bundled} from '../src/feeds.js';
const now=Date.now();
if(now-Date.parse(bundled)<7200000)throw Error('The bundled file was retrieved within two hours. Please reuse it.');
const res=await fetch(source,{signal:AbortSignal.timeout(45000)});
if(!res.ok)throw Error('CelesTrak returned '+res.status);
const body=await res.text(),{count}=checkFeed(body,now);
const stamp=new Date(now).toISOString(),moduleFile='src/feeds.js';
const original=await readFile(moduleFile,'utf8');
if(!original.includes(bundled))throw Error('Missing time marker');
await writeFile('public/api/orbits.csv.tmp',body);
await writeFile(moduleFile+'.tmp',original.replace(bundled,stamp));
await rename('public/api/orbits.csv.tmp','public/api/orbits.csv');
await rename(moduleFile+'.tmp',moduleFile);
console.log('Updated',count,'rows at',stamp,'UTC. Run npm run verify before publishing.');
