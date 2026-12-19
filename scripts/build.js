import fs from 'node:fs/promises';
import {layout,pages} from '../src/shell.js';
import {favicon,iconSvg,symbol} from '../src/brand.js';
import sharp from 'sharp';
import {build} from 'esbuild';
import {checkFeed,bundled} from '../src/feeds.js';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
process.chdir(fileURLToPath(new URL('../',import.meta.url)));
const origin=process.env.SITE_URL?new URL(process.env.SITE_URL).origin:'';
if(origin&&!origin.startsWith('https://'))throw Error('SITE_URL must use HTTPS');
const read=path=>fs.readFile(path,'utf8');
const write=(path,content)=>fs.writeFile('dist/'+path,content);
const feed=checkFeed(await read('public/api/orbits.csv'),Date.parse(bundled));
await fs.rm('dist',{recursive:true,force:true});
await fs.mkdir('dist/assets',{recursive:true});
// Ship the same local typeface and licence on every route.
const fontFiles=['public/fonts/manrope.woff2','public/fonts/manrope.txt'];
await fs.cp('public','dist',{recursive:true,filter:path=>!path.startsWith('public/fonts/')||fontFiles.includes(path)});
async function bundle(name,loader,contents){
  const ext=loader==='css'?'css':'js';
  const options=loader==='css'?{external:['/fonts/*','/art/*']}:{};
  const result=await build({stdin:{contents,loader,resolveDir:process.cwd()},bundle:true,minify:true,format:'esm',target:['es2022','safari16'],charset:'utf8',write:false,legalComments:'inline',...options});
  const data=result.outputFiles[0].contents,hash=createHash('sha256').update(data).digest('hex').slice(0,12);
  const filename='assets/'+name+'-'+hash+'.'+ext;
  await write(filename,data);return '/'+filename;
}
// The small same-origin script runs before styles to avoid a dark flash on load.
const theme=await bundle('theme','js',"import './src/theme-init.js';");
const engine=await bundle('compute','js',"import './src/compute.js';");
for(const page of Object.keys(pages)){
  const {html}=await import('../src/'+page+'.js');
  const styles=page==='home'?['site','home','tracker','feature']:page==='missing'?['site']:page==='archive'?['site','archive','flight-map','skyline']:page==='tools'?['site','tools','payload','lab']:['site',page];
  styles.push('brand','edition');
  if(['home','stories','tools'].includes(page))styles.push('controls');
  styles.push('theme');
  if(['home','stories','archive','tools'].includes(page))styles.push('theme-'+page);
  const css=await bundle(page,'css',styles.map(name=>'@import "./src/'+name+'.css";').join('\n'));
  const js=await bundle(page,'js',`import './src/common.js';import {mount} from './src/${page}.js';mount();`);
  const output=layout({page,origin,theme,engine,css,js,html});
  const folder=page==='home'||page==='missing'?'':page+'/';
  if(folder)await fs.mkdir('dist/'+folder,{recursive:true});
  await write(folder+(page==='missing'?'404':'index')+'.html',output);
}
await write('favicon.svg',favicon);
const rasterIcon=(svg,size)=>sharp(Buffer.from(svg)).resize(size,size).png().toBuffer();
await write('favicon-32.png',await rasterIcon(iconSvg(symbol('#286adf','#286adf',true)),32));
const touchIcon=iconSvg('<rect x="-18" y="-18" width="136" height="136" fill="#030811"/>'+symbol('#a4e5ff','#fff'),'-18 -18 136 136');
await write('apple-touch-icon.png',await rasterIcon(touchIcon,180));
let seed=367;
const rnd=()=>((seed=seed*16807%2147483647)/2147483647);
await write('art/stars.svg','<svg width="1024" height="780" xmlns="http://www.w3.org/2000/svg">'+Array.from({length:370},()=>`<circle fill="#ddeaff" cx="${Math.round(rnd()*1024)}" cy="${Math.round(rnd()*780)}" r="${(.38+rnd()**4*1.25).toFixed(2)}" opacity="${(.18+rnd()*.59).toFixed(2)}"/>`).join('')+'</svg>');
let notices=['Over the UK — third-party notices','Textures via Three Globe (MIT), https://github.com/vasturiano/three-globe. Geographic layers via Natural Earth. UK place labels filtered and rounded from GeoNames https://www.geonames.org/ (CC BY 4.0 https://creativecommons.org/licenses/by/4.0/).','CelesTrak GP and SATCAT data, https://celestrak.org. CAA register links in the archive.'];
for(const file of ['node_modules/satellite.js/LICENSE.md','node_modules/world-atlas/LICENSE','node_modules/topojson-client/LICENSE','public/fonts/manrope.txt','public/three-globe.txt'])notices.push(file+'\n'+await read(file));
await write('licences.txt',notices.join('\n\n'));
await write('robots.txt','User-agent: *\nAllow: /\n'+(origin?'Sitemap: '+origin+'/sitemap.xml\n':''));
if(origin)await write('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+['','archive/','stories/','tools/','about/'].map(p=>'<url><loc>'+origin+'/'+p+'</loc></url>').join('')+'</urlset>');
console.log('Built 5 routes, 404 page and orbit worker.',feed.count,'GP rows. Canonical origin:',origin||'host-relative preview');
