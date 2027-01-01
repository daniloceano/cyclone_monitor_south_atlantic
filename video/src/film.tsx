import React,{useEffect,useRef,useState} from "react";
import {AbsoluteFill,Audio,Img,Sequence,staticFile,useCurrentFrame,interpolate,Easing,delayRender,continueRender,spring} from "remotion";
import {geoMercator,geoPath} from "d3-geo"; import {feature} from "topojson-client";
import "@fontsource/inter/400.css"; import "@fontsource/inter/600.css"; import "@fontsource/inter/800.css";

export const BAR=72; export const INK="#0d1b2c", SEA="#dfe8ee", AMBER="#f6b73c", RED="#e0524d";
export const io=Easing.inOut(Easing.cubic), out=Easing.out(Easing.exp);
export const lerp=(f:number,a:number[],b:number[],e=io)=>interpolate(f,a,b,{extrapolateLeft:"clamp",extrapolateRight:"clamp",easing:e});
export const S=(n:string)=>staticFile(`s/${n}.jpg`); export const F="Inter, sans-serif";

// ---- order and length of the scenes, in bars of 2.4 s.
const PLAN:[string,number][]=[["hook",3],["ask",1],["tracks",4],["search",3],["filters",4],["life",3],["space",2],["atmos",3],["impact",4],["cps",3],["lec",3],["named",3],["stats",5],["share",2],["end",3]];
export const FRAMES=PLAN.reduce((a,[,n])=>a+n,0)*BAR;

/** A captured screen (1920×1080 CSS px, 2× pixels) with a camera: [frame, centre x, centre y, zoom]. */
type Key=[number,number,number,number];
export const Cam:React.FC<{keys:Key[];children:React.ReactNode;ease?:any;free?:boolean}>=({keys,children,ease=io,free})=>{const f=useCurrentFrame(); const k=keys.map(x=>x[0]);
 const v=(i:number)=>keys.length>1?interpolate(f,k,keys.map(x=>x[i]),{extrapolateLeft:"clamp",extrapolateRight:"clamp",easing:ease}):keys[0][i]; const s=v(3);
 const cx=free?v(1):Math.min(1920-960/s,Math.max(960/s,v(1))), cy=Math.min(1080-540/s,Math.max(540/s,v(2)));
 return <AbsoluteFill style={{overflow:"hidden",background:SEA}}><div style={{position:"absolute",width:1920,height:1080,transformOrigin:"0 0",transform:`translate(${960-cx*s}px,${540-cy*s}px) scale(${s})`}}>{children}</div></AbsoluteFill>};
export const Shot:React.FC<{n:string;o?:number;clip?:string;tall?:boolean}>=({n,o=1,clip,tall})=><Img src={S(n)} style={{position:"absolute",width:1920,height:tall?undefined:1080,opacity:o,clipPath:clip}}/>;

/** Title on an ink plate: words come in one after the other, then stand still. */
export const Title:React.FC<{t:string;sub?:string;at?:"bl"|"br"|"tl"|"tr";from?:number;to?:number;size?:number}>=({t,sub,at="bl",from=4,to=9999,size=66})=>{const f=useCurrentFrame()-from; if(f<0||f+from>=to)return null;
 const w=lerp(f,[0,14],[0,100],out), words=t.split(" "); const x=at[1]==="l"?{left:96}:{right:96}, y=at[0]==="b"?{bottom:84}:{top:84}; const off=lerp(f+from,[to-8,to],[1,0]);
 return <div style={{position:"absolute",...x,...y,background:INK,color:"#fff",fontFamily:F,padding:"30px 42px 34px",maxWidth:1240,clipPath:at[1]==="l"?`inset(0 ${100-w}% 0 0)`:`inset(0 0 0 ${100-w}%)`,opacity:off}}>
  <div style={{fontSize:size,fontWeight:800,lineHeight:1.08,letterSpacing:"-0.025em"}}>{words.map((x,i)=><span key={i} style={{opacity:lerp(f,[5+i*2,9+i*2],[0,1])}}>{x}{" "}</span>)}</div>
  {sub&&<div style={{fontSize:32,fontWeight:400,marginTop:14,color:"#c5d3e0",opacity:lerp(f,[14,22],[0,1])}}>{sub}</div>}</div>};

const Cursor:React.FC<{keys:[number,number,number][];clicks:number[]}>=({keys,clicks})=>{const f=useCurrentFrame(); const k=keys.map(x=>x[0]); const x=interpolate(f,k,keys.map(a=>a[1]),{extrapolateLeft:"clamp",extrapolateRight:"clamp",easing:io}), y=interpolate(f,k,keys.map(a=>a[2]),{extrapolateLeft:"clamp",extrapolateRight:"clamp",easing:io});
 const p=Math.max(0,...clicks.map(c=>f>=c-3&&f<=c+5?1-Math.abs(f-c)/6:0)); return <svg width={74} height={88} viewBox="0 0 24 28" style={{position:"absolute",left:x-6,top:y-6,transform:`scale(${1-.16*p})`,transformOrigin:"8% 6%"}}><path d="M2 2 L2 22 L7.4 17.2 L11 25.4 L14.6 23.8 L11.1 15.8 L18.4 15.4 Z" fill="#0d1b2c" stroke="#fff" strokeWidth="1.7" strokeLinejoin="round"/></svg>};

const Hook=()=>{const f=useCurrentFrame(); const n=["H_0630T00","H_0630T12","H_0701T00","H_0701T12"], at=[0,40,84,128];
 return <AbsoluteFill><Cam keys={[[0,968,560,1.5],[216,985,560,1.62]]} ease={Easing.linear}>{n.map((x,i)=><Shot key={x} n={x} o={i?lerp(f,[at[i]-14,at[i]+4],[0,1]):1}/>)}</Cam>
  <AbsoluteFill style={{background:"linear-gradient(0deg,rgba(8,16,27,.88),rgba(8,16,27,.25) 42%,rgba(8,16,27,0) 60%)"}}/>
  <div style={{position:"absolute",left:96,bottom:88,color:"#fff",fontFamily:F,letterSpacing:"-0.025em"}}>
   <div style={{fontSize:40,fontWeight:600,color:AMBER,letterSpacing:0}}>{["30 June 2020, 00 UTC","30 June 2020, 12 UTC","1 July 2020, 00 UTC","1 July 2020, 12 UTC"][at.filter(a=>f>=a-5).length-1]}</div>
   <div style={{fontSize:92,fontWeight:800,lineHeight:1.05,marginTop:10,opacity:lerp(f,[4,12],[0,1])}}>{f<104?"A cyclone forms over land":"In 24 hours, it explodes"}</div>
   <div style={{fontSize:34,fontWeight:400,marginTop:16,color:"#d5dfe8",height:44,letterSpacing:0}}>{f<104?"Between Argentina and southern Brazil, seen by the GOES-16 satellite":"Its pressure fell at 2.3 times the threshold for an explosive cyclone"}</div></div></AbsoluteFill>};

const Ask=()=>{const f=useCurrentFrame(); const w="How do you study a storm like this?".split(" "); return <AbsoluteFill style={{background:INK,justifyContent:"center",paddingLeft:96}}><div style={{fontFamily:F,fontWeight:800,fontSize:124,color:"#fff",letterSpacing:"-0.035em",lineHeight:1.04,width:1500}}>{w.map((x,i)=><span key={i} style={{opacity:lerp(f,[i*4,i*4+5],[.0,1])}}>{x} </span>)}</div></AbsoluteFill>};

export const LAPAZ=["#9ca3af","#e5cba2","#9bae83","#57a09c","#307da1","#264b8b","#1f0b57"];
let cache:any=null;
const Tracks=()=>{const f=useCurrentFrame(); const ref=useRef<HTMLCanvasElement>(null); const [d,setD]=useState<any>(cache); const [h]=useState(()=>cache?null:delayRender("tracks",{timeoutInMilliseconds:60000}));
 useEffect(()=>{if(cache)return; Promise.all([fetch(staticFile("tracks.json")).then(r=>r.json()),fetch(staticFile("land-50m.json")).then(r=>r.json())]).then(([t,w])=>{cache={t:t.tracks,n:t.n,land:feature(w,w.objects.land)}; setD(cache); if(h!==null)continueRender(h)})},[]);
 const p=lerp(f,[0,134],[0.004,1],Easing.inOut(Easing.quad)); const count=d?Math.round(p*d.n):0; const year=d?d.t[Math.max(0,count-1)][0]:1979;
 useEffect(()=>{if(!d||!ref.current)return; const c=ref.current.getContext("2d")!; c.fillStyle=SEA; c.fillRect(0,0,1920,1080);
  const pr=geoMercator().scale(760).center([-22,-44]).translate([960,560]); const path=geoPath(pr,c as any); c.beginPath(); path(d.land); c.fillStyle="#f5f1e8"; c.fill(); c.strokeStyle="#8b969e"; c.lineWidth=1; c.stroke();
  const k=760*Math.PI/180, x=(l:number)=>960+(l+22)*k, my=(a:number)=>Math.log(Math.tan(Math.PI/4+a*Math.PI/360)); const y0=my(-44), y=(a:number)=>560-760*(my(a)-y0);
  for(let i=0;i<count;i++){const [,b,q]=d.t[i]; const fresh=count-i<260&&p<1; c.strokeStyle=LAPAZ[b]; c.globalAlpha=fresh?.95:.2; c.lineWidth=fresh?2.4:1; c.beginPath(); let o=q[0]; c.moveTo(x(o),y(Math.max(-84,q[1]))); for(let j=2;j<q.length;j+=2){let l=q[j]; if(l-o>180)l-=360; if(l-o<-180)l+=360; o=l; c.lineTo(x(l),y(Math.max(-84,q[j+1])))} c.stroke()} c.globalAlpha=1},[d,count]);
 const s=lerp(f,[144,168],[0,1],out);
 return <AbsoluteFill><canvas ref={ref} width={1920} height={1080}/>
  <div style={{position:"absolute",left:96,bottom:84,background:INK,color:"#fff",fontFamily:F,padding:"26px 42px 30px",width:700,opacity:lerp(f,[140,146],[1,0]),fontVariantNumeric:"tabular-nums"}}><div style={{fontSize:40,fontWeight:600,color:AMBER}}>1979 to {year}</div><div style={{fontSize:92,fontWeight:800,letterSpacing:"-0.03em",lineHeight:1.05}}>{count.toLocaleString("en-US")}</div><div style={{fontSize:36,color:"#c5d3e0"}}>cyclones tracked</div></div>
  <div style={{position:"absolute",left:0,top:0,bottom:0,width:1190,background:INK,transform:`translateX(${(s-1)*1190}px)`,color:"#fff",fontFamily:F,display:"flex",flexDirection:"column",justifyContent:"center",paddingLeft:96}}>
   <div style={{fontSize:132,fontWeight:800,letterSpacing:"-0.04em",lineHeight:.98}}>South Atlantic Cyclone Monitor</div><div style={{fontSize:40,color:"#c5d3e0",marginTop:36,opacity:lerp(f,[172,182],[0,1])}}>25,508 cyclones, one interactive map</div></div></AbsoluteFill>};

const Search=()=>{const f=useCurrentFrame(); 
 // clicks at 36 (date), 90 (place), 162 (result) of the scene
 const m=f<36?"S_1":f<90?"S_2":"S_3";
 // after the click, a cut to the whole screen (the notice about the LEC, lower in the panel, stays out)
 return <AbsoluteFill>{f>=166?<Cam keys={[[166,700,420,1.35],[206,800,450,1.2]]} ease={Easing.out(Easing.cubic)}><Shot n="S_4"/></Cam>:<Cam keys={[[0,430,640,2.0],[30,420,690,2.3],[96,420,690,2.3],[126,400,760,2.3],[160,400,760,2.3]]}><Shot n={m}/>
  <div style={{position:"absolute",transform:"none"}}><Cursor keys={[[0,700,900],[32,110,565],[60,110,565],[86,160,617],[110,160,617],[154,150,875],[170,150,875],[200,700,1200]]} clicks={[36,90,162]}/></div></Cam>}
  <Title t="Search by date and place" sub="30 June 2020, near Rio Grande, Brazil" at="tr" to={166}/></AbsoluteFill>};

const FI:[string,string,string][]=[["F_lp","Filter by region","Genesis at the La Plata basin: 1,886 cyclones"],["F_win","by season","June, July and August: 6,966"],["F_sub","by type","Subtropical: 132 of those classified so far"],["F_exp","by how fast they grew","Explosive cyclones: 2,570"]];
// One bar for each filter; the camera stays near the menu and a frame marks the filter in use (y of its row, CSS px).
const FY=[235,200,305,340];
const Filters=()=>{const f=useCurrentFrame(); const i=Math.min(3,Math.floor(f/72)), g=f-i*72; const [n,t,s]=FI[i]; return <AbsoluteFill><Cam keys={[[0,960,540,1],[22,711,400,1.35]]}><Shot n={n}/><div style={{position:"absolute",left:3,top:FY[i]-17,width:378,height:34,border:`4px solid ${AMBER}`,boxSizing:"border-box",opacity:lerp(g,[6,14],[0,1])}}/></Cam><Sequence from={i*72} layout="none"><Title t={t} sub={s} from={0} at="tr" key={i}/></Sequence></AbsoluteFill>};

export const Panel:React.FC<{n:string;w:number;x:number;y:number;h?:number;top?:number;from?:number;children?:any}>=({n,w,x,y,h,top=0,from=0,children})=>{const f=useCurrentFrame(); const s=lerp(f,[from,from+16],[0,1],out); return <div style={{position:"absolute",left:x,top:y,width:w,height:h,overflow:"hidden",background:"#fff",boxShadow:"0 0 0 1px #c4d0d9",clipPath:`inset(${(1-s)*100}% 0 0 0)`}}><Img src={S(n)} style={{width:w,display:"block",marginTop:-top}}/>{children}</div>};
// Plot area of each chart, in % of its capture, for the line of the time.
const Chart:React.FC<{n:string;y:number;h?:number;from:number;i:number;y0:number;y1:number}>=({n,y,h,from,i,y0,y1})=>{const W=480, H=W*(n==="D_vort"?332:325)/360; return <Panel n={n} w={W} x={1920-W-48} y={y} h={h} from={from}><div style={{position:"absolute",left:W*(.128+.8*i/56),top:H*y0,height:H*(y1-y0),width:5,marginLeft:-2,background:INK}}/></Panel>};
const Life=()=>{const f=useCurrentFrame(); const i=Math.round(lerp(f,[10,200],[0,56],Easing.linear)); return <AbsoluteFill><Cam keys={[[40,786,473,1.27],[200,905,473,1.27]]} ease={Easing.linear}>{[Math.max(0,i-1),i].map(k=><Shot key={k} n={`P_${String(k).padStart(2,"0")}`}/>)}</Cam>
  <Chart n="D_vort" y={40} h={284} from={8} i={i} y0={.214} y1={.56}/><Chart n="D_wind" y={336} from={20} i={i} y0={.218} y1={.572}/>
  <Title t="Follow its life, hour by hour" sub="Phases, vorticity and the strongest wind around it"/></AbsoluteFill>};

const Wipe:React.FC<{a:string;b:string;f0:number;len?:number}>=({a,b,f0,len=16})=>{const f=useCurrentFrame(); const w=lerp(f,[f0,f0+len],[0,100]); return <><Shot n={a}/><Shot n={b} clip={`inset(0 ${100-w}% 0 0)`}/></>};
const Space=()=>{const f=useCurrentFrame(); return <AbsoluteFill><Cam keys={[[0,970,535,1.45],[143,970,535,1.52]]}>{f<90?<Wipe a="L_ir6" b="L_irc6" f0={42} len={18}/>:<Wipe a="L_irc6" b="L_wv6" f0={96} len={18}/>}</Cam><Title t="See it from space" sub="Infrared and water vapour images, 1980 to 2020"/></AbsoluteFill>};

const Atmos=()=>{const f=useCurrentFrame(); const i=Math.min(2,Math.floor(f/72)); const n=["L_surf","L_z500","L_jet"]; const g=f-i*72; const T=["Surface pressure and wind","The flow at 500 hPa","The jet streams at 250 hPa"];
 return <AbsoluteFill><Cam keys={[[0,786,473,1.27]]}>{i>0&&<Shot n={n[i-1]}/>}<Shot n={n[i]} clip={i?`inset(0 0 ${100-lerp(g,[0,18],[0,100])}% 0)`:undefined}/></Cam>
  <Title t="Climb through the atmosphere" sub={T[Math.max(0,g<9?i-1:i)]}/></AbsoluteFill>};

const Impact=()=>{const f=useCurrentFrame(); const i=Math.min(3,Math.floor(f/72)); const g=f-i*72; const n=["L_wind","L_windh","L_waves","L_sst"], T=["See how strong the wind was","and how long it stayed extreme","how high the waves got","and how warm the sea was"], U=["10 m wind, ERA5 at 0.25°","Hours with wind above the local 95th percentile","Significant wave height, ERA5","Sea surface temperature, ERA5"];
 const r=lerp(g,[0,16],[0,1500],Easing.in(Easing.quad)); return <AbsoluteFill><Cam keys={[[0,786,473,1.27]]}>{i>0&&<Shot n={n[i-1]}/>}<Shot n={n[i]} clip={i?`circle(${r}px at 1010px 540px)`:undefined}/></Cam><Sequence from={i*72} layout="none"><Title key={i} t={T[i]} sub={U[i]} from={i?6:4}/></Sequence></AbsoluteFill>};

const CAT=["N_cat_0324T12","N_cat_0325T12","N_cat_0326T12","N_cat_0327T12"];
const Cps=()=>{const f=useCurrentFrame(); const i=Math.min(3,Math.floor(f/34)); const W=868, k=W/352; return <AbsoluteFill><Cam free keys={[[0,1640,520,1.5],[216,1590,520,1.5]]}><Shot n={CAT[Math.max(0,i-1)]}/><Shot n={CAT[i]} o={lerp(f-i*34,[0,10],[0,1])}/></Cam>
  <div style={{position:"absolute",right:0,top:0,bottom:0,width:900,background:"#fff"}}/><Panel n="D_catcps" w={W} x={1920-W} y={0} h={1080} top={k*134} from={6}/><Title t="Read its thermal structure" sub="Cyclone Phase Space of Catarina, 2004" size={56}/></AbsoluteFill>};
const Lec=()=>{const f=useCurrentFrame(); return <AbsoluteFill style={{background:SEA}}><div style={{position:"absolute",left:0,top:0,bottom:0,width:560,background:INK}}/>
  <div style={{position:"absolute",left:96,top:300,width:420,color:"#fff",fontFamily:F}}><div style={{fontSize:84,fontWeight:800,letterSpacing:"-0.035em",lineHeight:1.0}}>{"Trace its energy".split(" ").map((x,i)=><span key={i} style={{opacity:lerp(f,[4+i*3,9+i*3],[0,1])}}>{x} </span>)}</div><div style={{fontSize:32,color:"#c5d3e0",marginTop:30,lineHeight:1.35,opacity:lerp(f,[16,24],[0,1])}}>Lorenz Energy Cycle: where the storm takes its energy from, and where it goes</div></div>
  <Panel n="D_lecbox" w={660} x={596} y={42} from={6}/><Panel n="D_lects" w={600} x={1290} y={42} from={48}/></AbsoluteFill>};

const Named=()=>{const f=useCurrentFrame(); return <AbsoluteFill>{f<72?<><Cam keys={[[0,960,540,1.0],[71,700,520,1.25]]}><Shot n="N_list"/></Cam><Title t="Revisit the storms with names" sub="19 notable cyclones, from published positions" at="br"/></>:f<144?<Sequence from={72} layout="none"><Cam keys={[[0,1330,500,1.55],[71,1330,500,1.62]]}><Shot n="N_cat_0327T12"/></Cam><Title t="Catarina, 2004" sub="The first hurricane recorded in the South Atlantic" from={0}/></Sequence>:<Sequence from={144} layout="none"><Cam keys={[[0,1330,500,1.55],[71,1330,500,1.62]]}><Shot n="N_akara"/></Cam><Title t="Akará, 2024" sub="Tropical storm off southern Brazil" from={0}/></Sequence>}</AbsoluteFill>};

const ST:[string,Key[],string,string,"bl"|"tr"][]=[
 ["A_dens",[[0,1085,600,1.1],[71,1085,610,1.15]],"Map where they pass","Cyclones per year within 500 km","tr"],
 ["A_santos",[[0,1085,600,1.15],[30,1300,430,1.55]],"Ask about one place","Santos, Brazil: 13.9 cyclones a year within 500 km","bl"],
 ["A_one",[[0,1100,600,1.12],[71,1100,615,1.17]],"See where one storm stands","Against all 25,508 cyclones","tr"],
 ["A_cmp",[[0,960,540,1]],"Put two side by side","Track, duration, speed, vorticity and wind","bl"],
 ["A_sam",[[0,768,470,1.25]],"Compare climate phases","Blue: more with positive SAM. Orange: with negative","bl"]];
const Stats=()=>{const f=useCurrentFrame(); const i=Math.min(4,Math.floor(f/72)), [n,k,t,u,at]=ST[i]; return <AbsoluteFill><Sequence key={i} from={i*72} layout="none"><Cam keys={k}><Shot n={n}/></Cam><Title t={t} sub={u} at={at} from={i?0:4}/></Sequence></AbsoluteFill>};

const Share=()=>{const f=useCurrentFrame(); return <AbsoluteFill>{f<72?<><Cam keys={[[0,760,420,1.5],[60,700,420,2.05]]}><Shot n="X_explain"/></Cam><Title t="“What am I seeing?”" sub="Plain explanations beside the maps and charts" at="br"/></>:<Sequence from={72} layout="none"><Cam keys={[[0,1500,270,2.0]]}><Shot n={Math.floor(f/24)%2?"X_pt":"X_en"}/></Cam><Title t="Share any view with a link" sub="In English and Portuguese" from={0} at="br"/></Sequence>}</AbsoluteFill>};

export const End=()=>{const f=useCurrentFrame(); const w=lerp(f,[0,20],[0,1],out); return <AbsoluteFill style={{background:INK,overflow:"hidden"}}>
  <div style={{position:"absolute",right:0,top:0,width:760,height:1080,overflow:"hidden"}}><Img src={S("H_0701T12")} style={{position:"absolute",width:1920*1.6,left:-1230,top:-330,opacity:lerp(f,[4,30],[0,.9])}}/></div>
  <div style={{position:"absolute",left:0,top:0,bottom:0,width:1160*w,background:INK}}/>
  <div style={{position:"absolute",left:96,top:120,width:1040,color:"#fff",fontFamily:F}}><div style={{fontSize:104,fontWeight:800,letterSpacing:"-0.04em",lineHeight:1}}>South Atlantic Cyclone Monitor</div>
   <div style={{fontSize:40,marginTop:34,color:"#c5d3e0",opacity:lerp(f,[14,22],[0,1])}}>Open to everyone, no login</div>
   <div style={{display:"inline-block",marginTop:40,background:AMBER,color:INK,fontWeight:800,fontSize:50,padding:"20px 34px 22px",letterSpacing:"-0.02em",clipPath:`inset(0 ${100-lerp(f,[24,42],[0,100],out)}% 0 0)`}}>master.iag.usp.br/monitor</div>
   <div style={{display:"flex",gap:30,alignItems:"center",marginTop:54,opacity:lerp(f,[40,52],[0,1])}}><div style={{background:"#fff",padding:"14px 20px",display:"flex",gap:26,alignItems:"center"}}><Img src={staticFile("master.png")} style={{height:104}}/><Img src={staticFile("meteo-oceanografia.png")} style={{height:104}}/></div></div>
   <div style={{fontSize:23,lineHeight:1.5,marginTop:42,color:"#a9bacb",width:1010,opacity:lerp(f,[40,52],[0,1])}}>Data: cyclone tracks by Gramcianinov et al.; ERA5, Copernicus Climate Change Service / ECMWF; GOES-16 and GridSat-B1, NOAA; Antarctic Oscillation index, NOAA Climate Prediction Center; named cyclones from the Brazilian Navy, McTaggart-Cowan et al. (2006) and IBTrACS, NOAA. Base map: Natural Earth. Full references on the site.</div></div>
  <AbsoluteFill style={{background:"#000",opacity:lerp(f,[204,216],[0,1])}}/></AbsoluteFill>};

const C:Record<string,React.FC>={hook:Hook,ask:Ask,tracks:Tracks,search:Search,filters:Filters,life:Life,space:Space,atmos:Atmos,impact:Impact,cps:Cps,lec:Lec,named:Named,stats:Stats,share:Share,end:End};
export const Film=()=>{let at=0; return <AbsoluteFill style={{background:INK}}>{PLAN.map(([k,n])=>{const from=at; at+=n*BAR; const X=C[k]; return <Sequence key={k} name={k} from={from} durationInFrames={n*BAR}><X/></Sequence>})}<Audio src={staticFile("music.wav")} volume={.84}/></AbsoluteFill>};
