/* ---------- walking: fights between people and the guns of bases. Numbers and sums only; the phone and the server use the same lines ---------- */
/* how a gun works against people: [points of one bullet at level 1, seconds between shots, how far, from where it loses force, pellets of one shot, reach of a blast].
   Made for fights of about 1 to 2.5 seconds against 100 health. A gun that is not listed gets careful numbers from GUN */
const WQGUN={pistol:[10,.28,95,16],hunt:[32,.8,140,60],smg:[8,.17,90,16],shot:[9,.75,26,7,6],ak:[12,.13,95,28],carbine:[13,.2,100,32],sniper:[70,1.3,220,120],mg:[9,.12,95,28],gl:[55,1.1,95,95,1,3],flame:[7,.12,9,9],rpg:[90,1.6,110,110,1,3.4],mini:[6,.09,90,22],/* not guns, but they hurt people too */knife:[30,.5,2.4,2.4],grenade:[80,.6,40,40,1,4.2]},WQCAR=[14,.12,95,36];
for(const k in WQGUN){WQGUN[k][4]??=1;WQGUN[k][5]??=0}WQCAR.push(1,0);
/* where another file says how a gun works in the hand (WKSV.guns), its speed, reach and pellets count, and a bullet is made weaker or stronger so that a fight lasts as long as before */
const wq_c={};function wq_gun(k){if(typeof k!='string')return null;const f=WKSV.guns&&Object.hasOwn(WKSV.guns,k)?WKSV.guns[k]:null,g=wq_g0(k);if(!g||!f)return g;if(wq_c[k]?.f===f)return wq_c[k].g;const r=(()=>{const t=f.mg==1?f.rt+f.rl:f.rt,n=f.pel||1;return[Math.min(g[5]?105:95,g[0]*(t/g[1])*(g[4]/n)),t,Math.max(f.R,k=='flame'?g[2]:0)||g[2],g[3],n,g[5]]})();wq_c[k]={f,g:r};return r}
const wq_g0=k=>{if(Object.hasOwn(WQGUN,k))return WQGUN[k];if(!Object.hasOwn(GUN,k))return null;const g=GUN[k],t=Math.max(.08,+g.cd||.3);return[Math.max(3,Math.min(90,g.d*.4,t*100)),t,95,28,1,g.sp?g.sp*1.7:0]};
/* points of a hit: gun, its level, distance, bullets in the body, bullets in the head, part of a blast (0 to 1) */
const wq_dmg=(g,l,d,n,h,f=1)=>g[0]*(1+Math.min(9,Math.max(0,l-1))*.08)*(d<=g[3]?1:Math.max(.3,1-(d-g[3])/Math.max(1,g[2]-g[3])*.7))*(n+h*1.9)*f;
/* no fights in the first day of an account, and none close to the gate of the own base */
const WQNEW=864e5,WQSAFE=60,WQTAG=15e3,WQBODY=20e3,WQSACK=6e5;
const wq_gate=(hx,hy)=>[hx*WKK+.5,hy*WKK+7.5];
/* wounds under 40% close slowly when nothing hurt you for 6 seconds. ht: until when it was counted, lh: last time hurt */
function wq_heal(r,max,t){const a=Math.max(r.ht??t,(r.lh??0)+6e3),top=max*.4;if(t>a&&r.hp<top)r.hp=Math.min(top,r.hp+(t-a)/1000*1.5);r.ht=t;return r.hp}
/* put as much of a sack into the bag as fits. Gives back what was taken; b loses it */
function wq_pack(bag_,b){const got=[];for(const k of Object.keys(b)){const h=bag_[k]||0,room=wkSlots()-wkLoad(bag_)+Math.ceil(h/20),n=Math.min(b[k],Math.max(0,room*20-h));if(n>0){bag_[k]=h+n;b[k]-=n;got.push([k,n])}if(!(b[k]>0))delete b[k]}return got}
/* ---- the guns of a base ---- how far, seconds between shots, points, kind (0 bullets, 1 shell, 2 flame), not closer than */
const WQBG={tower:[40,1.1,11,0,0],turret:[34,.35,4,0,0],cannon:[40,2.8,34,1,0],mortar:[44,3.8,28,1,9],flamer:[9,.3,6,2,0],rocketb:[42,1.9,24,1,6]},WQWARN=60,WQFIRE=42;
/* the guns of a made-up base: [[kind, x, y, level]], x and y in tiles from its corner. Another part can give a place its own list as pin.guns */
const wq_lay=new Map();function wq_guns(p){if(p.guns)return p.guns;if(p.t=='horde')return[];const k=p.l+'|'+p.seed;let L=wq_lay.get(k);if(!L){if(wq_lay.size>300)wq_lay.clear();L=enemyBase(p.l,p.seed).b.filter(b=>WQBG[b.k]).map(b=>[b.k,b.x,b.y,b.l]);wq_lay.set(k,L)}return L}
/* bases around a place. The list is made again when a place is added */
let wq_pg=null;function wq_pins(x,z,r){if(!wq_pg||wq_pg.n!=PINS.length){wq_pg=new Map();wq_pg.n=PINS.length;for(const p of PINS){const k=wkFk(p.x*WKK,p.y*WKK);wq_pg.get(k)?.push(p)||wq_pg.set(k,[p])}}
  const o=[],a=Math.ceil(r/256);for(let i=-a;i<=a;i++)for(let j=-a;j<=a;j++)for(const p of wq_pg.get(wkFk(x+i*256,z+j*256))||[])if(Math.hypot(p.x*WKK-x,p.y*WKK-z)<r)o.push(p);return o}
/* one base against one walker, from the last time until t (ms). g: what it remembers {t,al: how sure it is,cd,sh: shells in the air,bk: points it may still do}. L: the guns. bx,bz: its corner.
   m: the walker {x,z,x0,z0: where he was at g.t,run: his speed,crouch,cover: something stands between,hid,car}. rnd: random numbers. ar: shells that already flew.
   Gives {d: points, e: [[number of the gun, what: 0 past you, 1 hit, 2 a shell starts, x, z, ms in the air]]}. It needs two seconds before the first shot, and the first shots go wide */
function wq_base(g,L,bx,bz,m,t,rnd){const o={d:0,e:[]},T0=g.t??t,all=Math.min(5,(t-T0)/1000);g.t=t;g.al??=0;g.cd??=[];g.sh??=[];g.bk??=30;if(!(all>0))return o;const n=Math.ceil(all/.2),dt=all/n,vx=(m.x-m.x0)/all,vz=(m.z-m.z0)/all;
  const take=v=>{v=Math.min(v,g.bk);if(v>0){g.bk-=v;o.d+=v}return v};
  for(let s=1;s<=n;s++){const now=t-(n-s)*dt*1000,x=m.x0+(m.x-m.x0)*s/n,z=m.z0+(m.z-m.z0)*s/n,D=Math.hypot(x-bx-15,z-bz-15);g.bk=Math.min(40,g.bk+26*dt);
    for(let i=g.sh.length;i--;){const q=g.sh[i];if(q.t>now)continue;g.sh.splice(i,1);const e=Math.hypot(q.x-x,q.z-z);if(e<2.8)take(q.d*(1-.6*e/2.8)*(m.cover?.35:1)*(m.car?.6:1))}
    g.al=D<WQFIRE&&!m.hid?Math.min(6,g.al+dt):Math.max(0,g.al-dt*(D>WQWARN?3:.6));if(g.al<2)continue;
    const near=L.map((q,i)=>[Math.hypot(bx+q[1]+1-x,bz+q[2]+1-z),i]).filter(q=>q[0]<=WQBG[L[q[1]][0]][0]).sort((a,b)=>a[0]-b[0]).slice(0,6);
    for(const[d,i]of near){const[k,,,l]=L[i],G_=WQBG[k];if(d<G_[4]||(g.cd[i]??0)>now)continue;g.cd[i]=now+G_[1]*1000*(.85+rnd()*.4);const pow=G_[2]*(1+(Math.min(12,l)-1)*.12)*(m.car?.5:1),sure=Math.min(1,.4+(g.al-2)*.2);
      if(G_[3]==1){const fl=1+d/42,w=(1.1+d*.03+(m.run>2.5?1.2:m.run>.5?.6:0)+(m.crouch?.8:0))*(1.6-sure*.6),a=rnd()*6.283,r=Math.sqrt(rnd())*w,sx=x+vx*fl*.9+Math.cos(a)*r,sz=z+vz*fl*.9+Math.sin(a)*r;g.sh.push({t:now+fl*1000,x:sx,z:sz,d:pow});o.e.push([i,2,Math.round(sx*10)/10,Math.round(sz*10)/10,Math.round(fl*1000)]);continue}
      const hit=rnd()<(G_[3]==2?.9:.8-.011*d)*(m.crouch?.6:1)*(m.run>2.5?.55:m.run>.5?.8:1)*(m.cover?.12:1)*sure;if(hit)take(pow);o.e.push([i,hit?1:0])}}
  if(o.e.length>14)o.e.splice(0,o.e.length-14);return o}
Object.assign(WKSV,{wq_gun,wq_isg:k=>Object.hasOwn(GUN,k),wq_dmg,wq_gate,wq_heal,wq_pack,wq_guns,wq_pins,wq_base,wq_mx:()=>wkMaxHp(),wq_am:k=>GUN[k]?.am||1,WQCAR,WQNEW,WQSAFE,WQTAG,WQBODY,WQSACK,WQWARN,WKK,WQBG});
