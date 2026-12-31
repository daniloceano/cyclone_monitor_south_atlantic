const c=require('./cap.cjs'); const O='/tmp/film/public/s/'; const which=process.argv[2];
const j=async(p,n,o={})=>(await c.ready(p),p.screenshot({path:O+n+'.jpg',type:'jpeg',quality:93,...o})); const w=(p,ms)=>p.waitForTimeout(ms);
const hide=async p=>{await p.getByTestId('menu-toggle').click(); await w(p,900)}; 
const view=async(p,la,lo,z)=>{await p.evaluate(([a,b,z])=>window.__map.setView([a,b],z,{animate:false}),[la,lo,z]); await p.waitForLoadState('networkidle'); await w(p,1500)};
const C='c=20200575&t=2020-07-01T12', L='?lang=en&';
const J={
 async layers(p){const S={ir:'sat=ir',wv:'sat=wv',surf:'sat=off&era=surface',z500:'sat=off&era=z500',jet:'sat=off&era=jet250',wind:'sat=off&era=wind',windh:'sat=off&era=windx&em=hours',waves:'sat=off&era=waves',wavesx:'sat=off&era=wavesx&em=max',sst:'sat=off&era=sst'};
  for(const k of process.argv[3].split(',')){await c.go(p,L+C+'&'+S[k],1500); await hide(p); await view(p,-34,-46,5); await j(p,'L_'+k)}},
 async hook(p){for(const t of ['2020-06-30T00','2020-06-30T12','2020-07-01T00','2020-07-01T12','2020-07-02T00']){await c.go(p,L+`c=20200575&t=${t}`,1200); await hide(p); await view(p,-33,-47,5); await j(p,'H_'+t.slice(5).replace(/\W/g,''))}
  await c.go(p,L+C,1500); await p.getByTestId('satellite-colour-map').locator('select').or(p.locator('select[data-testid=satellite-colour-map]')).first().selectOption('catalogue').catch(e=>console.log('cm',e.message.slice(0,200))); await hide(p); await view(p,-34,-46,5); await j(p,'L_irc')},
 async life(p){const a=+process.argv[3],b=+process.argv[4]; const t0=Date.UTC(2020,5,29,18); await c.go(p,L+'c=20200575&t=2020-06-29T18&sat=off&era=surface',1500); await hide(p); await view(p,-33,-46,5);
  // step with the page's own slider
  const s=p.getByTestId('player').locator('input[type=range]'); 
  for(let h=a;h<=b;h++){await s.evaluate((e,v)=>{const set=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set; set.call(e,v); e.dispatchEvent(new Event('input',{bubbles:true})); e.dispatchEvent(new Event('change',{bubbles:true}))},String(h)); await w(p,500); await p.waitForLoadState('networkidle'); await w(p,250); await view0(p); await j(p,'P_'+String(h).padStart(2,'0'))}},
 async search(p){await c.go(p,'?lang=en&r=all',6000); await j(p,'S_0'); const b=p.getByTestId('search-date-place'); await b.locator('button').first().click(); await w(p,500); await j(p,'S_1');
  await b.locator('input[type=date]').first().fill('2020-06-30'); await w(p,1500); await j(p,'S_2'); await b.locator('select').first().selectOption('florianopolis'); await w(p,2500); await j(p,'S_3');
  console.log(JSON.stringify(await b.boundingBox())); const r=p.getByText('20200575').first(); console.log(JSON.stringify(await r.boundingBox())); await r.click(); await w(p,4000); await p.waitForLoadState('networkidle'); await j(p,'S_4')},
 async filters(p){for(const [k,q] of [['all','r=all'],['sam',''],['lp','r='+encodeURIComponent('La Plata River Discharge')],['sub','r=all&cg=Subtropical'],['exp','r=all&ex=1'],['win','r=all&m=6~7~8']]){await c.go(p,L+q,4500); await j(p,'F_'+k); console.log(k,(await p.evaluate(()=>document.body.innerText)).match(/[\d,]+ tracks visible/)?.[0])}},
 async panel(p){await p.setViewportSize({width:1920,height:3400}); await c.go(p,L+C+'&sat=off',2500); for(const t of ['Cyclone Phase Space','Lorenz Energy Cycle Charts']){await p.locator('button',{hasText:t}).first().click(); await w(p,900)}
  await p.evaluate(()=>{}); await j(p,'panel',{clip:{x:0,y:0,width:394,height:3400}}); await p.getByText('Energy Box Diagram').click(); await w(p,900); await j(p,'panel_box',{clip:{x:0,y:0,width:394,height:3400}});},
 async cases(p){await c.go(p,L+'g=all',2500); await j(p,'N_list'); for(const [g,t] of [['akara','2024-02-19T12'],['yakecan','2022-05-17T12']]){await c.go(p,L+`g=${g}&t=${t}`,2500); await j(p,'N_'+g)}
  for(const t of ['2004-03-24T12','2004-03-25T12','2004-03-26T12','2004-03-27T12','2004-03-28T00']){await c.go(p,L+`g=catarina&t=${t}`,1500); await j(p,'N_cat_'+t.slice(5).replace(/\W/g,''))}},
 async casecps(p){await p.setViewportSize({width:1920,height:4200}); await c.go(p,L+'g=catarina&t=2004-03-27T12',2500); const e=p.getByTestId('case-cps'); console.log(JSON.stringify(await e.boundingBox())); await e.screenshot({path:O+'N_cps.png'})},
 async extras(p){await c.go(p,L+C+'&sat=off&era=z500',2000); await p.getByTestId('explain-z500').locator('button').first().click().catch(async()=>{await p.getByTestId('fields-window').getByText('What am I seeing?').last().click()}); await w(p,900); await j(p,'X_explain'); await c.go(p,'?lang=pt&'+C+'&sat=off&era=z500',2000); await j(p,'X_pt'); await c.go(p,L+C+'&sat=off&era=z500',2000); await j(p,'X_en'); await p.getByTestId('large-text').click(); await w(p,900); await j(p,'X_large'); await p.goto('http://localhost:8767/monitor/about/?lang=en'); await w(p,2500); await j(p,'X_about')},
};
const view0=async p=>{await p.evaluate(()=>window.__map.setView([-33,-46],5,{animate:false})); await w(p,60)};
(async()=>{const {b,p}=await c.start(); p.on('response',r=>{if(r.status()>=400&&!/favicon/.test(r.url()))console.log(which,r.status(),r.url().slice(-70))}); try{await J[which](p)}catch(e){console.log(which,'FAIL',e.message.slice(0,400))} await b.close(); console.log(which,'done')})();
