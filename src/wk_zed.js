/* ---------- walking: the dead outside. Who is where, what they notice, how they hunt. Ways are found in wk_nav.js ----------
   Every place has its dead, the same ones for everybody: street by street, asleep in houses, and hordes that travel from town to town. A place is a "slot" with a fixed number (nid, from 2^30 up; bit 29 = asleep in a house).
   The phone that is nearest to a slot lets it walk (u.wz), the others only see it (u.rz). Who was killed stays away until the next half hour.
   State u.st: 'sleep', 'idle', 'look' (goes to see what that was), 'hunt', 'search'. u.aw 0 to 1.4 = how sure it is that somebody is there. u.gx, u.gz = the place it has in mind (local units) */
const WKZ_={day:{walker:6,runner:2,crawler:2,hound:1,bomber:.5},night:{walker:5,runner:4,crawler:2,hound:1.5,spitter:1,screamer:1,bomber:1,leaper:1,armored:.5,brute:.3}};
const wkPick=(T_,q=Math.random())=>{let s=0;for(const k in T_)s+=T_[k];s*=q;for(const k in T_)if((s-=T_[k])<=0)return k;return'walker'};
/* how often a kind is met. If the kinds carry day and night themselves (Z[kind].day), those numbers count */
let wi_tb=null;const wi_mix=n=>{if(!wi_tb){wi_tb=[{},{}];let k=0;for(const q in Z)for(const[i,f]of['day','night'].entries())if(Z[q][f]>0){wi_tb[i][q]=Z[q][f];k++}if(k<9)wi_tb=[WKZ_.day,WKZ_.night]}return wi_tb[n>.5?1:0]};
/* what a kind does beside walking and biting. U[kind].ai may add to it or change it. brk: how well it breaks things, burst: runs in bursts, pack: comes with so many, flank: comes from the side, nose: how far it smells, keep: stays so far away, call: how far its scream reaches, leap: how far it jumps, boom: blows up beside you, rush: runs you down, hop: gets on boxes fast.
   From Z[kind], if it is there: sight, hear, brave (turns back when badly hurt), breaks, climb (goes over walls), quiet (gives no sound), air (flies) */
const WI_K={runner:{burst:1},crawler:{low:1,see:19},hound:{pack:3,flank:1,nose:4.5,hop:1},spitter:{keep:5},screamer:{call:70},leaper:{leap:8,hop:1},bomber:{boom:1},armored:{brk:2.5},shield:{brk:1.5},digger:{brk:1.5},brute:{brk:5,rush:1},caller:{keep:6,call:50},giant:{brk:9},ogre:{brk:9,rush:1},crusher:{brk:9,rush:1},brood:{brk:6}},wi_aiC={};
const wi_ai=k=>wi_aiC[k]??=(()=>{const z=Z[k]||{},a={brk:1,nose:2,see:z.sight?z.sight*1.25:30,hear:1,brave:1,...(U[k].rg?{keep:U[k].rg*1.3}:{}),...WI_K[k]};for(const f of['hear','brave','climb','quiet','air'])if(z[f]!=null)a[f]=z[f];if(z.breaks!=null)a.brk=z.breaks;if(z.hide)a.flank=1;if(z.climb)a.hop=1;if(!WI_K[k]&&U[k].sp>1.4)a.burst=1;return{...a,...U[k].ai}})();
/* most at once: near ones think and find ways, far ones only stroll. far = how far out they are put */
const WI_CAP=LOWQ?{act:25,all:44,far:74}:{act:60,all:105,far:116};
function wkZed(k,x,z,l=1){const u=spawn(WK.W,k,x,z,'z',l);u.wz=1;u.st='idle';u.fa=Math.random()*6.283;u.wt=Math.random()*6;u.lt=Math.random()*.4;u.aw=0;u.seen=0;u.py=wkGround(x,z,wkGy(x,z)+.5);u.ax=wkX(x);u.az=wkZ(z);u.bv=.9+Math.random()*.2;u.sd=Math.random()<.5?-1:1;return u}
/* one of the dead fell by your hand */
function wkCount(u){(WK.kl??={})[u.k]=(WK.kl[u.k]||0)+1;WK.klt??=2;const c=killPay(u.k,2);WK.W.fx.push({k:'txt',x:u.x,y:u.y,z:u.py,t:'+'+c,c:'#ffd34a',a:1.1});wkAll('killed',u)}
/* ---- who belongs where ---- */
const WI_SEED=0x40000000,wi_done=new Map(),wi_ep=()=>Math.floor(wkEnv().t/18e5),wi_nid=s=>(wkSeed(s)&0x1fffffff)|WI_SEED,wi_zdel=u=>{const L=WK.W.u,i=L.indexOf(u);if(i>=0)L.splice(i,1);u.hp=0;u.pq=null};
/* the dead of one piece of land: [{nid,x,z: world,r: from which level on it is there,q: draws its kind,y: floor of a house}]. Little knots of them, not an even spread */
function wi_slots(c,ep){if(c.wi?.ep==ep)return c.wi.L;const L=[],t=wkTownAt(c.x+32,c.z+32,20),s=t?t.s:0,n=[3,8,14,20][s],r=rng(wkSeed('wi'+c.k+'|'+ep));let cx_=0,cz=0;
  for(let i=0;i<n;i++){if(i%4==0||!s){cx_=c.x+r()*WKC;cz=c.z+r()*WKC}const x=cx_+(r()+r()-1)*7,z=cz+(r()+r()-1)*7,q=r(),v=(i*.618+.5)%1;if(!wkPinNear(x,z,36))L.push({nid:wi_nid(c.k+'|'+i),x,z,r:v,q,s})}
  for(const h of c.p.h){const m=r()<(s==3?.62:.5)?1+(r()*(s==3?3.4:2.4)|0):0;for(let i=0;i<4;i++){const a=r(),b=r(),q=r();if(i<m)L.push({nid:wi_nid(h.id+'|'+i)|0x20000000,x:h.x+(a-.5)*(Math.min(h.w,h.d)-1.6),z:h.z+(b-.5)*(Math.min(h.w,h.d)-1.6),r:0,q,s,h,f:h.fl>1&&h.dm!=3?q*97%1*h.fl|0:0})}}
  c.wi={ep,L};return L}
/* hordes: each one walks up and down between two towns, slowly, for ever. Where it is depends on the clock only */
let wi_rtL=null;function wi_routes(){if(wi_rtL)return wi_rtL;const T_=wkTowns(),L=[],use=new Set(),add=(a,b)=>{if(!a||!b||a==b)return;const k=[a.n,b.n].sort().join('|');if(use.has(k))return;use.add(k);const r=rng(wkSeed(k));L.push({k,a,b,L:Math.hypot(a.x-b.x,a.z-b.z),ph:r()*2,sp:.6+r()*.25,n:9+(r()*9|0),w:r()*40,m:1+r()*2,s:r()*6.283})};
  for(const c in ROADS){const s=ROADS[c].s.map(q=>T_.find(t=>Math.hypot(t.x-q[2]*WKK,t.z-q[3]*WKK)<150));for(let i=1;i<s.length;i++)add(s[i-1],s[i])}for(const t of T_)T_.filter(q=>q!=t).sort((a,b)=>Math.hypot(a.x-t.x,a.z-t.z)-Math.hypot(b.x-t.x,b.z-t.z)).slice(0,2).forEach(q=>add(t,q));return wi_rtL=L}
function wi_horde(h,t){const at=u=>{u=((u%2)+2)%2;const f=u<1?u:2-u,w=Math.sin(f*Math.PI*2*h.m+h.s)*h.w*Math.sin(f*Math.PI),dx=(h.b.x-h.a.x)/h.L,dz=(h.b.z-h.a.z)/h.L;return[h.a.x+dx*f*h.L-dz*w,h.a.z+dz*f*h.L+dx*w]},u=t/1000*h.sp/h.L+h.ph,p=at(u),q=at(u+2/h.L);return[p[0],p[1],Math.atan2(q[0]-p[0],q[1]-p[1])]}
const wi_off=(i,a)=>{const r=.95*Math.sqrt(i+.4),b=i*2.4,x=Math.cos(b)*r,z=Math.sin(b)*r*1.7;return[x*Math.cos(a)+z*Math.sin(a),z*Math.cos(a)-x*Math.sin(a)]};
/* would somebody see it appear? */
function wi_vis(x,y,z,d){if(d>(LOWQ?64:98))return 0;if(d<24)return 1;const f=wkDir(),e=eye.position;if((x-e.x)*f.x+(z-e.z)*f.z<d*.35)return 0;return wkSee(e.x,e.y,e.z,x,y+1.2,z)}
/* fill the land around you: the nearest empty slots first */
let wi_t0=0,wi_px=0,wi_pz=0;
function wi_pop(n){const me=WK.me,w=WK.W,X=wkX(me.x),Z_=wkZ(me.z),ep=wi_ep(),mine=[],have=new Set(),P=[...wkOth.values()],C_=[];let all=0;for(const u of w.u){if(u.wz){mine.push(u);all++;if(u.nid)have.add(u.nid)}else if(u.rz){have.add(u.rz[1]);all++}}
  /* the others count too: together you meet as many as one alone would, and a bit more */
  const cap=Math.round(WI_CAP.all*(1+Math.min(2,P.length)*.15)),free=(s,d)=>!have.has(s.nid)&&!(wi_done.get(s.nid)>=ep)&&!(WK.home&&Math.hypot(s.x-WK.ox-15,s.z-WK.oz-15)<46)&&P.every(o=>{const e=Math.hypot(wkX(o.x)-s.x,wkZ(o.y)-s.z);return e>d||e==d});
  for(const c of WK.ch.values()){if(Math.hypot(Math.max(c.x-X,0,X-c.x-WKC),Math.max(c.z-Z_,0,Z_-c.z-WKC))>WI_CAP.far)continue;for(const s of wi_slots(c,ep)){const d=Math.hypot(s.x-X,s.z-Z_);if(d>(s.h?46:WI_CAP.far)||s.r>=lerp([.3,.38,.4,.42][s.s],1.01,n)||!free(s,d))continue;C_.push([d-(s.h?20:0),s,d])}}
  const now=wkEnv().t;for(const h of wi_routes()){const p=wi_horde(h,now);h.p=p;if(Math.hypot(p[0]-X,p[1]-Z_)>WI_CAP.far+9)continue;const m=Math.round(h.n*lerp(1,1.8,n)*(LOWQ?.6:1));for(let i=0;i<m;i++){const o=wi_off(i,p[2]),s={nid:h.id0?h.id0+i:(h.id0=wi_nid('h'+h.k)&~63|WI_SEED)+i,x:p[0]+o[0],z:p[1]+o[1],q:(i*.618+h.ph)%1,hd:h,i,s:1},d=Math.hypot(s.x-X,s.z-Z_);if(d<WI_CAP.far+9&&free(s,d))C_.push([d-15,s,d])}}
  C_.sort((a,b)=>a[0]-b[0]);if(Math.hypot(X-wi_px,Z_-wi_pz)>70)wi_t0=0;wi_px=X;wi_pz=Z_;const first=wi_t0<1;let left=first?70:4,look=14;for(const[,s,d]of C_){if(left<1||look<1)break;if(s.no>WK.t&&!first)continue;
    if(all>=cap){/* full: a far idle one makes room */let f=null,fd=d+22;for(const u of mine)if(u.hp>0&&u.st=='idle'&&!u.pin){const e=Math.hypot(u.x-me.x,u.y-me.z);if(e>fd&&(e>98||!wi_vis(u.x,u.py,u.y,e))){fd=e;f=u}}if(!f)break;wi_zdel(f);all--}
    let x=s.x-WK.ox,z=s.z-WK.oz,y=s.h?(s.h.y??wkH(s.h.x,s.h.z))-WK.oy+.1:wkGy(x,z);if(s.f){/* upstairs, if there is a floor */const h=y+s.f*2.9;if(Math.abs(wkGround(x,z,h+.2)-h)<.4)y=h;else s.f=0}for(let i=0;i<5&&(wkBlocked(x,z,y+.12)||s.h&&wkBlocked(x+.2,z+.2,y+.12));i++){x=s.x-WK.ox+rn(s.h?2:4);z=s.z-WK.oz+rn(s.h?2:4);if(!s.h)y=wkGy(x,z)}if(wkBlocked(x,z,y+.12))continue;
    if(!first)look--;if(!s.h&&(first?d<26:wi_vis(x,y,z,d))||s.h&&d<9||P.some(o=>Math.hypot(o.x-x,o.y-z)<20)){s.no=WK.t+1.5+Math.random()*2;continue}
    const k=s.h?wkPick({walker:7,runner:1.5,crawler:1.5},s.q):wkPick(wi_mix(n),s.q),K=wi_ai(k),m=s.hd||s.h?1:K.pack||1;
    for(let i=0;i<m;i++){const id=i?wi_nid(s.nid+'+'+i):s.nid;if(i&&(have.has(id)||wi_done.get(id)>=ep))continue;const u=wkZed(k,x+(i?rn(1.2):0),z+(i?rn(1.2):0),1+(n>.5?1:0)+(s.s>2&&s.q>.6?1:0));u.py=wkGround(u.x,u.y,y+.3);u.nid=id;have.add(id);u.sl=1;if(s.h){u.st='sleep';u.lie=s.q*7%1<.55?1:0;u.rs=s.q*13%1;/* the angle also tells the other phones: over 3.3 it lies */u.fa=u.lie?3.4+Math.random()*2.8:Math.random()*3.1}if(s.hd){u.hd=s.hd;u.hi=s.i}all++;left--}}}
/* ---- senses ---- */
/* a noise runs through all of the dead once. Walls between take a good part of it. q.at: the place it speaks of, if that is another one */
function wi_hear(q){let rays=10;for(const u of WK.W.u){if(!u.wz||u.hp<=0||u==q.u)continue;const d=Math.hypot(q.x-u.x,q.z-u.y)/wi_ai(u.k).hear;if(d>q.r)continue;if(u.st=='hunt'&&u.seen>2||u.hw>WK.t&&u.hr>=q.r)continue;let r=q.r;if(d>r*.5&&!(rays-->0?wkSee(q.x,wkGy(q.x,q.z)+1.1,q.z,u.x,u.py+1.1,u.y):Math.random()<.5))r*=.6;if(d>r)continue;
    const l=1-d/r;if(u.st=='sleep'){if(l>.3+u.rs*.4)wi_wake(u);else continue}u.hw=WK.t+.9;u.hr=q.r;const e=q.at||[q.x,q.z],b=d*.16;u.gx=e[0]+rn(b);u.gz=e[1]+rn(b);if(u.st=='hunt')continue;u.st='look';u.quick=q.r>24;u.wt=7+q.r*.22+Math.random()*4;u.rx=.1+Math.random()*.6;u.path=null;if(q.r>20)u.aw=Math.max(u.aw,.45)}}
function wi_wake(u){if(u.st!='sleep')return;u.st='look';u.gx=u.x;u.gz=u.y;u.wt=5;u.rx=u.lie?1.5:.5;snd('groan',Math.max(.15,1-Math.hypot(u.x-WK.me.x,u.y-WK.me.z)/18))}
/* it is sure now: those close by come along, and the ones that scream call the whole street */
function wi_alarm(u,g){const d=Math.hypot(g.x-u.x,g.z-u.y),K=wi_ai(u.k);if(!K.low&&!K.quiet&&Math.random()<.5)snd('groan',Math.max(.15,1-d/42));for(const o of WK.W.u)if(o.wz&&o!=u&&o.hp>0&&o.st!='hunt'&&o.st!='sleep'&&Math.hypot(o.x-u.x,o.y-u.y)<11&&o.st!='look'){o.st='look';o.gx=g.x+rn(1.5);o.gz=g.z+rn(1.5);o.wt=8;o.rx=.2+Math.random()*.7;o.aw=Math.max(o.aw,.6)}}
/* what u notices of g at distance d. el = seconds since it looked the last time */
function wi_sense(u,g,d,n,el){const K=wi_ai(u.k);u.vis=0;if(g.dead||g.safe){u.aw=Math.max(0,u.aw-el*.4);return}const asleep=u.st=='sleep',dx=g.x-u.x,dz=g.z-u.y,c=(dx*Math.sin(u.fa)+dz*Math.cos(u.fa))/(d||1),lit=g.lamp?1:lerp(1,.4,n)*(g.inside?.8:1);
  let R=asleep||g.hidden?0:K.see*WK.sns.see*lit*(g.car?1.7:g.crouch?.46:1)*(g.v<.3?.8:g.v>2.6?1.2:1)*(c>.45?1:c>-.15?.5:.12)*(u.st=='hunt'?1.5:u.aw>.4?1.2:1);
  const nose=(g.hidden?.95:asleep?(g.crouch?.8:1.9):K.nose*(g.crouch?.75:1)),near=d<nose;if((d<R||near)&&(d<.7&&Math.abs(g.y-u.py)<1.5||wkSee(u.x,u.py+(K.low?.5:1.05),u.y,g.x,g.y+(g.crouch?.5:1),g.z))){u.vis=d<R||d<1.4?1:.5;u.aw=Math.min(1.4,u.aw+el*Math.max(near?(g.hidden?.35:1.1):0,d<R?.4+2.9*(1-d/R):0))}else u.aw=Math.max(0,u.aw-el*(u.st=='hunt'?.12:.2));
  /* shot at: it knows */if(u.seen>5.5){u.aw=1.2;if(asleep)wi_wake(u);if(u.st!='hunt'){u.st='hunt';wi_alarm(u,g);u.gx=g.x+rn(d*.1);u.gz=g.z+rn(d*.1);u.seen=5;u.path=null}}
  if(asleep){if(u.aw>.8)wi_wake(u);return}
  if(u.vis&&u.aw>=1){if(u.st!='hunt'){u.st='hunt';wi_alarm(u,g);u.path=null}u.seen=4.5;u.gx=g.x;u.gz=g.z;u.ty=g.y;u.gvx=g.vx||0;u.gvz=g.vz||0;u.lost=0}
  else if(u.vis&&u.aw>.35&&u.st!='hunt'){/* what was that? */if(u.st!='look'){u.rx=.4+Math.random()*.5;u.quick=0}u.st='look';u.gx=g.x+rn(1);u.gz=g.z+rn(1);u.wt=Math.max(u.wt,5)}
  if(K.call&&u.st=='hunt'&&u.vis&&!(u.sc>WK.t)){u.sc=WK.t+13+Math.random()*5;u.hold=1.4;snd('scream',Math.max(.2,1-d/60));WK.noise.push({x:u.x,z:u.y,r:K.call,t:1,u,at:[g.x,g.z]})}}
/* several look for you around the same place: each takes another side of it */
const wi_sr=[];function wi_search(u){const x=wkX(u.gx),z=wkZ(u.gz);let s=wi_sr.find(s=>s.t>WK.t&&Math.hypot(s.x-x,s.z-z)<9);if(!s){s={x,z,t:0,n:0,b:Math.random()*6.283};wi_sr.push(s);if(wi_sr.length>12)wi_sr.shift()}s.t=WK.t+14;u.st='search';u.sr=s;u.si=s.n++;u.sk=0;u.wt=12+Math.random()*10;u.path=null;wi_next(u)}
function wi_next(u){const s=u.sr,a=s.b+u.si*2.4+u.sk*1.7,r=1.5+((u.si*.37+u.sk*.61)%1)*(5+u.sk*1.5);u.sk++;const p=wi_spot(s.x+Math.sin(a)*r,(u.ty??u.py)+WK.oy,s.z+Math.cos(a)*r,2);u.gx=p[0]-WK.ox;u.gz=p[2]-WK.oz;u.rx=.3+Math.random()*1.3;u.path=null}
/* ---- on the way ---- */
/* the way it should go now to reach x,z. Follows its path; asks for a new one when the goal has moved, now and then, or when it is stuck */
function wi_turn(u,x,y,z,sp,dt,brk){const dx=x-u.x,dz=z-u.y,d=Math.hypot(dx,dz);u.pw=(u.pw??0)-dt;let P=u.path;const X=wkX(x),Z_=wkZ(z);if((d>.6||Math.abs(y-u.py)>.7)&&u.pw<0&&(!P||Math.hypot(P.gx-X,P.gz-Z_)>(d>16?3:.9)||u.pw<(P.full?-5:-1.6))){wi_ask(u,X,y+WK.oy,Z_,brk);u.pw=(d<12?.4:1.1)*(.8+Math.random()*.4)}
  u.end=0;if(P){const R=Math.max(.3,sp*dt*1.4);while(P.i<P.p.length){const a=P.p[P.i]-WK.ox-u.x,b=P.p[P.i+2]-WK.oz-u.y,q=Math.hypot(a,b);if(P.up?.includes(P.i)&&P.i+3<P.p.length){/* here it goes up, or down */if(q>.45)return Math.atan2(a,b);P.i+=3;const X=P.p[P.i]-WK.ox,Y=P.p[P.i+1]-WK.oy,Z_=P.p[P.i+2]-WK.oz;if(Math.abs(Y-u.py)<.4)continue;wi_up(u,X,wkGround(X,Z_,Y+.2),Z_);u.lp.way=1;return u.fa}if(q<R||P.i+3<P.p.length&&q<.8&&(P.p[P.i+3]-P.p[P.i])*a+(P.p[P.i+5]-P.p[P.i+2])*b<0)P.i+=3;else return Math.atan2(a,b)}u.end=P.full?0:1}return Math.atan2(dx,dz)}
/* something of somebody in the way that can be broken: the nearest one in front */
function wi_block(u,a,R=.95){let b=null,bd=R;const s=Math.sin(a),c=Math.cos(a);for(const g of WK.col.values()){if(u.x<g.a-R||u.x>g.b+R||u.y<g.c-R||u.y>g.d+R)continue;for(const q of g.l){if(!q[7]||!(q[7].hitBy||q[7].hitZ)||q[7].hp<=0||q[5]<u.py+.45||q[4]>u.py+1.2)continue;const x=Math.max(q[0],Math.min(q[1],u.x))-u.x,z=Math.max(q[2],Math.min(q[3],u.y))-u.y,d=Math.hypot(x,z);if(d<bd&&(d<.05||x*s+z*c>d*.3)){bd=d;b=q}}}return b}
/* one blow against it. Its owner may have hitZ(damage, unit) for the dead alone; else hitBy is asked, and 'zombie' says who it was */
function wi_smash(u,q,k=1){const o=q[7],D=u.dmg*wi_ai(u.k).brk*k,p=V(Math.max(q[0],Math.min(q[1],u.x)),u.py+.9,Math.max(q[2],Math.min(q[3],u.y)));if(o.hitZ)o.hitZ(D,u,p);else o.hitBy(D,0,p,'zombie');const d=Math.hypot(u.x-WK.me.x,u.y-WK.me.z);if(d<40)snd('wall',Math.max(.12,1-d/40));for(let i=0;i<3;i++)a6_e(1,p.x,p.y,p.z,rn(.5),.4,rn(.5),.5,.25,'#b9a37c',0,0,1.4,2,.5);if(!(WI_nx>WK.t)){WI_nx=WK.t+2;WK.noise.push({x:u.x,z:u.y,r:16,t:1,u})}}
let WI_nx=0;
/* the goal is higher up: a box it can pull itself up on, near it and nearer to you. Gives the place to go, or starts the climb */
function wi_climb(u,x,y,z){const K=wi_ai(u.k),up=K.hop?1.6:1.2;let b=null,bd=99;for(const g of WK.col.values()){if(u.x<g.a-6||u.x>g.b+6||u.y<g.c-6||u.y>g.d+6)continue;for(const q of g.l){const t=q[5]-u.py;if(t<=WSTEP||t>up||q[1]-q[0]<.45||q[3]-q[2]<.45||q[5]>y+1)continue;const a=Math.max(q[0],Math.min(q[1],u.x)),c=Math.max(q[2],Math.min(q[3],u.y)),d=Math.hypot(a-u.x,c-u.y),e=d*1.4+Math.hypot(a-x,c-z);if(d<6&&e<bd){const ix=Math.max(q[0]+.22,Math.min(q[1]-.22,u.x)),iz=Math.max(q[2]+.22,Math.min(q[3]-.22,u.y));if(wkBlocked(ix,iz,q[5]))continue;bd=e;b={d,x:ix,z:iz,y:q[5]}}}}
  if(b&&b.d<.62){wi_up(u,b.x,b.y,b.z);return null}return b}
function wi_up(u,x,y,z){u.lp={t:0,d:y<u.py||wi_ai(u.k).hop?.45:.9+(y-u.py)*.5,x0:u.x,y0:u.py,z0:u.y,x1:x,y1:y,z1:z};u.fa=Math.atan2(x-u.x,z-u.y);u.stk=0}
/* the climbing kinds do not walk round: is the way round much longer than straight on? */
function wi_over(u,x,z){const P=u.path;if(!P||P.dir)return 0;if(!P.full)return 1;if(P.long==null){let s=0,a=wkX(u.x),b=wkZ(u.y);const t=Math.hypot(P.gx-a,P.gz-b);for(let i=0;i<P.p.length;i+=3){s+=Math.hypot(P.p[i]-a,P.p[i+2]-b);a=P.p[i];b=P.p[i+2]}P.long=s>t*1.5+3?1:0}return P.long}
/* over a wall, or in through a window */
function wi_vault(u,q,a){const h=q[5]-u.py;if(h>3.4||q[4]>u.py+1.2)return 0;const s=Math.sin(a),c=Math.cos(a);for(const L of[.9,1.4,2]){const x=u.x+s*L,z=u.y+c*L;if(x>q[0]-.2&&x<q[1]+.2&&z>q[2]-.2&&z<q[3]+.2&&(q[1]-q[0])<.6!=(q[3]-q[2])<.6)continue;const y=wkGround(x,z,q[5]);if(wkBlocked(x,z,y))continue;const top=Math.max(q[5],y);if(wkBlocked(u.x,u.y,top+.1)||wkBlocked(u.x+s*L*.5,u.y+c*L*.5,top+.05))continue;u.lp={t:0,d:.5+h*.32,x0:u.x,y0:u.py,z0:u.y,x1:x,y1:y,z1:z,top};u.fa=a;u.stk=0;return 1}return 0}
/* ---- hurting ---- */
function wi_bite(u,g,D){if(g.o)netCast('whit',{to:g.o.pid,k:'b',d:r2(D),id:u.nid??=++WK.zn});else wkHurt(D,u.x,u.y,'zombie')}
function wi_boom(u,TL){for(const q of TL){const d=Math.hypot(q.x-u.x,q.z-u.y);if(d<2.6&&Math.abs(q.y-u.py)<2&&!q.dead)wi_bite(u,q,34*(1-d/3.4)*(q.car||q.ride?.4:1))}for(let i=0;i<4;i++){const q=wi_block(u,i*1.57,1.8);if(q)wi_smash(u,q,8)}WK.W.fx.push({k:'boom',x:u.x,y:u.y,a:.4,s:1.3,g:1});snd('boom',.7);WK.noise.push({x:u.x,z:u.y,r:45,t:1,u});if(u.nid)WK.dz.push(u.nid);wi_done.set(u.nid,wi_ep());WK.W.fx.push({k:'die',x:u.x,y:u.y,a:1.6,m:1.6,z:1,u});wi_zdel(u)}
/* ---- one of them, one step ---- */
function wi_one(u,dt,g,d,n,TL){const w=WK.W,D=U[u.k],K=wi_ai(u.k),me=WK.me;u.hit-=dt;u.cool-=dt;u.atk=Math.max(0,(u.atk||0)-dt*3.4);
  if((u.lt-=dt)<0){const e=d<28?.28:d<60?.6:1.5;wi_sense(u,g,d,n,e);u.lt=e*(.85+Math.random()*.3)}
  if(u.st=='sleep'){u.mv=0;return}if(u.lie>0){u.lie=Math.max(0,u.lie-dt*.8);u.mv=0;if(u.lie>0)return}
  /* in the air, or pulling itself up */
  if(u.lp){const L=u.lp;L.t+=dt;const k=Math.min(1,L.t/L.d);if(L.leap){u.x=lerp(L.x0,L.x1,k);u.y=lerp(L.z0,L.z1,k);wkPush(u,.28,u.py+.5,.8,'y');u.py=lerp(L.y0,L.y1,k)+Math.sin(k*Math.PI)*L.h}else{const a=Math.min(1,k*1.4),b=Math.max(0,(k-.55)/.45);const dn=L.top==null&&L.y1<L.y0,h=dn?a:b;u.x=lerp(L.x0,L.x1,h);u.y=lerp(L.z0,L.z1,h);u.py=dn?lerp(L.y0,L.y1,b):L.top!=null?(k<.6?lerp(L.y0,L.top,k/.6):lerp(L.top,L.y1,(k-.6)/.4)):lerp(L.y0,L.y1,a)}u.mv=1;if(k>=1){const leap=L.leap;u.lp=null;if(!L.way){u.path=null;u.pw=0}if(leap){u.py=Math.max(u.py-.2,wkGround(u.x,u.y,u.py));if(Math.hypot(g.x-u.x,g.z-u.y)<1.25&&Math.abs(g.y-u.py)<1.3&&!g.dead){u.atk=1;wi_bite(u,g,u.dmg*1.1*(g.car||g.ride?.3:1))}u.hold=.5}}return}
  if(u.hold>0){u.hold-=dt;u.mv=0;if(K.call)u.atk=.6;return}
  /* a lit fuse */
  if(u.fuse>0){u.fuse-=dt;u.mv=0;u.hit=Math.sin(u.fuse*26)>0?.1:0;if(u.fuse<=0)wi_boom(u,TL);return}
  if(u.st!='hunt'&&u.rx>0){u.rx-=dt;u.mv=0;if(u.st=='look'){const a=Math.atan2(u.gx-u.x,u.gz-u.y)-u.fa;u.fa+=Math.atan2(Math.sin(a),Math.cos(a))*Math.min(1,dt*3)}return}
  if(D.regen&&u.hit<-2&&u.hp<u.max)u.hp=Math.min(u.max,u.hp+D.regen*dt);if(u.hp<u.max*(1-K.brave)*.55&&!u.fled&&d<16){u.fled=1;u.flee=2.5+Math.random()*3;u.path=null;u.pq=null}
  const nf=(1+n*.3)*(u.slow>0?.5:1);if(u.slow>0)u.slow-=dt;let sp=0,x=u.gx,z=u.gz,y=u.ty??u.py,face=null;
  if(u.flee>0){/* badly hurt: away for a moment, then it comes again */u.flee-=dt;sp=D.sp*2.2*nf;x=u.x-(g.x-u.x)/(d||1)*5;z=u.y-(g.z-u.y)/(d||1)*5;y=u.py;if(u.flee<=0){u.st='look';u.gx=g.x;u.gz=g.z;u.wt=8;u.path=null}}
  else if(u.st=='hunt'){const vy=Math.abs(g.y-u.py),ride=g.car||g.ride,reach=(ride?1.65:.85)*Math.max(1,(Z[u.k].s||1)*.8);if(u.vis&&u.aw>=1){x=u.gx=g.x;z=u.gz=g.z;y=u.ty=g.y}else{/* out of sight: on to where it saw you last, and a little further */if(u.gx==null){/* somebody else set it on you */u.gx=x=g.x;u.gz=z=g.z}if(!u.lost){u.lost=1;u.gx+=(u.gvx||0)*.9;u.gz+=(u.gvz||0)*.9;x=u.gx;z=u.gz}u.seen-=dt;u.lost+=dt;if(Math.hypot(x-u.x,z-u.y)<1.1&&u.lost>1.4||u.lost>13||g.dead||g.safe){u.aw=Math.min(u.aw,.5);u.ty=y;wi_search(u);u.mv=0;return}}
    sp=D.sp*2.5*nf*u.bv;if(K.burst)sp*=(WK.t+u.bv*70)%9<6?1:.7;
    /* bite: the arm goes up first, so there is a moment to step back */
    if(u.wu>0){u.wu-=dt;face=Math.atan2(g.x-u.x,g.z-u.y);sp*=.25;if(u.wu<=0&&d<reach*1.25&&vy<1.4&&!g.dead&&(d<.5||wkSee(u.x,u.py+.9,u.y,g.x,g.y+.8,g.z)))wi_bite(u,g,u.dmg*(ride?.3:.8))}
    else if(d<reach&&vy<1.4&&!g.dead&&u.vis){sp=0;face=Math.atan2(g.x-u.x,g.z-u.y);if(K.boom){u.fuse=.85;snd('groan',1);return}if(u.cool<=0){u.cool=D.rate;u.atk=1;u.wu=.24}}
    else if(u.vis>=1){const ang=Math.atan2(g.x-u.x,g.z-u.y);
      if(K.leap&&d>2.6&&d<K.leap&&u.cool<=0&&g.y-u.py<3&&Math.random()<dt*2.2){u.cool=3.2+Math.random()*2;const q=Math.max(0,d-.6)/d,X=u.x+(g.x-u.x)*q,Z1=u.y+(g.z-u.y)*q;u.fa=ang;u.atk=1;u.lp={leap:1,t:0,d:.35+d*.05,h:.7+d*.08,x0:u.x,y0:u.py,z0:u.y,x1:X,z1:Z1,y1:wkGround(X,Z1,Math.max(g.y,u.py)+.3)};snd('groan',.8);return}
      if(K.rush&&!(u.ru>0)&&d>4.5&&d<13&&!(u.rw>WK.t)&&u.path?.dir&&Math.random()<dt){u.rw=WK.t+9;u.ru=1.9;u.fa=ang;u.hold=.55;snd('scream',.5)}
      if(D.rg&&K.keep){const R=D.rg*2.4;if(d<R){if(u.cool<=0&&u.aw>=1){u.cool=D.rate*1.5*(.8+Math.random()*.4);u.atk=1;wi_spit(u,g,D)}if(d<K.keep*.75){/* too close: back off */x=u.x-(g.x-u.x)/d*4;z=u.y-(g.z-u.y)/d*4;y=u.py;sp*=.75;face=d<2.4?null:ang}else if(d<K.keep*1.35){sp=0;face=ang}}}
      else if(K.flank&&d>4.5){const s=Math.min(4,d*.35)*u.sd*(u.nid&1||u.bv>1?1:.2);x=g.x+(g.z-u.y)/d*s;z=g.z-(g.x-u.x)/d*s}}
    if(u.ru>0){u.ru-=dt;sp=4.7;x=u.x+Math.sin(u.fa)*3;z=u.y+Math.cos(u.fa)*3;if(d<1.3&&vy<1.5&&!(u.rh>WK.t)){u.rh=WK.t+2;u.atk=1;u.ru=.15;wi_bite(u,g,u.dmg*.9*(g.car||g.ride?.5:1))}}}
  else if(u.st=='look'){u.wt-=dt;sp=D.sp*(u.quick?2.1:1.3)*nf*u.bv;if(Math.hypot(x-u.x,z-u.y)<1.2){if(u.wt>1.5&&(u.quick||u.aw>.3)){wi_search(u);return}sp=0}if(u.wt<0){u.st='idle';u.wt=2}}
  else if(u.st=='search'){u.wt-=dt;if(u.wt<0){/* gives up, and stays around here */u.st='idle';u.aw=0;u.wt=3;if(!u.hd){u.ax=wkX(u.x);u.az=wkZ(u.y)}u.path=null;return}sp=D.sp*1.55*nf*u.bv;if(Math.hypot(x-u.x,z-u.y)<.8||u.stk>1.2){u.stk=0;wi_next(u);u.mv=0;return}}
  else if(u.hd){/* along with its horde */const p=u.hd.p,o=wi_off(u.hi,p[2]);x=p[0]+o[0]-WK.ox;z=p[1]+o[1]-WK.oz;y=u.py;const q=Math.hypot(x-u.x,z-u.y);if(q>75){u.hd=null;u.ax=wkX(u.x);u.az=wkZ(u.y)}else sp=q<.5?0:u.hd.sp*(.7+Math.min(1.6,q*.22))}
  else{if((u.wt-=dt)<0){u.wt=4+Math.random()*8;u.go=Math.random()<.62;if(u.go){const far=d>58,r=n>.5?16:10;let p;/* at night they drift to where the living are */if(n>.5&&d<90&&d>30&&Math.random()<.13&&!g.safe){u.ax+=(g.x-u.x)*.3;u.az+=(g.z-u.y)*.3}p=far?[u.ax+rn(r),0,u.az+rn(r)]:wi_spot(u.ax,u.py+WK.oy,u.az,r);if(WK.home&&Math.hypot(p[0]-WK.ox-15,p[2]-WK.oz-15)<30)u.go=0;else{u.gx=p[0]-WK.ox;u.gz=p[2]-WK.oz;u.ty=null;u.path=null}}}
    if(u.go){x=u.gx;z=u.gz;y=u.py;sp=D.sp*.8*u.bv;if(Math.hypot(x-u.x,z-u.y)<.7||u.stk>1.5){u.go=0;u.stk=0;sp=0}}}
  /* walk */
  if(sp>0){const far=d>62&&u.st!='hunt'&&u.st!='look';let a=u.ru>0?u.fa:far||K.air||K.climb&&u.st=='hunt'&&d<15&&!(u.sw>0)&&Math.abs(y-u.py)<4&&wi_over(u,x,z)?Math.atan2(x-u.x,z-u.y):wi_turn(u,x,y,z,sp,dt,(K.brk>2?1:0)|(K.hop?2:0)|(K.low?4:0));if(u.lp)return;
    /* the way ends before you: you stand on something. Pull up on a box, or drop down to you */
    if(u.end&&u.st=='hunt'){const h=y-u.py;if(h>.6){if(!(u.cw>WK.t)){u.cw=WK.t+.5;u.cs=wi_climb(u,x,y,z);if(u.lp)return}if(u.cs)a=Math.atan2(u.cs.x-u.x,u.cs.z-u.y);else if(Math.hypot(x-u.x,z-u.y)<1.2)sp=0}else u.cs=null}
    if(u.sw>0){u.sw-=dt;a+=u.sd*1.1}let da=(face??a)-u.fa;da=Math.atan2(Math.sin(da),Math.cos(da));u.fa+=da*Math.min(1,dt*(u.ru>0?1.2:7));const b=face!=null?a:u.fa,k=face!=null?1:Math.max(.25,Math.cos(da)),ox=u.x,oz=u.y;let hit=null;const st_=sp*k*dt,m=Math.max(1,Math.ceil(st_/.2));for(let i=0;i<m;i++){u.x+=Math.sin(b)*st_/m;u.y+=Math.cos(b)*st_/m;if(!far&&!K.air)hit=wkPush(u,u.stk>.6?.2:.27,u.py,1.1,'y')||hit}
    const mvd=Math.hypot(u.x-ox,u.y-oz);if(hit&&mvd<st_*.55){if(K.climb&&u.st=='hunt'&&u.stk>.12&&wi_vault(u,hit,b))return;u.stk=(u.stk||0)+dt;if(u.ru>0){const q=wi_block(u,u.fa);u.ru=0;u.hold=q?.3:1;if(q)wi_smash(u,q,2.5)}
      if(u.st=='hunt'||u.quick){const q=u.stk>.25&&wi_block(u,a);if(q){sp=0;if(u.cool<=0){u.cool=D.rate*1.15;u.atk=1;wi_smash(u,q)}}else if(u.stk>.9){u.stk=0;u.pw=Math.min(u.pw,0);if(u.path)u.path.gx=1e9;u.sw=.25+Math.random()*.3;u.sd=-u.sd;if(u.st=='hunt'&&y-u.py>.6)u.cw=0}}}else u.stk=Math.max(0,(u.stk||0)-dt*2);u.t+=dt*Math.max(.6,sp*.8)}
  else{if(face!=null){const da=face-u.fa;u.fa+=Math.atan2(Math.sin(da),Math.cos(da))*Math.min(1,dt*7)}u.t+=dt*.6}
  if(K.air){const h=Math.max(wkGround(u.x,u.y,u.py),u.st=='hunt'&&d<14?g.y:-1e9)+(u.st=='hunt'&&d<1.6?.2:1.5);u.py+=(h-u.py)*Math.min(1,dt*3);u.mv=1;return}
  const h=wkGround(u.x,u.y,u.py);u.py=h>u.py?Math.min(h,u.py+dt*5):Math.max(h,u.py-dt*7);u.mv=sp>0?1:0}
/* spit at where you will be. It flies slowly, so a step to the side helps */
function wi_spit(u,g,D){const d=Math.hypot(g.x-u.x,g.z-u.y),t=Math.min(1.1,Math.max(1,d)/7),x=g.x+(g.vx||0)*t*.7+rn(.4),z=g.z+(g.vz||0)*t*.7+rn(.4);fire1(WK.W,u.x,u.y,1.1,{k:'none',hp:0,x,y:z,team:'h'},D.dmg,'acid',0,'z');(WK.zsp??=[]).push({t,x,z,y:g.y,D:D.dmg*.75,u})}
/* dead things far off are not worth a full step every frame */
let wi_fr=0,wi_cam=1;
wkMod({name:'zed',start(){this.t=0;wi_t0=0;wi_sr.length=0;WK.zsp=[];wi_wrap();WK.W.onKill=(u,mine)=>{if(u.nid){WK.dz.push(u.nid);if(u.nid>=WI_SEED)wi_done.set(u.nid,wi_ep())}if(isZ(u.k)&&mine)wkCount(u)}},
  stop(){this.send()},send(){const L=WK.kl;WK.kl=null;WK.klt=null;if(L&&WS.run)for(const k in L)wkDo('kill',k,L[k])},died(){this.send()},
  tick(dt){const me=WK.me,w=WK.W,n=dark(),TL=wkPrey();wi_t0+=dt;wi_fr++;if(WK.klt!=null&&(WK.klt-=dt)<0)this.send();
    TL[0]={x:me.x,z:me.z,y:me.y,vx:me.car?Math.sin(me.car.fa)*me.car.v:me.vx,vz:me.car?Math.cos(me.car.fa)*me.car.v:me.vz,crouch:me.crouch,hidden:me.hidden,car:me.car,ride:me.ride,dead:me.dead,inside:me.inside,lamp:me.lamp||WK.torch,safe:wkInBase()?1:0};
    for(const q of TL){const o=q.o;if(o){q.vx=((o.x-(o.lx0??o.x))/dt)||0;q.vz=((o.y-(o.ly0??o.y))/dt)||0;o.lx0=o.x;o.ly0=o.y;if(o.m.s&4&&!(o.m.s&1)&&(o.nt=(o.nt||0)-dt)<0){/* steps of the others */o.nt=.5;wi_hear({x:o.x,z:o.y,r:o.m.r?34:Math.hypot(q.vx,q.vz)>3?17:7})}}q.v=Math.hypot(q.vx,q.vz)}
    if((this.t-=dt)<0){this.t=.4;if(!me.dead)wi_pop(n)}for(const h of wi_routes())if(h.p)h.p=wi_horde(h,wkEnv().t);
    for(const q of WK.noise)if(!q.h){q.h=1;wi_hear(q)}
    if(WK.zsp?.length)for(let i=WK.zsp.length;i--;){const s=WK.zsp[i];if((s.t-=dt)<0){WK.zsp.splice(i,1);for(const q of TL)if(Math.hypot(q.x-s.x,q.z-s.z)<1.15&&Math.abs(q.y-s.y)<1.5&&!q.dead)wi_bite(s.u,q,s.D*(q.car||q.ride?.3:1));for(let j=0;j<5;j++)a6_e(6,s.x+rn(.3),s.y+.1,s.z+rn(.3),rn(1.2),1,rn(1.2),.6,.09,'#a8d63a',0,7)}}
    const Z_=[];let act=0;for(let i=w.u.length;i--;){const u=w.u[i];if(!u.wz||u.hp<=0)continue;
      if((u.pt=(u.pt??Math.random()*.6)-dt)<0){u.pt=.6;let bd=1e9;for(const q of TL){const e=Math.hypot(q.x-u.x,q.z-u.y)+(q.hidden||q.dead||q.safe?60:0)-(u.tg==(q.o?.pid||0)?3:0);if(e<bd){bd=e;u.tg=q.o?.pid||0}}}
      const g=u.tg&&TL.find(q=>q.o?.pid==u.tg)||TL[0],d=Math.hypot(g.x-u.x,g.z-u.y);let m=1e9;for(const q of TL)m=Math.min(m,Math.hypot(q.x-u.x,q.z-u.y));if(m>(u.st=='sleep'?80:u.sl?WI_CAP.far+18:130)){wi_zdel(u);continue}
      /* by day the streets empty again: who is too many goes when nobody looks */
      u.acc=(u.acc||0)+dt;const every=m<24?1:m<48?2:u.st=='sleep'?8:4;if(m<60)act++;if((wi_fr+i)%every)continue;const e=Math.min(.25,u.acc);u.acc=0;wi_one(u,e,g,d,n,TL);if(u.hp>0&&m<50&&!u.lp&&!(u.lie>0))Z_.push(u)}
    WK.zact=act;
    /* they do not stand in each other. In a doorway the one behind waits */
    for(let i=0;i<Z_.length;i++)for(let j=i+1;j<Z_.length;j++){const a=Z_[i],b=Z_[j],dx=a.x-b.x,dz=a.y-b.y,q=dx*dx+dz*dz;if(q<.34&&q>1e-5&&Math.abs(a.py-b.py)<1){const d=Math.sqrt(q),k=Math.min(.05,(.583-d)*Math.min(1,dt*9)*.5)/d;if(a.st!='sleep'){a.x+=dx*k;a.y+=dz*k}if(b.st!='sleep'){b.x-=dx*k;b.y-=dz*k}}}
    if(WK.home&&!wkIn())for(const u of HOME.u)if(isZu(u)&&Math.hypot(u.x-me.x,u.y-me.z)<.9&&(u.wc=(u.wc||0)-dt)<0){u.wc=1.2;u.atk=1;wkHurt(u.dmg*.6,u.x,u.y,'zombie')}},
  shift(dx,dy,dz){for(const u of WK.W.u){if(u.gx!=null){u.gx+=dx;u.gz+=dz}if(u.ty!=null)u.ty+=dy;const L=u.lp;if(L){if(L.top!=null)L.top+=dy;L.x0+=dx;L.x1+=dx;L.y0+=dy;L.y1+=dy;L.z0+=dz;L.z1+=dz}u.cs=null}for(const s of WK.zsp||[]){s.x+=dx;s.z+=dz;s.y+=dy}}});
/* ---- the picture: those behind the camera are not drawn (that is half of them), and those asleep on the floor lie down ---- */
{const all=drawFight;drawFight=function(w,dt,more){if(!WK.on||w!=WK.W)return all(w,dt,more);const H=[],L=[],f=wkDir(),e=eye.position,c=Math.cos(Math.min(1.5,Math.atan(Math.tan(eye.fov*.00873)*eye.aspect)+.2));for(const u of w.u){if(u.hide||!(u.wz||u.rz))continue;if(u.lie>0){u.hide=1;H.push(u);L.push(u);continue}const x=u.x-e.x,z=u.y-e.z,d=Math.hypot(x,z);if(d>9&&(x*f.x+z*f.z)<d*c*Math.hypot(f.x,f.z)){u.hide=1;H.push(u)}}
  all(w,dt,more);for(const u of H)u.hide=0;for(const u of L){const a=Math.min(1,u.lie)*1.5;putUnit(u.k,u.x,(u.py??0)+.1*Math.min(1,u.lie),u.y,u.fa,T*.7+u.bv*9,.05,0,0,a,1,scn,inst,u)}if(L.length)for(const k in inst){const i=inst[k];i.instanceMatrix.needsUpdate=true;i.iA.needsUpdate=true;if(i.iB)i.iB.needsUpdate=true;i.visible=i.count>0}}}
/* ---- online: the same dead never walk twice, and those of a player who leaves go on with whoever is nearest ---- */
let wi_wr=0;function wi_wrap(){if(!ON||wi_wr)return;wi_wr=1;const wz=PUSH.wz,off=PUSH.woff;
  PUSH.wz=m=>{if(!WK.on)return;const ep=wi_ep();for(const i of m.d)if(i>=WI_SEED)wi_done.set(i,ep);let own=null;const L=[];for(const e of m.u){if(e[0]>=WI_SEED){own??=new Map(WK.W.u.filter(u=>u.wz&&u.nid>=WI_SEED).map(u=>[u.nid,u]));const u=own.get(e[0]);if(u){if(m.id>NET.id)continue;wi_zdel(u)}}L.push(e)}wz({...m,u:L});
    /* asleep on the floor: it has not moved since I know it */for(const e of L){const u=wkRz.get(m.id+'.'+e[0]);if(!u)continue;u.bv??=1;if(e[0]>=WI_SEED&&e[0]&0x20000000){u.q0??=[e[2],e[3]];u.lie=Math.hypot(e[2]-u.q0[0],e[3]-u.q0[1])>.15?Math.max(0,(u.lie??1)-.4):e[5]>3.3?1:u.lie??0}}};
  PUSH.woff=m=>{const o=wkOth.get(m.id);if(WK.on&&o&&!WK.me.dead){const me=WK.me;for(const u of[...wkRz.values()]){if(u.rz[0]!=m.id||u.hp<=0)continue;const d=Math.hypot(u.x-me.x,u.y-me.z);let mine=d<100;for(const[id,q]of wkOth)if(id!=m.id){const e=Math.hypot(u.x-q.x,u.y-q.y);if(e<d||e==d&&id<NET.id)mine=false}if(!mine)continue;wkRz.delete(u.rk);const nid=u.rz[1];Object.assign(u,{wz:1,rz:null,rk:null,nid:nid>=WI_SEED?nid:++WK.zn,sl:nid>=WI_SEED?1:0,st:u.lie>0?'sleep':'look',rs:.5,gx:u.x+Math.sin(u.fa)*3,gz:u.y+Math.cos(u.fa)*3,wt:5,lt:Math.random()*.4,aw:.3,seen:0,ax:wkX(u.x),az:wkZ(u.y),bv:1,sd:1,tg:0})}}off(m)}}
