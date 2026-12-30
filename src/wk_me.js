/* ---------- walking: you. Moving, climbing, ladders, hiding, both cameras, the game pad, and being hurt ----------
   For other parts:
   WK.aim 0 to 1: how far you aim (hold the aim button or the right mouse button, or tap the button to keep it). WK.aimF: how much of the normal view is left while aiming (.72).
   Ladder: a box with the kind 'l' that stands in front of a wall, from the ground up to the floor it leads to (its top = that floor, a little more is fine). Walk into it to climb, or use the button.
   At the top you step over the box, away from the side you came from (or back to your side, if only there is a floor). Leave a hole of at least .7 in the floor above a ladder inside a house.
   me.climb is set while you climb: {k:'u' up on something, 'o' over something low, 'l' ladder}. me.sld: sliding down a steep slope. me.wet: how deep you stand in water */
const WKV={walk:1.9,run:4.3,crouch:.95,grav:11,jump:4.1,eye:1.17,low:.72,stand:1.25,duck:.8,steep:1.22};
let wkCd=2.7,wkBob=0,wkHurtN=0,wkHurtT=0;
const wkDir=(y=WK.me.yaw,p=WK.me.pitch)=>V(Math.sin(y)*Math.cos(p),-Math.sin(p),Math.cos(y)*Math.cos(p));
/* the body the others aim at. Its health never runs out here: what it loses is taken from you */
const wkPu=()=>WK.pu??={k:'wman',x:0,y:0,team:'h',l:1,hp:1e6,max:1e6,dmg:0,cool:0,t:0,hit:0,flash:0,atk:0,fa:0,park:1,me:1};
/* you are hurt: d points, from which side, and what did it */
function wkHurt(d,x,z,by){const me=WK.me;if(me.dead||d<=0)return;d*=1-Math.min(.6,(WK.arm||0));me.hp-=d;wkHurtN+=d;me.rec=6;WK.hx=x;WK.hz=z;WK.ht=.5;shake=Math.min(.35,shake+.1);
  /* the head is knocked away from where it came */if(x!=null){const a=Math.atan2(me.x-x,me.z-z)-me.yaw,k=Math.min(1,d/30);WK.kr=(WK.kr||0)-Math.sin(a)*.09*k;WK.kp=(WK.kp||0)+Math.cos(a)*.07*k}
  snd('thud',.8);if(me.hp<=0)wkDie(by);wkHud()}
function wkHurtSend(){if(wkHurtN>.5){const d=Math.round(wkHurtN*10)/10;wkHurtN=0;const h=WK.me.hp;wkDo('hurt',d);if(WS.run)WS.run.hp=Math.max(1,h)}}
function wkDie(by='zombie'){const me=WK.me;if(me.dead)return;const n=Object.values(WS.run?.bag||{}).reduce((a,b)=>a+b,0);me.dead=1;me.hp=0;me.climb=null;me.sld=0;WK.aim=0;WK.in.aim=0;wkCarOut?.(1);wkAll('died',by);wkHurtN=0;wkDo('hurt',500);if(ON)netFlush();const p=wkPu();p.hide=1;p.we_a=null;WK.W.fx.push({k:'die',x:me.x,y:me.z,a:3600,m:3600,u:{k:p.k,fa:me.yaw,me:1}});snd('boss');
  setTimeout(()=>{if(mode=='walk')modal(`<h2>You were killed</h2><p>${n?'Everything you collected on this trip is lost.':'You carried nothing, so nothing is lost.'} You wake up in your base.</p><button class="b red lg" data-a="wkhome">Go home</button>`)},1500)}
/* ---- what is around you ---- */
/* the top of a box here between two heights / is there no room to stand */
function wkTop(x,z,a,b){let h=null;for(const g of WK.col.values()){if(x<g.a||x>g.b||z<g.c||z>g.d)continue;for(const q of g.l)if(q[5]>a&&q[5]<=b&&x>q[0]&&x<q[1]&&z>q[2]&&z<q[3]&&(h==null||q[5]>h))h=q[5]}return h}
function wkBlocked(x,z,y){for(const g of WK.col.values()){if(x<g.a||x>g.b||z<g.c||z>g.d)continue;for(const q of g.l)if(q[5]>y+.05&&q[4]<y+1.1&&x>q[0]&&x<q[1]&&z>q[2]&&z<q[3])return 1}return 0}
/* is a round body of size r and height h free here? */
function weFree(x,z,y,r,h){for(const g of WK.col.values()){if(x<g.a-r||x>g.b+r||z<g.c-r||z>g.d+r)continue;for(const q of g.l){if(q[5]<=y+.05||q[4]>=y+h)continue;const a=x-Math.max(q[0],Math.min(q[1],x)),b=z-Math.max(q[2],Math.min(q[3],z));if(a*a+b*b<r*r)return 0}}return 1}
/* the lowest thing over your head, seen from height y */
function weCeil(x,z,y,r=.14){let c=1e9;for(const g of WK.col.values()){if(x<g.a-r||x>g.b+r||z<g.c-r||z>g.d+r)continue;for(const q of g.l)if(q[4]>y&&q[4]<c&&x>q[0]-r&&x<q[1]+r&&z>q[2]-r&&z<q[3]+r)c=q[4]}return c}
/* push the body out of walls, but never through a whole room: a roof over your head is not a wall. Returns the last box, WK.pi is 1 when the middle of the body is inside something */
function wePush(p,r,y,t){let hit=null;WK.pi=0;for(let k=0;k<2;k++){let any=0;for(const g of WK.col.values()){if(p.x<g.a-r||p.x>g.b+r||p.z<g.c-r||p.z>g.d+r)continue;for(const q of g.l){if(q[5]<=y+WSTEP||q[4]>=y+t-.06)continue;const nx=Math.max(q[0],Math.min(q[1],p.x)),nz=Math.max(q[2],Math.min(q[3],p.z)),dx=p.x-nx,dz=p.z-nz,d=dx*dx+dz*dz;if(d>=r*r)continue;
      if(d>1e-9){const s=Math.sqrt(d);p.x=nx+dx*r/s;p.z=nz+dz*r/s}else{const e=[p.x-q[0],q[1]-p.x,p.z-q[2],q[3]-p.z],i=e.indexOf(Math.min(...e));if(e[i]>.5){WK.pi=1;continue}if(i==0)p.x=q[0]-r;else if(i==1)p.x=q[1]+r;else if(i==2)p.z=q[2]-r;else p.z=q[3]+r}hit=q;any=1}}if(!any)break}return hit}
/* ---- going up and over things ---- */
/* what could be climbed in front of you: {k, top, e: the edge the hands take, to: where you end}. Low and thin things are jumped over, higher ones up to 2.15 climbed */
function wePlan(dx,dz,most=2.15){const me=WK.me;let top=null,L=.3;for(;L<=.95;L+=.09){const x=me.x+dx*L,z=me.z+dz*L,h=wkTop(x,z,me.y+.36,me.y+most);if(h!=null){top=h;break}}if(top==null)return null;
  const ex=me.x+dx*(L-.02),ez=me.z+dz*(L-.02),e=[ex,top,ez],up=weCeil(me.x,me.z,me.y+.5);if(up<top+.55)return null;
  /* is it thin, with lower ground behind it? */
  if(top-me.y<1.2)for(let D=L+.2;D<L+1.15;D+=.12){const x=me.x+dx*D,z=me.z+dz*D,t=wkTop(x,z,me.y+.36,me.y+most);if(t!=null){if(t>top+.1)break;continue}const X=x+dx*.3,Z_=z+dz*.3,g=wkGround(X,Z_,top-.45,.1);if(g>top-.36||top-g>3.2)break;const m=L+(D-L)/2;if(!weFree(me.x+dx*m,me.z+dz*m,top+.04,.12,.8)||!weFree(X,Z_,g+WSTEP,.22,.75))break;return{k:'o',top,e,to:[X,g,Z_],b:D-L}}
  for(const o of[.34,.22]){const x=ex+dx*o,z=ez+dz*o,g=wkGround(x,z,top,.05);if(Math.abs(g-top)>.3)continue;if(weFree(x,z,g+.05,.16,.78))return{k:'u',top:g,e,to:[x,g,z]}}return null}
function weClimb(p){const me=WK.me,h=p.top-me.y;me.climb={k:p.k,t:0,d:p.k=='o'?.5+p.b*.16+h*.1:.42+Math.max(0,h)*.4,x:me.x,y:me.y,z:me.z,to:p.to,e:p.e,top:p.top,a:Math.atan2(p.to[0]-me.x,p.to[2]-me.z),v:Math.hypot(me.vx,me.vz)};me.st=Math.max(0,me.st-(p.k=='o'?.07:.05+h*.04));me.air=0;me.vy=0;me.jb=0;me.sld=0;if(p.k=='u'&&!weFree(p.to[0],p.to[2],p.to[1]+.05,.16,1.15))me.crouch=1;wkNoise(me.x,me.z,me.crouch?3:6)}
/* jump, or climb what is in front of you if it is not too high. A press that comes a little too early is remembered */
function wkJump(){const me=WK.me;if(me.dead||wkIn())return;if(me.climb){if(me.climb.k=='l')weLeave(1);return}
  const s=Math.sin(me.yaw),c=Math.cos(me.yaw),v=Math.hypot(me.vx,me.vz);let p=me.st>.03||me.y<0?wePlan(s,c):null;if(!p&&v>.5)p=wePlan(me.vx/v,me.vz/v);if(p)return weClimb(p);
  if(!me.air||me.ct>0){if(me.crouch&&weCeil(me.x,me.z,me.y+.5)>me.y+WKV.stand){me.crouch=0;me.cf=0}const H=weCeil(me.x,me.z,me.y+.5)-me.y;if(H<WKV.duck+.1)return;me.vy=WKV.jump*(me.st<.08?.75:1)*(me.wet>.3?.7:1);me.air=1;me.ct=0;me.jb=0;me.st=Math.max(0,me.st-.08);wkNoise(me.x,me.z,6)}else me.jb=.2}
/* ---- ladders ---- */
function weLadder(r=.42){const me=WK.me;let b=null,bd=r;for(const g of WK.col.values()){if(me.x<g.a-1||me.x>g.b+1||me.z<g.c-1||me.z>g.d+1)continue;for(const q of g.l)if(q[6]=='l'&&me.y>q[4]-.5&&me.y<q[5]+.45){const d=Math.hypot(me.x-Math.max(q[0],Math.min(q[1],me.x)),me.z-Math.max(q[2],Math.min(q[3],me.z)));if(d<bd){bd=d;b=q}}}return b}
/* take hold of it. The thin side is the front; you stay on the side where you are, or on the open side when you come from above */
function weHold(q){const me=WK.me,ax=q[1]-q[0]<q[3]-q[2],mx=(q[0]+q[1])/2,mz=(q[2]+q[3])/2;let n=ax?[me.x<mx?-1:1,0]:[0,me.z<mz?-1:1];const at=(s,o)=>[ax?(s[0]<0?q[0]:q[1])+s[0]*o:mx,ax?mz:(s[1]<0?q[2]:q[3])+s[1]*o];
  if(me.y>q[5]-.5){const o=[-n[0],-n[1]],A=at(n,.3),B_=at(o,.3),ga=wkGround(A[0],A[1],q[5]-.7,.05),gb=wkGround(B_[0],B_[1],q[5]-.7,.05),fa=weFree(A[0],A[1],q[5]-.9,.15,.8),fb=weFree(B_[0],B_[1],q[5]-.9,.15,.8);if(fb&&(!fa||gb<ga-.3))n=o}
  const p=at(n,.3);me.climb={k:'l',q:q.slice(0,6),n,t:0,d:1,px:p[0],pz:p[1],fx:me.x,fz:me.z,fy:me.y,y0:Math.max(q[4],Math.min(q[5]-.75,me.y))};me.air=0;me.vy=0;me.crouch=0;me.cf=0;me.run=0;me.sld=0;snd('reload',.4)}
function weLeave(jump){const me=WK.me,c=me.climb;me.climb=null;me.lc=.5;me.vy=0;if(jump){me.vx=c.n[0]*2;me.vz=c.n[1]*2;me.vy=1.2;me.air=1}}
function weRungs(c,dt,iy){const me=WK.me,q=c.q,t=c.t+=dt;/* first the hands and feet find it */if(t<.28){const k=weS(t/.28);me.x=lerp(c.fx,c.px,k);me.z=lerp(c.fz,c.pz,k);me.y=lerp(c.fy,c.y0,k);return}
  const v=iy*(WK.in.sprint?2.2:1.45);me.x=c.px;me.z=c.pz;me.y+=v*dt;if(iy&&(c.s=(c.s||0)+Math.abs(v)*dt)>.44){c.s=0;wkNoise(me.x,me.z,4);snd('wall',.12)}
  if(v>0&&weCeil(c.px,c.pz,me.y+.5,.1)<me.y+WKV.stand-.05)me.y-=v*dt;
  if(v>0&&me.y>q[5]-.72){/* over the top: a floor in front, or else beside or behind */const th=c.n[0]?q[1]-q[0]:q[3]-q[2];for(const[a,b]of[[-c.n[0],-c.n[1]],[c.n[1],c.n[0]],[-c.n[1],-c.n[0]],[c.n[0],c.n[1]]])for(const o of[.62+th,.95+th]){const x=c.px+a*o,z=c.pz+b*o,g=wkGround(x,z,q[5]+.25,.05);if(Math.abs(g-q[5])<.75&&weFree(x,z,g+.05,.17,WKV.stand)){me.climb={k:'u',t:.25,d:.95,x:me.x,y:me.y,z:me.z,to:[x,g,z],e:[c.px+a*.3,g,c.pz+b*.3],top:g,a:Math.atan2(a,b),v:0};me.lc=.7;return}}me.y=Math.min(me.y,q[5]-.72)}
  const g=wkGround(me.x,me.z,me.y+.1,.05);if(v<0&&me.y<=g+.02){me.y=g;weLeave()}}
/* ---- one small step of time on your feet ---- */
function weStep(h,ix,iy,want){const me=WK.me,H=()=>me.crouch?WKV.duck:WKV.stand,s=Math.sin(me.yaw),c=Math.cos(me.yaw);
  /* the slope under you, when you stand on the land itself */
  const land=wkGy(me.x,me.z),on=!me.air&&me.y<land+.06;let gx=0,gz=0,sl=0;if(on){const e=.22;gx=(wkGy(me.x+e,me.z)-wkGy(me.x-e,me.z))/(2*e);gz=(wkGy(me.x,me.z+e)-wkGy(me.x,me.z-e))/(2*e);sl=Math.hypot(gx,gz)}
  me.sld=on&&sl>(me.sld?WKV.steep*.8:WKV.steep)?Math.min(1,(me.sld||0)+h*6):0;
  let tx=(s*iy-c*ix)*want,tz=(c*iy+s*ix)*want;if(on&&sl>.3&&!me.sld){/* uphill is slower */const u=(tx*gx+tz*gz)/((want||1)*sl);if(u>0){const k=1-Math.min(.5,(sl-.3)*.6)*u;tx*=k;tz*=k}}
  const v0=Math.hypot(me.vx,me.vz),k=me.sld?.8:me.air?2:Math.hypot(tx,tz)>v0?9:12,a=1-Math.exp(-k*h);me.vx+=(tx-me.vx)*a;me.vz+=(tz-me.vz)*a;
  if(me.sld){const g=WKV.grav*.8*sl/(1+sl*sl);me.vx-=gx*g*h;me.vz-=gz*g*h;const v=Math.hypot(me.vx,me.vz),m=6.5;if(v>m){me.vx*=m/v;me.vz*=m/v}}
  const ox=me.x,oz=me.z;me.x+=me.vx*h;me.z+=me.vz*h;const hit=wePush(me,.26,me.y,H());
  const inp=Math.hypot(ix,iy);if(hit){const mx=me.x-ox,mz=me.z-oz,lt=Math.hypot(tx,tz)||1,fx=tx/lt,fz=tz/lt,done=mx*fx+mz*fz;
    if(inp>.3&&done<want*h*.35&&!me.air){/* caught on the side of a door: slide to where it is open */let ok=0;for(const o of[.14,-.14,.26,-.26,.4,-.4])if(weFree(me.x+fz*o+fx*.4,me.z-fx*o+fz*.4,me.y+WSTEP,.24,H()-WSTEP-.06)&&weFree(me.x+fz*o,me.z-fx*o,me.y+WSTEP,.2,H()-WSTEP-.06)){const d=Math.sign(o)*Math.min(Math.abs(o),1.5*h);me.x+=fz*d;me.z-=fx*d;ok=1;break}
      if(!ok&&me.lc<=0){const q=hit[6]=='l'?hit:weLadder(.36);if(q){const cx_=(q[0]+q[1])/2-me.x,cz=(q[2]+q[3])/2-me.z;if((cx_*fx+cz*fz)>.4*Math.hypot(cx_,cz)&&me.y<q[5]-.9){weHold(q);return}}/* running at something low takes you over it */if(me.run2&&(me.av=(me.av||0)+h)>.07){me.av=0;const p=wePlan(fx,fz,1.05);if(p?.k=='o'){weClimb(p);return}}}}
    /* speed that goes into the wall is lost, so you do not stick to it */const r=1/Math.max(.001,h),rx=(me.x-ox)*r,rz=(me.z-oz)*r;if(Math.abs(rx)<Math.abs(me.vx))me.vx=lerp(me.vx,rx,.5);if(Math.abs(rz)<Math.abs(me.vz))me.vz=lerp(me.vz,rz,.5)}else me.av=0;
  let g=wkGround(me.x,me.z,me.y);if(!me.air&&g>me.y+.06&&weCeil(me.x,me.z,g+.45)<g+(WKV.duck+.02)){me.x=ox;me.z=oz;g=wkGround(me.x,me.z,me.y)}
  me.ct=Math.max(0,(me.ct||0)-h);me.jb=Math.max(0,(me.jb||0)-h);
  if(!me.air){if(me.y>g+.46){me.air=1;me.vy=0;me.ct=.12}else{me.y=g;me.vy=0}}
  else{me.vy-=WKV.grav*h;let y=me.y+me.vy*h;if(me.vy>0){const c_=weCeil(me.x,me.z,me.y+.45);if(y+H()>c_-.03){y=Math.max(me.y,c_-.03-H());me.vy=0}}else if(me.jb>0&&me.vy<.5){const p=wePlan(s,c,1.7);if(p){weClimb(p);return}}
    me.y=y;if(y<=g){const f=-me.vy;me.y=g;me.vy=0;me.air=0;me.lnd=f;WK.dv=(WK.dv||0)-Math.min(2.4,f*.3);if(f>9)wkHurt((f-8)*9,me.x,me.z,'fall');if(f>2){wkNoise(me.x,me.z,Math.min(20,4+f*1.5));if(f>4)for(let i=0;i<5;i++)a6_e(1,me.x+rn(.2),g+.08,me.z+rn(.2),rn(1),.3,rn(1),.7,.35,'#b79a6a',0,0,1.2,2,.3)}if(me.jb>0){me.jb=0;wkJump()}}}
  if(me.y<land-.6)me.y=land}
/* if you ever end up inside something, you are put back to the last free place */
function weSafe(dt){const me=WK.me,H=(me.crouch?WKV.duck:WKV.stand)-WSTEP-.1;if(!WK.pi&&weFree(me.x,me.z,me.y+WSTEP,.1,H)){me.sk=0;if(!me.air&&(me.okt=(me.okt||0)-dt)<0){me.okt=.4;(me.ok??=[0,0,0])[0]=me.x;me.ok[1]=me.y;me.ok[2]=me.z}return}
  if((me.sk=(me.sk||0)+dt)<.35)return;me.sk=0;for(let r=.25;r<2.6;r+=.25)for(let i=0;i<12;i++){const a=i/12*6.283,x=me.x+Math.cos(a)*r,z=me.z+Math.sin(a)*r,g=wkGround(x,z,me.y,.05);if(Math.abs(g-me.y)<1.2&&weFree(x,z,g+WSTEP,.24,H)){me.x=x;me.z=z;me.y=g;me.vx=me.vz=me.vy=0;return}}
  if(me.ok&&Math.hypot(me.ok[0]-me.x,me.ok[2]-me.z)<9){[me.x,me.y,me.z]=me.ok;me.vx=me.vz=me.vy=0}}
/* ---- the cameras ---- */
/* how far a ball of size r can fly before it meets a wall or the ground. Posts and trunks are too thin to matter, bushes too soft */
function weCast(o,d,L,r){let best=L;const S=(p,v,a,b)=>{if(Math.abs(v)<1e-7)return p<a||p>b?null:[-1e9,1e9];const t=(a-p)/v,u=(b-p)/v;return t<u?[t,u]:[u,t]};const lo=[o.x+Math.min(0,d.x*L)-r,o.z+Math.min(0,d.z*L)-r],hi=[o.x+Math.max(0,d.x*L)+r,o.z+Math.max(0,d.z*L)+r];
  for(const g of WK.col.values()){if(hi[0]<g.a||lo[0]>g.b||hi[1]<g.c||lo[1]>g.d)continue;for(const q of g.l){if(q[6]=='s'||q[6]=='l'||hi[0]<q[0]||lo[0]>q[1]||hi[1]<q[2]||lo[1]>q[3])continue;const thin=q[1]-q[0]<.55&&q[3]-q[2]<.55;let e=r;if(o.x>q[0]-e&&o.x<q[1]+e&&o.z>q[2]-e&&o.z<q[3]+e&&o.y>q[4]-e&&o.y<q[5]+e)e=.02;const a=S(o.x,d.x,q[0]-e,q[1]+e),b=a&&S(o.z,d.z,q[2]-e,q[3]+e),c=b&&S(o.y,d.y,q[4]-e,q[5]+e);if(!c)continue;const t0=Math.max(a[0],b[0],c[0]),t1=Math.min(a[1],b[1],c[1]);if(t1<Math.max(0,t0)||t0>best||t1<0)continue;if(thin&&t1<L-.05)continue;best=Math.max(0,t0)}}
  const n=Math.max(2,Math.ceil(best/.45));for(let i=1,p=0;i<=n;i++){const t=best*i/n;if(o.y+d.y*t<wkGy(o.x+d.x*t,o.z+d.z*t)+r*.9){let a=p,b=t;for(let k=0;k<6;k++){const m=(a+b)/2;o.y+d.y*m<wkGy(o.x+d.x*m,o.z+d.z*m)+r*.9?b=m:a=m}return a}p=t}return best}
const weO=V(0,0,0),weD=V(0,0,0);
/* from your eyes, or over a shoulder. It never goes through a wall: it comes closer at once and goes back slowly */
function wkAim(dt){const me=WK.me,c=me.car,r1=me.ride?.i,f=wkDir(),K=r=>1-Math.exp(-r*dt),up=c?1.5:r1==2?1:me.climb&&me.climb.k!='l'?me.climb.k=='o'?.74:1.02:me.crouch?WKV.low:WKV.eye,v=Math.hypot(me.vx,me.vz),A_=WK.aim||0;wkBob+=v*dt*2.4;const sk=shake*.12;
  if(WK.cy==null||Math.abs(WK.cy-me.y)>3)WK.cy=me.y;WK.cy=me.air?lerp(WK.cy,me.y,K(34)):lerp(WK.cy,me.y,K(15));WK.cu=lerp(WK.cu??up,up,K(11));WK.kr=lerp(WK.kr||0,0,K(7));WK.kp=lerp(WK.kp||0,0,K(7));
  /* a landing presses the head down for a moment */{const h=Math.min(.03,dt);WK.dv=(WK.dv||0)+(-(WK.dp||0)*220-(WK.dv||0)*22)*h;WK.dp=(WK.dp||0)+WK.dv*h}
  const run=v>2.6&&!me.air&&!c?1:0;WK.rn=lerp(WK.rn||0,run,K(5));const wk_=me.air||c||me.climb?0:Math.min(1,v/1.5);WK.bw=lerp(WK.bw||0,wk_,K(8));let roll=WK.kr;
  if(WK.view=='1'&&!me.dead){const am=1-A_*.8,b=Math.sin(wkBob*1.6)*(.012+.014*WK.rn)*WK.bw*am,sd=Math.cos(wkBob*.8)*(.008+.012*WK.rn)*WK.bw*am;WK.cn=0;eye.position.set(me.x+f.x*.07-Math.cos(me.yaw)*sd,WK.cy+WK.cu+b+(c?-.28:0)+Math.max(-.28,WK.dp),me.z+f.z*.07+Math.sin(me.yaw)*sd);roll+=sd*.35+(WK.in.mx||0)*-.012*wk_;
    if(c)eye.position.set(me.x+Math.sin(c.fa)*.12-Math.cos(c.fa)*-.3,WK.cy+1.32,me.z+Math.cos(c.fa)*.12-Math.sin(c.fa)*.3);
    else if(me.climb){/* do not look through the wall you climb */const L=weCast(weO.set(me.x,eye.position.y,me.z),weD.set(f.x,0,f.z).normalize(),.2,.1);eye.position.x=me.x+weD.x*Math.min(.02,L-.1);eye.position.z=me.z+weD.z*Math.min(.02,L-.1)}}
  else if(c||r1==2){/* behind the car */const o=weO.set(me.x,WK.cy+WK.cu+.12,me.z),b=weD.set(-f.x*6.6,-f.y*6.6+1,-f.z*6.6),L=b.length();b.multiplyScalar(1/L);const q=Math.max(.35,wkRay(o,b,L+.25)-.25);wkCd=q<wkCd?q:lerp(wkCd,q,K(5));eye.position.copy(o).addScaledVector(b,Math.min(L,wkCd));WK.cn=9}
  else{WK.in_=lerp(WK.in_||0,me.inside&&!me.dead?1:0,K(4));const rx=-Math.cos(me.yaw),rz=Math.sin(me.yaw),I_=WK.in_,side=lerp(lerp(.4,.3,I_),.36,A_),S=WK.sh??=1;
    /* the shoulder: yours to choose, but the camera changes sides by itself while a wall is in the way */
    const o=weO.set(me.x,WK.cy+WK.cu+.1+Math.max(-.25,WK.dp*.6),me.z),a=weCast(o,weD.set(rx*S,0,rz*S),side,.13),b=weCast(o,weD.set(-rx*S,0,-rz*S),side,.13);WK.sa??=1;if(WK.sa>0?a<side*.55&&b>a+.12:a>side*.95){if((WK.st_=(WK.st_||0)+dt)>(WK.sa>0?.18:.7)){WK.sa*=-1;WK.st_=0}}else WK.st_=0;
    const gx=S*WK.sa,room=WK.sa>0?a:b;WK.sx=lerp(WK.sx??gx*side,gx*Math.min(side,room),K(9));if(WK.sx>0)WK.sx=Math.min(WK.sx,S>0?a:b);else WK.sx=Math.max(WK.sx,-(S>0?b:a));o.x+=rx*WK.sx;o.z+=rz*WK.sx;
    const far=r1?4.2:me.dead?3.4:lerp(lerp(2.35+.35*WK.rn-(me.crouch?.25:0),1.55,I_),lerp(1.25,1.05,I_),A_),rise=(r1?.45:.06)+(me.dead?1:0);weD.set(-f.x*far,-f.y*far+rise,-f.z*far);const L=weD.length();weD.multiplyScalar(1/L);const q=Math.max(.12,weCast(o,weD,L,.15));
    if(q<wkCd){wkCd=q<L-.02?q:lerp(wkCd,q,K(10));WK.cw=.2}else if((WK.cw=(WK.cw||0)-dt)<0||q>=L-.01)wkCd=lerp(wkCd,q,K(I_>.5?3.2:4.5));wkCd=Math.min(wkCd,q<L-.02?q:9);eye.position.copy(o).addScaledVector(weD,wkCd);WK.cn=Math.hypot(eye.position.x-me.x,eye.position.z-me.z,(eye.position.y-WK.cy-WK.cu)*.8)}
  eye.position.x+=rn(sk);eye.position.y+=rn(sk);const r=wkKick*.012;wkKick=Math.max(0,wkKick-dt*7);eye.lookAt(eye.position.x+f.x,eye.position.y+f.y+r-WK.kp,eye.position.z+f.z);if(roll)eye.rotateZ(roll);
  const fv=lerp(62+3.5*WK.rn,(WK.view=='1'?62:60)*(WK.aimF||.72),wkIn()&&!me.ride?0:A_);if(Math.abs(eye.fov-fv)>.01)eye.fov=fv;eye.aspect=VW/VH;eye.updateProjectionMatrix();eye.updateMatrixWorld()}
/* ---- the game pad, by the standard layout. Left stick walks, right stick looks; A jump, B crouch, X take, Y car; triggers aim and shoot (brake and gas in a car); LB and RB change the gun; sticks pressed: run, other shoulder; cross: view, bag, medicine, seat; start: gear, back: profile ---- */
let wePd=[],weOn=0;
const weStk=(x,y,p)=>{const l=Math.hypot(x,y);if(l<.16)return[0,0];const k=Math.pow(Math.min(1,(l-.16)/.8),p)/l;return[x*k,y*k]};
function wePad(dt){const I_=WK.in,me=WK.me;let g=null;for(const p of navigator.getGamepads?.()||[])if(p&&p.connected&&p.axes.length>1&&(!g||p.mapping=='standard'&&g.mapping!='standard'))g=p;if(!g){if(weOn)wePadOff();return}
  const B_=i=>g.buttons[i]?.pressed||(g.buttons[i]?.value||0)>.35?1:0,now=g.buttons.map((_,i)=>B_(i)),hit=i=>now[i]&&!wePd[i],[lx,ly]=weStk(g.axes[0]||0,g.axes[1]||0,1.1),[rx,ry]=weStk(g.axes[2]||0,g.axes[3]||0,1.8),act=lx||ly||rx||ry||now.some(Boolean);
  if(act){if(!weOn)startSound();weOn=1}if(!weOn){wePd=now;return}
  if(wkUiOpen()){I_.px=I_.py=0;if(I_.pf){I_.pf=0;I_.fire=0}I_.pa=0;const box=$('#modal').hidden?$('#wkpane'):$('#modal'),L=[...box.querySelectorAll('button,[data-a]')].filter(e=>e.offsetParent&&!e.disabled),i=L.indexOf(document.activeElement),d=hit(13)||hit(15)?1:hit(12)||hit(14)?-1:0;if(d&&L.length)L[(i+d+L.length)%L.length].focus();if(hit(0)){(i>=0?L[i]:L.find(e=>/\b(b|on)\b/.test(e.className))||L[0])?.click()}if(hit(1)||hit(9))wkPanel(null);wePd=now;return}
  const car=!!me.car;I_.px=lx;I_.py=-ly;const q=dt*lerp(1,.5,WK.aim||0);I_.lx+=rx*3.1*q;I_.ly+=ry*2.1*q;
  if(car){I_.x=lx;I_.gas=now[7];I_.brake=now[6];I_.pc=1}else{if(I_.pc)I_.x=I_.gas=I_.brake=I_.pc=0;if(now[7]!=(I_.pf||0)){I_.pf=now[7];I_.fire=now[7]}I_.pa=now[6]}
  if(hit(0)&&!car)A.wkjump();if(hit(1)&&!wkIn())A.wkcrouch();if(hit(2))wkIn()?A.wkseat():A.wkuse();if(hit(3))A.wkride();if(hit(4))wkNextGun(-1);if(hit(5))wkNextGun(1);if(hit(10))A.wkrun();if(hit(11))A.weside();if(hit(12))A.wkview();if(hit(13))A.wkmed();if(hit(14))A.wkbag();if(hit(15)&&wkIn())A.wkseat();if(hit(9))A.wkgear();if(hit(8))A.wkprofile();wePd=now}
function wePadOff(){const I_=WK.in;weOn=0;wePd=[];I_.px=I_.py=I_.pa=0;if(I_.pf)I_.fire=I_.pf=0;if(I_.pc)I_.x=I_.gas=I_.brake=I_.pc=0}
/* ---- every frame ---- */
wkMod({name:'me',start(){const p=wkPu(),me=WK.me,I_=WK.in;Object.assign(p,{hide:0,k:'wman',we_a:null,atk:0,hit:0});WK.W.u.push(p);wkHurtN=0;WK.cy=WK.cu=WK.sx=null;wkCd=2.4;Object.assign(me,{climb:null,cf:0,sld:0,wet:0,ct:0,jb:0,lc:0,sk:0,ok:null,lnd:0,run2:0});Object.assign(I_,{keys:{},aim:0,pa:0,mr:0,px:0,py:0,fire:0});Object.assign(WK,{aim:0,dp:0,dv:0,kr:0,kp:0,sa:1,st_:0,in_:0});
    addEventListener('keydown',wkKey);addEventListener('keyup',wkKey);addEventListener('mousedown',weMouse);addEventListener('mouseup',weMouse);addEventListener('blur',weBlur);document.addEventListener('visibilitychange',weBlur)},
  stop(){removeEventListener('keydown',wkKey);removeEventListener('keyup',wkKey);removeEventListener('mousedown',weMouse);removeEventListener('mouseup',weMouse);removeEventListener('blur',weBlur);document.removeEventListener('visibilitychange',weBlur);weBlur();wePadOff();WK.aim=0},
  shift(dx,dy,dz){const me=WK.me,c=me.climb;if(WK.cy!=null)WK.cy+=dy;if(me.ok){me.ok[0]+=dx;me.ok[1]+=dy;me.ok[2]+=dz}if(!c)return;const p=a=>{if(a){a[0]+=dx;a[1]+=dy;a[2]+=dz}};if(c.k=='l'){c.px+=dx;c.pz+=dz;c.fx+=dx;c.fz+=dz;c.fy+=dy;c.y0+=dy;for(const i of[0,1])c.q[i]+=dx;for(const i of[2,3])c.q[i]+=dz;for(const i of[4,5])c.q[i]+=dy}else{c.x+=dx;c.y+=dy;c.z+=dz;c.top+=dy;p(c.to);p(c.e)}},
  btn:[{id:'weaimb',ic:'<circle cx="12" cy="12" r="8.500" fill="none" stroke="#fff" stroke-width="2.200"/><circle cx="12" cy="12" r="2.600" fill="#ffc94a"/><path d="M12 1v5M12 18v5M1 12h5M18 12h5" stroke="#fff" stroke-width="2.200"/>',l:'Aim',a:'weaim',show:()=>!WK.me.car&&WK.me.ride?.i!=2&&!WK.me.dead},{id:'wesideb',ic:'<circle cx="12" cy="6" r="3.500" fill="#fff"/><path d="M6 21v-5c0-4 12-4 12 0v5" fill="#fff"/><path d="M4 9L1 12l3 3M20 9l3 3-3 3" stroke="#ffc94a" stroke-width="2.400" fill="none" stroke-linecap="round"/>',l:'Side',a:'weside',show:()=>WK.view=='3'&&!wkIn()&&(WK.aim||0)>.3&&!WK.me.dead}],
  use(){const me=WK.me;if(me.climb||me.air)return null;const q=weLadder(.75);return q?me.y>q[5]-.9?{t:'Ladder',l:'Climb down',f:()=>weHold(q)}:{t:'Ladder',l:'Climb',f:()=>weHold(q)}:null},
  tick(dt){const me=WK.me,I_=WK.in,K=I_.keys,p=wkPu();wePad(dt);me.cool-=dt;WK.ht=Math.max(0,(WK.ht||0)-dt);WK.hm=Math.max(0,(WK.hm||0)-dt);if(p.hp<1e6){const d=1e6-p.hp;p.hp=1e6;wkHurt(d*.22,p.x,p.y,'enemy')}
    /* looking around is slower while aiming, by as much as the picture is larger */
    const zoom=Math.tan(eye.fov*Math.PI/360)/.6009;me.yaw-=I_.lx*zoom;me.pitch=Math.max(-1.25,Math.min(1.25,me.pitch+I_.ly*zoom));I_.lx=I_.ly=0;if(me.dead)return;
    if((wkHurtT-=dt)<0){wkHurtT=1.5;wkHurtSend();if(WS.run){WS.run.x=wkX(me.x);WS.run.z=wkZ(me.z)}}if((me.rec-=dt)<0&&me.hp<wkMaxHp()*.4)me.hp+=dt*1.5;
    let ix=(K.KeyD||K.ArrowRight?1:0)-(K.KeyA||K.ArrowLeft?1:0)+I_.x+(I_.px||0),iy=(K.KeyW||K.ArrowUp?1:0)-(K.KeyS||K.ArrowDown?1:0)+I_.y+(I_.py||0);const L=Math.hypot(ix,iy);if(L>1){ix/=L;iy/=L}I_.mx=ix;I_.my=iy;
    const mount=me.ride?.i==1,am=!me.car&&me.ride?.i!=2&&!me.climb&&!wkUiOpen()&&(I_.aim||I_.mr||I_.pa)?1:0;WK.aim=am?Math.min(1,(WK.aim||0)+dt/.17):Math.max(0,(WK.aim||0)-dt/.14);
    if(me.car||me.ride){p.hide=me.car?1:p.hide;p.atk=Math.max(0,p.atk-dt*6);me.hidden=0;me.vx=me.vz=0;me.st=Math.min(1,me.st+dt*.16);I_.st=me.car?lerp(I_.st||0,ix,Math.min(1,dt*7)):0;if(mount&&(I_.fire||K.Fire)&&!wkUiOpen())wkShoot();return}
    me.lc=Math.max(0,(me.lc||0)-dt);const c=me.climb;I_.sprint=me.run||K.ShiftLeft||K.ShiftRight;let run=0;
    if(c?.k=='l')weRungs(c,dt,Math.abs(iy)>.2?iy:0);
    else if(c){const t=c.t+=dt,k=Math.min(1,t/c.d),q=(a,b)=>{const u=Math.max(0,Math.min(1,(k-a)/(b-a)));return u*u*(3-2*u)};
      if(c.k=='o'){/* over it: the feet clear the top, and the speed is kept */const h=k<.42?lerp(c.y,c.top-.06,q(0,.42)):lerp(c.top-.06,c.to[1],Math.pow(q(.5,1),1.3)),m=q(.08,1)*.55+Math.max(0,(k-.08)/.92)*.45;me.x=lerp(c.x,c.to[0],m);me.z=lerp(c.z,c.to[2],m);me.y=h}
      else{/* up: the hands take the edge, the arms pull, one knee, stand up */const y=lerp(c.y,c.to[1],q(.16,.86)*.96+q(.8,1)*.04),m=q(.5,.98),n=q(0,.2)*Math.max(0,1-.29/(Math.hypot(c.e[0]-c.x,c.e[2]-c.z)||1)),x=lerp(c.x,c.e[0],n),z=lerp(c.z,c.e[2],n);me.x=lerp(x,c.to[0],m);me.z=lerp(z,c.to[2],m);me.y=y}
      const d=weW(c.a-p.fa);p.fa+=d*Math.min(1,dt*16);me.vx=me.vz=me.vy=0;me.air=0;if(k>=1){me.climb=null;me.y=c.to[1];if(c.k=='o'&&iy>.2){const v=Math.min(c.v,WKV.run);me.vx=Math.sin(c.a)*v;me.vz=Math.cos(c.a)*v}me.lnd=c.k=='o'?3:1}}
    else{run=I_.sprint&&iy>.2&&me.st>.03&&!me.crouch&&!am&&!(me.wet>.35);me.run2=run;
      /* water: up to the knee it only slows you */
      let wet=0;if(typeof wkWaterAt=='function'){const d=+wkWaterAt(wkX(me.x),wkZ(me.z))||0;wet=Math.max(0,Math.min(1.2,d-Math.max(0,me.y-wkGy(me.x,me.z))))}me.wet=wet;
      const sp=(me.crouch?WKV.crouch:run?WKV.run*(1+WS.l.run*.06):WKV.walk*(am?.68:1))*(wkLoad(WS.run?.bag)>wkSlots()*.9?.85:1)*(iy<-.1&&!me.crouch?.85:1)*(1-Math.min(.62,wet*.85)),n=Math.max(1,Math.ceil(dt*60-.01));for(let i=0;i<n&&!me.climb&&!me.dead;i++)weStep(dt/n,ix,iy,sp);if(me.dead)return;weSafe(dt);
      /* no room to stand up: you stay down until there is */
      if(!me.climb&&!me.air){const h=weCeil(me.x,me.z,me.y+.5)-me.y;if(!me.crouch&&h<WKV.stand-.02){me.crouch=1;me.cf=1}else if(me.cf&&h>WKV.stand+.03){me.crouch=0;me.cf=0}}if(!me.crouch)me.cf=0;
      const v=Math.hypot(me.vx,me.vz);me.st=Math.max(0,Math.min(1,me.st+dt*(run&&v>2?-.1/(1+WS.l.run*.15):v>.4?.07:.16)));if(me.st<=.03)me.run=0;
      if(!me.air&&v>.4&&!me.climb){me.step=(me.step||0)+v*dt;if(me.step>(run?1.21:me.crouch?.55:.74)){me.step=0;wkNoise(me.x,me.z,(me.crouch?1.5:(run?17:7)*(1-WS.l.quiet*.1))+wet*8);wkAll('foot',run);if(run&&!me.inside&&!wet&&Math.random()<.7)a6_e(1,me.x,me.y+.05,me.z,rn(.2),.25,rn(.2),.6,.25,'#b79a6a',0,0,1.3,1,.22)}}
      if((I_.fire||K.Fire)&&!wkUiOpen())wkShoot()}
    const ins=wkInside();me.inside=ins?1:0;const V_=Math.hypot(me.vx,me.vz);let hd=0;for(const c of WK.ch.values())if(c.hide)for(const q of c.hide)if(Math.hypot(wkX(me.x)-q[0],wkZ(me.z)-q[1])<q[2]&&Math.abs(me.y+WK.oy-q[3])<1.2)hd=1;me.hidden=me.crouch&&hd&&V_<.5?1:0;
    Object.assign(p,{x:me.x,y:me.z,py:me.y-(me.crouch?.12:0),mv:V_>.3?1:0,hide:WK.view=='1'?1:0});p.t+=dt*Math.max(.3,V_*.75);p.atk=Math.max(0,p.atk-dt*6);if(!me.climb)p.fa=weW(p.fa+weW(me.yaw-p.fa)*(1-Math.exp(-dt*(WK.aim>.3?30:14))));else if(me.climb.k=='l')p.fa=weW(p.fa+weW(Math.atan2(-me.climb.n[0],-me.climb.n[1])-p.fa)*Math.min(1,dt*14))},
  draw(){let e=$('#wehid');const w=$('#wk');if(!e&&w){e=document.createElement('div');e.id='wehid';w.insertBefore(e,w.firstChild)}if(e){const o=WK.me.hidden&&!WK.me.dead?'on':'';if(e.className!=o)e.className=o}const b=$('#weaimb');if(b){if(b.parentNode.id=='wkmore'){$('#wkacts').append(b,$('#wesideb'))}const o=!!(WK.in.aim||WK.in.pa);if(b.classList.contains('on')!=o)b.classList.toggle('on',o)}}});
Object.assign(A,{weaim(){},weside(){WK.sh=-(WK.sh||1);WK.sa=1;wkHud()}});
/* the aim button: hold it to aim, or tap it to keep aiming until the next tap. The finger on it also turns your head */
{let id=null,o=null,t=0,was=0;document.addEventListener('pointerdown',e=>{if(!WK.on||!e.target.closest?.('#weaimb'))return;e.preventDefault();startSound();id=e.pointerId;o=pt(e);t=performance.now();was=WK.in.aim;WK.in.aim=1},true);
  addEventListener('pointermove',e=>{if(e.pointerId!==id||!o)return;const n=pt(e);if(Math.hypot(n[0]-o[0],n[1]-o[1])>14)t=0;WK.in.lx+=(n[0]-o[0])*.0062;WK.in.ly+=(n[1]-o[1])*.0052;o=n});
  for(const k of['pointerup','pointercancel'])addEventListener(k,e=>{if(e.pointerId!==id)return;id=o=null;WK.in.aim=performance.now()-t<260?was?0:1:0})}
/* the window loses the keyboard: nothing stays pressed */
function weBlur(){const I_=WK.in;I_.keys={};I_.fire=I_.mr=I_.gas=I_.brake=0;if(document.hidden)I_.aim=0}
/* the mouse, while the picture holds it: left shoots, right aims, the wheel button changes the shoulder */
function weMouse(e){const d=e.type=='mousedown',I_=WK.in;if(!d){if(e.button==0)I_.fire=0;if(e.button==2)I_.mr=0;return}if(document.pointerLockElement!=cv||wkUiOpen())return;if(e.button==0)I_.fire=1;else if(e.button==2)I_.mr=1;else if(e.button==1){e.preventDefault();A.weside()}}
/* keyboard and mouse */
function wkKey(e){const d=e.type=='keydown';if(/INPUT|TEXTAREA/.test(document.activeElement?.tagName))return;const k=e.code;WK.in.keys[k]=d;if(['Space','ArrowUp','ArrowDown','Tab'].includes(k))e.preventDefault();if(!d||e.repeat)return;
  if(k=='Escape'&&wkUiOpen())return wkPanel(null);if(!$('#modal').hidden)return;
  const f={Space:wkJump,KeyC:()=>A.wkcrouch(),KeyE:()=>A.wkuse(),KeyF:()=>A.wkride(),KeyX:()=>A.wkseat(),KeyV:()=>A.wkview(),KeyB:()=>A.wkbag(),KeyI:()=>A.wkbag(),KeyG:()=>A.wkgear(),KeyP:()=>A.wkprofile(),KeyQ:()=>wkNextGun(1),KeyH:()=>A.wkmed(),KeyY:()=>A.weside()}[k];if(f){startSound();f()}}
const wkNextGun=d=>{const L=Object.keys(guns).filter(k=>guns[k].own),i=L.indexOf(S.weapon);const k=L[(i+d+L.length)%L.length];if(k&&k!=S.weapon){A.equip(k);snd('reload',.7);WK.me.cool=.4;wkHud()}};
/* a finger or the mouse on the picture turns your head. On a computer a click takes hold of the mouse */
const wkP=new Map();let wkMd=0;
function wkDown(e){if(e.pointerType=='mouse'){if(document.pointerLockElement==cv)return;if(!wkUiOpen()&&!WK.me.dead)try{cv.requestPointerLock()?.catch?.(()=>{})}catch{}}wkP.set(e.pointerId,pt(e))}
addEventListener('pointermove',e=>{if(!WK.on)return;if(document.pointerLockElement==cv){WK.in.lx+=e.movementX*.0023;WK.in.ly+=e.movementY*.0021;return}const o=wkP.get(e.pointerId);if(!o)return;const n=pt(e);wkP.set(e.pointerId,n);WK.in.lx+=(n[0]-o[0])*.0062;WK.in.ly+=(n[1]-o[1])*.0052});
for(const k of['pointerup','pointercancel'])addEventListener(k,e=>{wkP.delete(e.pointerId)});
