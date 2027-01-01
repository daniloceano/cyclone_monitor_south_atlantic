// Part 2: how cyclones behave (maps, statistics, comparisons). Shares the camera, plates and end card of film.tsx.
import React,{useEffect,useRef,useState} from "react";
import {AbsoluteFill,Audio,Img,Sequence,staticFile,useCurrentFrame,interpolate,Easing,delayRender,continueRender} from "remotion";
import {geoMercator,geoPath} from "d3-geo"; import {feature} from "topojson-client";
import {BAR,INK,SEA,AMBER,F,S,io,lerp,Cam,Shot,End,LAPAZ} from "./film";
const out=Easing.out(Easing.exp); const PALE="#c5d3e0";

const PLAN:[string,number][]=[["hook",3],["ask",1],["name",2],["born",2],["peak",2],["end",2],["pass",2],["season",4],["place",3],["typical",3],["phases",2],["groups",3],["climate",2],["one",3],["pair",2],["how",2],["card",3]];
export const FRAMES2=PLAN.reduce((a,[,n])=>a+n,0)*BAR;

/** Question and answer on one ink plate: the question first, the answer in amber after a beat. */
const QA:React.FC<{q:string;a?:string;n?:string;at?:"bl"|"tl";from?:number;still?:boolean}>=({q,a,n,at="bl",from=18,still})=>{const f=useCurrentFrame(); const w=still?100:lerp(f,[2,16],[0,100],out), o=lerp(f,[from,from+9],[0,1]);
 return <div style={{position:"absolute",left:96,...(at==="bl"?{bottom:84}:{top:84}),background:INK,color:"#fff",fontFamily:F,padding:"30px 42px 34px",maxWidth:1000,clipPath:`inset(0 ${100-w}% 0 0)`}}>
  <div style={{fontSize:66,fontWeight:800,lineHeight:1.08,letterSpacing:"-0.025em"}}>{q}</div>
  {a&&<div style={{fontSize:38,fontWeight:600,marginTop:14,color:AMBER,opacity:o}}>{a}</div>}
  {n&&<div style={{fontSize:28,fontWeight:400,marginTop:8,color:PALE,opacity:o}}>{n}</div>}</div>};

/** Part of a capture (CSS px of the page), drawn at a scale. */
const Crop:React.FC<{n:string;x:number;y:number;w:number;h:number;l:number;t:number;s:number;from?:number}>=({n,x,y,w,h,l,t,s,from=0})=>{const f=useCurrentFrame(); const p=lerp(f,[from,from+14],[0,1],out);
 return <div style={{position:"absolute",left:l,top:t,width:w*s,height:h*s,overflow:"hidden",background:"#fff",boxShadow:"0 0 0 1px #c4d0d9",clipPath:`inset(${(1-p)*100}% 0 0 0)`}}><Img src={S(n)} style={{position:"absolute",width:1920*s,left:-x*s,top:-y*s}}/></div>};
/** Ink column at the left, with the question and short lines of answer. */
const Column:React.FC<{q:string;lines:[string,string,number][];note?:string}>=({q,lines,note})=>{const f=useCurrentFrame(); return <div style={{position:"absolute",left:0,top:0,bottom:0,width:640,background:INK,color:"#fff",fontFamily:F}}><div style={{position:"absolute",left:96,top:84,width:500}}>
  <div style={{fontSize:70,fontWeight:800,letterSpacing:"-0.03em",lineHeight:1.04}}>{q.split(" ").map((x,i)=><span key={i} style={{opacity:lerp(f,[3+i*2,7+i*2],[0,1])}}>{x} </span>)}</div>
  <div style={{marginTop:44}}>{lines.map(([b,t,at])=><div key={b} style={{marginBottom:26,opacity:lerp(f,[at,at+8],[0,1])}}><div style={{fontSize:54,fontWeight:800,color:AMBER,letterSpacing:"-0.02em",lineHeight:1.05}}>{b}</div><div style={{fontSize:29,color:PALE,marginTop:4,lineHeight:1.3}}>{t}</div></div>)}</div>
  {note&&<div style={{fontSize:25,color:"#a9bacb",lineHeight:1.4,opacity:lerp(f,[40,50],[0,1])}}>{note}</div>}</div></div>};

// ---- map of the page: latitude -46, longitude -22 are at (1104,592) in the captures, Web Mercator of zoom 3
const SC=256*8/(2*Math.PI), MX=1104, MY=592; const K0:[number,number,number]=[965,600,1.52];
let cache:any=null;
const World:React.FC<{cam:(f:number)=>[number,number,number];count:(f:number)=>number}>=({cam,count})=>{const f=useCurrentFrame(); const ref=useRef<HTMLCanvasElement>(null); const [d,setD]=useState<any>(cache); const [h]=useState(()=>cache?null:delayRender("tracks",{timeoutInMilliseconds:60000}));
 useEffect(()=>{if(cache)return; Promise.all(["tracks.json","land-50m.json","hero.json"].map(x=>fetch(staticFile(x)).then(r=>r.json()))).then(([t,w,hero])=>{cache={t:t.tracks,land:feature(w,w.objects.land),hero}; setD(cache); if(h!==null)continueRender(h)})},[]);
 const [cx,cy,s]=cam(f), n=count(f);
 useEffect(()=>{if(!d||!ref.current)return; const c=ref.current.getContext("2d")!; c.fillStyle=SEA; c.fillRect(0,0,1920,1080); const R=SC*s;
  const my=(a:number)=>Math.log(Math.tan(Math.PI/4+a*Math.PI/360)), y0=my(-46), X=(l:number)=>(MX-cx)*s+960+(l+22)*Math.PI/180*R, Y=(a:number)=>(MY-cy)*s+540-R*(my(Math.max(-84,a))-y0);
  const pr=geoMercator().scale(R).center([-22,-46]).translate([(MX-cx)*s+960,(MY-cy)*s+540]); c.beginPath(); geoPath(pr,c as any)(d.land); c.fillStyle="#f5f1e8"; c.fill(); c.strokeStyle="#8b969e"; c.lineWidth=1; c.stroke();
  const line=(q:number[])=>{c.beginPath(); let o=q[0]; c.moveTo(X(o),Y(q[1])); for(let j=2;j<q.length;j+=2){let l=q[j]; if(l-o>180)l-=360; if(l-o<-180)l+=360; o=l; c.lineTo(X(l),Y(q[j+1]))} c.stroke()};
  for(let i=0;i<n;i++){const [,b,q]=d.t[i]; const fresh=n-i<260&&n<d.t.length; c.strokeStyle=LAPAZ[b]; c.globalAlpha=fresh?.95:.2; c.lineWidth=fresh?2.4:1; line(q)} c.globalAlpha=1;
  const k=Math.max(2,Math.round(d.hero.length/2*lerp(f,[6,46],[0,1],io)))*2; if(cam!==still){c.lineJoin="round"; c.strokeStyle="#fff"; c.lineWidth=11; line(d.hero.slice(0,k)); c.strokeStyle="#ea580c"; c.lineWidth=6; line(d.hero.slice(0,k))}},[d,f]);
 return <canvas ref={ref} width={1920} height={1080}/>};
const still=(_:number):[number,number,number]=>K0; const N=25508;
const fly=(f:number):[number,number,number]=>[lerp(f,[50,150],[845,K0[0]]),lerp(f,[50,150],[505,K0[1]]),Math.exp(lerp(f,[50,150],[Math.log(4.2),Math.log(K0[2])]))];

const Hook=()=>{const f=useCurrentFrame(); const n=f<70?0:Math.round(N*lerp(f,[70,186],[0.002,1],Easing.inOut(Easing.quad))); return <AbsoluteFill><World cam={fly} count={()=>n}/>
 <div style={{position:"absolute",left:96,bottom:84,width:900,background:INK,color:"#fff",fontFamily:F,padding:"26px 42px 32px",fontVariantNumeric:"tabular-nums",opacity:lerp(f,[4,12],[0,1])}}><div style={{fontSize:38,fontWeight:600,color:AMBER}}>{f<70?"June 2020":"1979 to 2020"}</div><div style={{fontSize:92,fontWeight:800,letterSpacing:"-0.03em",lineHeight:1.05}}>{f<70?"1 cyclone":`${n.toLocaleString("en-US")} cyclones`}</div></div></AbsoluteFill>};
const Ask=()=>{const f=useCurrentFrame(); return <AbsoluteFill style={{background:INK,justifyContent:"center",paddingLeft:96}}><div style={{fontFamily:F,fontWeight:800,fontSize:132,color:"#fff",letterSpacing:"-0.035em",lineHeight:1.04,width:1500}}>{"How do cyclones behave?".split(" ").map((x,i)=><span key={i} style={{opacity:lerp(f,[i*5,i*5+5],[0,1])}}>{x} </span>)}</div></AbsoluteFill>};

/** Colour scale of the page, enlarged at the bottom right. */
// [x, y, height] of its box in each capture; it ends at x = 1910
const LG:Record<string,[number,number,number]>={B_gen:[1636,908,68],B_dens:[1615,908,68],B_ws:[1605,851,85],B_sam:[1605,851,85]};
const Legend:React.FC<{n:string}>=({n})=>{const [x,y,h]=LG[n]??[1590,908,68], k=1.75; return <div style={{position:"absolute",right:48,bottom:48,width:(1910-x)*k,height:h*k,overflow:"hidden",borderRadius:14,boxShadow:"0 0 0 1px #c4d0d9"}}><Img src={S(n)} style={{position:"absolute",width:1920*k,left:-x*k,top:-y*k}}/></div>};
const MapTo:React.FC<{a?:string;b:string;f0?:number}>=({a,b,f0=0})=>{const f=useCurrentFrame(); const w=lerp(f,[f0,f0+20],[0,100]); return <Cam keys={[[0,...K0]]}>{a&&<Shot n={a}/>}<Shot n={b} clip={a?`inset(0 ${100-w}% 0 0)`:undefined}/></Cam>};

const Name=()=>{const f=useCurrentFrame(); const w=lerp(f,[36,64],[0,100]); return <AbsoluteFill><World cam={still} count={()=>N}/><AbsoluteFill style={{clipPath:`inset(0 ${100-w}% 0 0)`}}><MapTo b="B_dens"/></AbsoluteFill>
 <div style={{position:"absolute",left:0,bottom:84,background:INK,color:"#fff",fontFamily:F,padding:"40px 60px 46px 96px",clipPath:`inset(0 ${100-lerp(f,[0,16],[0,100],out)}% 0 0)`}}><div style={{fontSize:96,fontWeight:800,letterSpacing:"-0.04em",lineHeight:1}}>South Atlantic<br/>Cyclone Monitor</div><div style={{fontSize:44,fontWeight:600,color:AMBER,marginTop:22}}>Maps and statistics</div></div></AbsoluteFill>};
const MapQ=(a:string,b:string,q:string,ans:string,n?:string)=>()=><AbsoluteFill><MapTo a={a} b={b}/><Legend n={b}/><QA q={q} a={ans} n={n}/></AbsoluteFill>;
const Born=MapQ("B_dens","B_gen","Where are they born?","Above all near Patagonia","More than 50 a year within 500 km");
const Peak=MapQ("B_gen","B_peak","Where are they strongest?","Over the open ocean","Position of the highest vorticity of each cyclone");
const Ends=MapQ("B_peak","B_lys","Where do they end?","Farther east and south","Most travel eastward, towards the Southern Ocean");
const Pass=MapQ("B_lys","B_dens","Where do they pass?","More than 120 a year at the core","Cyclones whose centre came within 500 km");

const Season=()=>{const f=useCurrentFrame(); const i=f<72?0:f<144?1:2; return <AbsoluteFill>{i<2?<Cam keys={[[0,...K0]]}><Shot n="B_sum"/>{f>=72&&<Shot n="B_win" o={lerp(f,[72,86],[0,1])}/>}</Cam>:<Sequence from={144} layout="none"><MapTo a="B_win" b="B_ws"/></Sequence>}
 {i<2?<Legend n={i?"B_win":"B_sum"}/>:<Legend n="B_ws"/>}
 <QA q="Does the season matter?" a={["Summer: 139 cyclones a year","Winter: 166 cyclones a year","Yes: clear difference in 67% of the South Atlantic"][i]} n={["Born from December to February","Born from June to August","Blue: more in winter. Orange: more in summer"][i]}/></AbsoluteFill>};
const Place=()=>{const f=useCurrentFrame(); const one=f<108; return <AbsoluteFill>{one?<Cam keys={[[0,1085,600,1.15],[34,1300,520,1.55]]}><Shot n="B_rg"/></Cam>:<Cam keys={[[0,1300,520,1.55]]}><Shot n="B_rg"/><Shot n="B_santos" o={lerp(f,[108,120],[0,1])}/></Cam>}
 <QA q="What about one place?" a={one?"Rio Grande: 45.5 a year":"Santos: 13.9 a year"} n="Southern and southeastern Brazil, within 500 km"/></AbsoluteFill>};

// cards of the page of statistics: columns at x 305, 844 and 1382, 521 px wide
const CX=[305,844,1382]; const Grid:React.FC<{n:string;cards:[number,number,number,number][]}>=({n,cards})=><>{cards.map(([c,y,h,at],i)=>{const s=1.14,rows=Math.ceil(cards.length/2),gap=28,H=Math.min(h*s,(1080-96-gap*(rows-1))/rows); return <Crop key={i} n={n} x={CX[c]} y={y} w={521} h={H/s} l={676+(i%2)*(521*s+20)} t={48+Math.floor(i/2)*(H+gap)+Math.max(0,(984-rows*H-gap*(rows-1))/2)} s={s} from={at}/>})}</>;
const Page:React.FC<{children:any}>=({children})=><AbsoluteFill style={{background:SEA}}>{children}</AbsoluteFill>;
const Typical=()=><Page><Column q="What is a typical cyclone like?" lines={[["3.3 days","duration",26],["4,126 km","distance travelled",44],["18.5 m/s","strongest wind",62],["6.0 m","highest waves",80],["Eastward","in 2 of every 3 cyclones",98]]} note="Medians of 25,508 cyclones"/>
 <Grid n="B_ste" cards={[[0,653,276,20],[1,653,276,38],[1,948,276,56],[2,948,276,74],[2,653,276,92],[1,1315,276,98]]}/></Page>;
const Phases=()=>{const f=useCurrentFrame(); const big=(b:string,t:string,at:number)=><div style={{width:620,opacity:lerp(f,[at,at+8],[0,1])}}><div style={{fontSize:96,fontWeight:800,color:AMBER,letterSpacing:"-0.03em",lineHeight:1}}>{b}</div><div style={{fontSize:32,color:PALE,marginTop:12,lineHeight:1.3}}>{t}</div></div>;
 return <Page><div style={{position:"absolute",left:0,right:0,top:0,height:560,background:INK,color:"#fff",fontFamily:F}}><div style={{position:"absolute",left:96,top:84,fontSize:84,fontWeight:800,letterSpacing:"-0.03em"}}>{"Do they all live the same life?".split(" ").map((x,i)=><span key={i} style={{opacity:lerp(f,[3+i*2,7+i*2],[0,1])}}>{x} </span>)}</div>
  <div style={{position:"absolute",left:96,top:256,display:"flex",gap:80}}>{big("27%","go through the four classic phases, once each: incipient, intensification, mature, decay",34)}{big("178","different orders of the phases, found by a computer method",62)}</div></div>
  <Crop n="B_ste" x={305} y={1632} w={1598} h={356} l={49} t={612} s={1.14} from={14}/></Page>};
const Groups=()=><Page><Column q="Are winter cyclones stronger?" lines={[["19.5 m/s","strongest wind in winter, 17.5 in summer",34],["6.6 m","highest waves in winter, 5.2 in summer",66],["3.2 days","duration in winter, 3.5 in summer",98]]} note="Medians. Blue: winter. Red: summer"/>
 <Grid n="B_stws" cards={[[1,1209,254,26],[2,1209,254,58],[0,936,254,90],[2,936,254,100]]}/></Page>;
const Climate=()=><AbsoluteFill><MapTo a="B_dens" b="B_sam"/><Legend n="B_sam"/><QA q="And the climate?" a="Clear difference in 29% of the South Atlantic" n="Southern Annular Mode. Blue: more when positive"/></AbsoluteFill>;
const One=()=><Page><Column q="Was the June 2020 cyclone unusual?" lines={[["Short","shorter-lived than 2 of every 3",34],["Stronger wind","than 97% of all cyclones",66],["Higher waves","than 96% of all cyclones",98]]}/>
 <Grid n="B_one" cards={[[0,653,300,26],[1,653,300,34],[1,970,300,58],[2,970,300,90]]}/></Page>;
const Pair=()=><AbsoluteFill><Cam keys={[[0,960,540,1]]}><Shot n="B_cmp" tall/></Cam><QA q="Put two side by side" a="Track, duration, speed, vorticity, wind"/></AbsoluteFill>;
const How=()=><AbsoluteFill><Cam keys={[[0,960,330,1.35],[143,960,620,1.35]]}><Shot n="B_about"/></Cam><QA q="Can I check the numbers?" a="Yes: every choice is written down" n="And every list can be downloaded"/></AbsoluteFill>;

const C:Record<string,React.FC>={hook:Hook,ask:Ask,name:Name,born:Born,peak:Peak,end:Ends,pass:Pass,season:Season,place:Place,typical:Typical,phases:Phases,groups:Groups,climate:Climate,one:One,pair:Pair,how:How,card:End};
export const Film2=()=>{let at=0; return <AbsoluteFill style={{background:INK}}>{PLAN.map(([k,n])=>{const from=at; at+=n*BAR; const X=C[k]; return <Sequence key={k} name={k} from={from} durationInFrames={n*BAR}><X/></Sequence>})}<Audio src={staticFile("music2.wav")} volume={.84}/></AbsoluteFill>};
