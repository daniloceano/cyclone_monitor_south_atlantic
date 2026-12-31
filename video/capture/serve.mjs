// Local copy of the site: static build + overlay (/tmp/work/overlay) + live MASTER data (cached), and map tiles
// drawn from Natural Earth 1:50m because the OSM tile host is not reachable here.
import http from "node:http"; import fs from "node:fs"; import path from "node:path"; import {createRequire} from "node:module";
const require=createRequire("/tmp/film/"); const topo=require("topojson-client"); 
const {geoMercator,geoPath}=require("d3-geo");
const world=JSON.parse(fs.readFileSync("/tmp/film/node_modules/world-atlas/countries-50m.json"));
const land=topo.feature(world,world.objects.land), borders=topo.mesh(world,world.objects.countries,(a,b)=>a!==b);
const OUT="/tmp/site/site/out", OV="/tmp/work/overlay", CACHE="/tmp/live/cache", LIVE="https://master.iag.usp.br/monitor";
const T={".html":"text/html; charset=utf-8",".js":"text/javascript",".css":"text/css",".json":"application/json",".geojson":"application/json",".png":"image/png",".webp":"image/webp",".woff2":"font/woff2",".svg":"image/svg+xml",".txt":"text/plain"};
function tile(z,x,y){const s=256*2**z; const p=geoMercator().scale(s/(2*Math.PI)).translate([s/2-x*256,s/2-y*256]).clipExtent([[-4,-4],[260,260]]); const d=geoPath(p);
 return `<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 256 256"><rect width="256" height="256" fill="#dfe8ee"/><path d="${d(land)||""}" fill="#f5f1e8" stroke="#8b969e" stroke-width=".8"/><path d="${d(borders)||""}" fill="none" stroke="#b9b5aa" stroke-width=".7"/></svg>`}
http.createServer(async(q,r)=>{const u=decodeURIComponent(q.url.split("?")[0]);
 let m=u.match(/^\/tiles\/(\d+)\/(-?\d+)\/(-?\d+)/); if(m){r.writeHead(200,{"content-type":"image/svg+xml","access-control-allow-origin":"*"});return r.end(tile(+m[1],+m[2],+m[3]))}
 if(!u.startsWith("/monitor/")){r.writeHead(404);return r.end()}
 const p=path.normalize(u.slice(8)); 
 for(const b of [OV,OUT,CACHE]){let f=b+p; try{if(fs.statSync(f).isDirectory())f+="/index.html"; const d=fs.readFileSync(f); r.writeHead(200,{"content-type":T[path.extname(f)]??"application/octet-stream"}); return r.end(d)}catch{}}
 if(!p.startsWith("/data/")){r.writeHead(404);return r.end()}
 try{const a=await fetch(LIVE+p); if(!a.ok){r.writeHead(a.status);return r.end()} const d=Buffer.from(await a.arrayBuffer()); fs.mkdirSync(path.dirname(CACHE+p),{recursive:true}); fs.writeFileSync(CACHE+p,d); r.writeHead(200,{"content-type":T[path.extname(p)]??"application/octet-stream"}); r.end(d)}catch(e){r.writeHead(502);r.end(String(e))}
}).listen(8767,()=>console.log("up"));
