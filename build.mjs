// Joins src/ into one page: node build.mjs   ->  www/index.html (the game) and server/rules.gen.js (the same rules for the server)
import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';import vm from 'node:vm';
const R=path.dirname(fileURLToPath(import.meta.url)),d=p=>path.join(R,'src',p),txt=p=>fs.readFileSync(d(p),'utf8').replace(/\r\n/g,'\n'),b64=p=>fs.readFileSync(d(p)).toString('base64');
/* the live address of the game server, for the phone apps. The web version always uses the address it was opened from */
const HOST=process.env.KVZ_HOST??JSON.parse(fs.readFileSync(path.join(R,'app.json'),'utf8')).server;
const FILES=['lib/noise.js','lib/meshopt.js','core.js','sound.js','gfx.js','models.js','models2.js','kb_men.js','zeds.js','kb_move.js','sim.js','scene.js','map3d.js','intro.js','ui.js','more.js','road.js','lang.js','walkplan.js','walkrules.js'];
const ls=p=>fs.readdirSync(d(p)).sort(),WR=ls('.').filter(f=>/^wr_\w+\.js$/.test(f)),WKF=['wk_land.js','wk_flora.js','wk_town.js','wk_me.js','wk_gun.js','wk_car.js','wk_zed.js','wk_base.js','wk_gear.js','wk_net.js'];
/* rules of the walk: wr_*.js, for the page and the server. Parts of the walk: wk_*.js. Server parts: server/wo_*.js. They are found by their names */
FILES.push(...WR,'state.js','net.js','walk.js',...WKF,...ls('.').filter(f=>/^wk_\w+\.js$/.test(f)&&!WKF.includes(f)));
const stem=f=>f.replace(/\.[^.]+$/,''),ext=f=>path.extname(f);
const MIME={'.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.bin':'application/octet-stream'};
const snd=ls('sounds').filter(f=>ext(f)=='.mp3').map(f=>JSON.stringify(stem(f))+':'+JSON.stringify(b64('sounds/'+f))).join(',\n');
const ku=['ku.txt',...ls('ku').map(f=>'ku/'+f)].map(txt).join('\n').split('\n').filter(l=>l.includes('|')).map(l=>{const[k,v]=l.split('|');return JSON.stringify(k)+':'+JSON.stringify(v)}).join(',');
const A=ls('assets'),ast=A.filter(f=>MIME[ext(f)]).map(f=>JSON.stringify(stem(f))+':'+JSON.stringify(`data:${MIME[ext(f)]};base64,`+b64('assets/'+f))).join(',\n');
const dat=A.filter(f=>ext(f)=='.json').map(f=>JSON.stringify(stem(f))+':'+txt('assets/'+f)).join(',\n');
const put=(s,m)=>{for(const k in m)s=s.split(k).join(m[k]);return s};
const js=put(FILES.map(f=>txt(f)+'\n').join(''),{'/*@@sounds*/':snd,'/*@@ku*/':ku,'/*@@assets*/':ast,'/*@@data*/':dat});
/* all files share one scope: the same name twice stops the build here, and not on the phone */
try{new vm.Script(js,{filename:'all of src'})}catch(e){const m=/'([^']+)' has already/.exec(e.message);if(m)console.error('Used twice: '+m[1]+' in '+FILES.filter(f=>new RegExp('(const|let|class|function|,)\\s*'+m[1].replace(/\$/g,'\\$')+'\\b').test(txt(f))).join(', '));throw e}
const fonts=[['Lalezar','lalezar-latin-400-normal.woff2','400'],['Rubik','rubik-latin-wght-normal.woff2','300 900'],['Vazirmatn','vazirmatn-arabic-wght-normal.woff2','100 900']].map(([n,f,w])=>`@font-face{font-family:${n};src:url(data:font/woff2;base64,${b64('fonts/'+f)}) format('woff2');font-weight:${w};font-display:swap}\n`).join('');
const html=put(txt('index.src.html'),{'/*@@three*/':txt('three.min.js'),'/*@@fonts*/':fonts,'/*@@skin*/':txt('skin.css')+txt('walk.css')+ls('.').filter(f=>/^wk_\w+\.css$/.test(f)).map(txt).join(''),'/*@@*/':js,'/*@@host*/':HOST});
fs.mkdirSync(path.join(R,'www'),{recursive:true});fs.writeFileSync(path.join(R,'www','index.html'),html);
/* big helpers that are only fetched when somebody goes out for a walk */
fs.mkdirSync(path.join(R,'www','lib'),{recursive:true});for(const f of['jolt.js','recast.js'])fs.copyFileSync(d('lib/'+f),path.join(R,'www','lib',f));
/* the server gets the rules only: no pictures, sounds or drawing */
const part=(f,a,b)=>{const t=txt(f),i=a?t.indexOf(a):0,j=b?t.indexOf(b):t.length;if(i<0||j<0)throw Error(f+': marker not found');return t.slice(i,j)+'\n'},root=p=>fs.readFileSync(path.join(R,p),'utf8').replace(/\r\n/g,'\n');
const rules=root('server/rules.head.js')+'const DATA={pins:'+txt('assets/pins.json')+'};\n'+txt('sim.js')+part('map3d.js','/* ---------- world map: one shared map','/* ---------- 3D world map: the real land').replace(/^\{const p=GEO\.p\.duhok.*$/m,'const GEO={p:{}};')+txt('ui.js')+txt('more.js')+txt('road.js')+txt('walkplan.js')+txt('walkrules.js')+WR.map(txt).join('')+txt('state.js')+root('server/rules.tail.js');
fs.writeFileSync(path.join(R,'server','rules.gen.js'),rules);{const L=fs.readdirSync(path.join(R,'server')).filter(f=>/^wo_\w+\.js$/.test(f)).sort((a,b)=>(b=='wo_walk.js')-(a=='wo_walk.js')||(a<b?-1:1));fs.writeFileSync(path.join(R,'server','ops.gen.js'),L.map((f,i)=>`import p${i} from './${f}';`).join('\n')+`\nexport const PARTS=[${L.map((_,i)=>'p'+i)}];\n`)}console.log('server/rules.gen.js',(rules.length/1e3|0)+' KB');
console.log('www/index.html',(html.length/1e6).toFixed(1)+' MB');
