/* ---------- walking online: where I am goes out, where the others are comes in. Each phone moves its own dead and tells those near it ---------- */
const wkOth=new Map(),wkRz=new Map();let wkSt=0,wkSz=0;
/* what the server heard last: my gun and car go out again only when they changed, and every five seconds in case something got lost. st: how long I have not moved */
const wq_out={g:'',c:'',t:-9,st:0};
const wq_ms=()=>performance.now();
/* bits: 1 crouching, 2 at the wheel, 4 moving, 8 shooting, 16 hidden, 32 something stands between me and the guns of a base (for the server only) */
function wkSendPos(){if(!ON||!NET.ok||!WS.run||!WK.on)return;const me=WK.me,c=wkCars()[0],m={x:r2(wkX(me.x)),z:r2(wkZ(me.z)),y:r2(me.y+WK.oy),a:r2(me.yaw),p:r2(me.pitch),t:wq_ms()|0,s:(me.crouch?1:0)|(me.car?2:0)|(Math.hypot(me.vx,me.vz)>.3||me.car&&Math.abs(me.car.v)>.4?4:0)|(WK.shot?8:0)|(me.hidden?16:0)|(WK.cov?32:0)|weBits()};wkSt=0;
  const old=Math.abs(T-wq_out.t)>5;if(S.weapon!=wq_out.g||old)m.g=wq_out.g=S.weapon;if(c){const l=[r2(wkX(c.x)),r2(wkZ(c.y)),r2(c.py+WK.oy),Math.round(c.fa*1e3)/1e3,r2(c.v)],k=l.join();if(k!=wq_out.c||old){m.c=l;wq_out.c=k}}if(old)wq_out.t=T;if(WK.shot&&GUN[S.weapon]?.sp)wq_lb={g:S.weapon,t:T};netCast('wpos',m);WK.shot=0}
/* my dead, for the people near them: only those that moved, were hurt or have not been told for a while. One that stops is told once more, so it stops at the right place everywhere */
function wkSendZed(){wkSz=0;const L=[],P=[...wkOth.values()];for(const u of WK.W.u){if(!u.wz||!(u.hp>0))continue;let d=95;for(const o of P)d=Math.min(d,Math.hypot(o.x-u.x,o.y-u.y));if(d>=95)continue;const x=wkX(u.x),z=wkZ(u.y),h=Math.ceil(u.hp/u.max*100),s=u.zs,mvd=!s||Math.hypot(x-s[0],z-s[1])>.05;if(!mvd&&!s[5]&&h==s[3]&&Math.abs(Math.sin((u.fa-s[2])/2))<.12&&T-s[4]<1.4)continue;L.push([d,u,x,z,h,mvd])}
  L.sort((a,b)=>a[0]-b[0]);L.length=Math.min(L.length,26);const U_=L.map(([,u,x,z,h,mvd])=>{u.zs=[x,z,u.fa,h,T,mvd];return[u.nid??=++WK.zn,u.k,r2(x),r2(z),r2(u.py+WK.oy),r2(u.fa),h]});if(U_.length||WK.dz.length)netCast('wzed',{u:U_,d:WK.dz});WK.dz=[]}
const wkZoff=(u,dead)=>{const i=WK.W.u.indexOf(u);if(i>=0)WK.W.u.splice(i,1);wkRz.delete(u.rk);if(dead){typeof wn_gun=='function'?snd('die',1,0,u):snd('die',.7);WK.W.fx.push({k:'die',x:u.x,y:u.y,a:1.6,m:1.6,z:1,u})}};
WK.zn=0;WK.dz=[];
/* ---- where the others are. Every message carries the clock of its sender. The places are kept in a short list (in world units) and shown a moment late,
   so there is always a next place to walk to, however unevenly the messages arrive ----
   o.sb: [[time, x, z, y, turned, up or down, bits]], o.co: the difference of the two clocks (from the fastest message), o.jt: how late the slow ones are, o.iv: time between two, o.dl: how late we show it */
function wq_snap(o,t,x,z,y,a,p,s){const n=wq_ms(),B=o.sb??=[],of=n-t;let L=B.at(-1);if(o.co==null||Math.abs(of-o.co)>5000||L&&t<L[0]-2000){o.co=of;o.jt=20;o.iv=150;o.dl??=190;B.length=0;L=null}else o.co=of<o.co?of:o.co+Math.min(2,(of-o.co)*.004);const late=Math.min(600,of-o.co);o.jt+=(late-o.jt)*(late>o.jt?.4:.05);
  if(L&&Math.hypot(x-L[1],z-L[2])>(t-L[0]>1500?60:22)){B.length=0;L=null;o.er=null}const old=B.length?wq_at_(o,n):null;
  if(L){const g=t-L[0];if(g<=0){L[1]=x;L[2]=z;L[3]=y;L[4]=a;L[5]=p;L[6]|=s;return}if(g<900)o.iv+=(g-o.iv)*.15;/* it stood still until a moment ago */if(g>o.iv*2.2+60)B.push([t-o.iv,L[1],L[2],L[3],L[4],L[5],L[6]&~12,1])}
  B.push([t,x,z,y,a,p,s]);while(B.length>14)B.shift();
  /* what was guessed too far is taken back softly */if(old){const nw=wq_at_(o,n);if(nw){const e=o.er??=[0,0,0];e[0]+=old[0]-nw[0];e[1]+=old[1]-nw[1];e[2]+=old[2]-nw[2];if(Math.hypot(e[0],e[1])>5)o.er=null}}}
/* the place at this moment: [x, z, y, turned, up or down, bits, speed x, speed z] */
function wq_at_(o,n){const B=o.sb,t=n-o.co-o.dl;if(!B.length)return null;let i=B.length-1;while(i>0&&B[i][0]>t)i--;const a=B[i],b=B[i+1],q=b||a,p=b?a:B[i-1],g=p&&q[0]-p[0]>5?1000/(q[0]-p[0]):0,vx=g?(q[1]-p[1])*g:0,vz=g?(q[2]-p[2])*g:0;
  if(b){const k=Math.max(0,Math.min(1,(t-a[0])/(b[0]-a[0]))),d=b[4]-a[4];return[a[1]+(b[1]-a[1])*k,a[2]+(b[2]-a[2])*k,a[3]+(b[3]-a[3])*k,a[4]+Math.atan2(Math.sin(d),Math.cos(d))*k,a[5]+(b[5]-a[5])*k,k<.5?a[6]:b[6],vx,vz]}
  /* the next message is late: walk on the same way for a moment */const e=a[6]&4&&g&&g<4?Math.min(.28,Math.max(0,t-a[0])/1000):0;return[a[1]+vx*e,a[2]+vz*e,a[3],a[4],a[5],a[6],e&&e<.28?vx:0,e&&e<.28?vz:0]}
/* somebody else shot: light, line, sound, and the dead hear it */
function wq_shotfx(o,a_,p_){const m=o.m,g=m.r&&(m.r[1]==1||m.g=='mount')&&wkCarOf(m.r[0]),q=Math.hypot(o.x-WK.me.x,o.y-WK.me.z),d=wkDir(a_,p_||0),a=V(o.x,o.py+(g?.75:m.s&1?.6:.95),o.y).addScaledVector(d,g?1.3:.6),k=g?'mg':m.g,G_=GUN[k]||GUN.ak;o.atk=1;if(g)g.atk=1;
  if(typeof wn_gun=='function')snd(g?'mg':wn_gun(m.g),1,0,o);else snd(G_.k=='flame'?'flame':G_.k=='rocket'?'rocket':G_.k=='big'?'cannon':['smg','mg','mini'].includes(k)?'mg':['shot','sniper'].includes(k)?'shot':'rifle',Math.max(.12,1.1-q/100));
  if(q<120||wkSee(eye.position.x,eye.position.y,eye.position.z,a.x,a.y,a.z)){const R=G_.k=='flame'?7:80,L=wkRay(a,d,R,1),e=a.clone().addScaledVector(d,L);wkTrace(a,e,G_.k);if(L<R-.5&&G_.k!='flame')a6_e(1,e.x,e.y,e.z,rn(.4),.5,rn(.4),.6,.28,'#b9a37c',0,0,1.4,2,.5)}wkNoise(o.x,o.y,G_.k=='flame'?14:42)}
if(ON)Object.assign(PUSH,{
  /* somebody comes near, or something about them changed */
  w(m){if(!WK.on)return;KU[m.n]??=m.n;let o=wkOth.get(m.id);if(!o){o={k:'rifle',x:m.x-WK.ox,y:m.z-WK.oz,py:m.y-WK.oy,team:'p',l:1,hp:1e6,max:1e6,dmg:0,cool:0,t:0,hit:0,flash:0,atk:0,fa:m.a,pi:m.p||0,park:1,name:'',pid:m.id,hitBy(D,head,p){wq_hit(o,D,head,p)}};wkOth.set(m.id,o);WK.W.u.push(o)}
    o.m=m;o.nm=m.n;o.mate=m.mt;wq_snap(o,m.m||0,m.x,m.z,m.y,m.a,m.p||0,m.s);if(m.c){const c=o.cv??=wkCarNew(m.c[0]-WK.ox,m.c[1]-WK.oz,m.c[3],0,m.id);c.m=m.c;c.at=T;c.mate=m.mt}
    if(m.r){const c=wkCarOf(m.r[0]);if(c)for(let i=0;i<5;i++)if(i==m.r[1])c.cr[i]=m.id;else if(c.cr[i]==m.id)c.cr[i]=0}else for(const c of wkCarsAll())for(let i=0;i<5;i++)if(c.cr[i]==m.id)c.cr[i]=0},
  /* only places: [[who, clock, x, z, y, turned, up or down, bits, and for a car that moves: x, z, y, angle, speed]] */
  wd(q){if(!WK.on)return;for(const e of q.l){const o=wkOth.get(e[0]),m=o?.m;if(!m)continue;m.x=e[2];m.z=e[3];m.y=e[4];m.a=e[5];m.p=e[6];m.s=e[7];wq_snap(o,...e.slice(1,8));if(e.length>12){if(!o.cv){o.cv=wkCarNew(e[8]-WK.ox,e[9]-WK.oz,e[11],0,e[0]);o.cv.mate=m.mt}m.c=[...e.slice(8,13),...(m.c||[]).slice(5)];o.cv.m=m.c;o.cv.at=T}}},
  woff(m){const o=wkOth.get(m.id);if(!o)return;wkOth.delete(m.id);if(o.cv){if(WK.me.ride?.c==o.cv)wkCarOut(2);wkCarDel(o.cv)}for(const u of[...wkRz.values()])if(u.rz[0]==m.id)wkZoff(u);const i=WK.W?.u.indexOf(o);if(i>=0)WK.W.u.splice(i,1)},
  wback(m){if(!WK.on)return;const me=WK.me;wq_out.t=-9;if(me.ride)return;me.x=m.x-WK.ox;me.z=m.z-WK.oz;me.vx=me.vz=0;me.climb=null;me.y=wkGround(me.x,me.z,wkGy(me.x,me.z)+3);if(me.car){me.car.x=me.x;me.car.y=me.z;me.car.v=0}},
  wseat(){if(WK.on&&WK.me.ride){wkCarOut(2);toast('The car is gone',1)}},
  wcrew(m){if(!WK.on)return;const c=wkCarOf(m.d);if(c)c.cr=m.cr;if(m.d==NET.id&&m.why){toast('A clan mate got into your car');snd('reload',.8)}wkHud()},
  wz(m){if(!WK.on)return;for(const e of m.u){const k=m.id+'.'+e[0];let u=wkRz.get(k);if(!u){u=spawn(WK.W,e[1],e[2]-WK.ox,e[3]-WK.oz,'z',1);Object.assign(u,{rz:[m.id,e[0]],rk:k,fa:e[5],py:e[4]-WK.oy,vx:0,vz:0});wkRz.set(k,u)}else{const g=T-u.at,o=u.m;if(g>.05){const v=Math.min(1,7/(Math.hypot(e[2]-o[2],e[3]-o[3])/g+1e-6))/g*(g>1?0:1);u.vx=(e[2]-o[2])*v;u.vz=(e[3]-o[3])*v}}u.m=e;u.at=T;u.hp=Math.max(1,e[6]/100*u.max)}for(const i of m.d){const u=wkRz.get(m.id+'.'+i);if(u)wkZoff(u,1)}},
  /* k 'b': one of the dead of another phone bites me. It counts when I see that one next to me. k 'z': somebody shot one of mine. The rest is about people (wk_pvp.js) */
  whit(m){if(!WK.on)return;if(m.k!='b'&&m.k!='z')return wq_whit(m);const me=WK.me;if(m.k=='b'){const u=wkRz.get(m.by+'.'+m.id);if(!u||Math.hypot(u.x-me.x,u.y-me.z)>4.2+(wkIn()?2:0))return;u.atk=1;return wkHurt(m.s?Math.min(m.d,me.hp-1.5):m.d,u.x,u.y,'zombie')}const u=WK.W.u.find(u=>u.wz&&u.nid==m.id&&u.hp>0);if(!u)return;u.seen=6;u.tg=m.by;hurtU(WK.W,u,m.d,0);if(u.hp<=0)netCast('wkil',{to:m.by,k:u.k})},
  wkil(m){if(WK.on&&isZ(m.k))wkCount({k:m.k,x:WK.me.x,y:WK.me.z,py:WK.me.y})}});
/* the walk ended while this phone did not know */
function wq_over(){setMode('home');park();toast('Your walk is over',1)}
/* the connection is back while you are outside: everybody near is told again. The seat in somebody's car is gone */
function wkAgain(){for(const id of[...wkOth.keys()])PUSH.woff({id});wq_out.t=-9;if(!WS.run){if(!WK.me.dead)wq_over();return}WK.me.hp=Math.min(WK.me.hp,WS.run.hp);if(WK.me.ride)wkCarOut(WK.me.ride.c.own?1:2);wkSendPos();if(WK.me.car)netSend('wseat',{d:NET.id,i:0}).catch(()=>{})}
const wkCarOf=id=>id==NET.id?wkCars()[0]:wkOth.get(id)?.cv;
wkMod({name:'net',start(){WK.dz=[];WK.zs=0;wkSt=9;wq_out.t=-9;this.no=0},stop(){wkOth.clear();wkRz.clear()},tick(dt){if(!ON)return;wkSt+=dt;wkSz+=dt;const me=WK.me,mv_=Math.hypot(me.vx,me.vz)>.2||me.air||me.car&&Math.abs(me.car.v)>.2||WK.shot||me.ride;wq_out.st=mv_?0:wq_out.st+dt;
  this.no=!WS.run&&!me.dead&&NET.ok?this.no+dt:0;if(this.no>1){this.no=0;return wq_over()}
  /* how often my place goes out: seven times a second while I move and somebody is close, less for far ones, and seldom when I stand */
  let qd=1e9;for(const o of wkOth.values())qd=Math.min(qd,o.qd??0);const gap=wkOth.size?mv_?qd<95?.14:.26:wq_out.st<2?.4:1:mv_?.9:4;if(!me.dead&&wkSt>Math.min(gap,WK.hot>T?.25:9))wkSendPos();if(wkOth.size&&wkSz>.3)wkSendZed();
  const n=wq_ms(),k=1-Math.exp(-dt*8),kz=1-Math.exp(-dt*9);
  for(const o of wkOth.values()){const m=o.m,want=Math.max(140,Math.min(o.iv>300?950:480,o.iv*1.12+o.jt*1.1+15));o.dl+=Math.max(-90*dt,Math.min(260*dt,want-o.dl));const q=wq_at_(o,n);if(!q)continue;const e=o.er;if(e){const f=Math.exp(-dt*7);e[0]*=f;e[1]*=f;e[2]*=f}
    const c=m.r&&wkCarOf(m.r[0]),t=n-o.co-o.dl;o.fa=Math.atan2(Math.sin(q[3]),Math.cos(q[3]));o.pi=q[4];
    if(c){const s=wkSeatAt(c,m.r[1]);if(m.r[1]==1)c.gf=o.fa;o.x=s[0];o.y=s[1];o.py=s[2];o.hide=m.r[1]==1?0:1;o.sp=o.mv=0}else{o.hide=0;const x=q[0]-WK.ox+(e?e[0]:0),z=q[1]-WK.oz+(e?e[1]:0),y=q[2]-WK.oy+(e?e[2]:0)-(q[5]&1?.12:0);o.x=x;o.y=z;o.py=y;o.sp=Math.hypot(q[6],q[7]);o.mv=o.sp>.3?1:0}
    /* shots are shown when the picture gets there */for(const s of o.sb)if(s[6]&8&&!s[7]&&s[0]<=t){s[7]=1;wq_shotfx(o,s[4],s[5])}
    o.t+=dt*Math.max(.3,Math.min(5,(o.sp||0)*.75));o.hit=Math.max(0,o.hit-dt);o.atk=Math.max(0,o.atk-dt*5);
    /* a name only over people who are near and in sight. People in a car keep it: the car shows it */if((o.nt=(o.nt??Math.random()*.3)-dt)<0){o.nt=.3;const d=o.qd=Math.hypot(o.x-me.x,o.y-me.z),R=o.mate?90:m.s&16?5:m.s&1?26:45;o.name=o.hide||d<R&&(o.mate&&d<25||wkSee(eye.position.x,eye.position.y,eye.position.z,o.x,o.py+1.05,o.y))?o.nm:''}}
  /* the dead of the others: they walk on the way they went until the next message */
  for(const u of[...wkRz.values()]){const g=T-u.at;if(g>4.5){wkZoff(u);continue}const m=u.m,f=Math.min(.34,g),x=m[2]-WK.ox+u.vx*f,z=m[3]-WK.oz+u.vz*f,sp=g<.5?Math.hypot(u.vx,u.vz):0;u.mv=sp>.15?1:0;u.x+=(x-u.x)*kz;u.y+=(z-u.y)*kz;u.py+=(m[4]-WK.oy-u.py)*k;u.fa+=Math.atan2(Math.sin(m[5]-u.fa),Math.cos(m[5]-u.fa))*k;u.t+=dt*Math.max(.6,Math.min(3,sp*.8));u.hit-=dt;u.atk=Math.max(0,(u.atk||0)-dt*4)}}});
/* the others as the dead see them */
const wkPrey=()=>{const L=[WK.me];for(const o of wkOth.values())if(o.m)L.push({x:o.x,z:o.y,y:o.py,crouch:o.m.s&1,hidden:o.m.s&16,car:o.m.r,dead:0,o});return L};
