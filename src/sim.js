/* real minutes of daylight, and as many of night. The game clock itself always runs 0 to 24, with night from 12 */
const DAYMIN=15;
/* ---------- world: bases, units, fights, camera, day and night ---------- */
const N=30,CEN=15;
const B={ // name, cost, hp, what it does
  hq:{n:'Shelter hall',cost:900,hp:1600,d:'Heart of your base. Its level caps every other building.',max:1},
  fire:{n:'Newroz fire',cost:400,hp:700,d:'Zombies fear fire. Burns slow every zombie nearby.',max:1},
  tower:{n:'Guard tower',cost:350,hp:620,r:7.5,dmg:26,rate:.75,d:'A rifle guard who shoots far.',use:1},
  turret:{n:'Machine gun nest',cost:650,hp:560,r:6,dmg:9,rate:.16,d:'Shreds crowds and eats bullets.',use:1},
  cannon:{n:'Heavy cannon',cost:1100,hp:900,r:7.5,dmg:170,rate:2.2,sp:1.1,k:'big',am:3,d:'One shell stops an Iron Dead.',use:1},
  mortar:{n:'Mortar pit',cost:1300,hp:620,r:11,min:3,dmg:110,rate:3.2,sp:1.9,k:'big',am:4,d:'Drops shells on crowds far away.',use:1},
  flamer:{n:'Flame tower',cost:950,hp:760,r:3.8,dmg:13,rate:.13,sp:.8,k:'flame',am:.3,d:'Burns everything close to the wall.',use:1},
  rocketb:{n:'Rocket battery',cost:2400,hp:680,r:10,dmg:80,rate:.28,burst:6,wait:6,sp:1.4,k:'rocket',am:2,d:'Six rockets in one salvo.',use:1},
  house:{n:'Stone house',cost:220,hp:420,d:'Room for 6 more people.',out:'people'},
  farm:{n:'Farm',cost:180,hp:300,d:'Grows food for your people.',out:'food'},
  workshop:{n:'Workshop',cost:420,hp:520,d:'Turns ruins into scrap for walls.',out:'scrap'},
  ammo:{n:'Bullet press',cost:480,hp:460,d:'Presses new bullets all day.',out:'ammo'},
  clinic:{n:'Clinic',cost:380,hp:420,d:'Saves half of your fallen guards each night.'},
  stall:{n:'Bazaar stall',cost:300,hp:380,d:'Earns coins and opens the player market.',out:'coins'},
  store:{n:'Storage silos',cost:260,hp:520,d:'Halves the coins you lose if your hall falls.'},
  gen:{n:'Power station',cost:360,hp:360,d:'Machine guns fire far slower without it.'},
  radio:{n:'Radio tower',cost:450,hp:320,d:'Calls survivors to your shelter.'},
  wall:{n:'Wall',cost:40,hp:340,d:'Slows zombies while your guards shoot.'},gate:{n:'Gate',cost:60,hp:420,d:'The way in and out.'},nest:{n:'Zombie nest',cost:0,hp:1500,d:'Burn it down and the horde dies.'},post:{n:'Outpost',cost:0,hp:2600,d:'Your camp on the road.'},barr:{n:'Barricade',cost:0,hp:420,d:'Holds the dead in front of your guns.'}};
const U={walker:{hp:60,sp:.62,dmg:14,rate:1,c:6},runner:{hp:42,sp:1.5,dmg:10,rate:.7,c:8},crawler:{hp:38,sp:.95,dmg:12,rate:.9,c:7},spitter:{hp:70,sp:.6,dmg:16,rate:1.6,rg:3.6,c:14},screamer:{hp:80,sp:.7,dmg:8,rate:1,c:16},digger:{hp:110,sp:.6,dmg:20,rate:1,c:18},armored:{hp:260,sp:.45,dmg:26,rate:1.2,c:30},brute:{hp:420,sp:.42,dmg:60,rate:1.5,c:45},giant:{hp:2200,sp:.34,dmg:150,rate:1.7,c:400},
  rifle:{hp:120,sp:1.15,dmg:20,rate:.6,rg:3.6},breaker:{hp:200,sp:1,dmg:130,rate:1.9,rg:2.4,sp2:.9,s:'rocket'},sniper:{hp:80,sp:.95,dmg:75,rate:1.7,rg:6.5},
  shotgun:{hp:190,sp:1.15,dmg:58,rate:1.1,rg:2.1,sp2:.7},gunner:{hp:160,sp:.8,dmg:12,rate:.15,rg:4.6},medic:{hp:130,sp:1.15,dmg:10,rate:.8,rg:3,heal:16},torch:{hp:210,sp:1,dmg:15,rate:.16,rg:2.1,sp2:.7,s:'flame'},grenadier:{hp:140,sp:1,dmg:70,rate:1.9,rg:4.8,sp2:1.4,s:'big'},
  technical:{hp:700,sp:1.7,dmg:19,rate:.14,rg:5,m:1},armor:{hp:1700,sp:1.1,dmg:36,rate:.28,rg:4.8,m:1},tank:{hp:3200,sp:.75,dmg:340,rate:2.3,rg:6.5,sp2:1.5,s:'big',m:1},launcher:{hp:620,sp:.85,dmg:115,rate:.32,burst:8,wait:6,rg:9.5,sp2:1.5,s:'rocket',m:1},drone:{hp:190,sp:2.3,dmg:95,rate:1.5,rg:3.4,sp2:1.1,s:'big',m:1,fly:1}};
const MEN=['rifle','shotgun','gunner','sniper','breaker','grenadier','torch','medic'],CARS=['technical','drone','armor','launcher','tank'];
const TEAM={rifle:['Rifle fighter','Steady all-round shooter.',90],shotgun:['Shotgunner','Deadly up close. Hits several at once.',130],gunner:['Machine gunner','Slow, but never stops shooting.',210],sniper:['Sniper','Hits from very far, but fragile.',260],breaker:['Wall breaker','Carries rockets. Blows holes in walls.',220],grenadier:['Grenadier','Lobs grenades over the wall.',240],torch:['Flame fighter','Burns crowds at close range.',280],medic:['Medic','Heals everyone nearby.',200],
  technical:['Gun truck','Fast pickup with a heavy machine gun.',1800],drone:['Attack drone','Flies over walls and drops bombs.',2600],armor:['Armored carrier','Thick steel and an autocannon.',4200],launcher:['Rocket truck','Eight rockets from very far away.',7200],tank:['Battle tank','Crushes walls, bases and Brutes.',9500]};
const SIZE={hq:4,fire:2,tower:2,turret:2,cannon:2,mortar:2,flamer:2,rocketb:2,house:2,farm:3,workshop:3,ammo:2,clinic:2,stall:3,store:2,gen:2,radio:2,wall:1,gate:1,nest:3,castle:6,post:3,barr:1};
const Z={walker:{n:'Walker',s:1},runner:{n:'Runner',s:.95},crawler:{n:'Crawler',s:.95},spitter:{n:'Spitter',s:1.1},screamer:{n:'Screamer',s:1.08},digger:{n:'Digger',s:1.05},brute:{n:'Brute',s:1.7},armored:{n:'Iron Dead',s:1.25},giant:{n:'Zuhak',s:2.9},
  hound:{n:'Ghoul Hound',s:1.05},bomber:{n:'Bloater',s:1.2},burner:{n:'Ember Dead',s:1.05},frost:{n:'Frost Dead',s:1.12},shield:{n:'Shield Dead',s:1.15},leaper:{n:'Leaper',s:1.1},caller:{n:'Bone Caller',s:1.25},ogre:{n:'Snow Ogre',s:2.2},crusher:{n:'Stone Crusher',s:2.2},brood:{n:'Brood Queen',s:2.3}};
/* sum: raises helpers [kind, seconds]. cl: one blow hits everyone this close */
Object.assign(U,{hound:{hp:46,sp:1.9,dmg:12,rate:.6,c:9},bomber:{hp:190,sp:.55,dmg:20,rate:1,c:22},burner:{hp:130,sp:.95,dmg:18,rate:.7,c:20},frost:{hp:170,sp:.6,dmg:18,rate:1,c:22},shield:{hp:210,sp:.5,dmg:18,rate:1.1,c:26},leaper:{hp:95,sp:1.25,dmg:20,rate:.8,c:20},caller:{hp:240,sp:.5,dmg:14,rate:1.8,rg:4,c:60,sum:['walker',6]},
  ogre:{hp:2700,sp:.42,dmg:110,rate:1.7,c:600,cl:1.7},crusher:{hp:2600,sp:.42,dmg:130,rate:1.8,c:600,cl:1.6},brood:{hp:2300,sp:.5,dmg:90,rate:1.3,c:600,sum:['hound',5.5]},none:{hp:60,sp:.62,dmg:0,rate:9},
  kawan:{hp:950,sp:1.15,dmg:95,rate:1.05,cl:1.3},rojda:{hp:420,sp:1.05,dmg:135,rate:1.3,rg:7.5},siyar:{hp:760,sp:1.9,dmg:34,rate:.34,rg:3.8},zerin:{hp:520,sp:1.2,dmg:20,rate:.5,rg:3.4,heal:32},baz:{hp:520,sp:1,dmg:120,rate:1.7,rg:5.6,sp2:1.5,s:'rocket'},shilan:{hp:600,sp:.95,dmg:18,rate:.13,rg:4.8},hemin:{hp:680,sp:1.05,dmg:72,rate:.9,rg:2.6,sp2:.9},nazdar:{hp:580,sp:2,dmg:15,rate:.16,rg:3.6},
  eagle:{hp:900,sp:3,dmg:105,rate:1.5,rg:.8,sp2:0,m:1,fly:1,cl:.9}});
/* the newest dead. Always add at the end: online battles send a kind as its place in this list */
Object.assign(U,{soldier:{hp:190,sp:.8,dmg:22,rate:.9,c:28},fireman:{hp:240,sp:.6,dmg:24,rate:1.1,c:28},blaze:{hp:100,sp:1.6,dmg:16,rate:.6,c:16},climber:{hp:110,sp:1.05,dmg:18,rate:.8,c:22},stalker:{hp:95,sp:1.3,dmg:30,rate:.9,c:26},drowned:{hp:320,sp:.45,dmg:26,rate:1.4,c:30,regen:7},crows:{hp:44,sp:2,dmg:7,rate:.5,c:9,fly:1},titan:{hp:1500,sp:.36,dmg:105,rate:1.7,c:180,cl:1.3}});
Object.assign(Z,{soldier:{n:'Dead Soldier',s:1.08},fireman:{n:'Fire Chief',s:1.14},blaze:{n:'Burning Runner',s:1},climber:{n:'Wall Climber',s:1.02},stalker:{n:'Night Stalker',s:1.1},drowned:{n:'Drowned Dead',s:1.22},crows:{n:'Crow Swarm',s:1.1},titan:{n:'Iron Giant',s:2.15}});
/* what every kind is like. For the walk: sight = how far it sees by day, in world units. hear = how well it hears (1 is normal). brave = 0 to 1, 1 never turns back.
   opens = can open a closed door. breaks = how hard it hits doors and walls (0 never tries). day, night = how often it is met outside (0 never).
   For every fight: bul = what is left of a bullet's damage, hot = fire hardly hurts it and it does not fear fire, wet = flames do half, hide = guns see it later (2 = at half the way), climb = goes over walls */
for(const[k,sight,hear,brave,opens,breaks,day,night,x]of[['walker',24,1,.8,0,1,6,5],['runner',30,1.1,.7,1,.7,2,4],['crawler',14,1.3,.9,0,.3,2,2],['spitter',26,.9,.6,0,.6,.4,1],['screamer',34,1.4,.3,1,.3,.2,1],['digger',16,1.6,.9,0,1.6,.3,.6],['brute',24,.8,1,0,4,.1,.3],['armored',20,.7,1,0,1.8,.2,.5],['giant',60,1,1,0,9,0,0],['hound',36,1.7,.5,0,.2,1,2],['bomber',18,.8,1,0,1,.5,1],['burner',24,.8,1,0,1.2,.1,.5,{hot:1}],['frost',22,.9,.9,0,1,.1,.4],['shield',22,.9,1,1,1.4,.2,.4,{bul:.4}],['leaper',32,1.4,.6,1,.5,.1,.8,{climb:1}],['caller',28,1.2,.2,1,.4,0,.15],['ogre',30,1,1,0,6,0,0],['crusher',30,1,1,0,8,0,0],['brood',34,1.6,1,0,3,0,0],
  ['soldier',30,1.2,1,1,1.3,.7,1,{bul:.6}],['fireman',22,.9,1,1,2.4,.4,.6,{hot:1}],['blaze',26,.7,1,0,.8,.1,.5,{hot:1}],['climber',30,1.3,.7,1,.6,.1,.9,{climb:1}],['stalker',38,1.9,.4,1,.4,0,1.1,{hide:1.8,quiet:1}],['drowned',14,.8,1,0,1.5,.3,.5,{wet:1}],['crows',44,1.2,.2,0,0,.5,.2,{air:1}],['titan',26,.7,1,0,7,0,.06,{bul:.5}]])Object.assign(Z[k],{sight,hear,brave,opens,breaks,day,night},x);
function rng(s){return()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
/* crowds: every unit goes into a square of half a tile, and only looks at its own square and four neighbours. Same push as comparing all with all, without the cost */
const wj_G=new Int16Array(16384).fill(-1);let wj_N=new Int16Array(256);
function wj_apart(L,dt){const n=L.length;if(n>wj_N.length)wj_N=new Int16Array(n*2);const C=u=>(Math.floor(u.x*2)&127)*128+(Math.floor(u.y*2)&127),push=(a,b)=>{const dx=a.x-b.x,dy=a.y-b.y,q=dx*dx+dy*dy;if(q<.14&&q>1e-5){const p=.4*dt/Math.sqrt(q);a.x+=dx*p;a.y+=dy*p;b.x-=dx*p;b.y-=dy*p}};
  for(let i=0;i<n;i++){const c=L[i].wjc=C(L[i]);wj_N[i]=wj_G[c];wj_G[c]=i}
  for(let i=0;i<n;i++){const a=L[i],X=a.wjc>>7,Y=a.wjc&127;for(let j=wj_N[i];j>=0;j=wj_N[j])push(a,L[j]);for(let s=0;s<4;s++){const c=((X+(s<3?1:0)&127)<<7)+(Y+(s<3?s-1:1)&127);for(let j=wj_G[c];j>=0;j=wj_N[j])push(a,L[j])}}
  for(let i=0;i<n;i++)wj_G[L[i].wjc]=-1}
const world=(mode,bt)=>({mode,bt,b:[],u:[],fx:[],shots:[],grid:{}});
const key=(x,y)=>x+','+y;
function put(w,k,x,y,l=1,hp){const s=SIZE[k],b={k,x,y,s,l,bank:0,cool:0,id:Math.random()};b.max=B[k].hp*(1+(l-1)*.35);b.hp=b.max*(hp??1);w.b.push(b);for(let i=0;i<s;i++)for(let j=0;j<s;j++)w.grid[key(x+i,y+j)]=b;return b}
const free=(w,k,x,y)=>{const s=SIZE[k];for(let i=0;i<s;i++)for(let j=0;j<s;j++)if(w.grid[key(x+i,y+j)]||x+i<3||y+j<3||x+i>N-4||y+j>N-4)return false;return true};
function ring(w,a,z,l,gates){for(let i=a;i<=z;i++)[[i,a],[i,z],[a,i],[z,i]].forEach(([x,y])=>{if(!w.grid[key(x,y)])put(w,gates.includes(key(x,y))?'gate':'wall',x,y,l)})}
function homeBase(){const w=world('home','h');put(w,'hq',13,12,3);put(w,'fire',14,17,1);
  put(w,'house',9,9,1);put(w,'house',11,9,2);put(w,'farm',9,16,2);put(w,'workshop',18,9,2);put(w,'stall',18,17,2);put(w,'tower',9,12,2);put(w,'tower',19,13,2);put(w,'tower',14,9,3);put(w,'turret',14,20,1);
  put(w,'ammo',9,19,1);put(w,'clinic',12,20,1);put(w,'gen',17,20,1);put(w,'radio',11,13,1);put(w,'store',17,14,2);put(w,'cannon',16,9,1);put(w,'mortar',12,17,1);put(w,'flamer',20,20,1);ring(w,8,22,2,['15,22','16,22','22,15','22,16']);
  for(let i=17;i<20;i++)w.grid['22,'+i].hp*=.35;for(let i=10;i<12;i++)w.grid[i+',22'].hp*=.3;return w}
function enemyBase(l,seed){const w=world('raid','e'),r=rng(seed);put(w,'hq',13,13,Math.min(6,l));const S=['stall','workshop','farm','store','house','house','ammo','gen','clinic','radio'],D=['tower','tower','turret','cannon','mortar','flamer','rocketb'].slice(0,2+l*.8|0);
  [...D,...S].forEach(k=>{for(let t=0;t<80;t++){const x=9+(r()*12|0),y=9+(r()*12|0),s=SIZE[k];if(x+s>22||y+s>22)continue;if(free(w,k,x,y)){put(w,k,x,y,Math.max(1,Math.min(6,l-1+(r()*2|0))));break}}});ring(w,8,22,Math.min(7,l),['15,22','16,22']);return w}
function nestBase(l,seed){const w=world('raid','e'),r=rng(seed);w.nest=1;put(w,'nest',13,13,l);if(l>2)put(w,'nest',9,17,1);if(l>4)put(w,'nest',18,10,2);const T=['walker','walker','runner','crawler','spitter','screamer','digger','armored','brute'];
  for(let i=0;i<10+l*4;i++){const a=r()*6.28,d=2.5+r()*5;spawn(w,T[Math.min(8,r()*(3+l)|0)],15+Math.cos(a)*d,15+Math.sin(a)*d,'e',l)}return w}
function spawn(w,k,x,y,team,l=1){const m=1+(l-1)*.13,d=U[k];const u={k,x,y,team,l,hp:d.hp*m,max:d.hp*m,dmg:d.dmg*m,cool:Math.random(),t:Math.random()*9,dir:1,hit:0,flash:0,look:0};w.u.push(u);return u}
const isZ=k=>k in Z;
let W,HOME;
const S={day:23,clock:4,speed:8,coins:14200,food:860,scrap:1350,ammo:900,maxAmmo:3000,power:1240,lvl:7,name:'MrKanhan',city:'erbil',town:'Shaqlawa',
  jobs:{guard:5,farm:3,scrap:2,press:2,build:2},idle:2,cap:24,heroes:0,army:{rifle:10,shotgun:4,gunner:2,sniper:2,breaker:3,grenadier:2,torch:2,medic:1,technical:1,drone:1,armor:0,launcher:0,tank:1},def:{technical:1},weapon:'ak',spawned:0,kills:0,earn:0,lost:0,season:23};
const people=()=>Object.values(S.jobs).reduce((a,b)=>a+b,0)+S.idle;
const isNight=()=>S.clock>=12;
const dark=()=>{const c=S.clock;return c<.7?1-c/.7:c<11?0:c<12?(c-11):1};
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const mid=b=>({x:b.x+b.s/2,y:b.y+b.s/2});
const say=(w,x,y,t,c='#fff')=>w.fx.push({k:'txt',x,y,t,c,a:1.1});
function hurtB(w,b,d){if(b.hp<=0)return;b.hp-=d*(w.mode=='home'?1-.06*lab('wall'):1);b.sh=.15;snd('wall',b.s>1?.8:1,0,mid(b));if(b.hp<=0){b.hp=0;const m=mid(b);snd('boom',1,0,m);w.fx.push({k:'boom',x:m.x,y:m.y,a:.6,s:b.s});if(w.onDown)w.onDown(b)}}
function blast(w,u){const m=u.mm||1;w.fx.push({k:'boom',x:u.x,y:u.y,a:.4,s:1.3,g:1});snd('boom',.7,0,u);for(const o of w.u)if(o!==u&&o.hp>0&&o.team!=u.team&&dist(o,u)<1.9)hurtU(w,o,60*m);if(u.team!=w.bt)for(const b of w.b)if(b.hp>0&&dist(mid(b),u)<1.6+b.s/2)hurtB(w,b,100*m)}
function hurtU(w,u,d,mine){if(u.hp<=0)return;u.hp-=d*(u.arm||1)*(w.mode=='walk'&&Z[u.k]?.bul||1);u.hit=.1;if(u.hp<=0){if(u.k=='bomber')blast(w,u);if(u.k=='drowned')for(const o of w.u)if(o.team!=u.team&&o.hp>0&&dist(o,u)<1.7)o.slow=3;if(isZ(u.k))snd('die',1,0,u);w.fx.push({k:'die',x:u.x,y:u.y,a:1.6,m:1.6,z:isZ(u.k),u});if(w.onKill)w.onKill(u,mine)}}
function fire1(w,x,y,z,u,d,k,sp,tm,me){w.shots.push({x,y,z,u,d,k:k||'b',sp,tm,me,a:0,L:Math.hypot((u.s?mid(u).x:u.x)-x,(u.s?mid(u).y:u.y)-y),tx:u.s?mid(u).x:u.x,ty:u.s?mid(u).y:u.y})}
/* how much of a shot gets through */
const wj_soak=(k,s)=>{const z=Z[k];return!z?1:s=='b'?z.bul||1:s=='flame'?z.hot?.2:z.wet?.5:1:1};
function land(w,s){const c={x:s.tx,y:s.ty};if(s.k=='big'||s.k=='rocket'){w.fx.push({k:'boom',x:c.x,y:c.y,a:.4,s:s.sp||1});snd('boom',.8,0,c)}else if(s.k=='flame')w.fx.push({k:'burn',x:c.x,y:c.y,a:.3});
  if(s.u.hp>0)s.u.s?hurtB(w,s.u,s.d):hurtU(w,s.u,s.d*wj_soak(s.u.k,s.k),s.me);if(s.fire)(w.zones??=[]).push({x:c.x,y:c.y,r:1.9,t:5,d:s.fire,k:'fire'});if(s.sp){for(const o of w.u)if(o!==s.u&&o.team!=s.tm&&o.hp>0&&dist(o,c)<s.sp)hurtU(w,o,s.d*.6,s.me);if(s.tm!=w.bt&&s.k!='flame')for(const b of w.b)if(b!==s.u&&b.hp>0&&dist(mid(b),c)<s.sp+b.s/2-.3)hurtB(w,b,s.d*.4)}}
/* villagers stroll between free tiles by day */
function wander(w,u,dt){u.wt=(u.wt??Math.random()*4)-dt;if(u.wt>0)return;u.wt=1+Math.random()*5;const x=9+Math.random()*13,y=9+Math.random()*13;for(let i=0;i<=20;i++){const q=w.grid[key(Math.floor(lerp(u.x,x,i/20)),Math.floor(lerp(u.y,y,i/20)))];if(q&&q.k!='farm')return}u.post={x,y}}
function step(w,dt){
  if(w.q){const L=w.q;w.q=[];for(const j of L)(j.t-=dt)<=0?j.f():w.q.push(j)}
  if(w.zones)for(const z of w.zones){z.t-=dt;z.c=(z.c||0)-dt;if(z.c<=0){z.c=.25;for(const u of w.u)if(u.hp>0&&isZ(u.k)&&dist(u,z)<z.r){if(z.k=='fire')hurtU(w,u,z.d*wj_soak(u.k,'flame'),1);else u.slow=.6}}}if(w.zones)w.zones=w.zones.filter(z=>z.t>0);
  const fire=w.b.find(b=>b.k=='fire'&&b.hp>0),fm=fire&&mid(fire),scr=w.u.filter(o=>o.k=='screamer'&&o.hp>0);
  for(const b of w.b){if(b.sh>0)b.sh-=dt;const d=B[b.k];if(b.up>0){b.up-=dt;if((b.up*2|0)!=((b.up+dt)*2|0))snd('hammer',.8);if(b.up<=0){snd('done');b.up=0;b.l++;b.max=d.hp*(1+(b.l-1)*.35);b.hp=b.max;const m=mid(b);say(w,m.x,m.y,'Level '+b.l,'#ffe27a');if(w.onUp)w.onUp(b)}continue}
    if(!d.r||b.hp<=0)continue;b.cool-=dt;const m=mid(b);if(b.cool>0)continue;let best,bd=d.r;for(const u of w.u)if(u.team!=w.bt&&u.hp>0){const q=dist(u,m)*(Z[u.k]?.hide||1);if(q<bd&&q>(d.min||0)){bd=q;best=u}}
    if(best){if(w.mode=='home'){if(S.ammo<1){b.dry=1;b.cool=1;continue}S.ammo=Math.max(0,S.ammo-(d.am||1))}b.dry=0;b.fa=Math.atan2(best.x-m.x,best.y-m.y);
      b.cool=d.rate*(b.k=='turret'&&w.mode=='home'&&!w.b.some(o=>o.k=='gen'&&o.hp>0)?2.5:1);if(d.burst){b.n=(b.n||0)+1;if(b.n%d.burst==0)b.cool=d.wait}b.fl=.09;snd(d.k=='flame'?'flame':d.k=='rocket'?'rocket':d.k=='big'?'cannon':b.k=='turret'?'mg':'rifle');
      fire1(w,m.x,m.y,{tower:2.4+b.l*.16,turret:1,cannon:.95,mortar:.8,flamer:1.9,rocketb:1.3}[b.k]||1,best,d.dmg*(1+(b.l-1)*.3)*(w.bt=='h'?1+.06*lab('scope'):1),d.k,d.sp,w.bt)}}
  for(const u of w.u){if(u.hp<=0)continue;const d=U[u.k];u.hit-=dt;u.flash-=dt;u.atk=Math.max(0,(u.atk||0)-dt*4);u.cool-=dt;u.look-=dt;if(u.slow>0)u.slow-=dt;if(u.fast>0)u.fast-=dt;if(u.rage>0)u.rage-=dt;if(d.regen&&u.hit<-2&&u.hp<u.max)u.hp=Math.min(u.max,u.hp+d.regen*dt*(u.nf||1));if(u.k=='blaze'&&w.mode!='walk'){hurtU(w,u,u.max*.028*dt);if(u.hp<=0)continue;u.hit=Math.min(u.hit,0)}if(u.hr)u.sk=Math.min(1,(u.sk||0)+dt/16);
    if(d.sum&&(u.sm=(u.sm??2.5)-dt)<=0){u.sm=d.sum[1];if(w.u.length<(LOWQ?85:130)&&(u.sc=(u.sc||0)+2)<=(u.k=='brood'?18:6)){for(let i=0;i<2;i++){const o=spawn(w,d.sum[0],u.x+(Math.random()-.5)*2,u.y+(Math.random()-.5)*2,u.team,u.l);if(u.mm){const q=1+(u.mm-1)*.4;o.mm=q;o.hp=o.max=o.hp*q;o.dmg*=1+(q-1)*.75}if(u.nf){o.nf=u.nf;o.hp=o.max=o.hp*u.nf;o.dmg*=u.nd}w.fx.push({k:'ring',x:o.x,y:o.y,a:.5,m:.5,R:1,c:'#9dff4a'})}}}
    if(u.look<=0||!u.tg||u.tg.hp<=0){u.look=.5;u.tg=null;let bd=d.rg?d.rg+2.5:w.mode=='raid'?5:2.2;if(w.mode=='road'&&u.team==w.bt)bd=(d.rg||0)+4.5;if(u.k=='eagle')bd=14;for(const o of w.u)if(o.team!=u.team&&o.hp>0){const q=dist(o,u);if(q<bd){bd=q;u.tg=o}}
      if(!u.tg&&u.team!=w.bt){bd=99;for(const b of w.b)if(b.hp>0&&b.k!='wall'&&b.k!='gate'&&b.k!='barr'){const q=dist(mid(b),u)-(w.mode=='home'&&b.k=='hq'?0:0);if(q<bd){bd=q;u.tg=b}}}}
    let sp=d.sp*(u.slow>0?.45:1)*(u.fast>0?1.6:1);if(isZ(u.k)){if(fm&&dist(fm,u)<4.5&&u.k!='giant'&&!Z[u.k].hot)sp*=.5;if(scr.length&&u.k!='screamer'&&scr.some(o=>o.hp>0&&dist(o,u)<3))sp*=1.5;if(u.cw>0){u.cw-=dt;sp*=.4}}
    let g=u.tg;if(!g){if(u.k=='eagle'){u.oa=(u.oa??Math.random()*6)+dt*.62;const p=u.post||{x:15,y:15},R=u.or||4.5;g={x:p.x+Math.cos(u.oa)*R,y:p.y+Math.sin(u.oa)*R}}else if(u.post&&dist(u,u.post)>.3)g=u.post;else{u.mv=0;if(u.wk)wander(w,u,dt);continue}}
    const c=g.s?mid(g):g,D=Math.hypot(c.x-u.x,c.y-u.y),rg=(d.rg||.65)+(g.s?g.s/2:0);const real=g===u.tg;
    const fa=Math.atan2(c.x-u.x,c.y-u.y);let da=fa-(u.fa??fa);da=Math.atan2(Math.sin(da),Math.cos(da));u.fa=(u.fa??fa)+da*Math.min(1,dt*9);
    const hit=o=>{u.mv=0;if(u.cool>0)return;u.cool=d.rate/(u.rage>0?2.8:1);if(d.burst){u.n=(u.n||0)+1;if(u.n%d.burst==0)u.cool=d.wait}u.flash=.12;u.atk=1;const wall=o.k=='wall'||o.k=='gate'||o.k=='barr',D2=u.dmg*(wall&&(u.k=='breaker'||u.k=='tank')?2.5:1);
      if(!d.rg||u.k=='eagle'){if(u.k=='burner'||u.k=='blaze')w.fx.push({k:'burn',x:c.x,y:c.y,a:.3});if(u.k=='kawan')snd('hammer',.9);if(d.cl){w.fx.push({k:'ring',x:c.x,y:c.y,a:.35,m:.35,R:d.cl,c:isZ(u.k)?'#ff7a4a':'#ffe27a'});for(const q of w.u)if(q!==o&&q.hp>0&&q.team!=u.team&&dist(q,c)<d.cl){hurtU(w,q,u.dmg*.6);if(u.k=='ogre')q.slow=2.5}}if(!o.s&&(u.k=='frost'||u.k=='ogre'))o.slow=2.5;return o.s?hurtB(w,o,u.dmg):hurtU(w,o,u.dmg)}if(isZ(u.k)){w.fx.length<90&&fire1(w,u.x,u.y,1,o,D2,'acid',0,u.team);return}
      snd(d.s=='flame'?'flame':d.s=='rocket'?'rocket':d.s=='big'?'cannon':u.k=='sniper'||u.k=='shotgun'?'shot':d.rate<.3?'mg':'rifle',.75);const f=u.fa||0,q=d.m?.7:.35;fire1(w,u.x+Math.sin(f)*q,u.y+Math.cos(f)*q,d.fly?2.6:d.m?1.25:.7,o,D2,d.s,d.sp2,u.team)};
    if(d.heal){u.hl=(u.hl||0)-dt;if(u.hl<=0){u.hl=1;for(const o of w.u)if(o.team==u.team&&o.hp>0&&o.hp<o.max&&!U[o.k].m&&dist(o,u)<3){o.hp=Math.min(o.max,o.hp+d.heal);w.fx.push({k:'heal',x:o.x,y:o.y,a:.5})}}}
    if(real&&D<rg){hit(g);continue}
    const nx=u.x+(c.x-u.x)/D*sp*dt,ny=u.y+(c.y-u.y)/D*sp*dt,bl=w.grid[key(Math.floor(nx+(c.x-u.x)/D*.3),Math.floor(ny+(c.y-u.y)/D*.3))];
    if(bl&&bl.hp>0&&u.team!=w.bt&&u.k!='digger'&&u.k!='leaper'&&!d.fly){if(u.k=='climber'&&bl.s==1)u.cw=.35;else{hit(bl);continue}}
    u.mv=1;u.t+=dt*Math.max(.6,sp);u.x=nx;u.y=ny}
  if(w.nest&&!w.b.some(b=>b.hp>0))for(const u of w.u)if(u.team=='e')hurtU(w,u,1e6);
  // keep crowds apart
  wj_apart(w.u,dt);
  stepFx(w,dt)}
/* bullets fly, effects fade, the dead are cleared */
function stepFx(w,dt){for(const s of w.shots){if(s.u.hp>0){const c=s.u.s?mid(s.u):s.u;s.tx=c.x;s.ty=c.y}s.a+=dt*({b:34,flame:9,rocket:10,big:9,acid:7}[s.k])/Math.max(1,s.L);if(s.a>=1)land(w,s)}
  w.shots=w.shots.filter(s=>s.a<1);w.u=w.u.filter(u=>u.hp>0);for(const f of w.fx)f.a-=dt;w.fx=w.fx.filter(f=>f.a>0);for(const b of w.b)if(b.fl>0)b.fl-=dt}

