// Joins src/ into one page: node build.mjs   ->  www/index.html (the game) and server/rules.gen.js (the same rules for the server)
import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
const R=path.dirname(fileURLToPath(import.meta.url)),d=p=>path.join(R,'src',p),txt=p=>fs.readFileSync(d(p),'utf8').replace(/\r\n/g,'\n'),b64=p=>fs.readFileSync(d(p)).toString('base64');
/* the live address of the game server, for the phone apps. The web version always uses the address it was opened from */
const HOST=process.env.KVZ_HOST??JSON.parse(fs.readFileSync(path.join(R,'app.json'),'utf8')).server;
const FILES=['core.js','sound.js','gfx.js','models.js','models2.js','sim.js','scene.js','map3d.js','intro.js','ui.js','more.js','road.js','lang.js','state.js','net.js'];
const ls=p=>fs.readdirSync(d(p)).sort(),stem=f=>f.replace(/\.[^.]+$/,''),ext=f=>path.extname(f);
const MIME={'.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.bin':'application/octet-stream'};
const snd=ls('sounds').filter(f=>ext(f)=='.mp3').map(f=>JSON.stringify(stem(f))+':'+JSON.stringify(b64('sounds/'+f))).join(',\n');
const ku=txt('ku.txt').split('\n').filter(l=>l.includes('|')).map(l=>{const[k,v]=l.split('|');return JSON.stringify(k)+':'+JSON.stringify(v)}).join(',');
const A=ls('assets'),ast=A.filter(f=>MIME[ext(f)]).map(f=>JSON.stringify(stem(f))+':'+JSON.stringify(`data:${MIME[ext(f)]};base64,`+b64('assets/'+f))).join(',\n');
const dat=A.filter(f=>ext(f)=='.json').map(f=>JSON.stringify(stem(f))+':'+txt('assets/'+f)).join(',\n');
const put=(s,m)=>{for(const k in m)s=s.split(k).join(m[k]);return s};
const js=put(FILES.map(f=>txt(f)+'\n').join(''),{'/*@@sounds*/':snd,'/*@@ku*/':ku,'/*@@assets*/':ast,'/*@@data*/':dat});
const fonts=[['Lalezar','lalezar-latin-400-normal.woff2','400'],['Rubik','rubik-latin-wght-normal.woff2','300 900'],['Vazirmatn','vazirmatn-arabic-wght-normal.woff2','100 900']].map(([n,f,w])=>`@font-face{font-family:${n};src:url(data:font/woff2;base64,${b64('fonts/'+f)}) format('woff2');font-weight:${w};font-display:swap}\n`).join('');
const html=put(txt('index.src.html'),{'/*@@three*/':txt('three.min.js'),'/*@@fonts*/':fonts,'/*@@skin*/':txt('skin.css'),'/*@@*/':js,'/*@@host*/':HOST});
fs.mkdirSync(path.join(R,'www'),{recursive:true});fs.writeFileSync(path.join(R,'www','index.html'),html);
/* the server gets the rules only: no pictures, sounds or drawing */
const part=(f,a,b)=>{const t=txt(f),i=a?t.indexOf(a):0,j=b?t.indexOf(b):t.length;if(i<0||j<0)throw Error(f+': marker not found');return t.slice(i,j)+'\n'},root=p=>fs.readFileSync(path.join(R,p),'utf8').replace(/\r\n/g,'\n');
const rules=root('server/rules.head.js')+'const DATA={pins:'+txt('assets/pins.json')+'};\n'+txt('sim.js')+part('map3d.js','/* ---------- world map: one shared map','/* ---------- 3D world map: the real land').replace(/^\{const p=GEO\.p\.duhok.*$/m,'const GEO={p:{}};')+txt('ui.js')+txt('more.js')+txt('road.js')+txt('state.js')+root('server/rules.tail.js');
fs.writeFileSync(path.join(R,'server','rules.gen.js'),rules);console.log('server/rules.gen.js',(rules.length/1e3|0)+' KB');
console.log('www/index.html',(html.length/1e6).toFixed(1)+' MB');
