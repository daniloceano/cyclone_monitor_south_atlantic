// Page "Maps and statistics" and the chart of the strongest wind, from the published site.
const c=require(process.env.CAP||'./cap.cjs'); const O=process.env.OUT||'/tmp/film/public/s/'; const which=process.argv[2]; if(which==='windchart')c.dsf=3;
const w=(p,ms)=>p.waitForTimeout(ms), j=async(p,n,o={})=>(await c.ready(p),p.screenshot({path:O+n+'.jpg',type:'jpeg',quality:93,...o}));
const V={dens:'?lang=en',santos:'?lang=en&p=santos',one:'?lang=en&a=stats&c=20200575',cmp:'?lang=en&a=compare&c=20200575&c2=20190612',cmp2:'?lang=en&a=compare&c=20190612&c2=20090712',sam:'?lang=en&cm=sp&d=1&vs=cm%3Dsm'};
const J={async stats(p){for(const k in V){await c.go(p,'analysis/'+V[k],3500); await j(p,'A_'+k)}},
 async windchart(p){await p.setViewportSize({width:1920,height:3300}); await c.go(p,'?lang=en&c=20200575&t=2020-07-01T12&sat=off',5000);
  const y=await p.evaluate(()=>{const f=s=>[...document.querySelectorAll('h3,h4,p,span,button,div')].filter(x=>x.children.length<3&&x.textContent.trim().startsWith(s)).pop()?.getBoundingClientRect().y; return [f('Central Vorticity'),f('Strongest wind around'),f('57 timesteps')]}); console.log(y);
  await j(p,'D_vort',{clip:{x:12,y:y[0]-8,width:360,height:y[1]-y[0]-4}}); await j(p,'D_wind',{clip:{x:12,y:y[1]-8,width:360,height:y[2]-y[1]}})}};
(async()=>{const {b,p}=await c.start(); try{await J[which](p)}catch(e){console.log(which,'FAIL',e.message.slice(0,400))} await b.close(); console.log(which,'done')})();
