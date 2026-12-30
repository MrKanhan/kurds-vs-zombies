/* ---------- one player's saved game: the phone and the server pack and unpack it with the same lines ---------- */
const SKEY=['coins','food','scrap','ammo','maxAmmo','day','lvl','jobs','idle','cap','army','def','weapon','kills','hunt','hc','team','eagle','res','gt','city','town','kf'],r2=v=>Math.round(v*100)/100,copy=o=>JSON.parse(JSON.stringify(o));
function packState(){const s={};for(const k of SKEY)s[k]=typeof S[k]=='number'?r2(S[k]):S[k]??null;
  return copy({s,b:HOME.b.map(b=>[b.id,b.k,b.x,b.y,b.l,r2(b.hp),r2(b.bank||0),b.up>0?r2(b.up):0,b.upT||0]),g:Object.fromEntries(Object.entries(guns).map(([k,g])=>[k,[g.l,g.own]])),bag,hs:Object.fromEntries(HK8.map(k=>[k,[HS[k].l,HS[k].st,HS[k].sh,HS[k].own?1:0]])),rs:RS,
    lab:Object.fromEntries(Object.entries(LAB).map(([k,x])=>[k,x.l])),gear:Object.fromEntries(Object.entries(GEAR).map(([k,x])=>[k,x.l])),day:DAY,rd:RADAR.map(m=>[m.st,m.left||0]),si:SITES.map(s=>s.left),ma:MARCH.map(m=>[m.i,r2(m.t),m.dur,m.d0,m.ph]),gb:S.gb?.id||0,hm:[HOMEPIN.x,HOMEPIN.y],wk:WS})}
/* keep: hold on to what this phone has counted since its last report (damage, bullets, kills) */
function unpackState(o,keep){o=copy(o);
  const used=keep?Math.max(0,NET.ammo-S.ammo):0;for(const k of SKEY)S[k]=o.s[k];
  if(keep){NET.ammo=S.ammo;S.ammo=Math.max(0,S.ammo-used);for(const k in NET.kills){const n=NET.kills[k];S.coins+=n*wj_pay(k,Math.ceil(nightLv()/3));const m=wj_part(n);S.kills+=m;S.hunt+=m;o.day.p.kill=(o.day.p.kill||0)+m}}
  const old=HOME?HOME.b:[],byId=new Map(old.map(b=>[b.id,b]));if(!HOME)HOME=world('home','h');HOME.b=[];HOME.grid={};
  for(const[id,k,x,y,l,hp,bank,up,upT]of o.b){if(keep&&ghost?.from?.id==id)continue;const b=byId.get(id)||keep&&old.find(q=>q.k==k&&q.x==x&&q.y==y&&!o.b.some(r=>r[0]==q.id))||{k,x,y,s:SIZE[k],cool:0};
    if(keep&&b.up>0&&!up&&l==b.l+1)b.up=Math.min(b.up,.2);else{const hurt=keep&&b.rh!=null?Math.max(0,b.rh-b.hp):0;b.l=l;b.up=up;b.upT=upT;b.max=B[k].hp*(1+(Math.max(1,l)-1)*.35);b.hp=Math.max(0,Math.min(b.max,hp-hurt));b.rh=hp}
    b.id=id;b.x=x;b.y=y;b.bank=bank;HOME.b.push(b);for(let i=0;i<b.s;i++)for(let j=0;j<b.s;j++)HOME.grid[key(x+i,y+j)]=b}
  for(const k in o.g)if(guns[k])[guns[k].l,guns[k].own]=o.g[k];for(const k in bag)bag[k]=o.bag[k]||0;for(const k of HK8)[HS[k].l,HS[k].st,HS[k].sh,HS[k].own]=o.hs[k]||[1,1,0,0];for(const k in RS)RS[k]=o.rs[k];
  for(const k in LAB)LAB[k].l=o.lab[k]||0;for(const k in GEAR)GEAR[k].l=o.gear[k]||0;Object.assign(DAY,{d:0},o.day);RADAR.forEach((m,i)=>[m.st,m.left]=o.rd[i]||[0,0]);SITES.forEach((s,i)=>s.left=o.si[i]??1);
  MARCH.length=0;for(const[i,t,dur,d0,ph]of o.ma)MARCH.push({i,t,dur,d0,ph});S.gb=HOME.b.find(b=>b.id==o.gb)||null;[HOMEPIN.x,HOMEPIN.y]=o.hm;loadWalk(o.wk)}
/* another player's base, built from what the server saw a moment ago. Their night guards defend it */
function snapBase(q){const w=world('raid','e');for(const[id,k,x,y,l,f]of q.b)if(f>0)put(w,k,x,y,Math.max(1,l),f).sid=id;let j=0;for(const k in q.def)for(let i=0;i<q.def[k]&&j<34;i++){const a=j++*2.4,R=U[k].m?6.2:3.6+j%3,u=spawn(w,k,15.5+Math.cos(a)*R,15.5+Math.sin(a)*R,'e',2);u.post={x:u.x,y:u.y}}return w}
