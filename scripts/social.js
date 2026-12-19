// Export a date-free social preview from the actual artwork and type.
import {chromium} from 'playwright';
import {listen} from './serve.js';
import {readFile,writeFile} from 'node:fs/promises';
import {brand} from '../src/brand.js';
import {icon} from '../src/illustrations.js';
import sharp from 'sharp';
const brandCSS=await readFile('src/brand.css','utf8');
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined});
const server=await listen();
try{
  const page=await browser.newPage({viewport:{width:1200,height:630},deviceScaleFactor:2});
  await page.route('**/__poster',r=>r.fulfill({contentType:'text/html',body:`<!doctype html>
    <meta charset="UTF-8">
    <style>
    @font-face{font-family:Manrope;src:url(/fonts/manrope.woff2);font-weight:200 800}
    *{margin:0;box-sizing:border-box}
    body{color:white;background:#030811 url(/art/stars.svg);font:600 28px/1.36 Manrope;overflow:hidden}
    .orb{position:absolute;width:1090px;height:824px;right:-60px;top:-74px}
    img,svg.arc,.orb:after{position:absolute;inset:0;width:100%;height:100%}
    .orb:after{content:"";background:linear-gradient(90deg,#030811 1%,#030811b0 18%,transparent 42%),linear-gradient(0deg,#030811 10%,transparent 39%)}
    .arc,.station,.pin{z-index:1}
    .station{width:141px;position:absolute;left:421px;top:436px;transform:rotate(-35deg);filter:drop-shadow(1px 6px 7px #000c)}
    .pin{position:absolute;left:620px;top:382px;width:19px;height:19px;border:3px solid #193550;box-shadow:0 0 0 7px #92daff60,0 0 26px 7px #d1f6ff;background:white;border-radius:50%}
    .pin span{position:absolute;left:24px;top:17px;text-shadow:0 1px 4px black,0 1px 12px black;font-size:21px;font-weight:800}
    ${brandCSS}
    .brand{--sans:Manrope,Arial,sans-serif;--blue:#a4e5ff;color:white;font-size:31px;display:flex;width:fit-content}
    main{position:relative;z-index:2;padding:64px 70px}
    h1{font-size:99px;line-height:1.055;font-weight:650;letter-spacing:-.067em;margin:84px 0 38px}
    h1 span{color:#a4e5ff}p{color:#d4e3f6;font-size:26px;font-weight:550;letter-spacing:-.02em}
    </style>
    <div class="orb"><img src="/art/earth.webp">
      <svg class="arc" viewBox="0 0 1090 824">
        <defs><linearGradient id="arc"><stop stop-color="#abe4ff" stop-opacity="0"/><stop offset=".45" stop-color="#ffffff"/><stop offset="1" stop-color="#bfeaff" stop-opacity=".06"/></linearGradient></defs>
        <path d="M345 633 Q603 315 1000 210" stroke="url(#arc)" stroke-width="2.5" fill="none"/>
      </svg>
      <div class="station">${icon(0)}</div><div class="pin"><span>London</span></div>
    </div>
    <main>${brand}<h1>What’s<br><span>above you?</span></h1>
    <p>Track satellites across the UK.<br>Meet the rockets that took them there.</p></main>`}));
  await page.goto('http://127.0.0.1:'+server.address().port+'/__poster');
  await page.evaluate(()=>document.fonts.ready);
  const shot=await page.screenshot();
  await writeFile('public/share.jpg',await sharp(shot).resize(1200,630).jpeg({quality:95,chromaSubsampling:'4:4:4'}).toBuffer());
}finally{server.close();await browser.close()}
