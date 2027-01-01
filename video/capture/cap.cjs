const {chromium}=require('playwright'); const fs=require('fs');
const BASE=process.env.BASE||'https://master.iag.usp.br/monitor/';
exports.start=async()=>{const b=await chromium.launch(); const ctx=await b.newContext({viewport:{width:1920,height:1080},deviceScaleFactor:exports.dsf??2});
 await ctx.route('https://tile.openstreetmap.org/**',r=>{const m=r.request().url().match(/(\d+)\/(-?\d+)\/(-?\d+)\.png/);return fetch(`http://localhost:8767/tiles/${m[1]}/${m[2]}/${m[3]}`).then(x=>x.text()).then(t=>r.fulfill({body:t,contentType:'image/svg+xml',headers:{'access-control-allow-origin':'*'}}))});
 const p=await ctx.newPage(); p.on('pageerror',e=>console.log('ERR',e.message)); return {b,ctx,p}};
exports.go=async(p,q,ms=2500)=>{await p.goto(BASE+q,{waitUntil:'networkidle',timeout:90000}); await p.waitForTimeout(ms);
 await p.evaluate(()=>{const a=[...document.querySelectorAll('.leaflet-control-attribution a')].find(x=>/OpenStreetMap/.test(x.textContent)); if(a)a.parentElement.innerHTML='Leaflet | Base map: Natural Earth';
  const el=document.querySelector('.leaflet-container'); const k=Object.keys(el||{}).find(k=>k.startsWith('__reactFiber')); const seen=new Set(),q=[el?.[k]]; while(q.length){const f=q.shift(); if(!f||seen.has(f))continue; seen.add(f); const m=f.memoizedProps?.value?.map; if(m?.setView){window.__map=m;break} q.push(f.child,f.return,f.sibling)}})};
exports.shot=(p,n)=>p.screenshot({path:n,type:'png'});

// Wait for every tile of the base map and for the page's own "Loading" notes.
exports.ready=async p=>{await p.waitForFunction(()=>{const el=document.querySelector('.leaflet-container'); if(!el)return true; const r=el.getBoundingClientRect(); const T=[...document.querySelectorAll('.leaflet-tile')]; if(!T.length||T.some(t=>!t.complete||!t.classList.contains('leaflet-tile-loaded')))return false; if(/Loading/.test(document.body.innerText))return false;
 const b=T.map(t=>t.getBoundingClientRect()); for(let x=r.left+20;x<r.right;x+=60)for(let y=r.top+20;y<r.bottom;y+=60)if(!b.some(q=>q.left<=x&&q.right>=x&&q.top<=y&&q.bottom>=y))return false; return true},null,{timeout:25000,polling:150}).catch(()=>console.log('NOT READY')); await p.evaluate(q=>{for(const l of Object.values(window.__map?._layers??{}))if(process.env.BASE&&l._latlngs&&l.options.color==='#ea580c')l.setLatLngs(q)},HOURLY); await p.waitForTimeout(350)};
// The site's line joins only some of the positions; here it goes through every hourly one, like the markers.
const HOURLY=JSON.parse(fs.readFileSync('/tmp/live/details_2020.json')).tracks['20200575'].timesteps.map(t=>[t.lat,t.lon]);
