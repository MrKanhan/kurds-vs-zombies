/* ---------- how the people and the horses move ----------
   Each figure has a real skeleton: 20 bones for a person, 16 for a horse. Once per picture its pose is worked out here (feet stay where they touch the ground,
   knees and elbows bend, the body answers) and written as one row of a small table, which the crowd shader reads. So a crowd is still one draw call for each kind.
   All lengths here are metres; the figures are built in units of 1.35 m. */
const KBB={hip:0,chest:1,head:2,arm:[3,6],fore:[4,7],hand:[5,8],thigh:[9,12],shin:[10,13],foot:[11,14],gun:15,sash:16,tail:17,cape:18,horse:20,hneck:21,hhead:22,hleg:[23,26,29,32],htail:35};
const kb_tx={h:48,y:0,n:0,f:-1,D:new Float32Array(60*48*4),t:null};
/* free rows in the table. It is used round and round, and doubled when a picture needs more */
function kb_row(n){const X=kb_tx,f=R3.info.render.frame;if(X.f!==f){X.f=f;X.n=0}X.n+=n;if(X.n>X.h*.8&&X.h<700){const D=new Float32Array(60*X.h*8);D.set(X.D);X.D=D;X.y=X.h;X.h*=2;X.t?.dispose();X.t=null}if(X.y+n>X.h)X.y=0;const r=X.y;X.y+=n;
  if(!X.t){const t=X.t=new T3.DataTexture(X.D,60,X.h,T3.RGBAFormat,T3.FloatType);t.minFilter=t.magFilter=T3.NearestFilter;t.generateMipmaps=false;uni.uKP.value=t}X.t.needsUpdate=true;return r}
/* ---- small sums with turns (nine numbers, row by row) and points. They are taken from a pool, so nothing is left behind for the clean-up ---- */
const kb_mp=[...Array(300)].map(()=>new Float64Array(9)),kb_vp=[...Array(700)].map(()=>new Float64Array(3));let kb_mi=0,kb_vi=0;
const kb_m=(a,b,c,d,e,f,g,h,i)=>{const m=kb_mp[kb_mi++];m[0]=a;m[1]=b;m[2]=c;m[3]=d;m[4]=e;m[5]=f;m[6]=g;m[7]=h;m[8]=i;return m},kb_v=(x,y,z)=>{const v=kb_vp[kb_vi++];v[0]=x;v[1]=y;v[2]=z;return v};
/* X: leans forward, Y: turns to the left, Z: leans to the right */
const kb_X=a=>{const c=Math.cos(a),s=Math.sin(a);return kb_m(1,0,0,0,c,-s,0,s,c)},kb_Y=a=>{const c=Math.cos(a),s=Math.sin(a);return kb_m(c,0,s,0,1,0,-s,0,c)},kb_Z=a=>{const c=Math.cos(a),s=Math.sin(a);return kb_m(c,-s,0,s,c,0,0,0,1)};
const kb_mul=(A,B)=>kb_m(A[0]*B[0]+A[1]*B[3]+A[2]*B[6],A[0]*B[1]+A[1]*B[4]+A[2]*B[7],A[0]*B[2]+A[1]*B[5]+A[2]*B[8],A[3]*B[0]+A[4]*B[3]+A[5]*B[6],A[3]*B[1]+A[4]*B[4]+A[5]*B[7],A[3]*B[2]+A[4]*B[5]+A[5]*B[8],A[6]*B[0]+A[7]*B[3]+A[8]*B[6],A[6]*B[1]+A[7]*B[4]+A[8]*B[7],A[6]*B[2]+A[7]*B[5]+A[8]*B[8]);
const kb_ap=(M,p)=>kb_v(M[0]*p[0]+M[1]*p[1]+M[2]*p[2],M[3]*p[0]+M[4]*p[1]+M[5]*p[2],M[6]*p[0]+M[7]*p[1]+M[8]*p[2]),kb_add=(a,b)=>kb_v(a[0]+b[0],a[1]+b[1],a[2]+b[2]),kb_sub=(a,b)=>kb_v(a[0]-b[0],a[1]-b[1],a[2]-b[2]),kb_mix=(a,b,t)=>kb_v(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t);
const kb_ss=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)},kb_lr=(a,b,t)=>a+(b-a)*t,kb_fr=x=>x-Math.floor(x),kb_cr=(a,b)=>kb_v(a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]),kb_no=v=>{const l=Math.hypot(v[0],v[1],v[2])||1;v[0]/=l;v[1]/=l;v[2]/=l;return v};
/* ---- a bone: turned by R, with its rest point r now at p ---- */
const kb_R=[],kb_T=[];let kb_o=0;
function kb_bone(b,R,r,p){const D=kb_tx.D,o=kb_o+(b>19?(b-20)*12+240:b*12),x=p[0]-R[0]*r[0]-R[1]*r[1]-R[2]*r[2],y=p[1]-R[3]*r[0]-R[4]*r[1]-R[5]*r[2],z=p[2]-R[6]*r[0]-R[7]*r[1]-R[8]*r[2],U=1/1.35;kb_R[b]=R;kb_T[b]=kb_v(x,y,z);D[o]=R[0];D[o+1]=R[1];D[o+2]=R[2];D[o+3]=x*U;D[o+4]=R[3];D[o+5]=R[4];D[o+6]=R[5];D[o+7]=y*U;D[o+8]=R[6];D[o+9]=R[7];D[o+10]=R[8];D[o+11]=z*U}
const kb_at=(b,p)=>kb_add(kb_ap(kb_R[b],p),kb_T[b]);
/* ---- an arm or a leg of two parts. q: how it lies at rest; it goes from A to C, and bends towards P ---- */
const kb_ax=(X,n)=>{const c=kb_cr(X,n);return kb_m(X[0],n[0],c[0],X[1],n[1],c[1],X[2],n[2],c[2])};
function kb_limbOf(A,B,C){kb_mi=kb_vi=0;const s=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],u=s(B,A),w=s(C,B),n=kb_no(kb_cr(s(C,A),u)),k=v=>{const x=kb_no(kb_v(...v)),d=n[0]*x[0]+n[1]*x[1]+n[2]*x[2];return[...kb_ax(x,kb_no(kb_v(n[0]-x[0]*d,n[1]-x[1]*d,n[2]-x[2]*d)))]};return{A,B,C,a:Math.hypot(...u),b:Math.hypot(...w),U:k(u),L:k(w)}}
const kb_tr=(a,O)=>kb_m(a[0]*O[0]+a[1]*O[1]+a[2]*O[2],a[0]*O[3]+a[1]*O[4]+a[2]*O[5],a[0]*O[6]+a[1]*O[7]+a[2]*O[8],a[3]*O[0]+a[4]*O[1]+a[5]*O[2],a[3]*O[3]+a[4]*O[4]+a[5]*O[5],a[3]*O[6]+a[4]*O[7]+a[5]*O[8],a[6]*O[0]+a[7]*O[1]+a[8]*O[2],a[6]*O[3]+a[7]*O[4]+a[8]*O[5],a[6]*O[6]+a[7]*O[7]+a[8]*O[8]);
function kb_limb(q,bu,bl,A,C,P){const X=kb_sub(C,A),D=Math.hypot(X[0],X[1],X[2])||1e-4,d=Math.min(q.a+q.b-.002,Math.max(Math.abs(q.a-q.b)+.03,D));kb_no(X);const e=P[0]*X[0]+P[1]*X[1]+P[2]*X[2],Q=kb_no(kb_v(P[0]-X[0]*e,P[1]-X[1]*e,P[2]-X[2]*e)),t=(q.a*q.a-q.b*q.b+d*d)/(2*d),h=Math.sqrt(Math.max(0,q.a*q.a-t*t));
  const B=kb_v(A[0]+X[0]*t+Q[0]*h,A[1]+X[1]*t+Q[1]*h,A[2]+X[2]*t+Q[2]*h),E=kb_v(A[0]+X[0]*d,A[1]+X[1]*d,A[2]+X[2]*d),n=kb_no(kb_cr(X,Q)),u=kb_no(kb_sub(B,A)),l=kb_no(kb_sub(E,B));kb_bone(bu,kb_tr(kb_ax(u,n),q.U),q.A,A);kb_bone(bl,kb_tr(kb_ax(l,n),q.L),q.B,B);return E}
/* ---- the measures of a kind of person ---- */
const kb_K={};function kb_kind(k){return kb_K[k]??=(()=>{const D=DATA.kb_men,o=KB_L[k],j=o.dress?'fhang':(o.f?'f':'m')+({j_rifle:'rifle',j_brac:'rifle',f_rifle:'rifle',f_bare:'rifle',f_pistol:'pistol',j_rpg:'rpg',j_hammer:'hammer',j_hang:'hang'}[o.j]),off=o.ride?[0,.5535,-.0675]:[0,0,0],sh=p=>[p[0]+off[0],p[1]+off[1],p[2]+off[2]],mi=(p,s)=>[p[0]*s,p[1],p[2]],way=j.slice(1);
  const A=(D.arm[j]||D.arm.mhang).map(a=>{const[S_,E,W]=a.map(sh);return{q:kb_limbOf(S_,E,W),S:S_,E,W,P:null}});for(const a of A){const q=a.q,x=[q.C[0]-q.A[0],q.C[1]-q.A[1],q.C[2]-q.A[2]],l=x[0]**2+x[1]**2+x[2]**2,e=[q.B[0]-q.A[0],q.B[1]-q.A[1],q.B[2]-q.A[2]],t=(e[0]*x[0]+e[1]*x[1]+e[2]*x[2])/l;a.P=[e[0]-x[0]*t,e[1]-x[1]*t,e[2]-x[2]*t]}
  const leg=o.ride?[[.1,.92,-.02],...D.ride]:[[.1,.9,0],[.108,.5,.012],[.116,.1,-.028]];
  return{o,way,gun:way=='rifle'||way=='pistol'||way=='rpg',A,off,sh,L:[-1,1].map(s=>kb_limbOf(...leg.map(p=>sh(mi(p,s))))),pack:o.w.some(w=>/pack|tanks|rockets/.test(w)),kick:{sniper:1.7,shot:1.8,rpg:1.6,gl:1.4,hunt:1.2,mg:.45,smg:.4,carbine:.5,flame:.15,pistol:.8}[o.gun]||.8}})()}
const kb_HL=[-1,1,-1,1].map((s,i)=>i<2?[[.13*s,1.02,.4],[.13*s,.5,.422],[.13*s,.155,.42]]:[[.13*s,1.06,-.42],[.13*s,.57,-.59],[.13*s,.155,-.55]]),kb_HQ=[];
/* ---- what is remembered about somebody from one picture to the next: where he was, his step, how loose things swing ---- */
const kb_mem=new WeakMap();let kb_sn=0;
function kb_state(u,x,z,a,q,atk,K,fl=0){let s=kb_mem.get(u);if(!s){kb_mem.set(u,s={x,z,a,t:T,v:0,p:0,sd:kb_fr(++kb_sn*.61803+.13),w:0,aim:0,ho:0,hit:9,fl:0,hh:9,hs:1,tu:0,pa:0,wk:0,sa:0,sv:0,ta:0,tv:0,ca:0,cv:0,ya:0,ga:0});s.p=s.sd*6.283}
  const dt=T-s.t;if(dt<=0)return s;s.t=T;const h=Math.min(dt,.05),dx=x-s.x,dz=z-s.z,d=Math.hypot(dx,dz)/q*1.35,ok=d<.9&&dt<.3,back=dx*Math.sin(a)+dz*Math.cos(a)<-.3*Math.hypot(dx,dz)?-1:1;s.x=x;s.z=z;
  let da=a-s.a;da=Math.atan2(Math.sin(da),Math.cos(da));s.a=a;/* on the spot he turns with small steps */const tn=ok?Math.min(.9,Math.abs(da)/dt*.2)*(1-kb_ss(.2,.7,s.v-s.tu)):0;s.tu+=(tn-s.tu)*Math.min(1,h*8);const v0=s.v;s.v+=((ok?d/dt+tn:0)-s.v)*Math.min(1,h*8);s.p+=ok?(back*d+tn*dt)/kb_step(s.v,K.o.ride)*6.2832:0;if(fl>.02&&s.fl<=.02){s.hh=0;s.hs=-s.hs}s.fl=fl;s.hh+=dt;s.w+=((ok?da/dt:0)-s.w)*Math.min(1,h*8);const ac=(s.v-v0)/h;s.ga+=(Math.max(-3,Math.min(3,ac))-s.ga)*Math.min(1,h*6);
  if(atk>s.pa+.2){s.hit=0;s.ho=1.6}s.pa=atk;s.hit+=dt;s.ho-=dt;s.aim+=((s.ho>0?1:0)-s.aim)*Math.min(1,h*(s.ho>0?14:3.5));
  s.wk+=((K.way=='hang'&&!K.o.hr&&s.v<.15&&u.wk&&Math.sin(T*.23+s.sd*40)>-.25?1:0)-s.wk)*Math.min(1,h*2.5);
  /* loose cloth: a weight on a spring that lags behind */const g=Math.min(1,s.v/.35),sw=(st,sv,w,c,to)=>{for(let i=0;i<2;i++){s[sv]+=((to-s[st])*w*w-s[sv]*2*c*w)*h*.5;s[st]+=s[sv]*h*.5}s[st]=Math.max(-.35,Math.min(1.3,s[st]))};sw('sa','sv',9,.2,.11*s.v+.16*g*Math.sin(s.p*2+.5)+s.ga*.05+.03*Math.sin(T*1.3+s.sd*9));sw('ta','tv',7,.16,.17*s.v+.1*g*Math.sin(s.p*2+2)+s.ga*.07+.03*Math.sin(T*1.1+s.sd*7));sw('ca','cv',5.5,.24,.15*s.v+.05*g*Math.sin(s.p*2)+s.ga*.05+.025*Math.sin(T*.9+s.sd*5));return s}
/* metres for one round of both legs */
const kb_step=(v,ride)=>ride?kb_lr(.85+.42*Math.min(1.4,v),.3+.5*v,kb_ss(1.45,2,v)):kb_lr(Math.max(.62,Math.min(1.18,.6+.42*v)),Math.max(1.2,.74*v),kb_ss(1.9,2.7,v));
/* where a foot is in its round t (0 = the heel comes down): [forward, height, tip of the foot down, on the ground] */
function kb_foot(t,L,st,lift,heel){if(t<st){const q=t/st;return[L*st*(.5-q),0,-.3*heel*(1-kb_ss(0,.16,q))+.8*heel*kb_ss(.6,1,q),1]}const q=(t-st)/(1-st),/* it leaves the ground and comes back to it without a jerk */m=-(1-st)/st,e=(2*q*q*q-3*q*q+q)*m+q*q*(3-2*q),b=Math.sin(Math.PI*Math.min(1,q*1.05));return[L*st*(e-.5),lift*b*b*(1.25-.5*q),heel*(.8*(1-kb_ss(0,.55,q))-.3*kb_ss(.6,1,q)),0]}
/* ---- the pose of one figure; f: how far it has fallen (0 to 1). Gives its row in the table ---- */
function kb_pose(k,u,x,z,a,q,ph,mv,atk,f,fl){const K=kb_kind(k),ride=K.o.ride,row=kb_row(ride?2:1);kb_o=row*240;if(ride&&!kb_HQ[0])kb_HL.forEach((J,i)=>kb_HQ[i]=kb_limbOf(...J));kb_mi=kb_vi=0;const B=KBB,s=u?kb_state(u,x,z,a,q,atk,K,fl):{hh:9,hs:1,tu:0,sd:.37,v:mv>.3?1.25:0,p:ph,w:0,aim:1,hit:atk>0?(1-atk)*.25:9,wk:0,sa:.06*mv,ta:.1*mv,ca:.05*mv,ga:0};
  const t=f>0?Math.min(1,f*1.75):0,al=1-kb_ss(0,.25,t),v=s.v,p=s.p,g=kb_ss(.04,.42,v)*al,r=kb_ss(1.9,2.7,v),ti=T+s.sd*60,{sin,cos,PI}=Math,sh=K.sh,sg=s.sd>.5?1:-1;
  /* recoil: a hard push that dies away */const rk=s.hit<.5?Math.exp(-s.hit*13)*K.kick*(s.hit<.02?s.hit*50:1):0,aim=K.gun?kb_lr(s.aim,1,t):0;
  /* hit: the upper body is thrown back and to one side, the knees give a little, then he catches himself */const ht=s.hh<.9?Math.min(1,s.hh*22)*Math.exp(-s.hh*5.5)*(1+.25*sin(s.hh*16))*al:0,hq=ht*s.hs;
  /* standing: the weight goes from one leg to the other, the chest breathes */const ws=Math.tanh(sin(ti*.37)*2.4)*(1-g)*al*(1-aim*.7),br=sin(ti*1.55)*(1-g*.5)*al;
  /* a blow with the hammer */let hm=0;if(K.way=='hammer'&&s.hit<1)hm=s.hit<.13?(s.hit/.13)**2:1-kb_ss(.32,.95,s.hit);
  const wk=s.wk*al,wa=sin(ti*4.2),hold=kb_ss(0,.35,t),drop=kb_ss(.22,.72,t)**1.35,fw=K.pack||s.sd<.62?1:-1;
  let hr=0,hb=null;if(ride){hr=kb_horse(s,t,v,p,ti,sg);hb=kb_at(B.horse,[0,1.4335,-.0675])}
  /* hips */const lean=(.03*g+.16*r+.012*s.ga*(1-r*.5))*al+hm*.32+wk*.42+aim*.05,c2=cos(2*(p-1.95));let hp,hR;
  if(ride){const y=hb;hp=kb_v(y[0],y[1]+.045+.02*g*sin(p*1+.5),y[2]);hR=kb_mul(kb_Y(.05*g*sin(p)),kb_X((kb_R[B.horse][7])*.25+.05*g))}
  else{hp=kb_v(ws*.034-.02*cos(p-1.95)*g*(1-r*.6),.93-.012-.02*g-.03*r+kb_lr(.017,-.04,r)*c2*g-.03*aim*(1-g)-.09*hm-.05*wk-.05*ht+.004*br,-.012*rk-.05*wk-.05*ht);hR=kb_mul(kb_mul(kb_Y(.12*cos(p)*g+ws*.07),kb_X(lean*.45)),kb_Z(ws*.05+.035*g*cos(p-1.95)))}
  if(t>0){const y=ride?hp[1]:hp[1];/* the knees give way, then the body drops, turns and comes to rest */const kn=ride?kb_lr(y,1.0,hold):kb_lr(y,.56,hold),yy=kb_lr(kn,.135,drop)+.035*sin(PI*kb_ss(.72,1,t));hp=kb_v(kb_lr(hp[0],ride?-sg*.95:sg*.1,ride?kb_ss(.15,.7,t):drop),yy,hp[2]+fw*(.1*hold+.3*drop));hR=kb_mul(kb_Y(sg*(.12*hold+.55*drop)),kb_mul(kb_X(fw*(.16*hold+1.36*drop)),kb_mul(kb_Z(sg*.12*hold*(1-drop)),kb_Y(sg*.22*drop))))}
  kb_bone(B.hip,hR,sh([0,.93,0]),hp);
  /* chest: turns against the hips; the whole upper body takes the shot */const cp=kb_at(B.hip,sh([0,1.09,-.01])),cy=-.17*cos(p)*g*(K.gun?.55:1)*(1+r*.5)-.05*ws+s.w*.03+wk*.16*wa-.35*hm;
  const cR=t>0?kb_mul(hR,kb_mul(kb_X(fw*(.4*hold*(1-drop)-.05*drop)),kb_Y(sg*.2*drop))):kb_mul(kb_Y(cy+.03*rk+.38*hq),kb_mul(kb_X(lean+.018*br-.36*ht-.075*rk+.02*g*c2+(ride?.04:0)),kb_Z(-ws*.045-.03*g*cos(p-1.95)-s.w*.02*g+.12*hq+(K.way=='rpg'?0:.03*aim))));kb_bone(B.chest,cR,sh([0,1.09,-.01]),cp);
  /* head: looks ahead, now and then to a side */const lk=(sin(ti*.31)+sin(ti*.73+2))*.24*(1-g*.7)*(1-aim)*(1-wk),nR=t>0?kb_mul(cR,kb_mul(kb_X(fw*(.35*hold*(1-drop)-.12*drop)),kb_Y(sg*.8*drop))):kb_mul(kb_Y(cy*.2+lk+s.w*.09-.2*hq),kb_mul(kb_X(.3*ht+lean*.35+wk*.2+.02*br-.03*rk+.05*aim*(K.way=='rifle'?1:0)),kb_Z(aim*(K.way=='rifle'?.07:0)+.02*sin(ti*.5))));const np=kb_at(B.chest,sh([0,1.5,-.018]));kb_bone(B.head,nR,sh([0,1.5,-.018]),np);
  /* legs */for(let i=0;i<2;i++){const sd=i?1:-1,q=K.L[i],A=kb_at(B.hip,q.A);let C,fa=0,P;
    if(ride){const S_=kb_at(B.horse,[q.C[0],q.C[1],q.C[2]]);C=S_;P=kb_ap(kb_R[B.horse],kb_v(sd*.55,.15,1));fa=-.1;if(t>0){const lie=kb_at(B.hip,kb_v(sd*.17,sh([0,.17,0])[1],sh([0,0,.08*sd])[2]));lie[1]=Math.max(.07,lie[1]);C=kb_mix(C,lie,kb_ss(.12,.55,t));P=kb_ap(hR,kb_v(sd*.4,0,1))}}
    else{const F=kb_foot(kb_fr(p/6.2832+(i?.5:0)),kb_step(v,0),kb_lr(.62,.36,r),kb_lr(.085,.2,r),kb_lr(.62,.85,r)),st=aim*(1-g)*al,zz=(-.028+(i?.11:-.15)*st)*(1-g)+(-.055+.05*r+F[0]*(1-Math.min(1,s.tu/(v+.01))))*g,bx=sd*kb_lr(.118+.03*st,.085,g);fa=F[2]*g;/* it rolls over the heel and over the toes */const c=cos(fa),e=sin(fa),pz=fa>0?.165:-.045,py=-.1;
      C=kb_v(bx,.1+F[1]*g+py-(py*c-pz*e),zz+pz-(py*e+pz*c));P=kb_ap(hR,kb_v(sd*.14,0,1));if(t>0){const lie=kb_at(B.hip,kb_v(sd*(.15+.05*s.sd),.115,(i?.09:-.02)));lie[1]=Math.max(.075,lie[1]);C=kb_mix(C,lie,kb_ss(.35,.85,t));fa=kb_lr(fa,fw*1.15,kb_ss(.3,.8,t))}}
    const E=kb_limb(q,B.thigh[i],B.shin[i],A,C,P);kb_bone(B.foot[i],t>0?kb_mul(kb_Y(sd*.12),kb_X(fa)):kb_mul(kb_Y(sd*.13*(1-g*.7)),kb_X(fa)),q.C,E)}
  /* arms */const lim=kb_ss(.05,.55,t),fling=(i,W)=>{const sd=i?1:-1,w=fw>0?kb_at(B.hip,sh([sd*(.36+.1*s.sd),i==(sg>0?1:0)?1.62:1.3,.0])):kb_at(B.hip,sh([sd*.6,i==(sg>0?1:0)?1.45:1.12,-.02]));w[1]=Math.max(.07,kb_lr(w[1],.07,drop));return kb_mix(W,w,lim)};
  if(K.gun||K.way=='hammer'){/* what the hands hold moves as one piece with them */const lo=(1-aim)*(1-lim),pi=K.way=='pistol',rp=K.way=='rpg';let R,G,pv,sf;
    if(K.gun){pv=sh(pi?[0,1.36,.12]:rp?[-.2,1.46,0]:[-.1,1.36,.09]);R=kb_mul(cR,kb_mul(kb_X(lo*(pi?.8:rp?-.12:.56)+.05*g*sin(2*p+1)*(1-aim*.5)-.1*rk),kb_Y(lo*(pi?.1:rp?.05:.42)+.03*sin(p)*g)));sf=kb_ap(cR,kb_v(lo*(pi?0:.03),-lo*(pi?.06:rp?0:.085)+.004*br,lo*(pi?-.03:0)-.042*rk))}
    else{const e=hm;pv=sh(K.A[0].W);R=kb_mul(cR,kb_mul(kb_X(2.5*e+.03*g*sin(2*p)),kb_Z(-.1*e)));const o=1-e,w=[-.2*o*o-.3*e*o-.05*e*e,1.16*o*o+3.1*e*o+.94*e*e,.27*o*o+.8*e*o+.5*e*e];sf=kb_ap(cR,kb_v(w[0]+.2,w[1]-1.16,w[2]-.27))}
    const o=kb_add(kb_at(B.chest,pv),sf),pt=w=>kb_add(o,kb_ap(R,kb_sub(w,pv)));
    for(let i=0;i<(K.gun?2:1);i++){const A=K.A[i];let W=pt(A.W);if(t>0)W=fling(i,W);const P=kb_ap(cR,A.P);if(t>0){P[1]+=.3*lim;P[0]+=(i?.3:-.3)*lim}const E=kb_limb(A.q,B.arm[i],B.fore[i],kb_at(B.chest,A.S),W,P);kb_bone(B.hand[i],R,A.W,t>0?E:W)}
    if(K.gun){let G_=o,Q=R;if(t>0){const e=kb_ss(.12,.6,t);G_=kb_mix(o,kb_v(-.55*sg-.1,.06,.35),e);Q=kb_mul(kb_Y(sg*.9*e),kb_mul(kb_Z(1.5*e),kb_X(.15*(1-e))))}kb_bone(B.gun,Q,pv,G_)}else kb_bone(B.gun,cR,pv,o)}
  if(!K.gun){for(let i=K.way=='hammer'?1:0;i<2;i++){const A=K.A[i],sd=i?1:-1,b=cos(p)*(i?-1:1),S_=kb_at(B.chest,A.S);if(t>0){const W=fling(i,kb_at(B.chest,A.W)),E=kb_limb(A.q,B.arm[i],B.fore[i],S_,W,kb_ap(cR,kb_v(sd*.6,.2,-.6)));kb_bone(B.hand[i],kb_R[B.fore[i]],A.W,E);continue}
      /* they swing against the legs; at work both reach forward and pull */const u1=kb_lr(.33,.75,r)*b*g+.08*g-.05*(1-g)+.02*br-wk*(.62+.42*wa*(i?1:-1))-hm*.35,l1=-(.12+(.1-.12*b)*g+1.15*r)-wk*(.75-.25*wa*(i?1:-1))-hm*.5,Ru=kb_mul(cR,kb_mul(kb_Z(sd*(.03+.05*r-.02*ws)),kb_X(u1))),Rf=kb_mul(Ru,kb_mul(kb_X(l1),kb_Y(-sd*.25*r)));kb_bone(B.arm[i],Ru,A.S,S_);kb_bone(B.fore[i],Rf,A.E,kb_at(B.arm[i],A.E));kb_bone(B.hand[i],kb_mul(Rf,kb_X(-.08*g*b-.2*wk)),A.W,kb_at(B.fore[i],A.W))}
    if(K.way!='hammer')kb_bone(B.gun,cR,[0,1,0],kb_at(B.chest,[0,1,0]))}
  /* loose ends */const sl=1-kb_ss(.1,.6,t);kb_bone(B.sash,kb_mul(hR,kb_mul(kb_X(s.sa*sl),kb_Z(.06*sin(p)*g*sl-s.w*.05*sl))),sh([.12,.97,.13]),kb_at(B.hip,sh([.12,.97,.13])));kb_bone(B.tail,t>0?nR:kb_mul(kb_mul(kb_Y(cy*.5+lk*.7),kb_X(s.ta)),kb_Z(-s.w*.08+.04*sin(p+1)*g)),sh([.03,1.63,-.1]),kb_at(B.head,sh([.03,1.63,-.1])));
  {const cape=K.o.w.some(w=>w=='cape'||w=='shawl'),c=sh(cape?[0,1.42,-.06]:[0,1.0,0]),h=cape?B.chest:B.hip;kb_bone(B.cape,t>0?kb_R[h]:kb_mul(cape?kb_Y(cy):hR,kb_mul(kb_X(s.ca*(cape?1.15:.4)),kb_Z(-s.w*.05+.03*sin(p)*g))),c,kb_at(h,c))}
  return row}
/* ---- the horse. Walk: left hind, left fore, right hind, right fore. Canter: hind legs, then the fore legs, then a moment in the air ---- */
function kb_horse(s,t,v,p,ti,sg){const B=KBB,{sin,cos,PI}=Math,g=kb_ss(.04,.4,v)*(1-kb_ss(0,.2,t)),w=kb_ss(1.45,2,v),n=6.2832,hold=kb_ss(0,.4,t),roll=kb_ss(.25,.8,t);
  const y=1.1-.02*g+g*(w*.05*cos(p-n*.93)+(1-w)*.012*cos(2*p))+.004*sin(ti*1.3)*(1-g);let R=kb_mul(kb_X(g*w*-.07*cos(p-n*.15)+.22*hold*(1-roll)),kb_Z(.012*(1-g)*sin(ti*.4)+.02*g*(1-w)*sin(p)));
  let P=kb_v(0,y,0);if(t>0){P=kb_v(sg*.25*roll,kb_lr(kb_lr(y,.74,hold),.3,roll),.12*hold);R=kb_mul(R,kb_Z(-sg*1.42*roll))}kb_bone(B.horse,R,[0,1.1,0],P);
  const nod=g*(w*.1*cos(p-n*.4)+(1-w)*.055*cos(2*p-.6))+(1-g)*(.05*sin(ti*.5)+.14*kb_ss(.6,1,sin(ti*.17)))+.3*hold*(1-roll)+.02*(1-g)*sin(ti*1.3);kb_bone(B.hneck,kb_mul(R,kb_mul(kb_X(nod),kb_Y((1-g)*.12*sin(ti*.23)+s.w*.1))),[0,1.2,.46],kb_at(B.horse,[0,1.2,.46]));kb_bone(B.hhead,kb_mul(kb_R[B.hneck],kb_X(-nod*.6+.03*sin(ti*.9))),[0,1.66,.86],kb_at(B.hneck,[0,1.66,.86]));
  const of=[kb_lr(.75,.5,w),kb_lr(.25,.36,w),kb_lr(.5,.12,w),0],st=kb_lr(.62,.36,w),L=kb_step(v,1);
  for(let i=0;i<4;i++){const J=kb_HL[i],q=kb_HQ[i],fr=i<2,F=kb_foot(kb_fr(p/n-of[i]),L,st,kb_lr(.13,.24,w),0),sw=F[3]?0:F[1]/kb_lr(.13,.24,w);let C=kb_v(J[2][0]*(1-.12*g),J[2][1]+F[1]*g,J[2][2]+(F[0]+(fr?.03:.02))*g),fa=sw*(fr?1.0:.8)*g;
    /* now and then a hind foot rests on its tip */if(!fr&&i==(sin(ti*.13)>0?2:3)){const e=(1-g)*kb_ss(.2,.6,Math.abs(sin(ti*.13)))*(1-hold);C[1]+=.035*e;C[2]+=.06*e;fa+=.45*e}
    if(t>0){const l=kb_at(B.horse,[J[2][0]*1.1,J[2][1]+.3-(i&1?.12:0),J[2][2]+(fr?.22:-.05)-(i&1?.1:0)]);l[1]=Math.max(.09,kb_lr(l[1],.13,roll));C=kb_mix(C,l,kb_ss(.05,.65,t));fa+=.5*hold}
    const E=kb_limb(q,B.hleg[i],B.hleg[i]+1,kb_at(B.horse,J[0]),C,kb_ap(t>0?R:kb_m(1,0,0,0,1,0,0,0,1),kb_v(0,0,fr?1:-1)));kb_bone(B.hleg[i]+2,kb_mul(t>0?kb_mul(R,kb_X(0)):kb_X(0),kb_X(fa)),J[2],E)}
  kb_bone(B.htail,kb_mul(R,kb_mul(kb_X((s.ta*.9+.05)*(1-roll)),kb_Z((1-g)*.16*sin(ti*1.7)*kb_ss(-.2,.6,sin(ti*.4))+.07*g*sin(p)))),[0,1.31,-.72],kb_at(B.horse,[0,1.31,-.72]))}
/* ---- the crowd shader: figures with a row in the table (iB.w) are moved by their bones ---- */
const kb_GL=`uniform highp sampler2D uKP;mat3 kbR;vec3 kbO;
void kbM(){vec4 a=vec4(0.),b=vec4(0.),c=vec4(0.);int r=int(iB.w-.5);for(int i=0;i<4;i++){float w=bw[i];if(w<.01)continue;int x=int(bn[i]+.5)*3,y=r;if(x>=60){x-=60;y++;}a+=w*texelFetch(uKP,ivec2(x,y),0);b+=w*texelFetch(uKP,ivec2(x+1,y),0);c+=w*texelFetch(uKP,ivec2(x+2,y),0);}
kbR=mat3(a.x,b.x,c.x,a.y,b.y,c.y,a.z,b.z,c.z);kbO=vec3(a.w,b.w,c.w);}
`;
for(const mat of[RIGM,RIGD]){const f=mat.onBeforeCompile;mat.onBeforeCompile=s=>{f(s);const v=s.vertexShader,o=v.replace('void main() {',kb_GL+'void main() {').replace('objectNormal=wjN()*objectNormal;','if(iB.w>.5&&iB.y<.5){kbM();objectNormal=kbR*objectNormal;}else objectNormal=wjN()*objectNormal;').replace('else{vWs=0.;vWj=vec4(iB.x,0.,0.,0.);','else if(iB.w>.5){'+(mat===RIGD?'kbM();':'')+'vMt=mt;vP=position;vNo=normal;vWs=0.;vWj=vec4(iB.x,iB.z,0.,0.);vFl=iA.w;transformed=kbR*position+kbO;}else{vWs=0.;vWj=vec4(iB.x,0.,0.,0.);');if(!o.includes('kbO;}'))console.error('people: the crowd shader has changed');s.vertexShader=o}}
