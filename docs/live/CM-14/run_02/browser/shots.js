const {fs,sharp,details,launch,open,drawn,errors,leaflet}=require('./common');
const OUT='/Users/danilocoutodesouza/Documents/Programs_and_scripts/cyclone_monitor_south_atlantic/docs/live/CM-14/screens';
fs.mkdirSync(OUT,{recursive:true});
const ts=details(2019)['20190612'].timesteps;
const top=ts.reduce((a,s)=>(s.wind10?.[0]??-1)>(a.wind10?.[0]??-1)?s:a);
const T=top.date.slice(0,13);
const log={strongest:{time:T,wind10:top.wind10},shots:[],checks:[],text:[]};
async function shot(page,name){
  const png=await page.screenshot(); let q=82,buf;
  do{buf=await sharp(png).webp({quality:q}).toBuffer(); q-=8}while(buf.length>500000);
  fs.writeFileSync(`${OUT}/${name}.webp`,buf); log.shots.push([name,Math.round(buf.length/1000)]);
  const body=await page.evaluate(()=>document.body.innerText);
  for(const re of [/.{0,40}\b100 ?m\b.{0,40}/g,/.{0,40}(quadrant|quadrante).{0,40}/gi]) for(const m of body.match(re)||[]) log.text.push([name,m]);
}
(async()=>{
  const b=await launch();
  const base=(extra,lang='pt')=>`?c=20190612&t=${T}&sat=off&lang=${lang}${extra}`;
  const layers=[['01_wind_value','wind','value'],['02_wind_compared','wind','compared'],['03_wind_limits','wind','limits'],['04_wind_max','wind','max'],['05_wind_hours','wind','hours'],
    ['06_waves_value','waves','value'],['07_waves_limits','waves','limits'],['08_waves_hours','waves','hours'],['09_sst_value','sst','value'],['10_sst_compared','sst','compared'],['11_wind_hours_en','wind','hours','en']];
  for(const [name,era,em,lang] of layers){
    const p=await open(b,base(`&era=${era}${em==='value'?'':'&em='+em}`,lang||'pt')); await drawn(p); await shot(p,name); await p.context().close();
  }
  let p=await open(b,'?v=wind10&lang=pt'); await p.waitForTimeout(4000); await shot(p,'12_map_wind10'); await p.context().close();
  p=await open(b,base('&v=wind10')); await p.getByTestId('wind-series').scrollIntoViewIfNeeded(); await p.waitForTimeout(1500);
  log.checks.push(['chart title present',(await p.evaluate(()=>document.body.innerText)).includes('Vento mais forte em volta do ciclone')]);
  await shot(p,'13_panel_wind_series');
  if(await p.getByTestId('wind-detail').count()){await p.getByTestId('wind-detail').scrollIntoViewIfNeeded(); await p.waitForTimeout(800); log.checks.push(['wind of the time',(await p.getByTestId('wind-detail').innerText()).replace(/\n/g,' | ')]); await shot(p,'14_panel_wind_time')}
  await p.context().close();
  // satellite and ERA5 Surface together, arrows of both times
  p=await open(b,`?c=20190612&t=${T}&era=surface&lang=pt`); await drawn(p,'era5').catch(e=>log.checks.push(['era5 pane',e.message.slice(0,80)])); await p.waitForTimeout(2500);
  await shot(p,'15_satellite_and_surface');
  for(const id of ['satellite-times','ocean-times','era5-times']){
    const box=p.getByTestId(id); if(!await box.count())continue;
    for(const i of [1,0]){const before=await box.innerText(); await box.locator('button').nth(i).click(); await p.waitForTimeout(2000);
      const after=await box.innerText(); log.checks.push([id,i?'next':'previous',before.replace(/\n/g,' '),'->',after.replace(/\n/g,' '),before!==after])}
  }
  await p.getByTestId('menu-toggle').click(); await p.waitForTimeout(2500); await shot(p,'16_menu_hidden'); await p.context().close();
  // click on another time step of the track, with no layer, wind and waves
  for(const era of ['','wind','waves']){
    p=await open(b,base(era?`&era=${era}`:'')); if(era) await drawn(p); await p.waitForTimeout(1500);
    await p.evaluate(leaflet);
    const i=ts.findIndex(s=>s===top), other=ts[Math.min(ts.length-1,i+12)];
    await p.evaluate(s=>window.__map.setView([s.lat,s.lon],6,{animate:false}),other); await p.waitForTimeout(1500);
    const xy=await p.evaluate(s=>{const r=window.__map.getContainer().getBoundingClientRect();const q=window.__map.latLngToContainerPoint([s.lat,s.lon]);return [r.x+q.x,r.y+q.y]},other);
    await p.mouse.click(xy[0],xy[1]); await p.waitForTimeout(2000);
    const got=new URL(p.url()).searchParams.get('t');
    log.checks.push(['click other step',era||'no layer','wanted',other.date.slice(0,13),'got',got,got===other.date.slice(0,13)]);
    await p.context().close();
  }
  p=await open(b,'about/?lang=pt'); const about=await p.evaluate(()=>document.body.innerText);
  log.about=[...(about.match(/.{0,120}\b100 ?m\b.{0,80}/g)||[]),...(about.match(/.{0,120}quadrante.{0,80}/gi)||[])]; await p.context().close();
  log.errors=errors; fs.writeFileSync('shots.json',JSON.stringify(log,null,1)); console.log(JSON.stringify(log,null,1)); await b.close();
})();
