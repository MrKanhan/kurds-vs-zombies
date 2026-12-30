/* ---------- walking: how fine the picture is. Low, Medium, High or Automatic, saved on the phone. WKQ (made in scene.js) holds the numbers of the level in use, and every other file may read them while the game runs ----------
   lv: 0 low, 1 medium, 2 high. res: share of the pixels in each direction. view: pieces of land around you. sh: size of the sharp shadow map, near: half its width in units, far: half the width of the soft far shadows (0 = none).
   ao: contact shade, post: the film pass, aa: smoothing of edges, shaft: light shafts, rain: number of drops, grass: share of the grass 0 to 1, lod: how early the land and the models get simpler, lamps: lights at once, rooms: dark rooms at once */
const WL_Q=[{res:.62,view:3,sh:1024,near:13,far:0,ao:0,post:0,aa:0,shaft:0,rain:320,grass:.3,lod:.6,lamps:2,rooms:3},
  {res:.82,view:4,sh:1024,near:14,far:90,ao:0,post:1,aa:2,shaft:0,rain:700,grass:.6,lod:.8,lamps:3,rooms:5},
  {res:1,view:4,sh:2048,near:17,far:120,ao:1,post:1,aa:4,shaft:1,rain:1300,grass:1,lod:.95,lamps:4,rooms:8}];
const wl_hq=location.hash=='#hq',wl_can=R3.capabilities.isWebGL2&&R3.extensions.has('EXT_color_buffer_float'),wl_pf={on:0,t:0,n:0,bad:0,good:0,wait:0,dyn:1,ms:16,home:null,lv:LOWQ?0:matchMedia('(pointer:coarse)').matches?1:2};
try{const k=localStorage.kvzGfx;if(['low','mid','high','auto'].includes(k))WKQ.p=k;const a=localStorage.kvzGfxA;if(a!=null&&+a>=0&&+a<wl_pf.lv)wl_pf.lv=+a|0}catch{}
/* the level in use: what was chosen, or what Automatic found */
const wl_lv=()=>({low:0,mid:1,high:2})[WKQ.p]??(wl_hq?2:wl_pf.lv);
function wl_apply(){const lv=wl_lv(),v0=WKQ.view;Object.assign(WKQ,WL_Q[lv],{lv});if(!wl_can)WKQ.post=WKQ.ao=WKQ.shaft=0;if(!wl_pf.on)return;WKR=WKQ.view;POST=WKQ.post;R3.shadowMap.autoUpdate=true;const q=Math.max(.42,WKQ.res*(WKQ.p=='auto'&&!wl_hq?wl_pf.dyn:1));if(Math.abs(q-GQ)>.001){GQ=q;fit()}if(sun.shadow.mapSize.x!=WKQ.sh)wl_shadow(WKQ.sh);if(v0!=WKQ.view&&WK.me){/* a shorter view counts at once, not only after some steps */if(WK.ch.size&&WKQ.view<v0){WKR=WKQ.view-1;WK.ci=null;wkChunks();WKR=WKQ.view}WK.ci=null}/* less grass on lower levels: it is laid out again */if(wb_gr.a){wb_gr.a.fill(1e9);wb_gr.q=1}}
/* the shadow map is made again in another size */
function wl_shadow(s){sun.shadow.mapSize.set(s,s);sun.shadow.map?.dispose();sun.shadow.map=null;wl_half=0}
/* Automatic: when the picture is slow for a while, first fewer pixels, then a lower level. When it is easily fast again, the pixels come back. The steps are large and rare, because every change makes the pictures behind the screen again */
function wl_auto(){const P=wl_pf,now=performance.now(),d=now-P.last;P.last=now;if(WKQ.p!='auto'||wl_hq||document.hidden||d>400){P.n=P.t=0;return}if(P.wait>0){P.wait-=d/1000;return}P.t+=d;if(++P.n<50)return;const ms=P.ms=P.t/P.n;P.n=P.t=0;const slow=wl_lv()==2?21:29,/* a screen of 60 pictures a second never shows less than 16.7 */ok=Math.max(slow*.72,18);
  if(ms>slow){P.good=0;if(++P.bad>=2){P.bad=0;P.wait=2.5;if(P.dyn>.8)P.dyn-=.15;else if(P.lv>0){P.lv--;P.dyn=1;try{localStorage.kvzGfxA=P.lv}catch{}}else if(P.dyn>.68)P.dyn=.68;else return;wl_apply()}}
  else{P.bad=0;if(ms<ok&&P.dyn<1&&++P.good>14){P.good=0;P.wait=2;P.dyn=Math.min(1,P.dyn+.15);wl_apply()}
    /* a slow moment long ago should not make the picture poor for ever: one step up again, once in a walk, after a long smooth time */
    else if(ms<ok&&P.dyn==1&&!P.up&&P.lv<(LOWQ?0:matchMedia('(pointer:coarse)').matches?1:2)&&++P.good>70){P.up=1;P.good=0;P.wait=3;P.lv++;try{localStorage.kvzGfxA=P.lv}catch{}wl_apply()}}}
WKTAB.push(['gfx','Graphics']);
WKPN.gfx=()=>`<header><h2>Graphics</h2></header><p>If the game is slow, choose Low.</p><div class="seg lng">${[['auto','Automatic'],['low','Low'],['mid','Medium'],['high','High']].map(([k,n])=>`<button data-a="wkgfx:${k}" class="${WKQ.p==k?'on':''}" aria-pressed="${WKQ.p==k}">${n}</button>`).join('')}</div>`;
A.wkgfx=k=>{if(!['low','mid','high','auto'].includes(k))return;WKQ.p=k;wl_pf.dyn=1;if(k=='auto'){wl_pf.lv=LOWQ?0:matchMedia('(pointer:coarse)').matches?1:2;try{delete localStorage.kvzGfxA}catch{}}try{localStorage.kvzGfx=k}catch{}wl_apply();wkRedraw()};
wl_apply();
/* the home view keeps its own settings: they are put away when you go out and come back untouched */
/* Models are made the first time somebody needs one, 10 to 40 ms each: that stops the picture for a moment. So they are made one by one before they are needed:
   the zombies in the first seconds of a walk, the houses of a base while it is still far away. wl_base says true when all of them are there */
const wl_wq=[],wl_bk=new Map();
function wl_base(p){let K=wl_bk.get(p.id);if(!K){if(wl_bk.size>40)wl_bk.clear();const w=p.t=='horde'?nestBase(p.l,p.seed):enemyBase(p.l,p.seed);K=[...new Set(w.b.map(b=>b.k+'|'+b.l))];if(p.t=='horde')K.push(...new Set(w.u.map(u=>u.k)));wl_bk.set(p.id,K)}
  while(K.length){const[k,l]=K[0].split('|');K.shift();if(l==null?geoC[kindOf(k)+k+1]:geoC['b'+k+l])continue;l==null?geo(kindOf(k),k):geo('b',k,+l);return false}return true}
function wl_warm(){if(wl_wq.length&&!(wl_pf.wn=(wl_pf.wn|0)+1&7)){const k=wl_wq.shift();if(!inst[k])geo(kindOf(k),k)}}
wkMod({name:'perf',start(){const P=wl_pf;wl_wq.length=0;wl_wq.push(...new Set([...Object.keys(WKZ_.day),...Object.keys(WKZ_.night)]));P.home={GQ,POST,sh:sun.shadow.mapSize.x,au:R3.shadowMap.autoUpdate};P.on=1;P.n=P.t=P.bad=P.good=P.up=0;P.wait=4;P.last=performance.now();wl_apply()},
  stop(){const P=wl_pf,h=P.home;P.on=0;if(!h)return;P.home=null;POST=h.POST;R3.shadowMap.autoUpdate=h.au;if(GQ!=h.GQ){GQ=h.GQ;fit()}if(sun.shadow.mapSize.x!=h.sh)wl_shadow(h.sh);R3.shadowMap.needsUpdate=true},tick(){wl_auto();wl_warm()}});
