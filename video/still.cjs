const {selectComposition,renderStill,openBrowser}=require("@remotion/renderer");const fs=require("fs");
(async()=>{const x=process.argv[2],serveUrl="/tmp/film/build",fr=process.argv[3].split(",").map(Number),scale=+(process.argv[4]||.5);
const b=await openBrowser("chrome",{browserExecutable:x});const c=await selectComposition({serveUrl,id:process.env.FILM||"film",puppeteerInstance:b,browserExecutable:x,logLevel:"error"});
let q=[...fr];await Promise.all([0,1,2].map(async()=>{while(q.length){const f=q.shift();await renderStill({serveUrl,composition:c,frame:f,output:`st/${String(f).padStart(4,"0")}.jpeg`,imageFormat:"jpeg",puppeteerInstance:b,browserExecutable:x,scale,timeoutInMilliseconds:60000,logLevel:"error"})}}));
await b.close({silent:true});console.log("ok",c.durationInFrames);process.exit(0)})().catch(e=>{console.error(e.message.slice(0,800));process.exit(1)});
