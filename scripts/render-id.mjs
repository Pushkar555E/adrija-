import { chromium } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { PNG } from 'pngjs';
import jsQR from 'jsqr';
import profile from '../content/profile.json' with { type:'json' };

// Reuse the front artwork and local typography. The finished PNG needs no client-side renderer.
const cloud = profile.first === 'Adrija';
const name = profile.name.replaceAll(' ', '-');
const lab = readFileSync('pages/lab.html','utf8');
const emblem = lab.match(/<svg class="(?:processor|id-emblem)"[\s\S]*?<\/svg>/)[0];
const code = readFileSync('public/profile-qr.svg','utf8');
const mark = readFileSync('public/mark.svg','utf8');
const font = f => 'data:font/woff2;base64,' + readFileSync('public/fonts/'+f+'-latin-wght-normal.woff2').toString('base64');
const accent=cloud?'#e2d3ff':'#81f3ff';
const host=profile.host+'.vercel.app';
const browser = await chromium.launch(process.env.USE_CHROME ? {channel:'chrome'} : {});
try {
  const page=await browser.newPage({viewport:{width:1080,height:1350},deviceScaleFactor:1});
  await page.setContent(`<!doctype html><style>
    @font-face{font-family:Display;src:url(${font(cloud?'manrope':'space-grotesk')});font-weight:300 800}
    @font-face{font-family:Inter;src:url(${font('inter')});font-weight:300 800}
    *{box-sizing:border-box}
    body{margin:0;color:white;background:${cloud?'#241650':'#06142f'};font:500 38px/1.3 Inter}
    main{height:900px;padding:64px 74px;position:relative;isolation:isolate;overflow:hidden;
      background:${cloud?'radial-gradient(ellipse at 74% 26%,#9676ff,transparent 51%),radial-gradient(ellipse at 4% 110%,#4a64b7,transparent 62%),#2a195b':'radial-gradient(ellipse at 79% 30%,#194da2,transparent 60%),linear-gradient(125deg,#07152d,#0f2d67)'};}
    main:before{content:'';position:absolute;inset:0;z-index:-1;
      background:${cloud?'radial-gradient(#ffeaff61 1.5px,transparent 2px) 0 0/37px 37px':'linear-gradient(#8abfff1c 1px,transparent 1px) 0 0/52px 52px,linear-gradient(90deg,#8abfff1c 1px,transparent 1px) 0 0/52px 52px'};
      mask-image:linear-gradient(20deg,transparent 12%,black 75%)}
    header{display:flex;align-items:center;text-transform:uppercase;letter-spacing:6px;font:700 29px Display;color:${accent};gap:24px}
    header svg{width:70px;filter:brightness(1.6)}
    .processor,.id-emblem{position:absolute;z-index:-1}
    .processor{width:550px;right:-8px;top:-110px;mask-image:linear-gradient(0deg,transparent 9%,#000 28%)}
    .id-emblem{width:540px;right:28px;top:6px}
    .packets{stroke-dasharray:15 56;stroke-dashoffset:-26}
    .core{filter:drop-shadow(0 0 6px #71dfff)}
    .person{position:absolute;left:74px;right:74px;bottom:62px}
    h1{font:${cloud?'800':'700'} 105px/1.14 Display;letter-spacing:-5px;margin:0 0 12px}
    .role{color:${accent};font:600 46px Display;letter-spacing:-1.3px}
    .mail{margin-top:46px;border-top:2px solid #ffffff40;padding-top:32px;font-size:36px}
    footer{height:450px;padding:58px 65px 59px 74px;display:flex;align-items:center;justify-content:space-between;
      background:${cloud?'#f4f1ff':'#edf6ff'};color:${cloud?'#261b59':'#0a2145'}}
    footer svg{width:333px;height:333px;flex:none;outline:2px solid #16275b15;border-radius:18px}
    h2{font:750 53px/1.09 Display;letter-spacing:-2px;margin:0 0 28px}
    .host{font-size:34px;letter-spacing:-.8px;color:${cloud?'#5441bc':'#2055ac'}}
    .location{margin-top:38px;font-size:29px;opacity:.8}
  </style><main><header>${mark}Developer ID</header>${emblem}
  <div class="person"><h1></h1><div class="role"></div><div class="mail"></div></div></main>
  <footer><div><h2>Scan to view<br>my portfolio ↗</h2><div class="host"></div><div class="location">West Bengal · India</div></div>${code}</footer>`);
  await page.evaluate(async p=>{
    for(const [selector,value] of Object.entries({'h1':p.name,'.role':p.role,'.mail':p.mail,'.host':p.host+'.vercel.app'})){
      document.querySelector(selector).textContent=value;
    }
    await document.fonts.ready;
  },profile);
  const bytes=await page.screenshot({path:'public/'+name+'-ID.png'});
  const {data,width,height}=PNG.sync.read(bytes);
  const qr=jsQR(new Uint8ClampedArray(data),width,height);
  if(qr?.data!=='https://'+host+'/')throw Error('Unexpected QR target: '+qr?.data);
  console.log(name,width,height,qr.data);
} finally {await browser.close()}
