/* ---------- the dead: how they look and move ----------
   Every common kind has a few bodies (variants) and two levels of detail; colours of skin, hair and clothes, height, girth, limp and way of
   falling come from one number per zombie (u.wj, 0..1), so a crowd does not look cloned. Page only: the server never loads this file. */
/* how many bodies a kind has, which sculpted figures they use, how freely its clothes are coloured (0 own colours, 1 any), and how it moves: 1 shambles, 2 runs, 3 crawls, 4 four legs, 5 a flock */
const wj_K={walker:{f:['zwalk','zfem','zthin','zfat'],c:1},runner:{f:['zthin','zfem','zwalk'],c:1,g:2},crawler:{f:['zthin','zfem'],c:1,g:3},spitter:{f:['zfat','zwalk'],c:.8},screamer:{f:['zfem'],c:.55},digger:{f:['zwalk'],c:.25},
  armored:{f:['zwalk','zthin'],c:.2},shield:{f:['zwalk'],c:.15},bomber:{f:['zfat'],c:.6},leaper:{f:['zthin'],c:.3,g:2},burner:{f:['zthin'],c:0},frost:{f:['zthin'],c:.15},caller:{f:['zthin'],c:.15},brute:{f:['zbig'],c:.4},crusher:{f:['zbig'],c:0},ogre:{f:['zbig'],c:0},giant:{f:['zbig'],c:0},
  hound:{c:0,g:4},brood:{c:0,g:4},soldier:{f:['zwalk','zfat'],c:.12},fireman:{f:['zfat'],c:0},blaze:{f:['zthin','zfem'],c:0,g:2},climber:{f:['zthin','zwalk'],c:.35},stalker:{f:['zthin'],c:0,g:2},drowned:{f:['zfat'],c:.45},crows:{c:0,g:5},titan:{f:['zbig'],c:0}};
for(const k in wj_K)Object.assign(wj_K[k],{n:LOWQ?Math.min(2,wj_K[k].f?.length||1):wj_K[k].f?.length||1,g:wj_K[k].g||1});
/* skin, shirt, trousers of the new kinds */
Object.assign(ZL,{soldier:['#93977a','#5b6242','#4a4f38'],fireman:['#a08f7c','#2c2a26','#25231f'],blaze:['#2a1c18','#1c1412','#171110'],climber:['#a9a49a','#4c4640','#3a3733'],stalker:['#33363f','#14151a','#101116'],drowned:['#7f9a94','#4a5a52','#38433f'],titan:['#7c8474','#3b332c','#2c2824']});
/* a duller, greyer skin than the first drawings had; the bosses keep their own */
for(const k of['walker','runner','crawler','spitter','digger','armored','brute','shield','bomber','screamer'])ZL[k][0]='#'+new T3.Color(ZL[k][0]).lerp(new T3.Color('#a39c88'),.5).getHexString();
/* the undead being built now: k kind, v variant (-1: the plain one of the pictures), J the joints of its figure */
const T3C_=new T3.Color();let wj_now=null;const wj_un0=undead;undead=(k,v=-1)=>{wj_now={k,v,J:null};try{return wj_un0(k)}finally{wj_now=null}};
{const f0=Model.prototype.fig;Model.prototype.fig=function(name,cols,sit){const w=wj_now;if(!w)return f0.call(this,name,cols,sit);const K=wj_K[w.k],v=Math.max(0,w.v)%(K?.f?.length||1),n0=this.m.length;if(K?.f)name=K.f[v];cols=[...cols];if(w.v>=0&&!wj_glow[w.k])cols[7]='#1d1613';if(w.v>=0&&K.c>=.5){cols[1]='#8a8a8a';cols[2]='#8a8a8a';cols[8]='#6a6a6a'}
  /* first pass with plain marks to learn which point is trousers and which is an eye, then the real colours */
  const J=f0.call(this,name,cols,sit),d=DATA.figs[name],dv=new DataView(figBuf(),d.o,d.nv*16),ix=new Uint16Array(figBuf(),d.o+d.nv*16,d.nt*3),E=[[0,0,-9,0],[0,0,-9,0]];
  for(let i=0;i<ix.length;i++){const z=dv.getUint8(ix[i]*16+12);if(z==2)this.m[n0+i]=CL+.2;else if(z==0||z==6||z==8&&Math.abs(this.p[(n0+i)*3]-J.eyes[0])<.034&&this.p[(n0+i)*3+1]>J.eyes[1]+.03&&this.p[(n0+i)*3+1]<J.eyes[1]+.09&&this.p[(n0+i)*3+2]>J.eyes[2]-.05){if(z==8)this.m[n0+i]=SK;const j=(n0+i)*3;if(name[0]=='z'&&this.b[(n0+i)*4]==5&&this.p[j+1]>J.eyes[1]+.018&&(z>5||dv.getUint8(ix[i]*16+9)<175)){const c=T3C_.set(cols[0]);this.c[j]=c.r*.72;this.c[j+1]=c.g*.72;this.c[j+2]=c.b*.72}}else if(z==7){this.m[n0+i]=a8_ZS+.4;const e=E[this.p[(n0+i)*3]>J.eyes[0]?1:0],q=this.p,j=(n0+i)*3;e[0]+=q[j];e[1]+=q[j+1];e[2]=Math.max(e[2],q[j+2]);e[3]++}}
  if(!['civil'].includes(name)&&name[0]!='z')for(let i=n0;i<this.m.length;i++){const b=this.b[i*4];if(b!=1&&b!=2)continue;const a=(b==1?-.42:.5)*(1-this.w[i*4]),px=this.b[i*4+1],pz=this.b[i*4+3],c=Math.cos(a),s=Math.sin(a);for(const A of[this.p,this.n]){const o=A==this.p,x=A[i*3]-(o?px:0),z=A[i*3+2]-(o?pz:0);A[i*3]=x*c+z*s+(o?px:0);A[i*3+2]=z*c-x*s+(o?pz:0)}}
  w.J={...J};for(const[k,b,a]of name[0]!='z'&&name!='civil'?[['handR','shR',-.42],['handL','shL',.5]]:[]){const x=J[k][0]-J[b][0],z=J[k][2]-J[b][2];w.J[k]=[J[b][0]+x*Math.cos(a)+z*Math.sin(a),J[k][1],J[b][2]+z*Math.cos(a)-x*Math.sin(a)]}
  if(w.k!='crawler'&&!wj_glow[w.k])for(const e of E)if(e[3]){this.limb(5,...J.neck);this.loc(new T3.OctahedronGeometry(.0088,1),e[0]/e[3]+(e===E[0]?.002:-.002),e[1]/e[3]-.001,e[2]-.0045,w.k=='stalker'?'#6d2a1c':['#b8b190','#a8b4a4','#c0a878'][Math.max(0,w.v)%3],a8_ZS+.4)}
  return J}}
/* kinds whose eyes burn; all others have milky eyes that only catch a little light at night */
const wj_glow={burner:1,blaze:1,frost:1,ogre:1,caller:1,giant:1,titan:1,screamer:1};
/* thin torn strips of cloth, seen from both sides */
function wj_rag(m,x,y,z,a,w,l,c,tl=.25,mt=a8_ZC){const col=new T3.Color(c),X=Math.cos(a)*w/2,Z_=-Math.sin(a)*w/2,ox=Math.sin(a)*tl*l,oz=Math.cos(a)*tl*l,A=V(x-X,y,z-Z_),B_=V(x+X,y,z+Z_),D=V(x+X*.7+ox*.6,y-l*.6,z+Z_*.7+oz*.6),E=V(x-X*.8+ox,y-l,z-Z_*.8+oz);for(const[p,q,r]of[[A,E,D],[A,D,B_]]){m.tri(p,q,r,col,mt);m.tri(p,r,q,col,mt)}}
/* what each body wears besides its figure. Drawn in the space of its own joints J */
function wj_dress(m,k,v,sh,tr,sk){const J=wj_now?.J;if(!J)return;const K=wj_K[k],by=J.belt[1],r=rng(k.length*31+k.charCodeAt(1)*7+v*13+3),grey=wj_now.v>=0&&K.c>=.5,c1=grey?'#7c7c7c':sh,c2=grey?'#666':tr;m.o();
  if(k!='titan'&&k!='fireman'){m.limb(0);const W=k=='bomber'||k=='drowned'||k=='spitter'?.2:.125;for(let i=0;i<7;i++){const a=i/7*6.283+r()*.6;wj_rag(m,Math.sin(a)*W,by+.02+r()*.03,Math.cos(a)*(W*.86)+J.belt[2],a,.07+r()*.05,.07+r()*.1,c1)}}
  for(const s of[-1,1]){const hp=s<0?J.hipR:J.hipL,kn=s<0?J.kneeR:J.kneeL,ft=s<0?J.footR:J.footL;m.limb(s<0?3:4,...hp);if(k!='titan')for(let i=0;i<3;i++){const a=i*2.1+r(),h=.3+r()*.25,x=lerp(ft[0],kn[0],h),y=lerp(ft[1],kn[1],h),z=lerp(ft[2],kn[2],h),n0=m.m.length;wj_rag(m,x+Math.sin(a)*.045,y+.03,z+Math.cos(a)*.045,a,.06,.05+r()*.06,c2,.2,a8_ZC+.2);for(let j=n0;j<m.m.length;j++)m.w[j*4+1]=1,m.w[j*4+2]=kn[1],m.w[j*4+3]=kn[2]}}
  m.limb(0)}
/* new bodies: called from undeadBody and undeadHead in models2.js, in the space of the old drawings (feet 0, chest at .66, head at hy) */
function wj_body(m,k,sk,sh,v){
  if(k=='soldier'){m.box(-.215,.5,-.19,.43,.38,.4,'#4c5338',CL,.05);for(let i=0;i<3;i++)m.box(-.19+i*.13,.5,.19,.115,.15,.07,'#3d432c',CL,.02);m.rod([.2,.95,-.2],[-.16,.42,-.24],.022,C.dark,MT);m.rod([-.02,.63,-.225],[-.2,.36,-.25],.04,C.wood2,WD,.055);if(v)m.box(-.17,.5,-.36,.34,.36,.17,'#5a5a3c',CL,.05)}
  if(k=='fireman'){for(const y of[.4,.62])m.loc(new T3.TorusGeometry(y>.5?.225:.24,.03,5,18).rotateX(Math.PI/2).scale(1,1.3,.85),0,y,0,'#d9d36a',CL);m.box(-.25,.36,-.2,.5,.5,.4,'#38332a',CL,.09);m.cyl(-.09,.42,-.3,.09,.09,.44,'#d8a020',MT,10);m.cyl(.1,.42,-.3,.09,.09,.44,'#d8a020',MT,10);m.rod([.1,.88,-.28],[.12,.86,.16],.02,C.dark);m.box(-.06,.62,.19,.12,.1,.03,'#c9c4b0',MT,.01)}
  if(k=='blaze')for(let i=0;i<16;i++){const a=i*2.4,y=.42+(i%8)*.065,q=.15-(i%3)*.01;m.rod([Math.sin(a)*q,y,Math.cos(a)*q*.95],[Math.sin(a+.35)*q,y+.09,Math.cos(a+.35)*q*.95],.012,i%2?'#ff5a14':'#ffa02a',GLO,.004,4)}
  if(k=='stalker')for(let i=0;i<9;i++){const a=i/9*6.283;wj_rag(m,Math.sin(a)*.17,.86,Math.cos(a)*.15,a,.13,.42+(i*7%5)*.09,'#0d0e12',.12)}
  if(k=='drowned'){for(let i=0;i<9;i++){const a=i*.75;wj_rag(m,Math.sin(a)*.24,.9-(i%3)*.05,Math.cos(a)*.2,a,.05,.3+(i%4)*.08,i%2?'#2f4a2c':'#3f5a30',.02)}m.ball(0,.5,.08,.27,sk,a8_ZS,.85,.9,12);for(const[x,y,z]of[[.12,.62,.27],[-.14,.45,.28],[.03,.36,.3]])m.ball(x,y,z,.035,'#c8c4b4',PS,.6,1,6)}
  if(k=='climber'){for(let i=0;i<7;i++)m.loc(new T3.ConeGeometry(.026,.09,4).rotateX(-1.2),0,.42+i*.075,-.16,'#cfc8b8',PL);m.loc(new T3.TorusGeometry(.17,.026,5,14).rotateX(Math.PI/2).rotateZ(.5),0,.68,0,'#8a744e',CL)}
  if(k=='titan'){for(const s of[-1,1]){m.ball(s*.33,.9,0,.17,'#5d4c42',MT,.85);m.loc(new T3.TorusGeometry(.15,.025,5,14).rotateX(Math.PI/2),s*.33,.86,0,'#2c2f31',MT);for(let i=0;i<3;i++)m.loc(new T3.ConeGeometry(.03,.13,5).rotateZ(-s*.7),s*(.38+i*.03),1.03-i*.06,-.05+i*.06,'#8c9294',MT)}
    m.box(-.29,.4,-.22,.58,.5,.44,'#574a42',MT,.09);m.box(-.2,.56,.21,.4,.26,.05,'#6b5a4e',MT,.02);for(const x of[-.16,.16])for(const y of[.6,.77])m.ball(x,y,.265,.018,'#2a2c2e',MT,1,1,6);for(let i=0;i<5;i++)m.box(-.24+i*.1,.26,.12,.085,.18,.05,'#4c4039',MT,.012);for(const s of[-1,1])m.rod([s*.3,.84,.16],[-s*.22,.44,.23],.022,'#24262a',MT,.022,5)}}
function wj_head(m,k,hy,sk,v){
  if(k=='soldier'){m.ball(0,hy+.07,-.02,.205,'#4a5236',a8_ZC,.86,1.1,14);m.loc(new T3.CylinderGeometry(.205,.228,.05,16,1).scale(1,1,1.12),0,hy+.065,-.015,'#3a412a',a8_ZC);m.ball(-.12,hy+.17,.1,.022,'#0d0c0a',PL,1,1,6);m.rod([-.2,hy+.04,.03],[-.05,hy-.19,.1],.012,'#2c2a22',CL,.012,4);return 1}
  if(k=='armored'){m.ball(0,hy+.075,-.02,.205,'#2c3339',PL,.9,1.08,14);m.box(-.13,hy-.12,.17,.26,.2,.02,'#54626a',a8_GL,.01);m.box(-.17,hy-.16,-.17,.34,.14,.06,'#23292e',CL,.02);return 1}
  if(k=='fireman'){m.ball(0,hy+.08,-.02,.21,'#c98a1c',PL,.9,1.1,14);m.cyl(0,hy+.05,-.03,.29,.24,.025,'#b0741a',PL,16);m.box(-.02,hy+.1,-.2,.04,.18,.36,'#a8661a',PL,.015);m.box(-.07,hy+.08,.17,.14,.15,.03,'#7a1c14',PL,.02);return 1}
  if(k=='blaze'){for(let i=0;i<5;i++){const a=i*1.26;m.rod([Math.cos(a)*.1,hy+.12,Math.sin(a)*.1-.02],[Math.cos(a)*.12,hy+.25+(i%2)*.06,Math.sin(a)*.12-.06],.03,i%2?'#ff6a14':'#ffb03a',GLO,.003,5)}return 1}
  if(k=='stalker'){m.ball(0,hy+.05,-.05,.196,'#0f1014',CL,1.04,1.02,12);for(let i=0;i<5;i++)wj_rag(m,-.16+i*.08,hy+.02,-.17,3.14,.1,.3+i%2*.1,'#0d0e12',.05);return 1}
  if(k=='drowned'){m.ball(0,hy+.1,-.04,.19,'#1d2a22',HR,.7,1.05,10);for(let i=0;i<8;i++){const a=1.2+i*.55;wj_rag(m,Math.sin(a)*.18,hy+.12,Math.cos(a)*.17,a,.06,.24+(i%3)*.07,i%2?'#1d2a22':'#33502c',.05,HR)}return 1}
  if(k=='climber'){m.box(-.1,hy-.24,.08,.2,.05,.14,sk,a8_ZS,.02);for(let i=0;i<5;i++)m.loc(new T3.ConeGeometry(.012,.05,4),-.07+i*.035,hy-.175,.2,'#e6ddc4',PL);return 1}
  if(k=='titan'){m.cyl(0,hy-.21,.03,.215,.215,.42,'#54463d',MT,9);m.ball(0,hy+.21,.03,.215,'#54463d',MT,.45,1,9);m.box(-.13,hy+.028,.2,.26,.013,.05,'#c8400f',GLO,.003);m.box(-.17,hy+.055,.2,.34,.03,.06,'#2c2f31',MT,.006);m.box(-.02,hy-.2,.225,.04,.42,.03,'#2c2f31',MT,.006);for(const s of[-1,1])for(let i=0;i<3;i++)m.box(s*.075-.012+s*i*.035,hy-.15,.21,.018,.1,.03,'#141516',MT,.003);for(const s of[-1,1])m.rod([s*.19,hy+.14,0],[s*.3,hy+.24,-.03],.045,'#7a6a5c',MT,.012,6);return 1}
  if(v<0||!['walker','runner','crawler','spitter'].includes(k))return 0;
  /* hair, caps and bandages of the ordinary dead */
  const q=k.length+v*2,H='#5a5a5a',G='#7a7a7a';
  if(wj_K[k].f[v]=='zfem'){m.ball(0,hy+.06,-.035,.188,H,HR,.9,1.05,12);for(let i=0;i<13;i++){const a=.95+i*.365;wj_rag(m,Math.sin(a)*.172,hy+.1,Math.cos(a)*.17-.02,a,.075,.22+(i*5%7)*.045,H,.05+(i%3)*.05,HR)}for(let i=0;i<3;i++)wj_rag(m,-.1+i*.07,hy+.15,.14,.1-i*.1,.05,.14+i*.05,H,.12,HR)}
  else if(q%4==0){m.ball(0,hy+.075,-.03,.184,G,CL,.82,1.06,12);m.loc(new T3.CylinderGeometry(.186,.186,.055,14,1,true).scale(1,1,1.05),0,hy+.085,-.02,'#606060',CL)}
  else if(q%4==1){m.ball(0,hy+.08,-.03,.184,G,CL,.78,1.04,12);m.at(0,hy+.09,.13,.25,.25,0);m.box(-.11,-.01,0,.22,.018,.13,'#555',CL,.006);m.o()}
  else if(q%4==2){m.ball(0,hy+.02,-.06,.172,H,HR,.95,.9,11);for(let i=0;i<7;i++){const a=2+i*.38;wj_rag(m,Math.sin(a)*.15,hy+.02,Math.cos(a)*.15-.05,a,.07,.12+(i%3)*.05,H,.04,HR)}}
  else{m.ball(0,hy+.07,-.045,.18,H,HR,.86,1.03,11);for(let i=0;i<9;i++){const a=i*.7;wj_rag(m,Math.sin(a)*.12,hy+.19,Math.cos(a)*.12-.03,a,.08,.12,H,.8,HR)}}
  return 0}
/* longer arms for the climber and the stalker, bone claws at the end of them */
function wj_arms(m,k,sk){const J=wj_now?.J;if(!J)return;const L=k=='climber'?1.34:k=='stalker'?1.2:0;if(L){for(let i=0;i<m.m.length;i++){const b=m.b[i*4];if(b!=1&&b!=2)continue;const w=1-m.w[i*4];for(let a=0;a<3;a++){const p=m.b[i*4+1+a];m.p[i*3+a]=p+(m.p[i*3+a]-p)*(1+(L-1)*w)}}}
  if(L||k=='blaze')for(const s of[-1,1]){const h=s<0?J.handR:J.handL,p=s<0?J.shR:J.shL,q=h.map((c,i)=>p[i]+(c-p[i])*(L||1));m.o();m.limb(s<0?1:2,...p);for(let i=-1;i<2;i++)m.rod([q[0]+i*.02,q[1],q[2]],[q[0]+i*.035,q[1]-.05,q[2]+(L?.12:.05)],.011,k=='stalker'?'#8d8a86':'#d8cfbc',PL,.002,4)}m.limb(0)}
/* a flock of seven crows: body and wings turn round the middle; the shader reads which crow (its centre) and which wing */
BEAST.crows=m=>{for(let i=0;i<7;i++){const a=i*.9+.2,R=.18+.5*((i*5%7)/7),x=Math.sin(a)*R,z=Math.cos(a)*R,y=.75+(i*3%7)*.12,K='#0e0f13',n0=m.m.length;m.limb(9,x,y,z);m.at(x,y,z,.1,0,0);m.ball(0,0,0,.055,K,HR,.95,2,7);m.ball(0,.045,.11,.04,K,HR,1,1,6);m.loc(new T3.ConeGeometry(.014,.07,4).rotateX(Math.PI/2),0,.04,.17,'#3a342c',PL);for(const s of[-1,1])m.ball(s*.028,.055,.135,.009,'#ff3a22',GLO,1,1,5);m.box(-.035,-.01,-.2,.07,.015,.13,K,HR,.004);
    const n1=m.m.length;m.o();for(const s of[-1,1]){const j=m.m.length;for(const[p,q,r]of[[[.03,.06],[.03,-.08],[.2,.07]],[[.03,-.08],[.2,-.11],[.2,.07]],[[.2,.07],[.2,-.11],[.38,-.06]]]){const P=[p,q,r].map(([e,f])=>V(x+s*e,y+.02,z+f));m.tri(P[0],P[1],P[2],new T3.Color(K),HR);m.tri(P[0],P[2],P[1],new T3.Color(K),HR)}for(let t=j;t<m.m.length;t++)m.w[t*4+3]=s}}};
/* ---- one mesh: points that are the same are kept once, and a second one with fewer triangles serves the base, the distance and weak phones ---- */
function wj_weld(g){const A=g.attributes,n=A.position.count,L=['position','normal','color','mt','bn','bw'].filter(k=>A[k]),mp=new Map(),ix=new Uint32Array(n),keep=[];for(let i=0;i<n;i++){let s='';for(const k of L){const a=A[k],q=k=='normal'?20:k=='color'?60:4000;for(let c=0;c<a.itemSize;c++)s+=(a.array[i*a.itemSize+c]*q+.5|0)+','}let j=mp.get(s);if(j==null){mp.set(s,j=keep.length);keep.push(i)}ix[i]=j}
  const o=new T3.BufferGeometry();for(const k of L){const a=A[k],z=a.itemSize,r=new Float32Array(keep.length*z);keep.forEach((i,j)=>{for(let c=0;c<z;c++)r[j*z+c]=a.array[i*z+c]});o.setAttribute(k,new T3.BufferAttribute(r,z))}o.setIndex(new T3.BufferAttribute(keep.length<65536?new Uint16Array(ix):ix,1));o.boundingSphere=g.boundingSphere;return o}
function wj_less(g,tri){const M=globalThis.LIB_MESHOPT||LIB_MESHOPT,E=M.simp||M.MeshoptSimplifier,n=g.attributes.position.count,ix=Uint32Array.from(g.index.array);if(!E?.supported||!wj_ok||ix.length<=tri*3)return g;const at=new Float32Array(n*4);for(let i=0;i<n;i++){at.set(g.attributes.color.array.subarray(i*3,i*3+3),i*4);at[i*4+3]=g.attributes.mt.array[i]/10}
  let r;try{r=E.simplifyWithAttributes(ix,g.attributes.position.array,3,at,4,[.25,.25,.25,.2],Uint8Array.from({length:n},(_,i)=>Math.abs(g.attributes.mt.array[i]-a8_ZS-.4)<.05&&g.attributes.color.array[i*3]>.1?1:0),tri*3,.06)[0];if(r.length>tri*4.5)r=E.simplifySloppy(ix,g.attributes.position.array,3,null,tri*3,.1)[0]}catch{return g}
  const o=new T3.BufferGeometry(),mp=new Int32Array(n).fill(-1),keep=[];for(const i of r)if(mp[i]<0){mp[i]=keep.length;keep.push(i)}for(const k in g.attributes){const a=g.attributes[k],z=a.itemSize,b=new Float32Array(keep.length*z);keep.forEach((i,j)=>{for(let c=0;c<z;c++)b[j*z+c]=a.array[i*z+c]});o.setAttribute(k,new T3.BufferAttribute(b,z))}o.setIndex(new T3.BufferAttribute(new Uint16Array(r.map(i=>mp[i])),1));o.boundingSphere=g.boundingSphere;return o}
let wj_ok=0;{const M=LIB_MESHOPT,E=M.simp||M.MeshoptSimplifier;E?.ready?.then(()=>wj_ok=1)}
/* key of a mesh: kind, ~variant, and a dot for the simple one ('walker', 'walker~2', 'walker~2.') */
const wj_gc={},wj_q=[];
function wj_geo(key){if(wj_gc[key])return wj_gc[key];const lo=key.endsWith('.'),b=lo?key.slice(0,-1):key,[k,v]=b.split('~');if(!(k in Z))return null;if(lo)return wj_gc[key]=wj_less(wj_geo(b),['crows','hound','brood'].includes(k)?700:B_big.has(k)?1500:1150);
  const g=wj_weld(undead(k,+(v||0)));if(!g.attributes.bn)g.setAttribute('bn',new T3.BufferAttribute(new Float32Array(g.attributes.position.count*4),4));if(!g.attributes.bw)g.setAttribute('bw',new T3.BufferAttribute(new Float32Array(g.attributes.position.count*4),4));return wj_gc[key]=g}
const B_big=new Set(['brute','giant','crusher','ogre','titan']);
/* every instanced crowd gets its own list of attributes but shares the points themselves */
const wj_share=g=>{const o=new T3.BufferGeometry();for(const k in g.attributes)o.setAttribute(k,g.attributes[k]);o.setIndex(g.index);o.boundingSphere=g.boundingSphere;return o};
/* which mesh to draw a zombie with. One that is not built yet is asked for and another body stands in, so nothing stutters */
function wj_key(k,sd,lo){const N=wj_K[k]?.n||1,v=N>1?(sd*7919%1)*N|0:0,key=wj_nm[k]?.[v*2+lo]||(wj_nm[k]??=[...Array(N*2)].map((_,i)=>k+(i>1?'~'+(i>>1):'')+(i%2?'.':'')))[v*2+lo];if(wj_gc[key])return key;if(!wj_q.includes(key))wj_q.push(key);const L=wj_nm[k];return wj_gc[L[lo]]?L[lo]:wj_gc[L[1-lo]]?L[1-lo]:key}
const wj_nm={};let wj_qt=0;
/* builds at most one body every few frames. In the evening and at the start of a walk the common ones are asked for in good time */
let wj_ev=0;function wj_build(){if(++wj_qt%7||wl_fast())return;if(!wj_ev&&mode=='home'&&S.clock>8){wj_ev=1;wj_early(Object.keys(wj_from).filter(k=>wj_from[k]<=nightLv()),1)}const k=wj_q.shift();if(k)wj_geo(k)}
function wj_early(kinds,lo){for(const k of kinds)for(let v=0;v<(wj_K[k]?.n||1);v++){const key=k+(v?'~'+v:'')+(lo?'.':'');if(!wj_gc[key]&&!wj_q.includes(key))wj_q.push(key)}}
/* ---- movement and colour in the shader. iB: x number of this zombie, y way of moving (0: a living unit, nothing changes), z how far it has fallen, w how freely its clothes are coloured ---- */
const wj_VH=`
#ifdef RIG
attribute vec4 iB;varying vec4 vWj;varying float vWs;
float wjh(float n){return fract(sin(n*91.7+iB.x*457.3)*4375.55);}
mat3 ry(float a){float c=cos(a),s=sin(a);return mat3(c,0.,-s,0.,1.,0.,s,0.,c);}
float wjR(){return clamp(iB.y-1.,0.,1.);}
float wjD(){return wjh(1.)>.4?(wjh(2.)>.5?1.:-1.):0.;} // the leg it drags, or none
float wjK(){float f=iB.z;return smoothstep(0.,.32,f)*(1.-.72*smoothstep(.38,.85,f));} // knees giving way
float wjA(){float f=smoothstep(.2,1.,iB.z);return f*f*1.5;} // toppling over
float wjS(){float h=wjh(3.);return h<.45?1.:h<.75?2.:h<.88?3.:4.;} // front, back, left, right
float wjW(){float b=bn.x;return b>.5&&b<2.5||b>4.5?1.:smoothstep(.54,.86,position.y);}
mat3 wjB(){float b=bn.x,w=1.-bw.x,m=iA.y,k=iA.z,s=sin(iA.x),r=wjR(),up=1.-min(1.,wjA());if(b<.5)return mat3(1.);
if(b<2.5){float q=b<1.5?1.:-1.,h=fract(wjh(4.)+q*.27);float a=q*s*mix(.13,.55,r)*m+sin(uT*1.3+iB.x*40.+q)*.06+(h>.72?.75:h<.2?-.3:.12)*(1.-r)*up-k*1.15;float S=wjS(),A=wjA();a+=S<1.5?-1.25*A:S<2.5?.95*A:.35*A;return rz(-q*(.08+.22*h+.35*A*step(1.5,S))*w)*rx(a*w);}
if(b<4.5){float q=b<3.5?1.:-1.,d=q==wjD()?1.:0.;return rz(-q*.1*wjA()*w)*rx((q*s*mix(mix(.5,.17,d),.95,r)*m-d*.12*m*(1.-r)-wjK()*.95)*w);}
if(b<5.5){float t=step(.9,fract(uT*.21+wjh(5.)))*sin(uT*31.)*.13;return rz(((wjh(6.)-.5)*.75*up+sin(iA.x*.5)*.12+t)*w)*rx((-.22-.1*r+k*.35+.25*wjK())*w)*ry((wjh(7.)-.5)*.5*w);}
return mat3(1.);}
mat3 wjT(){float w=wjW(),r=wjR(),m=iA.y,s=sin(iA.x),up=1.-min(1.,wjA()*.8);return ry((s*mix(.1,.2,r)*m+(wjh(8.)-.5)*.3)*w)*rx(((mix(.06+.24*wjh(9.),.34,r)+sin(uT*1.4+iB.x*50.)*.025+iA.z*.22-iA.w*.5)*up+.25*wjK())*w)*rz((s*.1*m+(wjh(10.)-.5)*.26)*up*w);}
mat3 wjF(){float S=wjS(),A=wjA();return S<1.5?rx(A):S<2.5?rx(-A):S<3.5?rz(A):rz(-A);}
mat3 wjN(){mat3 R=mat3(1.);if(iB.y<.5)R=sway()*bone();else if(iB.y<2.5)R=wjF()*wjT()*wjB();else if(iB.y<3.5)R=rz(.5*iB.z*(wjh(3.)-.5))*sway()*bone();else if(iB.y<4.5)R=rz(1.45*wjA()/1.5*(wjh(3.)>.5?1.:-1.))*sway()*bone();
else{float a=uT*(1.1+.5*fract(bn.z*7.))+bn.z*30.;R=ry(a+1.57)*rz(sin(uT*15.+bn.z*50.)*.75*bw.w);}return R;}
vec3 wjp(vec3 p){vec3 v=bn.yzw;float m=iA.y,s=sin(iA.x),r=wjR();
if(iB.y>4.5){float a=uT*(1.1+.5*fract(v.y*7.))+v.y*30.;p=rz(sin(uT*15.+v.y*50.)*.75*bw.w)*(p-v);vec3 c=vec3(sin(a)*(.25+length(v.xz)),v.y+sin(uT*2.3+v.y*20.)*.14,cos(a)*(.25+length(v.xz)));p=ry(a+1.57)*p+c;p.y=mix(p.y,.05+(p.y-c.y)*.4,smoothstep(0.,.6,iB.z));return p;}
if(bw.y>0.){float q=bn.x<3.5?1.:-1.,d=q==wjD()&&iB.y<2.5?1.:0.,kn=max(0.,-q*cos(iA.x))*m*bw.y*(iB.y>2.5?1.1:mix(mix(1.,.12,d),1.55,r))+(iB.y<2.5?wjK()*1.75*bw.y:0.);vec3 kp=vec3(p.x,bw.z,bw.w);p=rx(kn)*(p-kp)+kp;}
if(iB.y>2.5){p=sway()*(bone()*(p-v)+v);p.y+=abs(s)*.05*m;float f=smoothstep(0.,.8,iB.z);if(iB.y<3.5){p.y*=1.-.35*f;p=rz(.5*iB.z*(wjh(3.)-.5))*p;}else{p=rz(1.45*wjA()/1.5*(wjh(3.)>.5?1.:-1.))*p;p.y+=.13*f;}return p;}
vec3 bl=vec3(0.,.62,0.);p=wjB()*(p-v)+v;p=wjT()*(p-bl)+bl;p.x+=s*.035*m*(1.-iB.z)*p.y;p.y+=abs(s)*mix(.02,.07,r)*m;p.y-=.2*wjK();float A=min(1.,wjA()),S=wjS();p=wjF()*p;p.y+=(S<1.5?.13:S<2.5?.1:.15)*A;
if(S<1.5)p.z-=.5*A;else if(S<2.5)p.z+=.5*A;else p.x+=(S<3.5?.5:-.5)*A;return p;}
vec3 wjc(float h,float g){vec3 a=.5+.5*cos(6.283*(h+vec3(0.,.33,.62)));a=mix(vec3(dot(a,vec3(.33))),a,g);return a*a;}
#endif
`,
wj_VP=`#ifdef RIG
if(iB.y>.5){vMt=mt;vP=position;vNo=normal;vFl=iA.w;transformed=wjp(position);vWs=5.+iB.x*60.;float z=fract(mt+.01);int M=int(mt+.01);
float L=.42+.75*wjh(11.);if(M==25||M==7)vWj=z>.15?vec4(mix(wjc(wjh(12.),.12),vec3(.1,.13,.19),step(.6,wjh(13.)))*(.3+.55*wjh(14.)),iB.w):vec4(wjc(wjh(15.),.16+.3*wjh(21.)*wjh(22.))*L*vec3(1.05,1.,.9),iB.w);
else if(M==16)vWj=vec4(mix(vec3(.022,.017,.014),wjh(16.)>.8?vec3(.2,.19,.18):vec3(.13,.07,.035),wjh(17.)),iB.w);
else if(M==21)vWj=z>.3?vec4(0.,0.,0.,-1.):vec4(mix(vec3(.82,.98,.8),mix(vec3(1.12,.92,.84),vec3(.78,.76,.95),wjh(18.)),wjh(19.))*(.85+.65*wjh(20.)),2.);else vWj=vec4(0.);}
else{vWs=0.;vWj=vec4(iB.x,0.,0.,0.);
`,
wj_FC=`{vec3 c=diffuseColor.rgb;
if(vWs>1.){if(vWj.w>1.5)c*=vWj.rgb;else if(vWj.w>0.){float l=dot(c,vec3(.3,.55,.15));c=mix(c,vWj.rgb*(l*3.4+.012),vWj.w);}
if(vWj.w>=0.&&(M==25||M==21||M==7)){
#ifdef A8LOW
float ws=.35;
#else
float ws=ns(vP.xy*vec2(7.,5.)+vWs*1.7)*.65+ns(vP.zy*19.+vWs)*.35;
#endif
float wh=smoothstep(.5,.98,vP.y)*smoothstep(1.13,1.02,vP.y)*smoothstep(-.05,.12,vP.z);c=mix(c,vec3(.075,.016,.01),smoothstep(.62-.22*wh,.74-.12*wh,ws)*(.35+.5*wh));}
c*=1.+.9*uNight*smoothstep(10.,26.,length(vViewPosition));}
`;
for(const mat of[RIGM,RIGD]){const f=mat.onBeforeCompile;mat.wj0=f;/* people (wk_body.js) use the shader without the zombie moves */mat.onBeforeCompile=s=>{f(s);let v=s.vertexShader;v=v.replace('void main() {',wj_VH+'void main() {').replace('objectNormal=sway()*bone()*objectNormal;','objectNormal=wjN()*objectNormal;').replace('#ifdef RIG\nif(bw.y>0.)',wj_VP+'if(bw.y>0.)').replace('vFl=iA.w;\n#endif','vFl=iA.w;}\n#endif');s.vertexShader=v;
  if(mat===RIGM)s.fragmentShader='varying vec4 vWj;varying float vWs;\n'+s.fragmentShader.replace('/*kbf*/','if(vWj.y>.5)fi=floor(vWj.y-.5);').replace('/*kbs*/','if(M==15&&vWs<1.&&vWj.x>0.)diffuseColor.rgb*=mix(vec3(.8,.74,.7),vec3(1.08,1.07,1.05),fract(vWj.x*57.3));').replace('/*kbt*/','if(kbL<2&&vWj.x>0.)b*=(.7+.6*fract(vWj.x*7.13))*mix(vec3(1.16,1.,.76),vec3(.86,1.,1.2),fract(vWj.x*31.7));').replace('{vec3 c=diffuseColor.rgb;',wj_FC).replace('ns(q*9.+2.)','ns(q*9.+2.+vWs)').replace('ns(q*23.+vP.y*3.)','ns(q*23.+vP.y*3.+vWs)').replace('else if(M==21){float l','else if(M==21&&vWj.w>-.5){float l').replace('ns(q*11.+9.)','ns(q*11.+9.+vWs)').replace('totalEmissiveRadiance+=vec3(1.,.85,.7)*vFl*.75;','totalEmissiveRadiance+=vec3(1.,.85,.7)*vFl*(vWs>1.?.4:vWj.y>.5?.28:.75);if(vWj.w<-.5)totalEmissiveRadiance+=diffuseColor.rgb*(.05+uNight*(.5+3.5*smoothstep(5.,26.,length(vViewPosition))));')}}
/* ---- drawing one zombie. u: the unit, f: how far it has fallen (0..1) ---- */
const wj_V1=V(0,0,0),wj_V2=V(0,0,0),wj_Q=new T3.Quaternion(),wj_X=V(1,0,0);
function wj_put(k,x,y,z,a,ph,mv,atk,fl,tilt,s,scene,set,u,f){const sd=u.wj??=.001+Math.random()*.998,K=wj_K[k],far=LOWQ?7:15,lo=set===inst&&(!rgH||Math.abs(x-eye.position.x)+Math.abs(z-eye.position.z)>far)?1:0,key=wj_key(k,sd,lo),n=set[key]??=crowd(scene,key);if(n.count>=MAXU)return;
  /* tall, short, thin, fat; children are never among them */
  const h=(sd*3571)%1,g=(sd*1237)%1,big=K.g>2||B_big.has(k),q=uScale(k)*s*(big?1:.94+.13*h),w=q*(big?1:.92+.2*g);
  let gt=K.g;if(gt==1&&u.st=='hunt'&&mv)gt=1.75;if(gt<3){u.wjg=u.wjg==null?gt:u.wjg+(gt-u.wjg)*.08;gt=u.wjg}
  Qt.setFromAxisAngle(UP,a);if(tilt)Qt.multiply(wj_Q.setFromAxisAngle(wj_X,-tilt));Mx.compose(wj_V1.set(x,y,z),Qt,wj_V2.set(w,q,w));n.setMatrixAt(n.count,Mx);n.iA.setXYZW(n.count,ph,mv,atk,fl);n.iB.setXYZW(n.count,sd,gt,f||0,K.c);n.count++}
/* the last things on a body: longer arms, claws, torn hems. They are placed on the real joints, not on the old drawing */
function wj_end(m,k,sk){if(!wj_now)return;const b=m.B,L=a8_pale(ZL[k]);m.base();{const J=wj_now.J,q=wj_now.v%2?1:-1;if(J&&!['titan','blaze'].includes(k))for(let i=0;i<m.m.length;i++){if((m.m[i]|0)!=a8_ZS||m.b[i*4]!=5||m.m[i]>a8_ZS+.3)continue;const x=m.p[i*3],y=m.p[i*3+1],z=m.p[i*3+2],h=a8_n3(x*60,y*60,z*60)*.03,f=Math.max(1-Math.max(0,Math.hypot(x-J.mouth[0],(y-J.mouth[1]+.012)*.8,z-J.mouth[2])-.022-h)/.02,1-Math.max(0,Math.hypot(x-J.mouth[0]-q*.055,y-J.mouth[1]-.04,z-J.mouth[2]+.04)-.012-h)/.016);if(f>0){const g=Math.min(1,f)*.85;m.c[i*3]*=1-g*.5;m.c[i*3+1]*=1-g*.93;m.c[i*3+2]*=1-g*.93}}}wj_arms(m,k,sk);wj_dress(m,k,Math.max(0,wj_now.v),L[1],L[2],sk);m.B=b}
/* pictures and pages that draw a kind without a unit always show the same one */
const wj_st={},wj_still=k=>wj_st[k]??={wj:.137,wjg:wj_K[k]?.g||1};
/* over the wall: hands on top, a pull, and down on the other side */
function wj_climb(u,dt){u.wjy=Math.max(0,Math.min(1.15,(u.wjy||0)+(u.cw>0?dt*3.4:-dt*4)));return u.wjy}
/* ---- the fallen. They drop by themselves, lie for a while and then sink into the ground. The oldest go first when there are many ---- */
let wj_nb=0;const wj_nbMax=LOWQ?9:26;
function wj_body3(w,f){const u=f.u,k=u.k,d=U[k];if(!f.sn){f.sn=1;if(w.gy&&f.py==null)f.py=u.py??eY;for(let i=0;i<6;i++)puff(f.x,eY+.7,f.y,rn(1.3),.7+Math.random()*1.4,rn(1.3),.5,.13,k=='spitter'||k=='bomber'?'#7d9a3a':'#5a1a14',0,6);f.wt=0;f.wq=T;if(f.burn)f.fl=1;else{f.a=f.m=(w.gy?(LOWQ?7:16):LOWQ?3:6)+Math.random()*2}}
  if(++wj_nb>wj_nbMax&&f.a>1.3){const o=w.fx.find(q=>q.k=='die'&&q.u&&isZ(q.u.k)&&q.a>1.3);if(o)o.a=1.3}
  const t=f.m-f.a,fa=Math.min(1,t/(d.fly?.7:B_big.has(k)?1.25:.95)),dn=f.a<1.3?(1.3-f.a)/1.3:0;
  putUnit(k,f.x,(w.gy&&f.py!=null?Math.min(f.py,eY+3):eY)-dn*dn*.55*(Z[k].s||1),f.y,u.fa||0,u.t*6.1,Math.max(0,1-t*3),0,t<.09?1:0,0,u.sz||1,scn,inst,u,Math.max(.001,fa));
  if(t>=fa&&!f.th&&fa>.8){f.th=1;for(let i=0;i<4;i++)puff(f.x+rn(.4),eY+.08,f.y+rn(.4),rn(.5),.3,rn(.5),.7,.3,'#9a8a6c',0,0,1)}if(f.burn&&Math.random()<.5)flames(f.x,eY+.4,f.y,.55,1)}
