/* ---------- walking: rules of the cars. The phone and the server run these lines ----------
   WS.car: k which one is outside now, have {kind: 1}, g {kind: [health, fuel]} for those that wait at home, hp and fuel of the one outside (0 to 1; hp 0 = wreck),
   levels eng (speed), tank (how far), arm (health), trunk (places), gun (damage).
   WS.run.tr: what lies in the trunk. WS.run.wr: [x, z, goods], a burnt wreck that still holds the trunk. Both end with the trip. */
/* s: seats. 0 wheel, 1 the big gun, 2 beside or behind the driver, 3 and 4 the back. top: units a second, far: units with a full tank, sl: places in the trunk, nz: how far it is heard, c: price, fx: scrap for a full repair */
const wg_KIND={truck:{n:'Gun pickup',s:[0,1,2],top:15,hp:260,far:9e3,sl:12,nz:38,c:0,fx:90,d:'Strong, with a big gun and a large trunk.'},jeep:{n:'Jeep',s:[0,2,3,4],top:16.5,hp:220,far:8500,sl:8,nz:32,c:9000,fx:75,d:'Four seats. Climbs almost everything.'},moto:{n:'Motorbike',s:[0,2],top:19,hp:90,far:11e3,sl:3,nz:15,c:3500,fx:35,d:'Fast and quiet. Two seats, almost no trunk.'}};
const wg_CAN=3200;/* how far one fuel can carries */
const wg_car0=()=>({own:1,eng:0,tank:0,arm:0,trunk:0,gun:0,hp:1,fuel:1,k:'truck',have:{truck:1},g:{}});
wkSave('car',wg_car0);for(const[k,v]of Object.entries(wg_car0()))WS.car[k]??=v;
/* all of these take the saved part of a walk, so the server can ask about any player */
const wg_kind=w=>Object.hasOwn(wg_KIND,w?.car?.k)?w.car.k:'truck',wg_lv=(w,k)=>Math.max(0,Math.min(10,w.car?.[k]|0)),wg_maxHp=(w=WS)=>wg_KIND[wg_kind(w)].hp*(1+wg_lv(w,'arm')*.2),wg_far=(w=WS)=>wg_KIND[wg_kind(w)].far*(1+wg_lv(w,'tank')*.2),wg_slots=(w=WS)=>wg_KIND[wg_kind(w)].sl+wg_lv(w,'trunk')*4,wg_top=(w=WS)=>Math.min(33,wg_KIND[wg_kind(w)].top*(1+wg_lv(w,'eng')*.12));
const wg_n01=v=>Number.isFinite(+v)?Math.max(0,Math.min(1,+v)):1;
/* driving d units burns fuel */
const wg_burn=(w,d)=>w.car.fuel=Math.max(0,Math.round((wg_n01(w.car.fuel)-Math.max(0,d)/wg_far(w))*1e5)/1e5);
/* damage d. Answers 1 when the car is destroyed by it: the trunk stays in the wreck */
function wg_dmg(w,d){const c=w.car,h=wg_n01(c.hp);if(!(d>0)||h<=0)return 0;c.hp=Math.max(0,Math.round((h-d/wg_maxHp(w))*1e4)/1e4);if(c.hp>.004)return 0;c.hp=0;const r=w.run;if(r){const p=Array.isArray(r.car)?r.car:null;if(p)r.wr=[p[0],p[1],r.tr||{}];r.tr={};r.car=null}return 1}
const wg_spotHome=()=>[wkHomeX()+4,wkHomeZ()+13.2,Math.PI/2],wg_atHome=e=>Math.hypot(e.x-wkHomeX(),e.z-wkHomeZ())<45;
/* cars that somebody left behind, in some small towns: [{id,k,x,z,a}]. The same for everybody */
let wg_fL=null;
function wg_finds(){const key_=PINS.length+'|'+(ON?0:HOMEPIN.x);if(wg_fL?.key==key_)return wg_fL;wg_fL=[];wg_fL.key=key_;wkTowns().forEach((t,i)=>{const h=wkSeed('car'+t.n)>>>0,k=t.s==1&&h%6==0?'moto':t.s==2&&h%4==0?'jeep':0;if(!k)return;
    for(let n=0;n<14;n++){const a=(h%628)/100+n*.9,d=t.r*(.35+.04*n),x=Math.round(t.x+Math.cos(a)*d),z=Math.round(t.z+Math.sin(a)*d);let free=1;for(let q=-1;q<2&&free;q++)for(let o=-1;o<2&&free;o++){const p=wkPlan(Math.floor(x/WKC)+q,Math.floor(z/WKC)+o);if(p.h.some(b=>Math.hypot(b.x-x,b.z-z)<Math.hypot(b.w,b.d)/2+3)||p.n.some(b=>Math.hypot(b.x-x,b.z-z)<2.6))free=0}if(free){wg_fL.push({id:'f'+i,k,x,z,a:h%6});break}}});return wg_fL}
/* take n of k from here: the bag, the trunk, and at home the stores. Answers how many it got */
function wg_take(e,k,n){const r=WS.run,S_=[r?.bag,r?.tr];let got=0;for(const b of S_)if(b&&b[k]>0&&got<n){const m=Math.min(b[k],n-got);b[k]-=m;got+=m;if(b[k]<=0)delete b[k]}if(got<n&&(!r||wg_atHome(e))){const b=k in bag?bag:S,m=Math.min(Math.max(0,Math.floor(b[k]||0)),n-got);b[k]-=m;got+=m}return got}
const wg_have=(e,k)=>(WS.run?.bag[k]||0)+(WS.run?.tr?.[k]||0)+(!WS.run||wg_atHome(e)?Math.floor((k in bag?bag[k]:S[k])||0):0);
function wg_swap(k,hp,fuel){const c=WS.car;if(c.k!=k){c.g[c.k]=[c.hp,c.fuel];c.k=k;const g=c.g[k];[c.hp,c.fuel]=g||[hp,fuel];delete c.g[k]}}
const wg_near=(e,m=7)=>{const c=WS.run?.car||wg_spotHome();return Math.hypot(c[0]-e.x,c[1]-e.z)<m};
WKACT.car=function(e,op,k,n){const c=WS.car,r=WS.run,K=wg_KIND[wg_kind(WS)];n=Math.max(1,Math.min(1e6,n|0));if(!r)throw 'You are not outside';r.tr??={};
  if(op=='buy'){if(!Object.hasOwn(wg_KIND,k)||c.have[k])throw 'Not allowed';if(!wg_atHome(e))throw 'Go back to your base first';if(S.coins<wg_KIND[k].c)throw 'Not enough coins';S.coins-=wg_KIND[k].c;c.have[k]=1;c.g[k]=[1,1];return 1}
  if(op=='sel'){if(!Object.hasOwn(wg_KIND,k)||!c.have[k])throw 'Not allowed';if(!wg_atHome(e))throw 'Go back to your base first';if(k!=c.k){wg_swap(k,1,1);if(c.hp>0)r.car=wg_spotHome()}return 1}
  if(op=='claim'){const f=wg_finds().find(f=>f.id==k);if(!f||c.have[f.k])throw 'You already have one';if(Math.hypot(f.x-e.x,f.z-e.z)>6)throw 'Too far away';if(wg_have(e,'scrap')<30||wg_have(e,'fuel')<1)throw 'You need 30 scrap and a fuel can to start it';wg_take(e,'scrap',30);wg_take(e,'fuel',1);c.have[f.k]=1;wg_swap(f.k,.6,.35);r.car=[f.x,f.z,f.a];return 1}
  if(op=='wreck'){const w=r.wr;if(!w||Math.hypot(w[0]-e.x,w[1]-e.z)>7)throw 'Nothing is here';for(const q in w[2])r.bag[q]=(r.bag[q]||0)+w[2][q];const L=Object.entries(w[2]);r.wr=null;return L}
  if(op=='fix'){const home=wg_atHome(e);if(!(c.hp<1))throw 'Your car is fine';if(!(c.hp>0)&&!home)throw 'It is burnt out. Repair it in your base.';if(!home&&!wg_near(e))throw 'Go to your car first';const top=home?1:.7;if(c.hp>=top)throw 'More is only possible in your base';const need=Math.ceil((top-c.hp)*K.fx),got=wg_take(e,'scrap',need);if(!got)throw 'You need scrap';const dead=!(c.hp>0);c.hp=got>=need?top:Math.min(top,r2(c.hp+got/K.fx));if(dead)r.car=wg_spotHome();return got}
  if(!(c.hp>0))throw 'The car is gone';if(!wg_near(e)&&!((op=='fuel'||op=='load')&&wg_atHome(e)&&wg_near({x:wkHomeX(),z:wkHomeZ()},45)))throw 'Go to your car first';
  if(op=='fuel'){if(c.fuel>.97)throw 'The tank is full';if(!wg_take(e,'fuel',1))throw 'You need a fuel can';c.fuel=Math.min(1,r2(c.fuel+wg_CAN/wg_far()));return 1}
  /* fuel cans from the stores at home go along in the trunk */
  if(op=='load'){if(!wg_atHome(e))throw 'Go back to your base first';if(!(bag.fuel>0))throw 'You need a fuel can';const t={...r.tr,fuel:(r.tr.fuel||0)+1};if(wkLoad(t)>wg_slots())throw 'The trunk is full';bag.fuel--;r.tr=t;return 1}
  if(op=='put'||op=='take'){const a=op=='put'?r.bag:r.tr,b=op=='put'?r.tr:r.bag,most=op=='put'?wg_slots():wkSlots();let done=0;for(const q of k=='*'?Object.keys(a):[String(k)]){if(!Object.hasOwn(a,q)||!(a[q]>0))continue;/* as many as have room */let m=k=='*'?a[q]:Math.min(a[q],n);const have_=b[q]||0,room=(most-wkLoad(b)+Math.ceil(have_/20))*20-have_;m=Math.min(m,Math.max(0,room));if(m<=0)continue;b[q]=have_+m;a[q]-=m;if(a[q]<=0)delete a[q];done+=m}if(!done)throw op=='put'?'The trunk is full':'Your bag is full';return done}
  /* back in the own yard everything goes from the trunk into the bag, whatever its size */
  if(op=='empty'){if(!wg_atHome(e)||!wg_near({x:wkHomeX(),z:wkHomeZ()},45))throw 'Go back to your base first';const L=Object.entries(r.tr);for(const[q,m]of L)r.bag[q]=(r.bag[q]||0)+m;r.tr={};return L}
  throw 'Not allowed'};
WKSV.car={K:wg_KIND,kind:wg_kind,dmg:wg_dmg,burn:wg_burn,top:wg_top,maxHp:wg_maxHp,home:wg_spotHome,finds:wg_finds};
