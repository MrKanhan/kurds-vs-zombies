/* ---------- what the server may ask of the rules ---------- */
let UI=[];toast=(t,b)=>{UI.push(['toast',String(t),b?1:0])};reveal=(t,L,n='')=>{UI.push(['reveal',t,L,n])};
modal=draw=quest=selbar=top=dots=park=close=voiceBar=roadUI=setMode=()=>{};open=()=>{};
const own=(o,k)=>(typeof k=='string'||typeof k=='number')&&Object.hasOwn(o,k),one=d=>d==1||d==-1,built=k=>HOME.b.filter(b=>b.k==k).length;
HOME=homeBase();HOME.b.forEach((b,i)=>{b.id=(i+1)/1e3;b.bank=['stall','farm'].includes(b.k)?90:20});
Object.assign(S,{day:1,season:1,kills:0,hunt:0,hc:0,gt:12,res:null});Object.assign(DAY,{p:{},done:{},pts:0,ch:0});for(const c in RS)RS[c]=newRound(1);for(const g of Object.values(guns))g.own=g.own?1:0;
export const FRESH=packState();
/* which taps the server accepts, and what must be true first */
const GUARD={up:()=>sel&&!(sel.up>0),rush:()=>sel?.up>0,fix1:()=>sel,fix:()=>1,fixclose:()=>1,buyammo:()=>1,wallup:()=>1,
  equip:k=>own(guns,k)&&guns[k].own,gunup:k=>own(guns,k)&&guns[k].own,gunbuy:k=>own(guns,k)&&!guns[k].own,train:k=>own(S.army,k)&&!(NEED[k]>shopL()),def:(k,d)=>own(S.army,k)&&one(d),shop:i=>own(SHOP,i),job:(k,d)=>own(S.jobs,k)&&one(d),
  hup:()=>own(HS,hsel)&&HS[hsel].own,hstar:()=>own(HS,hsel)&&HS[hsel].own,hget:()=>own(HS,hsel)&&!HS[hsel].own,hteam:()=>own(HS,hsel)&&HS[hsel].own,feed:()=>1,gear:k=>own(GEAR,k),res:k=>own(LAB,k)&&LAB[k].l<5,reshour:()=>1,
  claim:k=>{const t=TASK.find(t=>t[0]==k);return t&&(DAY.p[k]||0)>=t[2]},hclaim:()=>HUNT[S.hc]&&S.hunt>=HUNT[S.hc][0],radar:i=>own(RADAR,i)&&(RADAR[i].t!='hunt'||RADAR[i].st==2),march:i=>own(SITES,i)&&SITES[i].left&&!MARCH.some(m=>m.i==i),
  donate:()=>clan,helpall:()=>clan,collect:()=>1,round:c=>own(RS,c)&&RS[c].st[9]>0,law:k=>gov.on&&['curfew','truce','bounty'].includes(k),tax:d=>gov.on&&one(d),vault:()=>gov.on,
  call:()=>1,hcall:()=>1,open1:()=>own(LOOT,bsel)&&bag[bsel]>0,useb:()=>bsel=='hour'&&bag.hour>0,dch:i=>own(DCH,i),cgift:()=>clan?.gift>0,rch:i=>roadC&&own(RS[roadC].ch,i),gift:()=>1,
  place:()=>{const g=ghost;if(!g||!Number.isInteger(g.x)||!Number.isInteger(g.y)||g.x<0||g.y<0||g.x>N||g.y>N)return;if(g.f!=null){const b=HOME.b.find(b=>b.id==g.f);if(!b||b.up>0||b.k=='wall'||b.k=='gate')return;sel=b;A.move();if(!ghost)return;ghost.x=g.x;ghost.y=g.y;return 1}
    return own(B,g.k)&&B[g.k].cost>0&&!['wall','gate'].includes(g.k)&&built(g.k)<(B[g.k].max||1+HOP())}};
function finish(dt){for(const b of HOME.b)if(b.up>0&&(b.up-=dt)<=0){b.up=0;b.l++;b.max=B[b.k].hp*(1+(b.l-1)*.35);b.hp=b.max;if(b.k=='house')S.cap+=6}}
export const G={
  walk:(n,a,e)=>wkAct(n,a,e),WS,wkPlan,wkFind,wkNode,wk:WKSV,
  DAYMIN,CITY,PINS,U,Z,B,TEAM,ITEM,ROADS,RW,HERO,LINESTART:0,
  load(st,e){UI=[];sel=ghost=roadC=raid=null;S.speed=e.scale;S.clock=e.clock;S.season=e.season;S.name=e.name;unpackState(st);clan=e.clan||null;Object.assign(gov,{on:e.gov.on,tax:e.gov.tax,vault:e.gov.vault,laws:e.gov.laws});HOME.fx=[];HOME.u=[];return S},
  save:packState,ui:()=>UI,gov:()=>({tax:gov.tax,vault:gov.vault,laws:gov.laws}),
  time(dt){dt=Math.min(dt,8*3600);if(!(dt>0))return;finish(dt);produce(dt);let t=dt,n=0;while(t>0&&n++<400){const q=n>390?t:Math.min(t,2);marchTick(q);t-=q}UI=[]},
  act(n,a,c){if(!own(GUARD,n)||!Array.isArray(a)||a.length>3||a.some(v=>v!=null&&typeof v!='string'&&typeof v!='number'))throw 'Not allowed';c=c||{};sel=HOME.b.find(b=>b.id==c.sel)||null;ghost=c.gh?{k:c.gh.k,x:c.gh.x,y:c.gh.y,f:c.gh.f}:null;hsel=String(c.hs);bsel=String(c.bs);roadC=own(RS,c.rc)?c.rc:null;
    if(!GUARD[n](...a))throw 'Not possible now';A[n](...a);if(n=='place'&&ghost?.from)A.unplace();if(['rush','useb'].includes(n))finish(.02);return UI},
  /* a report from the night: zombies shot k {kind: n}, bullets a, damage h [[building, health]] */
  night(r,left){let n=0;if(r.k)for(const k in r.k){if(!own(Z,k)||!own(U,k))continue;const q=Math.max(0,Math.min(left-n,r.k[k]|0));n+=q;const boss=U[k].c>=400;if(boss&&S.day%30)continue;S.coins+=q*wj_pay(k,Math.ceil(nightLv()/3));const m=wj_part(q);S.kills+=m;if(m)track('kill',m)}
    if(r.a>0)S.ammo=Math.max(0,S.ammo-Math.min(3000,+r.a));if(Array.isArray(r.h))for(const[id,h]of r.h.slice(0,200)){const b=HOME.b.find(b=>b.id==id);if(b&&h>=0&&h<b.hp)b.hp=+h}return n},
  nightMax:()=>nightTotal()+90,
  hall(){if(HOME.b.some(b=>b.k=='hq'&&b.hp>b.max*.05))return;HOME.b.find(b=>b.k=='hq').hp=0;hallFell()},
  dawn(g,al){S.sent={...S.def};const a={};for(const k in S.def)a[k]=Math.max(0,al?.[k]|0);dawnSum(Math.max(0,g|0),a);S.sent=null},
  power:()=>calcPower(),hall_:()=>HOP(),loot:()=>Math.round(Math.min(S.coins*.15,1500*HOP())),need:(k,n)=>k in ITEM&&have(k)>=n,full:k=>k=='ammo'&&S.ammo>=S.maxAmmo,give,gain,track:k=>track(k),isNight,lead:()=>S.team[0]||'rifle',S,
  /* my base as an attacker finds it */
  snap(){const d={...S.def},night=isNight();d.rifle=(d.rifle||0)+S.jobs.guard;return{b:HOME.b.map(b=>[b.id,b.k,b.x,b.y,Math.max(1,b.l),b.l<1?0:r2(b.hp/b.max)]),def:d}},
  hit(b,coins){S.coins=Math.max(0,S.coins-coins);if(!Array.isArray(b))return;for(const[id,f]of b.slice(0,300)){const q=HOME.b.find(q=>q.id==id);if(q&&f>=0&&f<=1)q.hp=Math.min(q.hp,q.max*(1-(1-f)*.5))}},
  force(){const n=isNight(),f={};for(const k in S.army)f[k]=Math.max(0,S.army[k]-(n?S.def[k]||0:0));return f},
  spend(used,kills,max){if(used)for(const k in THROW)if(used[k]>0)bag[k]=Math.max(0,bag[k]-(used[k]|0));const n=Math.max(0,Math.min(max,kills|0));S.kills+=n;if(n)track('kill',n)},
  raidPay(o,s,lost){const f=G.force(),l={};if(lost)for(const k in f)if(lost[k]>0)l[k]=Math.min(f[k],lost[k]|0);return raidSum(o,s,l)},
  canStop:(c,i)=>own(ROADS,c)&&Number.isInteger(i)&&i>=0&&i<10&&i<=nextStop(c),stop:(c,i)=>{const q=stopInfo(c,i);return{nm:q.nm,l:q.L,n:q.n}},
  roadPay(c,i,h,s){if(h!=null){const m=RADAR[h];return roadSum(null,0,m,s,{rew:m.r,nm:m.n},0)}return roadSum(c,i,null,s,stopInfo(c,i),0)},
  roadShare(q,s){return roadSum(null,0,{ral:1},s,q,1)},stopQ:(c,i)=>{const q=stopInfo(c,i);return{rew:q.rew,nm:q.nm}},huntOk:h=>own(RADAR,h)&&RADAR[h].t=='hunt'&&!RADAR[h].st,huntL:h=>RADAR[h].l,
  day(d){Object.assign(DAY,{d,p:{},done:{},pts:0,ch:0})},week(){S.hunt=0;S.hc=0},pay:(c)=>{if(S.coins<c)throw 'Not enough coins';S.coins-=c},nestKills:l=>40+l*8
};
