/* ---------- walking: growing stronger. Levels of you and of your car, experience, things to make, food and rest. The phone and the server run these lines ----------
   WS.l   levels {hp,run,str,pack,quiet,aim,vest,helm,aid}, xp: experience, pl: places you have seen, xb + xt: how much experience can still be earned right now
   WS.car levels eng, tank, arm, trunk, gun
   WS.sur t0: the trip it belongs to, f and r: the moment you were last full and last rested */
for(const[k,n,i,r,v,d]of[['band','Bandage','wband',0,10,'Stops the bleeding and heals a little.'],['rope','Rope','wrope',0,14,'Twisted from fiber. Holds things together.'],['meal','Packed meal','wmeal',0,10,'Fills you up on a long way.'],['bottle','Noise bottle','wbottle',0,12,'Throw it. The dead go to the noise.'],['wtorch','Wood torch','wtorch',0,15,'Put it down. The dead stay away from the fire.'],['lock','Door lock','lock',1,50,'Keeps strangers out of your door.'],['repair','Repair kit','wrepair',1,70,'Repairs half of your car.'],
  ['kbench','Workbench kit','wbench',1,90,'A workbench you can take with you.'],['kwall','Wall kit','wwall',0,50,'A wall that is quick to put up.'],['kdoor','Door kit','wdoor',1,58,'A door that is quick to put up.']])ITEM[k]={n,i,r,t:'mat',v,d};
/* everything that can be owned needs a place in the stores, or bringing it home would lose it */
for(const k in ITEM)if(!(k in bag)&&!(k in S))bag[k]=0;
wkSave('sur',()=>({t0:0,f:0,r:0}));
const WHMAX=10,wh_l=k=>Math.max(0,Math.min(WHMAX,(WHUP[k]?.c?WS.car[k]:WS.l[k])|0));
/* what can be raised. n name, i picture, p 1: costs a point, c 1: part of the car, m: price in coins of level 1,
   g: goods [which, how many for level 1, how many more for each level, from which level on], w: what it does, f: the number shown for a level */
const WHUP={
  hp:{n:'Health',i:'med',p:1,m:120,g:[['fiber',10,6],['food',30,20],['honey',1,.4,3]],w:'Health points',f:l=>100+l*20},
  run:{n:'Running',i:'boots',p:1,m:110,g:[['fiber',8,5],['cloth',1,.4,2],['rope',1,.5,4]],w:'Speed of running',f:l=>'+'+l*6+'%'},
  str:{n:'Strength',i:'hammer',p:1,m:110,g:[['stone',14,8],['wood',10,6],['steel',1,.4,4]],w:'Harder hits, 2 more bag places',f:l=>'+'+l*15+'%'},
  quiet:{n:'Quiet steps',i:'wsock',p:1,m:100,g:[['fiber',12,6],['cloth',1,.4,2]],w:'How far your steps are heard',f:l=>100-l*10+'%'},
  aim:{n:'Steady hands',i:'wtarget',p:1,m:130,g:[['wood',8,4],['ammo',40,30],['gear',1,.5,3]],w:'How much the gun shakes',f:l=>100-l*5+'%'},
  aid:{n:'First aid',i:'wband',p:1,m:120,g:[['band',2,1],['med',1,.4,2]],w:'Healing by medicine',f:l=>'+'+l*8+'%'},
  pack:{n:'Backpack',i:'wpack',m:150,g:[['fiber',12,6],['rope',1,.7],['cloth',1,.5,1]],w:'Places in the bag',f:l=>12+l*6+wh_l('str')*2},
  vest:{n:'Armor vest',i:'vest',m:180,g:[['fiber',10,4],['cloth',1,.5],['steel',1,.6,2]],w:'Damage you take',f:l=>'-'+(l*3.5).toFixed(1).replace('.0','')+'%'},
  helm:{n:'Helmet',i:'helmet',m:160,g:[['ore',3,2],['scrap',40,20],['steel',1,.5,3]],w:'Damage you take',f:l=>'-'+l*2+'%'},
  eng:{n:'Engine',i:'gear',c:1,m:220,g:[['ore',6,3],['scrap',60,40],['gear',1,.6,1]],w:'Top speed',f:l=>'+'+l*12+'%'},
  tank:{n:'Fuel tank',i:'fuel',c:1,m:160,g:[['ore',6,3],['scrap',50,30],['fuel',1,.3,1]],w:'How far you get with a full tank',f:l=>'+'+l*20+'%'},
  arm:{n:'Car armor',i:'steel',c:1,m:240,g:[['ore',10,5],['scrap',40,30],['steel',1,.8,1]],w:'What the car can take',f:l=>'+'+l*20+'%'},
  trunk:{n:'Trunk',i:'chest1',c:1,m:160,g:[['wood',20,10],['rope',1,.6],['scrap',30,20,2]],w:'Places in the trunk',f:l=>'+'+l*4},
  gun:{n:'Mounted gun',i:'g:mg',c:1,m:300,g:[['ore',8,4],['gear',1,.8],['steel',1,.6,2]],w:'Damage of the mounted gun',f:l=>'+'+l*30+'%'}
};
/* the price of the step from level l to l+1: [[what, how many]], coins first */
const wh_cost=(k,l)=>[['coins',Math.round(WHUP[k].m*1.45**l/10)*10],...WHUP[k].g.filter(g=>l>=(g[3]||0)).map(g=>[g[0],Math.round(g[1]+g[2]*(l-(g[3]||0)))])];
/* ---- experience. Every rank gives one point; the six skills need 60 points together */
const wh_need=n=>70+n*12;
function wh_rank(){let x=Math.max(0,+WS.l.xp||0),n=0;while(n<60&&x>=wh_need(n))x-=wh_need(n++);return{n,x:n<60?x:0,need:wh_need(Math.min(59,n))}}
const wh_points=()=>{let n=wh_rank().n;for(const k in WHUP)if(WHUP[k].p)n-=wh_l(k);return Math.max(0,n)};
/* not more than about 1400 in an hour, whatever a phone says */
function wh_xp(n,t){const l=WS.l,b=Math.min(600,(l.xb??600)+Math.max(0,t-(l.xt||t))/1000*.4),g=Math.max(0,Math.min(b,n));l.xb=r2(b-g);l.xt=t;l.xp=r2((+l.xp||0)+g);return g}
/* what a walk teaches: kills (harder ones more), boxes, air drops, goods brought home */
function wh_deed(n,a,run,k0,q,e){if(!run)return;
  if(n=='kill'){const d=run.k-k0;if(d>0&&Object.hasOwn(U,a[0]))wh_xp(d*(2+U[a[0]].c/6),e.t)}else if(n=='loot')wh_xp(8,e.t);else if(n=='drop'&&q)wh_xp(30,e.t);
  else if(n=='home'&&!WS.run&&Array.isArray(q)&&q.length){let v=0;for(const[k,m]of q)v+=(ITEM[k]?.v||(k=='coins'?1:0))*m;wh_xp(Math.min(60,v/20,Math.max(0,e.t-run.t0)/6e4*4),e.t)}}
/* the rules of a kill, a box or coming home belong to other files; here is only a look at what came out */
{const f=wkAct;wkAct=function(n,a,e){const r=WS.run,k0=r?r.k:0,q=f(n,a,e);wh_deed(n,a,r,k0,q,e);return q}}
/* ---- places: at home, or at your own workbench (WKSV.benchAt=(x,z)=>true when a workbench of yours or your clan stands there: the phone asks in wk_up.js, the server in wo_up.js) */
const wh_home=e=>!WS.run||Math.abs(e.x-wkHomeX())<8&&Math.abs(e.z-wkHomeZ())<8,wh_bench=e=>wh_home(e)||!!WKSV.benchAt?.(e.x,e.z);
/* what you can pay with here: the bag of the trip, and at home also the stores */
const wh_have=(k,e)=>(WS.run?.bag[k]||0)+(wh_home(e)?(k in bag?bag[k]:S[k])||0:0);
function wh_pay(L,e){for(const[k,n]of L)if(!(wh_have(k,e)>=n))throw k=='coins'?'Not enough coins':'You do not have enough of it';
  for(const[k,n]of L){const b=WS.run?.bag,m=Math.min(n,b?.[k]||0);if(m)(b[k]-=m)||delete b[k];if(n>m)k in bag?bag[k]-=n-m:S[k]-=n-m}}
/* ---- things to make. o: what comes out, g: what it takes, b 1: only at home or at a workbench, t: a tool (its level goes up), k 1: only when the structures use it */
const WHCR={
  band:{o:['band',1],g:[['fiber',6]]},rope:{o:['rope',1],g:[['fiber',8]]},meal:{o:['meal',1],g:[['food',15]]},ammo1:{o:['ammo',15],g:[['scrap',25]]},bottle:{o:['bottle',1],g:[['scrap',8],['stone',2]]},wtorch:{o:['wtorch',1],g:[['wood',3],['fiber',5]]},
  axe:{t:'ax',n:'Hatchet',i:'waxe',d:'Cuts trees faster.'},pick:{t:'pk',n:'Pickaxe',i:'wpick',d:'Breaks rock faster.'},
  med:{o:['med',1],b:1,g:[['band',3],['fiber',13]]},ammo:{o:['ammo',60],b:1,g:[['scrap',40],['ore',2]]},steel:{o:['steel',1],b:1,g:[['ore',20],['wood',10]]},molotov:{o:['molotov',1],b:1,g:[['bottle',1],['fuel',1],['cloth',1]]},lock:{o:['lock',1],b:1,g:[['ore',4],['scrap',20]]},repair:{o:['repair',1],b:1,g:[['scrap',40],['ore',2],['rope',1]]},
  kwall:{o:['kwall',1],b:1,k:1,g:[['wood',20],['rope',1]]},kdoor:{o:['kdoor',1],b:1,k:1,g:[['wood',16],['rope',1],['ore',2]]},kbench:{o:['kbench',1],b:1,k:1,g:[['wood',30],['stone',10],['rope',1]]}
};
/* hatchet and pickaxe: their levels are in WS.gat (the file about gathering). Level 1 is made anywhere */
const WHTOOL=4,wh_tl=k=>Math.max(0,(WS.gat?.[k])|0),wh_tcost=l=>l?[['wood',6+l*4],['stone',6+l*4],['rope',l],l>1?['steel',l*2-2]:['ore',8]]:[['wood',5],['stone',5],['fiber',5]];
/* which of the list is there now, and what it takes: [[what, how many]] */
const wh_can=k=>{const c=Object.hasOwn(WHCR,k)&&WHCR[k];return!!c&&(!c.t||Number.isFinite(WS.gat?.[c.t]))&&(!c.k||!!WKSV.kits?.includes(k))},wh_cg=k=>WHCR[k].t?wh_tcost(wh_tl(WHCR[k].t)):WHCR[k].g,wh_cb=k=>WHCR[k].t?wh_tl(WHCR[k].t)>0:!!WHCR[k].b;
/* ---- food and rest: only counted from two moments, so nothing has to be sent. Both are full at the start of a trip. 1 = full, 0 = empty */
const WHFOOD=40*6e4,WHREST=55*6e4,WHEAT={meal:[1,.65,0],food:[10,.22,0],walnut:[1,.12,0],pom:[1,.15,.05],honey:[1,.2,.05],tea:[1,.04,.35]},WHHEAL={med:50,band:18},wh_heal=k=>Math.round(WHHEAL[k]*(1+wh_l('aid')*.08));
function wh_sur(t){const r=WS.run,s=WS.sur;if(!r)return{f:1,r:1};const o=s.t0==r.t0,k=(m,q)=>Math.max(0,Math.min(1,1-(t-m)/q));return{f:k(o?s.f:r.t0,WHFOOD),r:k(o?s.r:r.t0,WHREST)}}
const wh_eat=(t,f,r)=>{const o=wh_sur(t);Object.assign(WS.sur,{t0:WS.run.t0,f:Math.round(t-(1-Math.min(1,o.f+f))*WHFOOD),r:Math.round(t-(1-Math.min(1,o.r+r))*WHREST)})};
Object.assign(WKACT,{
  /* one level more. k 'seen': the town where you are now is new to you */
  up(e,k){if(k=='seen'){const t=WS.run&&wkTownAt(e.x,e.z),L=Array.isArray(WS.l.pl)?WS.l.pl:WS.l.pl=[];if(!t)return 0;const c=(wkSeed(t.n)>>>0).toString(36).slice(-4);if(L.includes(c)||L.length>400)return 0;L.push(c);wh_xp([0,20,30,50][t.s]||20,e.t);return 1}
    if(!Object.hasOwn(WHUP,k))throw 'Not allowed';if(!wh_home(e))throw 'Only in your own base';const o=WHUP[k],l=wh_l(k);if(l>=WHMAX)throw 'Top level';if(o.p&&!wh_points())throw 'You need a point. Go out and gain experience.';wh_pay(wh_cost(k,l),e);(o.c?WS.car:WS.l)[k]=l+1;return l+1},
  craft(e,k){if(!wh_can(k))throw 'Not allowed';const c=WHCR[k],g=wh_cg(k),run=WS.run;if(wh_cb(k)&&!wh_bench(e))throw 'Only in your base or at your workbench';
    if(c.t){const l=wh_tl(c.t);if(l>=WHTOOL)throw 'Top level';wh_pay(g,e);return WS.gat[c.t]=l+1}
    const[o,n]=c.o,room=()=>{const b={...run.bag};for(const[q,m]of g)b[q]=Math.max(0,(b[q]||0)-m);b[o]=(b[o]||0)+n;return wkLoad(b)<=Math.max(wkSlots(),wkLoad(run.bag))};
    /* bullets go straight to your guns. Other things go into the bag of the trip; what has no room there goes into the stores when you are at home */
    if(o=='ammo'){if(S.ammo>=S.maxAmmo)throw 'Your bullet store is full';wh_pay(g,e);give(o,n);return n}
    const inBag=run&&room();if(run&&!inBag&&!wh_home(e))throw 'Your bag is full';wh_pay(g,e);if(inBag)run.bag[o]=(run.bag[o]||0)+n;else give(o,n);return n},
  /* use something: medicine, food, a torch, a bottle, a repair kit. 'wake': you come back to a trip that waited for you */
  use(e,k){const r=WS.run;if(!r)throw 'You are not outside';if(k=='wake'){Object.assign(WS.sur,{t0:r.t0,f:e.t,r:e.t});return 1}
    const E=Object.hasOwn(WHEAT,k)&&WHEAT[k],H=Object.hasOwn(WHHEAL,k),n=E?E[0]:1;if(!E&&!H&&!['wtorch','bottle','repair'].includes(k))throw 'You do not have that';
    const b=r.bag[k]>=n?r.bag:H||wh_home(e)?k in bag?bag:S:null;if(!(b?.[k]>=n))throw 'You do not have that';
    if(k=='repair'){const c=Array.isArray(r.car)?[r.car[0],r.car[1]]:(WKSV.car?.home?.()||[wkHomeX()+4,wkHomeZ()+12.5]);if(!(WS.car.hp>0)&&!wh_home(e))throw 'It is burnt out. Repair it in your base.';if(Math.hypot(c[0]-e.x,c[1]-e.z)>7)throw 'Go to your car first';if(!(WS.car.hp<1))throw 'Your car is fine';WS.car.hp=Math.min(1,r2((+WS.car.hp||0)+.5))}
    if(E)wh_eat(e.t,E[1],E[2]);(b[k]-=n)||b!=r.bag||delete b[k];if(H){const h=wh_heal(k);r.hp=Math.min(wkMaxHp(),r.hp+h);return h}return 1}
});
/* for the other parts, on the phone and on the server: how much armor takes away (0 to .55), how hard you hit by hand, food and rest */
const wh_arm=()=>wh_l('vest')*.035+wh_l('helm')*.02,wh_hand=()=>1+wh_l('str')*.15;
Object.assign(WKSV,{armor:wh_arm,hand:wh_hand,sur:wh_sur,xp:wh_xp,rank:wh_rank,points:wh_points,ups:WHUP,crafts:WHCR,upCost:wh_cost});
