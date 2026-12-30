/* ---------- walking mode: go out as yourself, on foot or by car ----------
   Places are kept in "local" units: world place minus the origin WK.ox, WK.oz (and height minus WK.oy), so numbers stay small and nothing shakes far from home.
   Near home the origin is the corner of the base, so the base stands exactly where it stands in the normal view: x and z 0 to 30, ground at 0.
   Every other file adds itself with wkMod({name,start,stop,tick(dt),draw(dt,night),shift(dx,dy,dz),chunk(c),unchunk(c)}). All parts are optional.
   More parts: use() gives {t: words, l: label, f} for the Take button; btn: a list of buttons {id,ic: svg inside,l: label,a: action name,show()}; map() gives [{x,z,c: colour,k: kind,n: name}] in world units for the small map. */
const WK={on:0,ox:0,oy:0,oz:0,view:'3',home:1,t:0,mods:[],col:new Map(),ch:new Map(),q:[],W:null,noise:[],
  me:{x:16,y:0,z:26,vx:0,vz:0,vy:0,yaw:0,pitch:.06,hp:100,st:1,crouch:0,run:0,air:0,hidden:0,inside:0,car:null,dead:0,cool:0,rec:0},
  in:{x:0,y:0,run:0,fire:0,gas:0,brake:0,lx:0,ly:0,keys:{}}};
const wkMod=m=>WK.mods.push(m),wkAll=(f,...a)=>{for(const m of WK.mods)m[f]?.(...a)};
try{WK.view=localStorage.kvzView=='1'?'1':'3'}catch{}
const wkX=x=>x+WK.ox,wkZ=z=>z+WK.oz;
/* height of what you stand on: the land, or the top of a box that is not higher than one step over y */
const wkGy=(x,z)=>wkH(x+WK.ox,z+WK.oz)-WK.oy;
/* ---- boxes that stop you. A group is {x,z,r,l:[[x0,x1,z0,z1,y0,y1,t]]} in local units. t: 'w' wall, 'c' something to climb, 's' soft: bullets pass, you do not. After it an owner may follow: {hitBy(damage,head,place)}. WK.rb is the box the last wkRay met ---- */
function wkCol(k,l){if(!l||!l.length){WK.col.delete(k);return}let a=1e9,b=-1e9,c=1e9,d=-1e9;for(const q of l){a=Math.min(a,q[0]);b=Math.max(b,q[1]);c=Math.min(c,q[2]);d=Math.max(d,q[3])}WK.col.set(k,{a,b,c,d,l})}
const WSTEP=.42;
function wkGround(x,z,y,r=.18){let h=wkGy(x,z);for(const g of WK.col.values()){if(x<g.a-r||x>g.b+r||z<g.c-r||z>g.d+r)continue;for(const q of g.l)if(q[5]>h&&q[5]<=y+WSTEP&&x>q[0]-r&&x<q[1]+r&&z>q[2]-r&&z<q[3]+r)h=q[5]}return h}
/* push a round body of size r, feet at y, head at y+t, out of every wall. p is any object with x,z. Returns the last box it touched */
function wkPush(p,r,y,t=1.2,zk='z'){let hit=null;for(const g of WK.col.values()){if(p.x<g.a-r||p.x>g.b+r||p[zk]<g.c-r||p[zk]>g.d+r)continue;for(const q of g.l){if(q[5]<=y+WSTEP||q[4]>=y+t)continue;const nx=Math.max(q[0],Math.min(q[1],p.x)),nz=Math.max(q[2],Math.min(q[3],p[zk])),dx=p.x-nx,dz=p[zk]-nz,d=dx*dx+dz*dz;if(d>=r*r)continue;hit=q;
    if(d>1e-9){const k=r/Math.sqrt(d);p.x=nx+dx*k;p[zk]=nz+dz*k}else{const e=[p.x-q[0],q[1]-p.x,p[zk]-q[2],q[3]-p[zk]],i=e.indexOf(Math.min(...e));if(i==0)p.x=q[0]-r;else if(i==1)p.x=q[1]+r;else if(i==2)p[zk]=q[2]-r;else p[zk]=q[3]+r}}}return hit}
/* how far a straight line runs before it meets a box or the land. o and d are vectors, d has length 1 */
function wkRay(o,d,L,soft){let best=L;WK.rb=null;const ix=1/(d.x||1e-9),iy=1/(d.y||1e-9),iz=1/(d.z||1e-9);
  const hit=(a,b,c,e,f,g)=>{let t0=(a-o.x)*ix,t1=(b-o.x)*ix;if(t0>t1)[t0,t1]=[t1,t0];let u0=(c-o.z)*iz,u1=(e-o.z)*iz;if(u0>u1)[u0,u1]=[u1,u0];t0=Math.max(t0,u0);t1=Math.min(t1,u1);u0=(f-o.y)*iy;u1=(g-o.y)*iy;if(u0>u1)[u0,u1]=[u1,u0];t0=Math.max(t0,u0);t1=Math.min(t1,u1);return t1>=Math.max(0,t0)?Math.max(0,t0):-1};
  for(const g of WK.col.values()){if(hit(g.a,g.b,g.c,g.d,-1e6,1e6)<0)continue;for(const q of g.l){if(soft&&q[6]=='s')continue;const t=hit(q[0],q[1],q[2],q[3],q[4],q[5]);if(t>=0&&t<best){best=t;WK.rb=q}}}
  const n=Math.min(24,Math.ceil(best/1.5));for(let i=1,p=0;i<=n;i++){const t=best*i/n;if(o.y+d.y*t<wkGy(o.x+d.x*t,o.z+d.z*t)){let a=p,b=t;for(let k=0;k<7;k++){const m=(a+b)/2;o.y+d.y*m<wkGy(o.x+d.x*m,o.z+d.z*m)?b=m:a=m}return a}p=t}return best}
const wkSee=(ax,ay,az,bx,by,bz)=>{const o=V(ax,ay,az),d=V(bx-ax,by-ay,bz-az),L=d.length();return L<.01||wkRay(o,d.multiplyScalar(1/L),L,1)>=L-.3};
/* a sound the dead can hear: r is how far it carries. It is forgotten after a second */
const wkNoise=(x,z,r)=>{r*=WK.sns?.hear??1;WK.noise.push({x,z,r,t:1});WK.me.nz=Math.max(WK.me.nz||0,Math.min(1,r/45))};
/* ---- doing things that the rules must agree to (walkrules.js). It happens here at once; online the server does the same and its answer wins ---- */
const wkDay=()=>Math.floor((ON?netNow():Date.now())/864e5),wkEnv=()=>({t:ON?netNow():Date.now(),day:wkDay(),x:wkX(WK.me.x),z:wkZ(WK.me.z)});
function wkDo(n,...a){let r;if(ON&&!NET.ok){toast('No connection. Trying again.',1);return}if(ON)netFlush();try{r=wkAct(n,a,wkEnv())}catch(e){if(typeof e!='string')throw e;toast(e,1);return}
  if(ON){NET.ammo=S.ammo;wkSendPos(1);netSend('walk',{n,a}).catch(e=>{oops(e)});NET.last=NET.i}return r??1}
/* a big helper file (Jolt, Recast) is only fetched when somebody goes out */
const wkLibP={};const wkLib=k=>wkLibP[k]??=new Promise((ok,no)=>{const s=document.createElement('script');s.src='lib/'+k+'.js';s.onload=()=>ok();s.onerror=()=>{delete wkLibP[k];no(Error('lib '+k))};document.head.append(s)});
/* ---- going out and coming back ---- */
const wkInBase=()=>WK.home&&WK.me.x>8.6&&WK.me.x<22.4&&WK.me.z>8.6&&WK.me.z<22.4;
function wkStart(){if(mode=='walk')return;if(ON&&!NET.ok)return toast('No connection. Trying again.',1);if(!HMAP)buildMap();const r=wkDo('go');if(!r)return;setMode('walk');const me=WK.me,run=WS.run;
  WK.W=world('walk','h');WK.W.gy=(x,z,u)=>u&&u.py!=null?u.py:wkGy(x,z);W=WK.W;WK.on=1;WK.t=0;WK.noise.length=0;WK.col.clear();shownW=null;cam.yaw=yawT=0;
  wkOrigin(run.x,run.z,1);Object.assign(me,{x:run.x-WK.ox,z:run.z-WK.oz,vx:0,vz:0,vy:0,yaw:0,pitch:.06,hp:run.hp,st:1,crouch:0,run:0,air:0,hidden:0,inside:0,car:null,dead:0,cool:0,nz:0});me.y=wkGy(me.x,me.z);
  Object.assign(eye,{fov:62,near:.07,far:2600});scn.add(eye);wkAll('start');wkChunks(1);me.y=wkGround(me.x,me.z,me.y+3);wkHud(1)}
function wkLeave(){if(!WK.on)return;WK.on=0;wkAll('stop');for(const c of WK.ch.values())wkAll('unchunk',c);WK.ch.clear();WK.q.length=0;WK.col.clear();Object.assign(eye,{fov:30,near:1,far:400});eye.updateProjectionMatrix();sky.position.set(0,0,0);sky.scale.setScalar(1);shownW=null;for(const k in inst){inst[k].count=0;inst[k].visible=false}if(document.pointerLockElement)document.exitPointerLock?.();wkHud(0)}
/* only from inside the own base: what you carry goes into the stores */
function wkExit(){if(!wkInBase())return toast('Go back to your base first',1);const L=wkDo('home');if(!L)return;setMode('home');park();if(L.length)reveal('You brought home',L)}
/* ---- the origin follows you, in big jumps ---- */
function wkOrigin(wx,wz,first){const hx=wkHomeX()-15,hz=wkHomeZ()-15,home=Math.hypot(wx-hx,wz-hz)<(WK.home&&!first?1500:1300),ox=home?hx:Math.round(wx/512)*512,oz=home?hz:Math.round(wz/512)*512;
  if(!first&&(home?WK.home:!WK.home&&Math.hypot(wx-WK.ox,wz-WK.oz)<1200))return;const oy=wkH(ox+15,oz+15),dx=WK.ox-ox,dy=WK.oy-oy,dz=WK.oz-oz;WK.home=home?1:0;WK.ox=ox;WK.oy=oy;WK.oz=oz;if(first)return;
  const me=WK.me,w=WK.W;me.x+=dx;me.y+=dy;me.z+=dz;for(const L of[w.u,w.fx,w.zones||[]])for(const o of L){o.x+=dx;o.y+=dz;if(o.py!=null)o.py+=dy}for(const s of w.shots){s.x+=dx;s.tx+=dx;s.y+=dz;s.ty+=dz;s.g0=undefined}for(const n of WK.noise){n.x+=dx;n.z+=dz}
  for(const g of WK.col.values()){g.a+=dx;g.b+=dx;g.c+=dz;g.d+=dz;for(const q of g.l){q[0]+=dx;q[1]+=dx;q[2]+=dz;q[3]+=dz;q[4]+=dy;q[5]+=dy}}for(const q of PT)for(const p of q.l){p[0]+=dx;p[1]+=dy;p[2]+=dz;p[20]+=dy}
  for(const c of WK.ch.values())c.g.position.set(c.x-ox,-oy,c.z-oz);wkAll('shift',dx,dy,dz)}
/* ---- pieces of land around you: c = {i,j,x,z: its corner in world units, d: distance, g: a group whose zero is that corner at height 0, p: the plan of the place} ---- */
let WKR=LOWQ?3:4;
function wkChunks(all){const I=Math.floor(wkX(WK.me.x)/WKC),J=Math.floor(wkZ(WK.me.z)/WKC);if(I!==WK.ci||J!==WK.cj||all){WK.ci=I;WK.cj=J;
    for(const[k,c]of WK.ch)if(Math.max(Math.abs(c.i-I),Math.abs(c.j-J))>WKR+1){wkAll('unchunk',c);scn.remove(c.g);WK.col.delete(k);WK.ch.delete(k)}
    WK.q=[];for(let a=-WKR;a<=WKR;a++)for(let b=-WKR;b<=WKR;b++)if(!WK.ch.has((I+a)+','+(J+b)))WK.q.push([a*a+b*b,I+a,J+b]);WK.q.sort((a,b)=>a[0]-b[0])}
  const t0=performance.now();while(WK.q.length&&(all?WK.q[0][0]<3:performance.now()-t0<3)){const[,i,j]=WK.q.shift(),k=i+','+j,c={k,i,j,x:i*WKC,z:j*WKC,g:new T3.Group(),col:[],p:wkPlan(i,j)};c.g.position.set(c.x-WK.ox,-WK.oy,c.z-WK.oz);WK.ch.set(k,c);wkAll('chunk',c);wkCol(k,c.col);scn.add(c.g);if(!all)break}}
/* give a piece of land a wall or a thing to climb. Place in world units, heights absolute */
const wkBox=(c,x0,x1,z0,z1,y0,y1,t='w')=>c.col.push([x0-WK.ox,x1-WK.ox,z0-WK.oz,z1-WK.oz,y0-WK.oy,y1-WK.oy,t]);
/* ---- one frame ---- */
function wkFrame(dt){const me=WK.me,n=dark();WK.t+=dt;marchTick(dt);clockTick(dt);produce(dt);WK.hs=1;step(HOME,dt);WK.hs=0;if(!WK.on)return;
  if(!me.dead){wkOrigin(wkX(me.x),wkZ(me.z));wkChunks()}for(const q of WK.noise)q.t-=dt;WK.noise=WK.noise.filter(q=>q.t>0);me.nz=Math.max(0,(me.nz||0)-dt*.8);
  wkAll('tick',dt);if(!WK.on)return;stepFx(WK.W,dt);wkRender(n,dt)}
function wkRender(n,dt){const me=WK.me,w=WK.W;cam.x=me.x;cam.y=me.z;cam.d=34;shake*=.86;wkAim(dt);const near=WK.home&&Math.hypot(me.x-15,me.z-15)<420,b=near?HOME:w;
  mood(n,b);sun.position.y+=me.y;sun.target.position.y=me.y;scn.fog.near=lerp(70,18,n);scn.fog.far=lerp(2100,520,n);sky.position.copy(eye.position);sky.scale.setScalar(8);uni.uT.value=T;syncB(b);clearOv();
  drawFight(b,dt);if(near)drawFight(w,dt,1);if(near&&Math.hypot(me.x-15,me.z-15)<90)drawFires(HOME,dt,n);wkAll('draw',dt,n);stepPt(dt);selQ.visible=rgQ.visible=rgF.visible=noGo.visible=false;envSet(scn,lerp(.36,.12,n));draw3(scn,eye);wkMarks()}
/* names, health and little texts over the picture */
function wkMarks(){cx.textAlign='center';const at=(x,y,z)=>{proj.set(x,y,z).project(eye);return proj.z<1?[(proj.x+1)*VW/2,(1-proj.y)*VH/2]:null};
  for(const u of WK.W.u)if(u.name&&!u.hide){const p=at(u.x,(u.py??0)+1.65,u.y);if(p)tag(u.name,p[0],p[1],12,'#fff',u.mate?'#2f8f45':'#a33a2a')}
  for(const f of WK.W.fx)if(f.k=='txt'){const p=at(f.x,(f.z??wkGy(f.x,f.y))+1.7+(1.1-f.a)*.7,f.y);if(!p)continue;cx.globalAlpha=Math.min(1,f.a*2);cx.font=`17px ${FD()},sans-serif`;cx.lineWidth=4;cx.strokeStyle='#1c1230';cx.lineJoin='round';const q=tr(f.t);cx.strokeText(q,p[0],p[1]);cx.fillStyle=f.c;cx.fillText(q,p[0],p[1]);cx.globalAlpha=1}
  wkAll('marks',at)}
