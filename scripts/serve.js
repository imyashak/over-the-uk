import http from 'node:http';
import {stat,readFile} from 'node:fs/promises';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {extname,resolve,sep} from 'node:path';
const dist=fileURLToPath(new URL('../dist/',import.meta.url));
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json','.webp':'image/webp','.jpg':'image/jpeg','.svg':'image/svg+xml','.csv':'text/csv; charset=utf-8','.woff2':'font/woff2','.png':'image/png','.txt':'text/plain; charset=utf-8','.xml':'application/xml'};
export async function listen(port=0){
 const headers=Object.fromEntries((await readFile(dist+'_headers','utf8')).split('\n\n')[0].split('\n').slice(1).filter(Boolean).map(l=>[l.slice(0,l.indexOf(':')).trim(),l.slice(l.indexOf(':')+1).trim()]));
 const server=http.createServer(async(req,res)=>{
  try{
   const pathname=decodeURIComponent(new URL(req.url,'http://localhost/').pathname);
   const file=resolve(dist,'.'+pathname+(pathname.endsWith('/')?'index.html':''));
   if(!file.startsWith(dist)||!['GET','HEAD'].includes(req.method))throw Error();
   const info=await stat(file);
   if(info.isDirectory()){res.writeHead(308,{Location:'/'+pathname.replace(/^\/+/,'')+'/'});return res.end()}
   const data=await readFile(file);
   res.writeHead(200,{...headers,'Content-Type':types[extname(file)]||'application/octet-stream','Cache-Control':'no-store'});
   res.end(data);
  }catch{res.writeHead(404,{...headers,'Content-Type':'text/html; charset=utf-8'});res.end(await readFile(dist+'404.html').catch(()=>'Not found'))}
 });
 await new Promise((ok,fail)=>server.once('error',fail).listen(port,'127.0.0.1',ok));return server;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const server=await listen(+(process.env.PORT||4173));
 console.log('Orbit Watch · http://127.0.0.1:'+server.address().port);
}
