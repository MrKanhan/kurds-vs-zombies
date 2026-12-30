/* ---------- walking: the rules of going out on foot. The phone and the server run the same lines, so nothing here may draw, read the clock or use the page ----------
   World units: one unit is one tile of a base (about 1.35 m; a person is 1.3 high). One map unit is WKK world units.
   World x = map x * WKK, world z = map y * WKK. The land is cut into square pieces ("chunks") of WKC units, named by whole numbers i,j. */
const WKK=30,WKC=64;
/* the saved part. l = levels of the character, car = the car in the yard, got = opened containers {id: day}, run = the walk going on now, or null at home */
const newWalk=()=>({v:1,l:{hp:0,run:0,str:0,pack:0,quiet:0},car:{own:1,eng:0,tank:0,arm:0,trunk:0,gun:0,hp:1,fuel:1},got:{},q:{},best:{},run:null});
const WS=newWalk(),WKDEF=[];
/* a feature adds its own saved part: wkSave('name',()=>start value). Old saves get the start value; a plain object is filled up with what is missing */
function wkSave(k,f){WKDEF.push([k,f]);WS[k]??=f()}
function loadWalk(o){const n=newWalk();for(const[k,f]of WKDEF)n[k]=f();for(const k in WS)delete WS[k];Object.assign(WS,n,o||{});for(const k in n)if(n[k]&&typeof n[k]=='object'&&!Array.isArray(n[k]))WS[k]={...n[k],...(o?.[k]||{})}}
/* what the server parts need from the rules: WKSV.name=..., there it is G.wk.name */
const WKSV={};
/* things you gather and build with */
for(const[k,n,i,r,v,d]of[['wood','Wood','wood',0,8,'From trees. For walls and floors.'],['stone','Stone','stone',0,10,'From rocks. For strong walls.'],['ore','Iron ore','ore',1,24,'From dark rocks. Melts into steel.'],['fiber','Fiber','fiber',0,5,'From bushes. For ropes and bandages.']])ITEM[k]={n,i,r,t:'mat',v,d};
const wkHomeX=()=>HOMEPIN.x*WKK,wkHomeZ=()=>HOMEPIN.y*WKK;
const wkMaxHp=()=>100+WS.l.hp*20,wkSlots=()=>12+WS.l.pack*6+WS.l.str*2,wkLoad=b=>Object.values(b||{}).reduce((a,n)=>a+Math.ceil(n/20),0);
/* what a container holds. The same id and day give the same things on the phone and on the server */
const wkSeed=s=>{let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return h|0};
const WKLOOT={crate:[['scrap',20,60],['ammo',20,60],['steel',1,2],['gear',1,2]],shelf:[['food',10,40],['tea',1,3],['walnut',1,3],['med',1,1]],chest:[['coins',40,160],['cloth',1,2],['silver',1,1],['honey',1,2]],trunk:[['fuel',1,2],['battery',1,1],['scrap',10,40]]};
function wkLootOf(id,kind,day){const r=rng(wkSeed(id+'|'+day)),T=WKLOOT[kind]||WKLOOT.crate,L=[],n=1+(r()*2.4|0);for(let i=0;i<n;i++){const q=T[r()*T.length|0],v=q[1]+(r()*(q[2]-q[1]+1)|0),o=L.find(e=>e[0]==q[0]);o?o[1]+=v:L.push([q[0],v])}return L}
/* everything a walker can ask for. e = {t: now in ms, day: number of the day, x, z: where the server believes the walker is}. A text that is thrown is shown to the player */
const WKACT={
  go(e){if(!WS.run)WS.run={x:wkHomeX()+1.5,z:wkHomeZ()+5.6,hp:wkMaxHp(),bag:{},t0:e.t,k:0,car:null};return WS.run},
  loot(e,id){const r=WS.run,c=wkFind(String(id));if(!r)throw 'You are not outside';if(!c)throw 'Nothing is here';if(Math.hypot(c.x-e.x,c.z-e.z)>6)throw 'Too far away';if(WS.got[c.id]==e.day)throw 'It is empty';
    const L=wkLootOf(c.id,c.k,e.day),b={...r.bag};for(const[k,n]of L)b[k]=(b[k]||0)+n;if(wkLoad(b)>wkSlots())throw 'Your bag is full';WS.got[c.id]=e.day;const ks=Object.keys(WS.got);if(ks.length>400)for(const k of ks)if(WS.got[k]!=e.day)delete WS.got[k];r.bag=b;return L},
  /* kills are paid from a purse (kb) that fills with time, so a made-up report cannot earn more than a very good fighter */
  kill(e,k,n){const r=WS.run;n|=0;if(!r||!Object.hasOwn(Z,k)||!(U[k].c<400)||n<1)return 0;const most=20+(e.t-r.t0)/1000*1.5-r.k;r.kb=Math.min(1500,(r.kb??400)+Math.max(0,e.t-(r.kt??e.t))/1000*20);r.kt=e.t;n=Math.max(0,Math.min(n,most|0,40,r.kb/U[k].c|0));r.k+=n;r.kb=Math.round(r.kb-n*U[k].c);const c=n*killPay(k,2);if(c)r.bag.coins=(r.bag.coins||0)+c;S.kills+=n;if(n)track('kill',n);return c},
  use(e,k){const r=WS.run;if(!r)throw 'You are not outside';const own=r.bag[k]>0?r.bag:bag;if(k!='med'||!(own[k]>0))throw 'You do not have that';own[k]--;r.hp=Math.min(wkMaxHp(),r.hp+50);return r.hp},
  /* what the dead, falls and crashes did. Shots of people and of bases are not reported here: the server takes them itself (wr_pvp.js, wo_pvp.js) */
  hurt(e,d){const r=WS.run;if(!r)return 0;wq_heal(r,wkMaxHp(),e.t);d=Math.max(0,Math.min(500,+d||0));if(d)r.lh=e.t;r.hp=Math.max(0,r.hp-d);if(!(r.hp>0))WS.run=null;return r.hp},
  home(e){const r=WS.run;if(!r)return[];if(Math.hypot(e.x-wkHomeX(),e.z-wkHomeZ())>40)throw 'Go back to your base first';const L=Object.entries(r.bag).filter(q=>q[1]>0);gain(L);WS.run=null;return L}
};
function wkAct(n,a,e){if(!Object.hasOwn(WKACT,n)||!Array.isArray(a)||a.length>4||a.some(v=>v!=null&&typeof v!='string'&&typeof v!='number'))throw 'Not allowed';return WKACT[n](e,...a)}
