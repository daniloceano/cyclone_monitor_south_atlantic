const {fs,launch,open,drawn,errors}=require('./common');
(async()=>{
  const b=await launch(); const res=[];
  for(const id of [20190612,20190419]) for(const [era,em] of [['wind','value'],['wind','hours'],['waves','value'],['waves','hours']]){
    const page=await open(b,`?c=${id}&sat=off&lang=pt${em==='value'?'':'&em='+em}`);
    await page.getByTestId('era5-choice').waitFor(); await page.waitForTimeout(1500);
    let bytes=0,n=0; const pending=[];
    page.on('requestfinished',r=>{ if(!r.url().startsWith('http://localhost'))return; pending.push(r.sizes().then(s=>{bytes+=s.responseBodySize;n++})) });
    const t0=Date.now();
    await page.getByTestId('era5-choice').selectOption(era);
    await page.waitForFunction(()=>{const i=document.querySelector('.leaflet-ocean-pane img');return i&&i.complete&&i.naturalWidth>0},null,{timeout:300000,polling:50});
    const s=(Date.now()-t0)/1000; await page.waitForLoadState('networkidle'); await Promise.all(pending);
    res.push({id,era,em,seconds:s,MB:+(bytes/1e6).toFixed(2),files:n}); console.log(JSON.stringify(res.at(-1)));
    await page.context().close();
  }
  fs.writeFileSync('time.json',JSON.stringify(res,null,1)); console.log('errors',errors); await b.close();
})();
