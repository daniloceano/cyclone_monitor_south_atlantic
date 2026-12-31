const {chromium}=require('playwright'); const fs=require('fs');
const BASE='http://localhost:8767/monitor/';
exports.start=async()=>{const b=await chromium.launch(); const ctx=await b.newContext({viewport:{width:1920,height:1080},deviceScaleFactor:exports.dsf??2});
 await ctx.route('https://tile.openstreetmap.org/**',r=>{const m=r.request().url().match(/(\d+)\/(-?\d+)\/(-?\d+)\.png/);return fetch(`http://localhost:8767/tiles/${m[1]}/${m[2]}/${m[3]}`).then(x=>x.text()).then(t=>r.fulfill({body:t,contentType:'image/svg+xml',headers:{'access-control-allow-origin':'*'}}))});
 const p=await ctx.newPage(); p.on('pageerror',e=>console.log('ERR',e.message)); return {b,ctx,p}};
exports.go=async(p,q,ms=2500)=>{await p.goto(BASE+q,{waitUntil:'networkidle',timeout:90000}); await p.waitForTimeout(ms);
 await p.evaluate(()=>{const a=[...document.querySelectorAll('.leaflet-control-attribution a')].find(x=>/OpenStreetMap/.test(x.textContent)); if(a)a.parentElement.innerHTML='Leaflet | Base map: Natural Earth';
  const el=document.querySelector('.leaflet-container'); const k=Object.keys(el||{}).find(k=>k.startsWith('__reactFiber')); const seen=new Set(),q=[el?.[k]]; while(q.length){const f=q.shift(); if(!f||seen.has(f))continue; seen.add(f); const m=f.memoizedProps?.value?.map; if(m?.setView){window.__map=m;break} q.push(f.child,f.return,f.sibling)}})};
exports.shot=(p,n)=>p.screenshot({path:n,type:'png'});
