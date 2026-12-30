const fs=require('fs');
const {chromium}=require('playwright-core');
const sharp=require('sharp');
const BASE='http://localhost:8767/monitor/';
const DATA=process.env.HOME+'/cm14_site_data/2026-12-29-cm14/data';
const details=(y)=>JSON.parse(fs.readFileSync(`${DATA}/details/${y}.json`)).tracks;
const launch=()=>chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});
const errors=[];
async function open(browser,query){
  const ctx=await browser.newContext({viewport:{width:1440,height:900}});
  const page=await ctx.newPage();
  page.on('console',m=>{if(m.type()==='error')errors.push(`${query}: ${m.text()}`)});
  page.on('pageerror',e=>errors.push(`${query}: ${e.message}`));
  page.on('response',r=>{if(r.status()>=400)errors.push(`${query}: HTTP ${r.status()} ${r.url()}`)});
  await page.goto(BASE+query,{waitUntil:'networkidle',timeout:120000});
  return page;
}
// every image of the ocean/ERA5 pane loaded and the network quiet
async function drawn(page,pane='ocean'){
  await page.waitForFunction(p=>{const i=document.querySelector(`.leaflet-${p}-pane img`);return i&&i.complete&&i.naturalWidth>0},pane,{timeout:240000});
  await page.waitForLoadState('networkidle'); await page.waitForTimeout(1500);
}
const leaflet=()=>{
  const el=document.querySelector('.leaflet-container');
  const k=Object.keys(el).find(k=>k.startsWith('__reactFiber'));
  const seen=new Set(), q=[el[k]];
  while(q.length){const f=q.shift(); if(!f||seen.has(f))continue; seen.add(f);
    const m=f.memoizedProps?.value?.map; if(m?.setView){window.__map=m;return true}
    q.push(f.child,f.return,f.sibling)}
  return false;
};
module.exports={fs,sharp,BASE,DATA,details,launch,open,drawn,errors,leaflet};
