const {fs,launch,open,drawn,errors,leaflet}=require('./common');
(async()=>{
  const pts=JSON.parse(fs.readFileSync(__dirname+'/points.json')); const b=await launch(); const res=[];
  for(const store of ['wind025','waves']) for(const id of [20190612,19970361]) for(const em of ['hours','max']){
    const era=store==='waves'?'waves':'wind';
    const page=await open(b,`?c=${id}&sat=off&era=${era}&em=${em}&lang=en`); await drawn(page);
    if(!await page.evaluate(leaflet)) throw new Error('no map');
    for(const p of pts.filter(p=>p.store===store&&p.id===id)){
      await page.evaluate(p=>window.__map.setView([p.lat,p.lon],8,{animate:false}),p);
      await page.waitForTimeout(900);
      const xy=await page.evaluate(p=>{const r=window.__map.getContainer().getBoundingClientRect();const q=window.__map.latLngToContainerPoint([p.lat,p.lon]);return [r.x+q.x,r.y+q.y]},p);
      await page.evaluate(()=>{if(!window.__hooked){window.__map.on('mousemove',e=>window.__at=[e.latlng.lat,e.latlng.lng]);window.__hooked=true}});
      await page.mouse.move(xy[0]+40,xy[1]+40); await page.waitForTimeout(250); await page.mouse.move(xy[0],xy[1]); await page.waitForTimeout(250); await page.mouse.move(xy[0]+0.01,xy[1]); await page.waitForTimeout(400);
      const text=await page.getByTestId('ocean-value').textContent({timeout:5000}).catch(()=>'(nothing)');
      const at=await page.evaluate(()=>window.__at); res.push({...p,em,text,at}); console.log(store,id,em,p.lat,p.lon,'swell max',p.max,'h',p.hours,'| screen:',text,'| cursor at',at.map(x=>x.toFixed(4)).join(','));
    }
    await page.context().close();
  }
  fs.writeFileSync(__dirname+'/compare.json',JSON.stringify(res,null,1));
  console.log('errors',errors); await b.close();
})();
