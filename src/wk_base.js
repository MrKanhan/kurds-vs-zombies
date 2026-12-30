/* ---------- walking: bases you can walk up to. Your own is open to you; the guns of the others warn you, turn to you and shoot when you come close.
   Online the server decides what hits (server/wo_pvp.js) and names the real guns of a player's base; alone the same sums run here (wq_base in wr_pvp.js) ---------- */
const wkBaseL=new Map(),wq_real=new Map(),wq_shell=[],wq_late=[];
const wkBCol=(w,x,y,z,own)=>{const l=[];for(const b of w.b){if(b.hp<=0||b.l<1||b.k=='farm'||own&&b.k=='gate')continue;const e=b.s>1?.22:.06,h={wall:1.05,gate:1.3,fire:.6,stall:1.5,store:2,turret:.9,cannon:.9,mortar:.8}[b.k]||2.6;l.push([x+b.x+e,x+b.x+b.s-e,z+b.y+e,z+b.y+b.s-e,y-1,y+h,h<2?'c':'w'])}return l};
/* the guns of a base: what the server told, or the ones of the made-up plan */
const wq_gl=p=>p.pid?wq_real.get(p.id)||[]:wq_guns(p);
/* where the bullets leave: height of the barrel, and how far from the middle */
const WQMZ={tower:[2.55,.5],turret:[.98,1.1],cannon:[1.1,1.15],mortar:[1.1,.4],flamer:[1.9,.9],rocketb:[1.15,.7]};
function wkBaseUp(p){const h=p.t=='horde',w=h?nestBase(p.l,p.seed):enemyBase(p.l,p.seed),wx=p.x*WKK-15,wz=p.y*WKK-15,g=new T3.Group(),by=new Map(),wy=wkH(p.x*WKK,p.y*WKK),G_=h?[]:wq_gl(p),o={p,w,g,wx,wz,wy,sd:p.seed+'|'+p.l+'|'+(p.pid||0),un:[],al:0,G:[],L:G_,gs:{},off:Math.random()*6};
  /* a player's base: its own guns stand where they really stand, and what was made up gives way */
  if(p.pid)w.b=w.b.filter(b=>!WQBG[b.k]&&!G_.some(q=>q[1]<b.x+b.s&&b.x<q[1]+2&&q[2]<b.y+b.s&&b.y<q[2]+2)||b.k=='castle').concat(G_.map(q=>({k:q[0],x:q[1],y:q[2],l:q[3],s:2,hp:1})));
  for(const b of w.b){const k=b.k+'|'+b.l;by.get(k)?.push(b)||by.set(k,[b])}
  for(const[k,L]of by){const[n,l]=k.split('|'),im=new T3.InstancedMesh(geo('b',n,+l),MAT,L.length),m=new T3.Matrix4();L.forEach((b,i)=>{im.setMatrixAt(i,m.makeTranslation(b.x,0,b.y));if(WQBG[n]&&!h){const j=G_.findIndex(q=>q[1]==b.x&&q[2]==b.y);if(j>=0)o.G[j]={k:n,x:b.x+1,y:b.y+1,fa:.785,ra:.785,im,i,top:n=='tower'?geo('b',n,+l).towerY:0}}});im.castShadow=im.receiveShadow=true;im.computeBoundingSphere();g.add(im)}
  if(G_.length&&!p.mate)wq_ring(o);wkBasePos(o);scn.add(g);wkCol('b'+p.id,wkBCol(w,wx-WK.ox,wy-WK.oy,wz-WK.oz));
  /* a guard with a rifle on every tower */for(const q of o.G)if(q?.top){q.u={k:'rifle',x:0,y:0,team:'p',l:1,hp:1e6,max:1e6,dmg:0,cool:0,t:Math.random()*9,hit:0,flash:0,atk:0,fa:Math.random()*6,park:1,car:1,mv:0};wq_guard(o,q);WK.W.u.push(q.u)}
  if(h)for(const u of w.u.slice(0,LOWQ?6:12)){const q=wkZed(u.k,u.x+wx-WK.ox,u.y+wz-WK.oz,p.l);q.st='idle';o.un.push(q)}wkBaseL.set(p.id,o);return o}
const wq_guard=(o,q)=>Object.assign(q.u,{x:o.wx+q.x-WK.ox,y:o.wz+q.y-WK.oz,py:o.wy+q.top-WK.oy});
/* how far they shoot: a red band on the ground and stakes with red cloth */
const wq_rm=()=>WK.wqm??=new T3.MeshBasicMaterial({color:'#e0301c',transparent:true,opacity:.5,depthWrite:false,side:T3.DoubleSide,polygonOffset:true,polygonOffsetFactor:-4}),wq_sg=()=>WK.wqs??=(()=>{const m=new Model();m.rod([0,-.5,0],[.03,1.5,0],.035,'#6b4a2c',WD,.025,6);m.box(.03,.98,-.012,.62,.42,.024,'#c4281c',CL,.005);m.box(.3,1.13,-.02,.07,.2,.04,'#f4ead0',CL,.004);m.box(.3,1.04,-.02,.07,.06,.04,'#f4ead0',CL,.004);return m.done()})();
function wq_ring(o){const n=LOWQ?72:120,P=[],I_=[];for(let i=0;i<n;i++){const a=i/n*6.2832;for(const R of[WQFIRE-1.1,WQFIRE+.1]){const x=15+Math.cos(a)*R,z=15+Math.sin(a)*R;P.push(x,wkH(o.wx+x,o.wz+z)-o.wy+.07,z)}const j=(i+1)%n;I_.push(i*2,j*2,i*2+1,i*2+1,j*2,j*2+1)}
  const G=new T3.BufferGeometry();G.setAttribute('position',new T3.Float32BufferAttribute(P,3));G.setIndex(I_);const r=o.ring=new T3.Mesh(G,wq_rm());r.renderOrder=1;o.g.add(r);
  const k=12,im=new T3.InstancedMesh(wq_sg(),MAT,k),m=new T3.Matrix4();for(let i=0;i<k;i++){const a=i/k*6.2832+.2,x=15+Math.cos(a)*(WQFIRE+.6),z=15+Math.sin(a)*(WQFIRE+.6);im.setMatrixAt(i,m.makeRotationY(-a+1.57+Math.sin(i*7)*.3).setPosition(x,wkH(o.wx+x,o.wz+z)-o.wy,z))}im.castShadow=true;im.computeBoundingSphere();o.g.add(im);o.stk=im}
const wkBasePos=o=>{o.g.position.set(o.wx-WK.ox,o.wy-WK.oy,o.wz-WK.oz);for(const q of o.G)if(q?.u)wq_guard(o,q)};
function wkBaseOff(o){scn.remove(o.g);o.g.traverse(q=>q.isInstancedMesh&&q.dispose());o.ring?.geometry.dispose();for(const q of o.G)if(q?.u){const i=WK.W.u.indexOf(q.u);if(i>=0)WK.W.u.splice(i,1)}wkCol('b'+o.p.id);wkBaseL.delete(o.p.id)}
/* a gun turns: the whole nest turns on its middle, as at home; on a tower the guard does */
const wq_M=new T3.Matrix4();function wq_turn(o,q,dt,sp){if(q.u){const d=Math.atan2(Math.sin(q.fa-q.u.fa),Math.cos(q.fa-q.u.fa));q.u.fa+=Math.max(-3*dt,Math.min(3*dt,d));q.u.atk=Math.max(0,q.u.atk-dt*6);return}if(!TURN[q.k])return;const d=Math.atan2(Math.sin(q.fa-q.ra),Math.cos(q.fa-q.ra));if(Math.abs(d)<.004)return;q.ra+=Math.max(-sp*dt,Math.min(sp*dt,d));const a=q.ra-.785,c=Math.cos(a),s=Math.sin(a);q.im.setMatrixAt(q.i,wq_M.makeRotationY(a).setPosition(q.x-(c+s),0,q.y-(c-s)));q.im.instanceMatrix.needsUpdate=true}
/* one thing a gun did: e = [number of the gun, 0 past me / 1 hit / 2 a shell starts, x, z, milliseconds in the air] */
function wq_fire(o,e){const q=o.G[e[0]],me=WK.me;if(!q)return;const Z_=WQMZ[q.k]||[1.2,1],gx=o.wx+q.x-WK.ox,gz=o.wz+q.y-WK.oz,sh=e[1]==2,tx=sh?e[2]-WK.ox:me.x,tz=sh?e[3]-WK.oz:me.z,a=Math.atan2(tx-gx,tz-gz),x=gx+Math.sin(a)*Z_[1],z=gz+Math.cos(a)*Z_[1],y=o.wy-WK.oy+Z_[0]-wkGy(x,z),d=Math.hypot(tx-gx,tz-gz),v=Math.max(.25,1.1-d/70);q.fa=a;if(q.u){q.u.fa=a;q.u.atk=1}
  if(sh){const rk=q.k=='rocketb',T0=e[4]/1000;fire1(WK.W,x,z,y,{k:'none',x:tx,y:tz,hp:1e9,team:'h'},0,rk?'rocket':'big',0,'e');WK.W.shots.at(-1).L=(rk?10:9)*T0;snd(rk?'rocket':'cannon',1,0,{x,y:z,py:y});wq_shell.push({x:e[2],z:e[3],t:T0,m:T0});return}
  /* the ones that go past hit the ground behind or beside you */
  const r=e[1]?0:1.1+Math.random()*1.6,b=e[1]?0:rn(1),t={k:'none',x:tx+Math.cos(a)*r*(b<0?-1:1)+Math.sin(a)*Math.abs(b)*3,y:tz-Math.sin(a)*r*(b<0?-1:1)+Math.cos(a)*Math.abs(b)*3,hp:1e9,team:'h'};fire1(WK.W,x,z,y,t,0,q.k=='flamer'?'flame':'b',0,'e');WK.W.shots.at(-1).th=e[1]?(me.crouch?.5:.95)+me.y-wkGy(me.x,me.z):.05;snd(q.k=='flamer'?'flame':q.k=='turret'?'mg':'rifle',1,0,{x,y:z,py:y});
  if(!e[1])wq_late.push({t:d/34,f(){const h=wkGround(t.x,t.y,me.y+.5);a6_e(1,t.x,h+.05,t.y,rn(.4),.8,rn(.4),.6,.3,'#b9a37c',0,0,1.4,2,.5)}})}
/* spread the shots of one message over the time until the next */
const wq_play=(o,L)=>L.forEach((e,i)=>wq_late.push({t:i*.23/L.length,f(){if(wkBaseL.get(o.p.id)==o)wq_fire(o,e)}}));
if(ON)Object.assign(PUSH,{
  /* the real guns of a player's base: [[kind, x, y, level]] */
  wq_base(m){if(!WK.on)return;wq_real.set(m.b,m.l);const o=wkBaseL.get(m.b);if(o&&JSON.stringify(o.L)!=JSON.stringify(m.l)){wkBaseOff(o);if(!o.p.dead)wkBaseUp(o.p)}},
  wq_g(m){if(!WK.on)return;const o=wkBaseL.get(m.b),me=WK.me;WK.hot=T+3;if(o){o.al=Math.max(2,o.al);wq_play(o,m.e||[])}if(m.d){const q=o?.G[(m.e||[]).find(e=>e[1]==1)?.[0]];if(!(m.hp>0))WK.kb=1;wq_hurt(m.d,m.hp,q?o.wx+q.x-WK.ox:me.x,q?o.wz+q.y-WK.oz:me.z,'enemy')}}});
/* does anything stand between me and the guns that reach me? Then most of their bullets do not get through */
function wq_cover(o){const me=WK.me,y=me.y+(me.crouch?.45:.95),L=[];for(const q of o.G){if(!q)continue;const x=o.wx+q.x-WK.ox,z=o.wz+q.y-WK.oz,d=Math.hypot(me.x-x,me.z-z);if(d<=WQBG[q.k][0])L.push([d,x,z,WQMZ[q.k]?.[0]||1.2])}if(!L.length)return 0;L.sort((a,b)=>a[0]-b[0]);
  for(const[d,x,z,h]of L.slice(0,4)){const k=Math.min(d*.5,1.7)/d;if(wkSee(x+(me.x-x)*k,o.wy-WK.oy+h+.15,z+(me.z-z)*k,me.x,y,me.z))return 0}return 1}
wkMod({name:'base',start(){this.t=0;this.h=0;this.g=0;this.s=0;wq_real.clear();wq_shell.length=wq_late.length=0;WK.cov=0},stop(){for(const o of[...wkBaseL.values()])wkBaseOff(o);wq_shell.length=wq_late.length=0;WK.cov=0},shift(){for(const o of wkBaseL.values())wkBasePos(o)},
  tick(dt){const me=WK.me,x=wkX(me.x),z=wkZ(me.z);if((this.h-=dt)<0){this.h=1;wkCol('home',WK.home?wkBCol(HOME,0,0,0,1):null)}
    if((this.t-=dt)<0){this.t=.6;for(const o of[...wkBaseL.values()])if(o.p.dead||o.sd!=o.p.seed+'|'+o.p.l+'|'+(o.p.pid||0)||Math.hypot(o.wx+15-x,o.wz+15-z)>330)wkBaseOff(o);let b=null,bd=280;for(const p of wq_pins(x,z,290)){if(p.dead||p.me||wkBaseL.has(p.id))continue;const d=Math.hypot(p.x*WKK-x,p.y*WKK-z);if(d<30&&p.x==HOMEPIN.x)continue;if(d<bd){bd=d;b=p}}if(b)wl_base(b)?wkBaseUp(b):this.t=.04}
    for(let i=wq_late.length;i--;){const q=wq_late[i];if((q.t-=dt)<=0){wq_late.splice(i,1);q.f()}}for(let i=wq_shell.length;i--;)if((wq_shell[i].t-=dt)<=0)wq_shell.splice(i,1);
    /* ---- their guns ---- */
    const safe=(q=>Math.hypot(x-q[0],z-q[1])<WQSAFE)(wq_gate(HOMEPIN.x,HOMEPIN.y));let W_=null,wd=1e9;this.g-=dt;const go=this.g<0;if(go)this.g=.25;let cov=0;
    for(const o of wkBaseL.values()){const en=o.L.length&&!o.p.mate&&!o.p.me;if(o.ring)o.ring.visible=o.stk.visible=!!en;if(!en)continue;const D=Math.hypot(o.wx+15-x,o.wz+15-z);if(D<wd){wd=D;W_=o}
      const hot=D<WQFIRE&&!me.dead&&!safe&&!me.hidden;o.al=hot?Math.min(6,o.al+dt):Math.max(0,o.al-dt*(D>WQWARN?3:.6));if(D>130)continue;
      for(const q of o.G){if(!q)continue;/* they lead you when they have seen you, and look around when not */if(o.al>.3&&!me.dead){const gx=o.wx+q.x-WK.ox,gz=o.wz+q.y-WK.oz,d=Math.hypot(me.x-gx,me.z-gz),l=d/45;q.fa=Math.atan2(me.x+me.vx*l-gx,me.z+me.vz*l-gz)}else if((q.nx=(q.nx??Math.random()*4)-dt)<0){q.nx=3+Math.random()*4;q.fa=Math.atan2(q.x-15,q.y-15)+rn(.8)}wq_turn(o,q,dt,o.al>.3?2.4:.5)}
      if(!go||me.dead)continue;if(D<WQFIRE+3&&wq_cover(o))cov=1;
      if(!ON&&!safe&&D<WQWARN+25){const g=o.gs,r=wq_base(g,o.L,o.wx,o.wz,{x,z,x0:g.x??x,z0:g.z??z,run:me.car?5:Math.hypot(me.vx,me.vz),crouch:me.crouch,cover:cov,hid:me.hidden,car:wkIn()?1:0},WK.t*1000,Math.random);g.x=x;g.z=z;if(r.e.length)wq_play(o,r.e);if(r.d>0){const q=o.G[r.e.find(e=>e[1]==1)?.[0]];if(r.d>=me.hp)WK.kb=1;wkHurt(r.d,q?o.wx+q.x-WK.ox:me.x,q?o.wz+q.y-WK.oz:me.z,'enemy')}}}
    if(go)WK.cov=cov;if(wd<WQWARN+20&&!safe)WK.hot=Math.max(WK.hot||0,T+.5);
    /* the siren and the words at the top */
    const e=wq_ui()?.querySelector('.wq_warn'),on=W_&&wd<WQWARN&&!safe&&!me.dead;if(e){if(e.hidden==!!on)e.hidden=!on;if(on){const o=W_,k=Math.min(1,o.al/2);wkTxt(e.firstChild,o.al>=2&&wd<WQFIRE+4?'They shoot at you':wd<WQFIRE?me.hidden?'Enemy base: they do not see you':'Their guns see you':'Enemy base: do not go closer');e.querySelector('u').style.width=Math.max(k*100,wd<WQFIRE?4:0)+'%';e.classList.toggle('hot',o.al>.3)}}
    if((this.s-=dt)<0&&on&&(wd<WQFIRE&&!me.hidden||!W_.wr)){W_.wr=1;this.s=wd<WQFIRE?2.6:6;snd('alarm',Math.max(.35,1.1-wd/90))}if(W_?.wr&&wd>WQWARN+20)W_.wr=0},
  draw(dt){const me=WK.me;if(WK.wqm){let k=0;for(const o of wkBaseL.values())k=Math.max(k,o.al);WK.wqm.opacity=k>.3?.62+Math.sin(T*9)*.2:.48}/* where a shell comes down */for(const s of wq_shell){const x=s.x-WK.ox,z=s.z-WK.oz,f=1-s.t/s.m;gring(x,z,2.8,'#ff4a2a',.35+.5*f);gring(x,z,2.8*Math.max(.05,1-f),'#ffb04a',.8)}},
  map(){const L=[];for(const o of wkBaseL.values())if(o.L.length&&!o.p.mate)L.push({x:o.wx+15,z:o.wz+15,c:'#e8412c',k:'base',n:pinName(o.p)});return L}});
