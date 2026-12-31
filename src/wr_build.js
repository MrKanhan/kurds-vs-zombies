/* ---------- building outside: the rules. The phone (alone) and the server run the same lines, so nothing here may draw, read the clock or use the page ----------
   A piece is {i: number in its camp,k: kind,m: 0 wood 1 stone 2 steel,x,z: middle in half units of the world,y: foot in tenths,a: quarter turns,h: health,s: state (door 1 open, gun: bullets),g: 1 stands on the land,c: what is in the box}.
   Whole numbers only, so two pieces fit exactly or not at all. y is the walking surface of a foundation, the underside of a floor, the foot of everything else.
   A camp is {i,o: owner,x,z: its middle in units,t: last visit in ms,n: next piece number,l: Map(number -> piece)}. Everything a player builds within wp_R of that middle belongs to it, and clan mates build into it too */
const wp_R=40,wp_MAX=150,wp_CAMPS=3,wp_OLD=7*864e5,wp_HOME=60,wp_MAT=['wood','stone','steel'],wp_FT=2;
/* n name, c class (f foundation, w wall on an edge, c floor, o thing), h health in wood, u how much material (0: fixed cost), v solid size [half x, half z, from, to] in units, t top in tenths */
const wp_K={
  fnd:{n:'Foundation',c:'f',h:900,u:12,v:[1.5,1.5,-.5,0]},wall:{n:'Wall',c:'w',h:500,u:10,v:[1.5,.12,0,2.4],t:24},wdoor:{n:'Wall with door',c:'w',h:380,u:11,v:[1.5,.12,0,2.4],t:24},wwin:{n:'Wall with window',c:'w',h:430,u:10,v:[1.5,.12,0,2.4],t:24},
  half:{n:'Half wall',c:'w',h:320,u:6,v:[1.5,.12,0,1.2],t:12},gate:{n:'Car gate',c:'w',h:700,u:24,v:[3,.15,0,2.4],t:24},floor:{n:'Floor or roof',c:'c',h:420,u:8,v:[1.5,1.5,0,.2]},ramp:{n:'Stairs',c:'o',h:450,u:10,v:[1.5,1.5,0,2.4]},
  ladder:{n:'Ladder',c:'o',h:140,cost:{wood:8,fiber:2},v:[.35,.08,0,2.4]},tower:{n:'Watch platform',c:'o',h:600,cost:{wood:40,fiber:6},v:[1.5,1.5,0,3.6],t:36},spike:{n:'Spikes',c:'o',h:260,cost:{wood:14},v:[1.2,.4,0,.75]},bags:{n:'Sandbags',c:'o',h:600,cost:{fiber:8,stone:8},v:[1.2,.33,0,.9]},
  box:{n:'Storage box',c:'o',h:300,cost:{wood:16},v:[.55,.35,0,.7]},fire:{n:'Campfire',c:'o',h:90,cost:{wood:6,stone:5},v:[.45,.45,0,.5]},bed:{n:'Bed roll',c:'o',h:80,cost:{fiber:12},v:[.4,.9,0,.2]},bench:{n:'Workbench',c:'o',h:260,cost:{wood:20,stone:8},v:[.9,.4,0,.9]},gun:{n:'Auto gun',c:'o',h:420,cost:{steel:3,ore:8,gear:2},v:[.5,.5,0,1.1]}};
const wp_GUNMAX=300,wp_BOXMAX=24,wp_has=(o,k)=>typeof k=='string'&&Object.hasOwn(o,k);
const wp_max=(k,m)=>Math.round(wp_K[k].h*[1,3,7][m]);
const wp_cost=(k,m)=>{const q=wp_K[k];if(!q.u)return q.cost;return m==2?{steel:Math.ceil(q.u/5),ore:Math.ceil(q.u/3)}:m?{stone:q.u,wood:Math.ceil(q.u/5)}:{wood:q.u}};
const wp_turn=(a,x,z)=>[[x,z],[z,-x],[-x,-z],[-z,x]][a&3];
/* the space a piece fills: [x0,x1,z0,z1,y0,y1] in units of the world */
function wp_vol(k,x,z,y,a){const v=wp_K[k].v,b=a&1,hx=b?v[1]:v[0],hz=b?v[0]:v[1];return[x/2-hx,x/2+hx,z/2-hz,z/2+hz,y/10+v[2],y/10+v[3]]}
/* do two spaces share more than a finger's width? */
const wp_hit=(a,b,e=.15)=>Math.min(a[1],b[1])-Math.max(a[0],b[0])>e&&Math.min(a[3],b[3])-Math.max(a[2],b[2])>e&&Math.min(a[5],b[5])-Math.max(a[4],b[4])>e;
/* is the wall w on an edge of the square piece f? A car gate is two edges long */
const wp_edge=(w,f)=>{const dx=Math.abs(w.x-f.x),dz=Math.abs(w.z-f.z),L=w.k=='gate'?3:0;return w.a&1?dx==3&&dz==L:dz==3&&dx==L};
/* what piece p rests on: 0 firmly, 1 or 2 a floor hanging on another floor, 9 nothing. S = Map(piece -> how firmly it stands) */
function wp_on(p,S){if(p.g&&wp_K[p.k].c!='c')return 0;const c=wp_K[p.k].c;let b=9;for(const[q,s]of S){if(q===p||s>2)continue;const Q=wp_K[q.k];
    if(c=='w'){if((Q.c=='f'||Q.c=='c')&&q.y==p.y&&wp_edge(p,q)||Q.c=='w'&&q.x==p.x&&q.z==p.z&&(q.a&1)==(p.a&1)&&q.y+Q.t==p.y)return 0}
    else if(c=='c'){if(Q.c=='w'&&q.y+Q.t==p.y&&wp_edge(q,p))return 0;if(Q.c=='c'&&q.y==p.y&&Math.abs(q.x-p.x)+Math.abs(q.z-p.z)==6&&(q.x==p.x||q.z==p.z))b=Math.min(b,s+1)}
    else if(c=='o'&&Math.abs(q.x-p.x)<3&&Math.abs(q.z-p.z)<3&&(Q.c=='f'&&q.y==p.y||Q.c=='c'&&q.y+wp_FT==p.y||q.k=='tower'&&q.y+Q.t==p.y))return 0}
  return b>2?9:b}
/* everything in a list that stands, and how firmly */
function wp_stand(L){const S=new Map();let R=[...L],n;do{n=0;for(const p of R){const s=wp_on(p,S),o=S.get(p)??9;if(s<o){S.set(p,s);n++}}}while(n);return S}
/* take pieces away and find what falls with them. Returns the numbers that are gone */
function wp_drop(c,L){const out=L.map(p=>p.i);for(const p of L)c.l.delete(p.i);const S=wp_stand(c.l.values());for(const p of[...c.l.values()])if(!S.has(p)){c.l.delete(p.i);out.push(p.i)}return out}
/* may anybody build at this place? Gives the reason if not */
function wp_why(x,z,r=0){if(wkPinNear(x,z,wp_HOME+r))return'Too close to a base';const t=wkTownAt(x,z);if(t&&Math.hypot(t.x-x,t.z-z)<Math.min(70,t.r*.3)+r)return'Not in the middle of a town';
  if(typeof wkRoadAt=='function'){const q=wkRoadAt(x,z);if(q&&(q.d==null||q.d<q.w+r+.6))return'Not on a road'}if(typeof wo_live=='function'&&wo_live(Date.now(),6e4).some(d=>Math.hypot(d.x-x,d.z-z)<12+r))return'Air drops land here';return''}
/* does this space cut into a house of a town? */
function wp_house(v){for(let i=Math.floor((v[0]-9)/WKC);i<=Math.floor((v[1]+9)/WKC);i++)for(let j=Math.floor((v[2]-9)/WKC);j<=Math.floor((v[3]+9)/WKC);j++)for(const h of wkPlan(i,j).h){const a=(h.a&1?h.d:h.w)/2+1,b=(h.a&1?h.w:h.d)/2+1;if(v[1]>h.x-a&&v[0]<h.x+a&&v[3]>h.z-b&&v[2]<h.z+b)return 1}return 0}
const wp_pack=(p,all)=>{const L=[p.i,p.k,p.m,p.x,p.z,p.y,p.a,Math.ceil(p.h),p.s|0,p.g|0];if(all&&p.c)L.push(p.c);return L},wp_open=q=>({i:q[0],k:q[1],m:q[2],x:q[3],z:q[4],y:q[5],a:q[6],h:q[7],s:q[8]|0,g:q[9]|0,...(q[10]?{c:q[10]}:{})});
/* what a kind, place and turn would mean: checks everything about the shape of the world. v = {t,x,z,y: the builder,me,camps: camps around,mate(c),count(o)->{n,c}} . Returns the camp it joins, or null for a new one */
function wp_fit(v,p){const K=wp_K[p.k],wx=p.x/2,wz=p.z/2,B=wp_vol(p.k,p.x,p.z,p.y,p.a),r=Math.max(K.v[0],K.v[1]);
  if(Math.hypot(wx-v.x,wz-v.z)>9||v.y!=null&&Math.abs(p.y/10-v.y)>8)throw 'Too far away';const w=wp_why(wx,wz,r);if(w)throw w;if(wp_house(B)||typeof kf_lotAt=='function'&&(q=>q&&!v.camps.some(c=>[...c.l.values()].some(o=>kf_lotAt(wp_vol(o.k,o.x,o.z,o.y,o.a))==q)))(kf_lotAt(B)))throw 'Something is in the way';
  let c=null,bd=1e9;for(const q of v.camps){const mine=v.mate(q),d=Math.hypot(q.x-wx,q.z-wz);for(const o of q.l.values()){const ex=Math.abs(o.x-p.x),ez=Math.abs(o.z-p.z);if(ex>40||ez>40)continue;if(!mine&&Math.hypot(ex,ez)<30)throw 'Too close to a camp of somebody else';if(ex<16&&ez<16&&wp_hit(B,wp_vol(o.k,o.x,o.z,o.y,o.a)))throw 'Something is in the way'}
    if(mine&&d<=wp_R){const s=p.g&&K.c!='c'?0:wp_on(p,wp_stand(q.l.values()));if(s<9&&d<bd){bd=d;c=q}}}
  if(!c&&(!p.g||K.c=='c'))throw 'It needs something to stand on';for(const[x,z,y]of v.walkers||[])if(K.c!='f'&&K.c!='c'&&p.k!='bed'&&wp_hit(B,[x-.3,x+.3,z-.3,z+.3,y,y+1.2],.1))throw 'Somebody is standing there';
  const q=v.count(c?c.o:v.me);if(q.n>=wp_MAX)throw 'You have built all you can. Take something down first.';if(!c&&q.c>=wp_CAMPS)throw 'You can have 3 camps. Take one down first.';return c}
/* goods come from the bag of the trip first, the rest from the stores at home */
for(const k of['wood','stone','ore','fiber'])bag[k]??=0;/* the stores at home must have a place for them */
const wp_own=(v,k)=>(v.bag[k]||0)+(k in v.store?v.store[k]:0);
function wp_pay(v,C_){for(const k in C_)if(wp_own(v,k)<C_[k])throw`You need ${C_[k]-wp_own(v,k)} more ${ITEM[k].n}`;for(const k in C_){const a=Math.min(v.bag[k]||0,C_[k]);if(a){v.bag[k]-=a;if(!v.bag[k])delete v.bag[k]}if(C_[k]>a)v.store[k]-=C_[k]-a}}
function wp_get(v,L){const b={...v.bag};for(const k in L)if(L[k]>0)b[k]=(b[k]||0)+L[k];if(wkLoad(b)>wkSlots())throw 'Your bag is full';for(const k in L)if(L[k]>0)v.bag[k]=b[k]}
const wp_bench=c=>[...c.l.values()].some(p=>p.k=='bench');
const wp_find=(v,ci,pi,far=9)=>{const c=v.camps.find(c=>c.i===ci),p=c?.l.get(pi);if(!p)throw 'It is gone';if(Math.hypot(p.x/2-v.x,p.z/2-v.z)>far)throw 'Too far away';return[c,p]},wp_mine=(v,c)=>{if(!v.mate(c))throw 'This belongs to somebody else'};
/* half of what it cost, less if it is damaged */
const wp_back=p=>{const L=wp_cost(p.k,p.m),f=p.h/wp_max(p.k,p.m),r={};for(const k in L)r[k]=Math.floor(L[k]*.5*f+1e-6);return r};
const wp_fixc=p=>{const L=wp_cost(p.k,p.m),f=1-p.h/wp_max(p.k,p.m),r={};if(f>.005)for(const k in L)r[k]=Math.ceil(L[k]*.5*f);return r};
/* what can be asked. Each one checks everything first and changes things after, so a refusal changes nothing. Answer: {c: camp,l: changed pieces,d: numbers that are gone,r: more} */
const wp_OP={
  put(v,k,m,x,z,y,a,g){if(!wp_has(wp_K,k)||![m,x,z,y,a,g].every(Number.isInteger)||m<0||m>(wp_K[k].u?2:0)||a<0||a>3||g<0||g>1||Math.abs(x)>4e5||Math.abs(z)>4e5||y<-5e3||y>2e4||k=='fnd'&&!g||k=='floor'&&g)throw 'Not allowed';
    const p={i:0,k,m,x,z,y,a,h:wp_max(k,m),s:0,g};let c=wp_fit(v,p);if(m==2&&!(c&&wp_bench(c)))throw 'Steel needs a workbench in this camp';wp_pay(v,wp_cost(k,m));c??=v.add({o:v.me,x:x/2,z:z/2,t:v.t,n:1,l:new Map()});p.i=c.n++;if(k=='box')p.c={};c.l.set(p.i,p);c.t=v.t;v.touch(c);return{c,l:[p],n:1}},
  up(v,ci,pi){const[c,p]=wp_find(v,ci,pi);wp_mine(v,c);if(!wp_K[p.k].u||p.m>1)throw 'This cannot be made stronger';if(p.m==1&&!wp_bench(c))throw 'Steel needs a workbench in this camp';wp_pay(v,wp_cost(p.k,p.m+1));p.h=Math.round(p.h/wp_max(p.k,p.m)*wp_max(p.k,p.m+1));p.m++;v.touch(c);return{c,l:[p]}},
  /* piece 0 = everything in the camp */
  fix(v,ci,pi){const c=pi===0?v.camps.find(c=>c.i===ci):wp_find(v,ci,pi)[0];if(!c||pi===0&&Math.hypot(c.x-v.x,c.z-v.z)>wp_R+12)throw 'It is gone';wp_mine(v,c);const L=(pi===0?[...c.l.values()]:[c.l.get(pi)]).filter(p=>p.h<wp_max(p.k,p.m)*.995),C_={};if(!L.length)throw 'Nothing is broken';for(const p of L){const q=wp_fixc(p);for(const k in q)C_[k]=(C_[k]||0)+q[k]}wp_pay(v,C_);for(const p of L)p.h=wp_max(p.k,p.m);v.touch(c);return{c,l:L}},
  pick(v,ci,pi){const[c,p]=wp_find(v,ci,pi);wp_mine(v,c);if(p.c&&Object.keys(p.c).length)throw 'Empty the box first';const S=wp_stand([...c.l.values()].filter(q=>q!==p));if(S.size<c.l.size-1)throw 'Something rests on it. Take that first.';const L=wp_back(p);if(p.k=='gun'&&p.s)L.ammo=p.s;wp_get(v,L);c.l.delete(p.i);v.touch(c);return{c,d:[p.i],r:L}},
  door(v,ci,pi){const[c,p]=wp_find(v,ci,pi,14);if(p.k!='wdoor'&&p.k!='gate')throw 'Not allowed';if(!v.mate(c))throw 'It is locked';p.s=p.s?0:1;v.touch(c);return{c,l:[p]}},
  box(v,ci,pi){const[c,p]=wp_find(v,ci,pi);if(p.k!='box')throw 'Not allowed';if(!v.mate(c))throw 'It is locked';return{c,r:{...p.c}}},
  bput(v,ci,pi,k,n){const[c,p]=wp_find(v,ci,pi);if(p.k!='box'||!wp_has(v.bag,k)||!Number.isInteger(n)||n<1||n>9999)throw 'Not allowed';if(!v.mate(c))throw 'It is locked';n=Math.min(n,v.bag[k]);if(!(n>0))throw 'You do not have that';const h=p.c?.[k]||0;/* as much as there is room for */n=Math.min(n,(wp_BOXMAX-wkLoad({...p.c,[k]:0}))*20-h);if(!(n>0))throw 'The box is full';const b={...p.c,[k]:h+n};p.c=b;v.bag[k]-=n;if(!v.bag[k])delete v.bag[k];v.touch(c);return{c,r:{...b}}},
  bget(v,ci,pi,k,n){const[c,p]=wp_find(v,ci,pi);if(p.k!='box'||!wp_has(p.c,k)||!Number.isInteger(n)||n<1||n>9999)throw 'Not allowed';if(!v.mate(c))throw 'It is locked';n=Math.min(n,p.c[k]);wp_get(v,{[k]:n});const b={...p.c};b[k]-=n;if(!b[k])delete b[k];p.c=b;v.touch(c);return{c,r:{...b}}},
  /* your bullets go into the gun */
  fill(v,ci,pi){const[c,p]=wp_find(v,ci,pi);if(p.k!='gun')throw 'Not allowed';wp_mine(v,c);const n=Math.min(100,wp_GUNMAX-p.s,Math.floor(v.ammo()));if(p.s>=wp_GUNMAX)throw 'The gun is full';if(n<1)throw 'No bullets. Go home and buy some.';v.ammo(-n);p.s+=n;v.touch(c);return{c,l:[p],r:n}},
  shot(v,ci,pi,n){const[c,p]=wp_find(v,ci,pi,60);if(p.k!='gun'||!Number.isInteger(n)||n<1)throw 'Not allowed';p.s=Math.max(0,p.s-Math.min(n,60));v.touch(c);return{c,l:p.s?[]:[p]}}
};
/* ops that use the bag, so the player's game must be open */
const wp_BAG=new Set(['put','up','fix','pick','bput','bget','fill']);
function wp_run(v,op,a){if(!wp_has(wp_OP,op)||!Array.isArray(a)||a.length>7||a.some(q=>typeof q=='number'?!Number.isFinite(q):typeof q!='string'||q.length>16))throw 'Not allowed';if(wp_BAG.has(op)){const r=WS.run;if(!r)throw 'You are not outside';v.bag=r.bag;v.store=bag;v.ammo=n=>n?S.ammo=Math.max(0,S.ammo+n):S.ammo}return wp_OP[op](v,...a)}
/* ---- damage. how: 'g' bullets, 'x' a blast, 'z' the dead. How much of it a wall feels, by material ---- */
const wp_FEEL={g:[.12,.05,.02],x:[1.2,.7,.4],z:[.35,.3,.25]};
function wp_hurt(v,c,p,d,how){p.h-=d*wp_FEEL[how][p.m]*(p.k=='bags'&&how=='g'?.3:1);if(p.h>.5){v.touch(c);return{c,l:[p]}}const B=[...c.l.values()].filter(q=>q.c),d_=wp_drop(c,[p]),r={};/* what was in the boxes that broke */for(const q of B)if(!c.l.has(q.i))for(const k in q.c)r[k]=(r[k]||0)+q.c[k];v.touch(c);return{c,d:d_,r:Object.keys(r).length?r:null}}
/* somebody broke a box: he takes what he can carry */
function wp_spill(L){const r=WS.run,g=[];if(!r)return g;for(const k in L){let n=L[k];const b={...r.bag};while(n>0){b[k]=(r.bag[k]||0)+n;if(wkLoad(b)<=wkSlots())break;n=n>20?n-20:0}if(n>0){r.bag[k]=(r.bag[k]||0)+n;g.push([k,n])}}return g}
/* seconds between two shots, for the most a gun can do */
const wp_RATE={pistol:.28,hunt:.8,smg:.17,shot:.75,ak:.13,carbine:.2,sniper:1.3,mg:.12,gl:1.1,flame:.12,rpg:1.6,mini:.09};
const wp_gun=(k,l)=>{const g=Object.hasOwn(GUN,k)?GUN[k]:GUN.pistol,d=g.d*(1+(Math.max(1,l|0)-1)*.25)*1.25;return{d,ps:d/(wp_RATE[k]||.3),sp:g.sp?1:0,R:k=='sniper'?240:120}};
/* ---- alone: the camps are kept in the saved game ---- */
wkSave('bld',()=>({v:1,n:1,l:[]}));
let wp_lo=null,wp_loB=null;
function wp_local(t){if(wp_loB!==WS.bld.l){wp_loB=WS.bld.l=Array.isArray(WS.bld.l)?WS.bld.l:[];wp_lo=new Map();for(const q of WS.bld.l)if(!(t-q.t>wp_OLD))wp_lo.set(q.i,{i:q.i,o:0,x:q.x,z:q.z,t:q.t,n:q.n,l:new Map(q.p.map(e=>[e[0],wp_open(e)]))});if(wp_lo.size<WS.bld.l.length)wp_keep()}return wp_lo}
function wp_keep(){for(const[i,c]of wp_lo)if(!c.l.size)wp_lo.delete(i);WS.bld.l=wp_loB=[...wp_lo.values()].map(c=>({i:c.i,x:c.x,z:c.z,t:c.t,n:c.n,p:[...c.l.values()].map(p=>wp_pack(p,1))}))}
const wp_env=e=>{const M=wp_local(e.t);return{t:e.t,x:e.x,z:e.z,me:0,camps:[...M.values()],mate:()=>true,count:()=>({n:[...M.values()].reduce((a,c)=>a+c.l.size,0),c:M.size}),add(c){c.i=WS.bld.n++;M.set(c.i,c);return c},touch(){wp_keep()}}};
Object.assign(WKACT,{build(e,op,js){if(SERVER)throw 'Not allowed';let a;try{a=JSON.parse(js)}catch{throw 'Not allowed'}return wp_run(wp_env(e),op,a)}});
WKSV.build={run:wp_run,hurt:wp_hurt,spill:wp_spill,gun:wp_gun,pack:wp_pack,open:wp_open,K:wp_K,BAG:wp_BAG,max:wp_max,OLD:wp_OLD,why:wp_why,house:wp_house,vol:wp_vol,cost:wp_cost};
