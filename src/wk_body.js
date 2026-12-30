/* ---------- walking: what people look like out there, you and everybody else ----------
   Any unit of kind 'wman' in WK.W.u gets a body of its own: a sculpted person (tools/we_sculpt.mjs) with 19 bones that are moved by the rules below, never by stored animations.
   Feet are planted where the ground is, hands go to the gun, the ledge, the ladder or the wheel, the chest turns to where the person aims and the legs to where they walk.
   For the other parts: weAct(unit,'reload'|'swing'|'throw'|'take',seconds,geometry) plays a movement of the arms once (swing can show a tool). U.wman is a page-only kind, it is never sent. */
U.wman={...U.rifle};{const g=new T3.BufferGeometry();for(const[k,n]of[['position',3],['normal',3],['color',3],['mt',1]])g.setAttribute(k,new T3.BufferAttribute(new Float32Array(n*3),n));geoC.fwman1=g}
/* ---- looks: made from the number of the player, so everybody sees the same person ---- */
const WE_C={skin:['#b18565','#a4795c','#bb9172','#966e54','#bf987a'],hair:['#17110d','#241811','#3a2618','#1d1a1a','#54504c'],jacket:['#6b6a4a','#7c6a4b','#4f5a48','#4a4f5c','#7a5236','#8a7d62','#59483a','#5f6b70','#6d3f36','#3f4a3a'],vest:['#4a3a2a','#3b3f34','#5a4a35','#2f3236','#5c3d28','#4c4a3c'],trousers:['#8a7a5a','#5d5442','#6e6757','#4d5148','#3f3d3c','#7d6e55','#5a5f66'],sash:['#8e2f2a','#9c7a42','#46626a','#643447','#c8bda2','#33475e','#8c4a24'],scarf:['#e4dfd2','#d9cfb8','#9c3a30','#3d4f45','#c7a25a','#5a6270','#efe9dc'],boots:['#3a2a1e','#231d19','#54402b','#3f3a33'],glove:[0,0,'#3a2d22','#25241f'],pack:['#5b5a3e','#6b5a3f','#454b45','#6a4a33','#4b5560']};
const weLooks=new Map();function weLook(id){let L=weLooks.get(id);if(L)return L;const r=rng(wkSeed('person'+id)),p=k=>WE_C[k][r()*WE_C[k].length|0];for(let i=0;i<4;i++)r();
  const f=r()<.3?1:0,h=r(),b=r(),q=r();L={id,f,head:f?(h<.55?'hair_f':h<.8?'turban':'cap'):h<.45?'turban':h<.68?'cap':'hair_m',beard:!f&&b<.6,net:q<.6,camo:r()<.25,c:{}};for(const k in WE_C)L.c[k]=p(k);if(L.c.vest==L.c.jacket)L.c.vest='#3b3f34';weLooks.set(id,L);return L}
/* ---- the shape of one look: parts of the pack put together once, with colours. Close: every triangle; far: a few hundred ---- */
let weBuf=null;const weGeos=new Map();
function weGeo(L,pk){const id=L.id+'|'+pk,o=weGeos.get(id);if(o){o.at=T;return o}const D=DATA.we_body,B=weBuf??=binOf('we_body'),dv=new DataView(B),s=L.f?'f':'m',names=['body_'+s,'head_'+s,L.head,...(L.head!='hair_'+s?['hair_'+s]:[]),...(L.beard?['beard']:[]),'scarf','pack'+pk],P=names.map(n=>[n,D.parts[n]]),nv=P.reduce((a,p)=>a+p[1].nv,0);
  const pos=new Float32Array(nv*3),nor=new Int8Array(nv*4),col=new Float32Array(nv*3),mt=new Float32Array(nv),si=new Uint8Array(nv*4),sw=new Uint8Array(nv*4),hi=[],lo=[],C_=k=>new T3.Color(k),K={skin:C_(L.c.skin),hair:C_(L.c.hair),jacket:C_(L.c.jacket),vest:C_(L.c.vest),trousers:C_(L.c.trousers),sash:C_(L.c.sash),scarf:C_(L.c.scarf),boots:C_(L.c.boots),pack:C_(L.c.pack)},white=C_('#cdc4b8'),iris=C_('#5a3a20');
  /* zones of the sculpture: [colour, surface]. 26 is a cloth with a woven net, 27 a cloth with patches of colour */
  const hd=L.head=='cap'?[a7_col(L.c.vest,1.25),CL]:[K.scarf,L.net?26:CL],Z_=[[K.skin,SK],[white,23],[K.hair,HR],hd,[L.head=='turban'?K.sash:K.scarf,L.head=='turban'?CL:L.net?26:CL],[K.jacket,L.camo?27:CL],[K.vest,a8_LE],[a7_col(L.c.vest,.8),a8_LE],[K.sash,CL],[K.trousers,L.camo?27:CL],[K.boots,a8_LE],[C_('#15120f'),PL],L.c.glove?[C_(L.c.glove),a8_LE]:[K.skin,SK],[a7_col(L.c.pack,.62),a8_LE],[K.pack,CL],[K.hair,HR]];
  let b=0;const c=new T3.Color(),under=L.head!='hair_'+s;for(const[n,p]of P){for(let i=0;i<p.nv;i++){const a=p.o+i*20,k=b+i,y=dv.getInt16(a+2,1)/16000,x=dv.getInt16(a,1)/16000,z=dv.getInt16(a+4,1)/16000,zn=dv.getUint8(a+10),[cc,m]=Z_[zn];let sh=dv.getUint8(a+9)/255;pos[k*3]=x;pos[k*3+1]=y;pos[k*3+2]=z;for(let j=0;j<3;j++)nor[k*4+j]=dv.getInt8(a+6+j);
        c.copy(cc);if(zn==1){if(sh<.1)c.setRGB(.012,.01,.01);else if(sh<.5)c.copy(iris);sh=1}else if(zn==0){/* lips, cheeks, the shadow of a beard */const f=Math.exp(-(((y-1.1555)/.006)**2+(x/.019)**2))*(z>.05?1:0);c.lerp(iris,0);c.r*=1-.12*f;c.g*=1-.42*f;c.b*=1-.38*f;if(!L.f&&!L.beard){const q=a7_ss(1.18,1.16,y)*a7_ss(.0,.03,z)*a7_ss(1.1,1.13,y)*.3;c.lerp(K.hair,q)}}
        const v=.88+.24*a7_n(x*14+3,y*14,z*14+7);if(zn!=1)c.multiplyScalar(v*(.24+.76*sh));col[k*3]=c.r;col[k*3+1]=c.g;col[k*3+2]=c.b;mt[k]=m;for(let j=0;j<4;j++){si[k*4+j]=dv.getUint8(a+12+j);sw[k*4+j]=dv.getUint8(a+16+j)}}
    const q=p.o+p.nv*20,hid=under&&n=='hair_'+s;/* under a cap or a wound cloth only the hair below it shows */for(let i=0;i<p.ni+p.nl;i+=3){const t=[0,1,2].map(j=>b+dv.getUint16(q+(i+j)*2,1));if(hid&&!t.every(v=>pos[v*3+1]<1.235&&(pos[v*3+2]<.02||pos[v*3+1]<1.224)))continue;(i<p.ni?hi:lo).push(...t)}b+=p.nv}
  const at=(a,n,z)=>new T3.BufferAttribute(a,n,z),mk=ix=>{const g=new T3.BufferGeometry();g.setAttribute('position',A_.p);g.setAttribute('normal',A_.n);g.setAttribute('color',A_.c);g.setAttribute('mt',A_.m);g.setAttribute('skinIndex',A_.i);g.setAttribute('skinWeight',A_.w);g.setIndex(new T3.BufferAttribute(new Uint16Array(ix),1));g.boundingSphere=new T3.Sphere(V(0,.7,0),1.5);return g},A_={p:at(pos,3),n:at(nor,4,true),c:at(col,3),m:at(mt,1),i:at(si,4),w:at(sw,4,true)},g={hi:mk(hi),lo:mk(lo),at:T};
  if(weGeos.size>28){let old=null;for(const[k,e]of weGeos)if(!e.n&&(!old||e.at<weGeos.get(old).at))old=k;if(old){const e=weGeos.get(old);e.hi.dispose();e.lo.dispose();weGeos.delete(old)}}weGeos.set(id,g);return g}
/* the same shading as every person of the game, with real bones instead of the six simple ones */
function weMat(){const m=new T3.MeshStandardMaterial({vertexColors:true,roughness:.75,metalness:.02}),fl={value:0};m.fl=fl;m.defines={...m.defines,...RIGM.defines};m.customProgramCacheKey=()=>'weman'+wl_v;
  m.onBeforeCompile=s=>{(RIGM.wj0||RIGM.onBeforeCompile)(s);s.uniforms.uFl=fl;const a=s.vertexShader.indexOf('if(bw.y>0.)'),b=s.vertexShader.indexOf('vFl=iA.w;');s.vertexShader='uniform float uFl;\n'+s.vertexShader.slice(0,a)+'vFl=uFl;'+s.vertexShader.slice(b+9);s.vertexShader=s.vertexShader.replace('objectNormal=sway()*bone()*objectNormal;','');
    s.fragmentShader=s.fragmentShader.replace('int M=int(vMt+.5);','int Mw=int(vMt+.5),M=Mw>25?7:Mw;').replace('tl=4.;tq=q/.8;tk=.55;tm=.7;','tl=4.;tq=q/.24;tk=.4*smoothstep(.02,.004,fw);tm=.5;');const e=s.fragmentShader.lastIndexOf('diffuseColor.rgb=c;}');s.fragmentShader=s.fragmentShader.slice(0,e)+`if(Mw==26){vec2 w=vec2(atan(vP.x,vP.z+.02)*.085+vP.y*.22,vP.y-vP.x*.1)*95.;vec2 f=abs(fract(vec2(w.x+w.y,w.x-w.y)*.5)-.5);float fx=clamp(1.6-fwidth(w.x+w.y)*1.3,0.,1.),nt=max(smoothstep(.13,.07,min(f.x,f.y)),smoothstep(.3,.22,length(f-.5)))*fx+.4*(1.-fx);c=mix(c,c*vec3(.1,.1,.115),nt*.85);}
if(Mw==27){float a=ns(vP.xy*9.+vP.z*7.),b=ns(vP.zy*13.+vP.x*9.+7.);c=mix(c,c*vec3(.5,.55,.45),smoothstep(.52,.58,a));c=mix(c,c*vec3(1.45,1.38,1.2),smoothstep(.62,.67,b)*.8);}
`+s.fragmentShader.slice(e)};return m}
/* ---- bones ---- */
const WB={hips:0,spine:1,chest:2,neck:3,head:4,armL:5,foreL:6,handL:7,armR:8,foreR:9,handR:10,thighL:11,shinL:12,footL:13,thighR:14,shinR:15,footR:16,tail:17,sashT:18},weBones=[...Array(19)].map(()=>new T3.Bone());
/* measures of the two bodies at rest, and how each limb lies at rest */
const weRest=[null,null];function weRestOf(f){if(weRest[f])return weRest[f];const J=DATA.we_body.J[f],R={j:[]},v=a=>V(...a),mir=a=>V(-a[0],a[1],a[2]);for(const k in J)if(WB[k]!=null)R.j[WB[k]]=v(J[k]);for(const k of['arm','fore','hand','thigh','shin','foot'])R.j[WB[k+'R']]=mir(J[k+'L']);const D=(a,b)=>R.j[WB[b]].clone().sub(R.j[WB[a]]);
  R.la=D('armL','foreL').length();R.lf=D('foreL','handL').length();R.lt=D('thighL','shinL').length();R.ls=D('shinL','footL').length();R.q=[];const back=V(0,0,-1),fwd=V(0,0,1),nrm=V(0,0,0);for(const s of['L','R']){for(const[a,b,p]of[['arm','fore',back],['fore','hand',back],['thigh','shin',fwd],['shin','foot',fwd]]){const d=D(a+s,b+s).normalize();nrm.crossVectors(d,p);R.q[WB[a+s]]=weQ(new T3.Quaternion(),d,nrm).invert()}
    const d=D('fore'+s,'hand'+s).normalize();R.q[WB['hand'+s]]=weQ(new T3.Quaternion(),d,fwd).invert()}return weRest[f]=R}
/* a turn whose x axis is d and whose z axis is as near to n as it can be */
const weM=new T3.Matrix4(),weA=V(0,0,0),weB_=V(0,0,0),weC_=V(0,0,0);
function weQ(q,d,n){weA.copy(d).normalize();weB_.crossVectors(n,weA);if(weB_.lengthSq()<1e-8)weB_.set(0,1,0).cross(weA);weB_.normalize();weC_.crossVectors(weA,weB_);weM.makeBasis(weA,weB_,weC_);return q.setFromRotationMatrix(weM)}
/* ---- a figure: the mesh, its bones, the gun, and what it remembers from one frame to the next ---- */
const weFigs=new Map(),weVec=n=>[...Array(n)].map(()=>V(0,0,0));
function weFig(L,pk){const g=weGeo(L,pk);g.n=(g.n||0)+1;const mt=weMat(),m=new T3.SkinnedMesh(g.hi,mt),sk=new T3.Skeleton(weBones,weBones.map(()=>new T3.Matrix4()));sk.update=()=>{};m.bindMode='detached';m.bind(sk,new T3.Matrix4());m.boundingSphere=new T3.Sphere(V(0,.7,0),1.5);m.castShadow=m.receiveShadow=true;scn.add(m);
  return{L,pk,g,m,sk,mt,R:weRestOf(L.f),P:weVec(19),Q:weBones.map(()=>new T3.Quaternion()),gun:null,gk:'',ph:Math.random(),v:0,vx:0,vz:0,vy:0,dir:0,hy:0,fy:null,cr:0,air:0,aim:0,run:0,sit:0,cl:0,la:0,gL:0,gR:0,pd:0,y:null,t:Math.random()*9,rec:0,hurt:0,land:0,tl:0,tv:0,act:null,dead:0,n:0,up:0,lx:0,lh:0,sl:0}}
function weDrop(F){scn.remove(F.m);F.g.n--;F.sk.dispose();F.mt.dispose()}
/* play a movement of the arms once */
function weAct(u,k,d=1,g=null){(u.we_a??={}).k=k;u.we_a.d=d;u.we_a.t=0;u.we_a.g=g}
/* where the hands hold each gun: [height, along] of the grip, the other hand and the magazine, then how it is carried: r at the shoulder, p pistol, h at the hip, s on the shoulder */
const WEG={pistol:[-.075,-.045,-.095,-.035,-.15,-.05,'p'],hunt:[-.05,-.14,.0,.3,0,0,'r'],smg:[-.085,0,.01,.24,-.2,0,'r'],shot:[-.05,-.14,-.01,.3,-.03,.1,'r'],ak:[-.085,-.062,.02,.3,-.13,.14,'r'],carbine:[-.09,-.062,.02,.3,-.12,.09,'r'],sniper:[-.08,-.11,.0,.24,-.07,.03,'r'],mg:[-.11,-.055,-.05,.34,-.05,-.1,'h'],gl:[-.06,-.14,-.05,.26,.02,.1,'r'],flame:[-.1,-.155,-.09,.295,-.09,.1,'h'],rpg:[-.1,0,-.09,.16,0,.4,'s'],mini:[.17,-.1,.06,.2,-.1,-.1,'h']},WEGS=.64;
/* carried [x,y,z from the neck, turned left, down, rolled] when aiming, waiting and running */
const WEGP={r:[[-.078,-.035,.27,0,0,0],[-.115,-.265,.2,.62,.5,.12],[-.115,-.2,.19,.95,-.38,.3]],p:[[-.018,-.03,.4,0,0,0],[-.05,-.25,.27,.1,.7,0],[-.13,-.3,.13,.1,.15,.1]],h:[[-.13,-.27,.2,0,0,0],[-.135,-.31,.17,.3,.18,0],[-.125,-.29,.17,.6,-.12,.1]],s:[[-.12,.03,.1,0,0,0],[-.13,-.08,.12,.2,-.35,0],[-.13,-.1,.1,.3,-.5,0]]};
/* ---- numbers used while a pose is worked out, so nothing is made per frame ---- */
const w1=V(0,0,0),w2=V(0,0,0),w3=V(0,0,0),w4=V(0,0,0),w5=V(0,0,0),wHL=V(0,0,0),wHR=V(0,0,0),wXL=V(0,0,0),wXR=V(0,0,0),wTL=V(0,0,0),wTR=V(0,0,0),wFL=V(0,0,0),wFR=V(0,0,0),wGp=V(0,0,0),wPo=V(0,0,0),weQ1=new T3.Quaternion(),weQ2=new T3.Quaternion(),weGq=new T3.Quaternion(),weE=new T3.Euler(0,0,0,'YXZ'),wO=V(1,1,1);
const weK=(a,b,r,dt)=>a+(b-a)*(1-Math.exp(-r*dt)),weW=a=>Math.atan2(Math.sin(a),Math.cos(a)),weEu=(q,x,y,z)=>q.setFromEuler(weE.set(x,y,z)),weS=t=>t*t*(3-2*t);
/* two bones from joint A to T. The bend points to pole */
function weLimb(F,a,b,e,A,Tg,l1,l2,pole,qe){const R=F.R;w1.copy(Tg).sub(A);let L=w1.length();w1.multiplyScalar(1/(L||1));L=Math.max(Math.abs(l1-l2)+.02,Math.min(l1+l2-.003,L));const k=(l1*l1-l2*l2+L*L)/(2*L),h=Math.sqrt(Math.max(0,l1*l1-k*k));w2.copy(pole).addScaledVector(w1,-pole.dot(w1));if(w2.lengthSq()<1e-6)w2.set(0,0,1);w2.normalize();
  w3.crossVectors(w1,w2);/* the plane of the bend */F.P[a].copy(A);F.P[b].copy(A).addScaledVector(w1,k).addScaledVector(w2,h);F.P[e].copy(A).addScaledVector(w1,L);w4.copy(F.P[b]).sub(A);weQ(F.Q[a],w4,w3).multiply(R.q[a]);w4.copy(F.P[e]).sub(F.P[b]);weQ(F.Q[b],w4,w3).multiply(R.q[b]);if(qe)F.Q[e].copy(qe)}
/* a bone that hangs on another one */
const weKid=(F,p,b)=>F.P[b].copy(F.R.j[b]).sub(F.R.j[p]).applyQuaternion(F.Q[p]).add(F.P[p]);
/* where the ankle of one foot is at moment p of a step. Gives z along the way, y, and how the foot is tipped */
const weFt=[0,0,0];function weFoot(p,b,a,h,run){p-=Math.floor(p);let z,y=0,t;if(p<b){const k=p/b;z=a*(1-2*k);t=k<.18?-(1-k/.18)*.32*(1-run*.7):k>.6?Math.pow((k-.6)/.4,1.6)*(.75+run*.15):0}else{const k=(p-b)/(1-b),e=k*k*(3-2*k);z=-a+2*a*e;y=h*Math.sin(Math.PI*Math.pow(k,1-.25*run))*(1+run*.25*(1-k));t=lerp(.75+run*.35,-.32*(1-run*.5),weS(Math.min(1,k*1.15)))+run*.5*Math.sin(Math.PI*Math.min(1,k*1.6))}
  weFt[0]=z+.066*Math.sin(t)-.078*Math.cos(t)+.078;weFt[1]=y+.066*Math.cos(t)-.078*Math.sin(-t)+.004;if(t<0)weFt[1]=y+.07;weFt[2]=t}
/* ---- the pose. s = what the person does now (weState). Everything is in units, zero between the feet, z forward ---- */
function wePose(F,s,dt){const R=F.R,P=F.P,Q=F.Q,j=R.j,t=F.t+=dt;
  F.cr=weK(F.cr,s.cr,9,dt);F.aim=weK(F.aim,s.aim,s.aim?16:7,dt);F.sit=weK(F.sit,s.sit?1:0,9,dt);F.la=weK(F.la,s.lad?1:0,12,dt);F.cl=weK(F.cl,s.cl?1:0,16,dt);F.air=weK(F.air,s.air?1:0,s.air?14:10,dt);F.sl=weK(F.sl,s.slide?1:0,8,dt);F.v=weK(F.v,s.v,12,dt);F.pit=weK(F.pit??0,s.pit,16,dt);
  const still=F.v<.25,v=F.v;F.run=weK(F.run,!s.cr&&v>2.7?1:0,7,dt);if(!still){const d=weW(s.dir-F.dir);F.dir=weW(F.dir+d*(1-Math.exp(-dt*(Math.abs(d)>2.2?40:12))))}
  /* legs turn to the way you go; walking backwards they stay forward and step back */
  const back=Math.cos(F.dir)<-.25,ld=back?weW(F.dir+Math.PI):F.dir,mvw=Math.min(1,v/.8),hy=Math.max(-1.05,Math.min(1.05,ld*.72))*mvw;
  /* standing: the feet stay where they are until the body has turned too far */
  if(F.fy==null)F.fy=s.fa;let tw=0;if(still&&!s.sit&&!s.cl&&!s.lad){const d=weW(F.fy-s.fa);if(Math.abs(d)>.75)F.ts=1;if(F.ts){F.fy=weW(F.fy-Math.sign(d)*Math.min(Math.abs(d),dt*5));if(Math.abs(d)<.06)F.ts=0}tw=weW(F.fy-s.fa)}else{F.fy=s.fa+hy;F.ts=0}F.hy=weK(F.hy,still?tw*.6:hy,10,dt);
  const cr=F.cr,run=F.run,air=F.air,St=(.72+.4*v)*(1-.12*cr),bt=lerp(.62,.35,Math.max(0,Math.min(1,(v-.9)/3.2))),amp=Math.min(.4,St*bt*.5);F.ph+=dt*(still?0:v/St)*(back?-1:1)*(1-air*.75);const ph=F.ph*Math.PI*2,turn=F.ts?1:0;
  /* landing presses the body down for a moment */
  F.lv=(F.lv||0)+(-F.land*190-(F.lv||0)*20)*Math.min(.03,dt);F.land+=F.lv*Math.min(.03,dt);if(s.landed){F.lv=-Math.min(3.2,s.landed*.42);}
  const bob=mvw*(run>.5?-.024:.014)*Math.cos(ph*2+(run>.5?.6:0)),br=Math.sin(t*1.5)*.5+.5;
  let hh=j[0].y-.018-cr*.255-run*.035-mvw*.02+bob+Math.max(-.2,F.land)-air*.02+(still?Math.sin(t*.7)*.004:0),hx=mvw*(1-run*.6)*.016*Math.sin(ph)+(still?.012*Math.sin(t*.43):0),hz=-cr*.05+run*.02;
  /* feet */
  const g=s.gr,fo=(sd,off,o)=>{weFoot(F.ph+off,bt,amp,lerp(.085,.2,run)*(1-cr*.35),run);const wd=.088-run*.035+cr*.03,z=weFt[0]*mvw,c=Math.cos(F.hy),q=Math.sin(F.hy),dx=Math.sin(ld),dz=Math.cos(ld);let x=sd*wd*c+dx*z,zz=-sd*wd*q+dz*z,y=lerp(.0704,weFt[1],mvw),tip=weFt[2]*mvw;
      if(still){x=sd*(.098+cr*.02)*Math.cos(tw)+(sd>0?.045+cr*.13:-.035-cr*.12)*Math.sin(tw);zz=-sd*.098*Math.sin(tw)+(sd>0?.045+cr*.13:-.035-cr*.12)*Math.cos(tw);if(turn)y+=.05*Math.max(0,Math.sin(t*13+(sd>0?0:Math.PI)));if(cr>.05&&sd<0){tip=cr*.75;y+=cr*.055}}
      if(air>.01){const up=s.vy>0?1:.4;x=lerp(x,sd*.085,air);zz=lerp(zz,sd>0?.13:-.12,air);y=lerp(y,sd>0?.2*up+.08:.08+.1*up,air);tip=lerp(tip,sd>0?.1:.7,air)}if(F.sl>.01){zz=lerp(zz,sd>0?.3:.12,F.sl);y=lerp(y,.075,F.sl);tip=lerp(tip,-.2,F.sl)}
      o.set(x,y,zz);o.tip=tip;o.yw=lerp(F.hy,tw,still?1:0)+sd*.14;return o};
  fo(1,0,wFL);fo(-1,.5,wFR);
  /* the ground under each foot */
  if(g&&!s.air&&!s.sit&&!s.cl&&!s.lad){const a=g(wFL.x,wFL.z),b=g(wFR.x,wFR.z);F.gL=weK(F.gL,a,18,dt);F.gR=weK(F.gR,b,18,dt)}else{F.gL=weK(F.gL,0,10,dt);F.gR=weK(F.gR,0,10,dt)}wFL.y+=F.gL;wFR.y+=F.gR;F.pd=weK(F.pd,Math.min(0,F.gL,F.gR)*.9+Math.max(0,Math.min(F.gL,F.gR))*.6,12,dt);hh+=F.pd;
  if(F.sl>.01)hh=lerp(hh,j[0].y-.3,F.sl);
  let lean=run*.2+mvw*(1-run)*.05*(back?-1:1)+cr*.42+F.aim*.05+air*.08-F.sl*.35,roll=-Math.sin(ph)*.045*mvw*(1-run*.4);F.lx=weK(F.lx,Math.max(-.12,Math.min(.12,(s.tr||0)*.05*v)),6,dt);
  const kn=wPo;/* knees point where the legs go */
  let sit=F.sit;if(sit>.01){hh=lerp(hh,.34,sit);hx*=1-sit;hz=lerp(hz,-.05,sit);lean=lerp(lean,-.12,sit)}
  /* climbing: a = hands at the edge, b = over it */
  let cy=0,ck=0;if(F.cl>.01){ck=s.ck;lean=lerp(lean,ck<.5?.12:.75*Math.sin(Math.min(1,(ck-.5)*2)*Math.PI)+.1,F.cl);hh=lerp(hh,j[0].y-.02-.2*Math.sin(Math.PI*Math.max(0,Math.min(1,(ck-.45)/.55))),F.cl);hz*=1-F.cl}
  if(F.la>.01){lean=lerp(lean,.06,F.la);hh=lerp(hh,j[0].y-.06,F.la);hz=lerp(hz,-.03,F.la)}
  const aimT=F.aim*(s.gk&&WEG[s.gk]?.[6]!='p'?1:.35)*(1-sit),blade=-.42*aimT-.12*(1-aimT)*(s.gk?1:0),hipY=F.hy*(1-sit)*(1-F.cl)*(1-F.la);
  P[0].set(hx,hh,hz);weEu(Q[0],lean*.35,hipY-Math.sin(ph)*.12*mvw*(back?-1:1)*(1-air),roll+F.lx*.5);
  /* back, chest, head: the chest faces where you look */
  const ty=blade+Math.sin(ph)*.1*mvw*(1-F.aim*.8)*(back?-1:1),pi=F.pit*(1-sit*.5),hu=F.hurt;F.hurt=weK(F.hurt,0,7,dt);
  weKid(F,0,1);weEu(Q[1],lean*.7+pi*.18+br*.012,lerp(hipY,ty,.5),F.lx+(s.gk?0:roll*-.6)+hu*.1);weKid(F,1,2);weEu(Q[2],lean*.85-cr*.12+pi*.4-br*.022-hu*.22+F.rec*-.05,ty,F.lx-F.aim*.03+hu*.14);weKid(F,2,3);const lk=still&&!s.aim?Math.sin(t*.31)*Math.sin(t*.17+1)*.35:0;
  weEu(Q[3],pi*.6+lean*.3,ty*.4+lk*.4,F.aim*-.06);weKid(F,3,4);weEu(Q[4],pi*.85+F.aim*.05-hu*.25+(still?Math.sin(t*.9)*.012:0),lk,-F.aim*.13*(s.gk&&WEG[s.gk]?.[6]=='r'?1:0));
  /* cloth that swings */
  {const want=Math.min(1.25,v*.22+Math.max(0,-s.vy)*.12+cr*.1)+Math.sin(t*9+1)*.05*mvw;F.tv+=((want-F.tl)*70-F.tv*7)*Math.min(.03,dt);F.tl+=F.tv*Math.min(.03,dt);weKid(F,2,17);weEu(weQ1,-F.tl*.0+F.tl*1,0,Math.sin(ph)*.12*mvw);Q[17].copy(Q[2]).multiply(weQ1);weKid(F,0,18);weEu(weQ1,-cr*.8-sit*1.1-Math.max(0,Math.sin(ph))*.5*mvw,0,Math.sin(ph+.6)*.16*mvw);Q[18].copy(Q[0]).multiply(weQ1)}
  /* legs */
  if(sit>.01)for(const[o,sd]of[[wFL,1],[wFR,-1]]){o.x=lerp(o.x,sd*.12,sit);o.y=lerp(o.y,.07,sit);o.z=lerp(o.z,.36,sit);o.tip=lerp(o.tip,-.25,sit);o.yw*=1-sit}
  if(F.cl>.01||F.la>.01)for(const[o,sd]of[[wFL,1],[wFR,-1]]){let y,z,w=F.la;if(w>.01){let q=s.ly/.44+(sd>0?0:.5);q-=Math.floor(q);y=.24+(q<.7?lerp(.155,-.155,q/.7):lerp(-.155,.155,weS((q-.7)/.3)));z=.17-(q>.7?.06*Math.sin((q-.7)/.3*Math.PI):0);o.set(lerp(o.x,sd*.1,w),lerp(o.y,y,w),lerp(o.z,z,w));o.tip=lerp(o.tip,-.1,w);o.yw*=1-w}
      w=F.cl*(1-F.la);if(w>.01){const a=ck<.55;y=a?.16+(sd>0?.16:0)*Math.sin(ck*9)+.1*Math.abs(Math.sin(ck*11+(sd>0?0:1.6))):lerp(sd>0?.45:.1,.07,weS(Math.min(1,(ck-.55)/.45)));z=a?.2:lerp(sd>0?.25:-.12,sd*.05,weS((ck-.55)/.45));o.set(lerp(o.x,sd*.11,w),lerp(o.y,y,w),lerp(o.z,z,w));o.tip=lerp(o.tip,a?.35:.5*(1-ck),w);o.yw*=1-w}}
  for(const[o,sd,a]of[[wFL,1,11],[wFR,-1,14]]){w5.copy(j[a]).sub(j[0]).applyQuaternion(Q[0]).add(P[0]);const y=o.yw;weEu(weQ2,o.tip+(o.sp||0),y,0);kn.set(Math.sin(y)+sd*(.1+cr*.35+sit*.15),.0,Math.cos(y));weLimb(F,a,a+1,a+2,w5,o,R.lt,R.ls,kn,weQ2)}
  /* arms */
  F.rec=weK(F.rec,0,13,dt);if(s.shot)F.rec=1;const A=s.act;let gun=s.gk&&!sit&&F.cl<.3&&F.la<.3&&!s.mg?s.gk:'';if(A?.k=='swing')gun='';
  const G=WEG[gun];/* hands at rest: they hang and swing against the legs */
  const sw=Math.sin(ph)*mvw*(back?-1:1);for(const[o,X,Th,sd]of[[wHL,wXL,wTL,1],[wHR,wXR,wTR,-1]]){const q=sw*-sd;w5.copy(P[2]);o.set(w5.x+sd*(.2+cr*.03),w5.y-.26+run*.13+Math.abs(q)*.03*run,w5.z+.05+q*(.13+run*.1)+run*.08+cr*.1);X.set(-sd*.12,-1+run*1.0,.25+run*.7).normalize();Th.set(-sd*.35,run*.6,1).normalize()}
  if(air>.05&&!G){wHL.y+=air*.22;wHR.y+=air*.22;wHL.x+=air*.08;wHR.x-=air*.08}
  if(G){const D_=WEGP[G[6]],a=F.aim,rr=run*(1-a),c=[0,1,2,3,4,5].map(i=>lerp(lerp(D_[1][i],D_[2][i],rr),D_[0][i],a));let ro=c[5],px=c[4]+pi*lerp(.25,1,a),yw=c[3];const nk=P[3];w5.set(c[0]+(1-a)*Math.sin(ph)*.012*mvw,c[1]+(1-a)*(Math.cos(ph*2)*.01*mvw+br*.004),c[2]-F.rec*.035);if(a>.01){w4.copy(w5);weEu(weQ1,pi,0,0);w4.applyQuaternion(weQ1);w5.lerp(w4,a)}
    w5.x+=nk.x*.6;w5.y+=nk.y;w5.z+=nk.z;if(A?.k=='reload'){const q=Math.min(1,A.t/A.d),e=Math.sin(Math.PI*q);ro+=e*.5;px-=e*.35;w5.y-=e*.06;w5.z-=e*.04}px-=F.rec*(.045+.05*(1-a));
    weEu(weGq,px,yw,ro);wGp.copy(w5);const S=WEGS,pt_=(o,y,z)=>o.set(0,y*S,z*S).applyQuaternion(weGq).add(wGp);/* the grip is at wGp */
    pt_(wHR,0,0);wXR.set(0,-.2,1).applyQuaternion(weGq).normalize();wTR.set(0,1,.15).applyQuaternion(weGq);
    if(G[6]=='p'){pt_(wHL,G[2]-G[0]-.0,G[3]-G[1]);w4.set(.022,-.012,.012).applyQuaternion(weGq);wHL.add(w4);wXL.set(-.35,.05,1).applyQuaternion(weGq).normalize();wTL.set(0,1,.1).applyQuaternion(weGq);if(a<.5&&run>.5){/* one hand only while running */const q=run*(1-a*2);w4.set(P[2].x+.2,P[2].y-.13,P[2].z+.13+sw*-.23);wHL.lerp(w4,q)}}
    else{pt_(wHL,G[2]-G[0]-.035,G[3]-G[1]);wXL.set(-.55,.35,.75).applyQuaternion(weGq).normalize();wTL.set(.15,.1,1).applyQuaternion(weGq)}
    if(A?.k=='reload'){/* the other hand: magazine, belt, magazine, back */const q=Math.min(1,A.t/A.d);pt_(w4,G[4]-G[0]-.04,G[5]-G[1]);w3.set(P[0].x+.15,P[0].y+.03,P[0].z+.12);const m=q<.15?q/.15:1,b=q<.3?0:q<.48?weS((q-.3)/.18):q<.55?1:q<.75?1-weS((q-.55)/.2):0,e=q<.85?0:(q-.85)/.15;w4.lerp(w3,b);wHL.lerp(w4,weS(m)*(1-weS(e)))}}
  if(s.mg){/* both hands on the big gun of the car */for(const[o,X,Th,sd]of[[wHL,wXL,wTL,1],[wHR,wXR,wTR,-1]]){o.set(sd*.09,P[3].y-.16+pi*-.12,P[3].z+.3);X.set(-sd*.1,-.1-pi,1).normalize();Th.set(0,1,.1)}}
  if(sit>.01){const st=s.steer||0;for(const[o,X,Th,sd]of[[wHL,wXL,wTL,1],[wHR,wXR,wTR,-1]]){const a=st*.9;w4.set(sd*.13*Math.cos(a),P[2].y+.0+sd*.13*Math.sin(a),P[2].z+.36);if(s.sit==2)w4.set(sd*.1,P[0].y+.09,P[0].z+.25);o.lerp(w4,sit);w4.set(-sd*.1,-.1,1).normalize();X.lerp(w4,sit).normalize();w4.set(sd*.0,1,0);Th.lerp(w4,sit).normalize()}}
  if(F.la>.01)for(const[o,X,Th,sd]of[[wHL,wXL,wTL,1],[wHR,wXR,wTR,-1]]){let q=s.ly/.44+(sd>0?.5:0);q-=Math.floor(q);const y=1.12+(q<.7?lerp(.155,-.155,q/.7):lerp(-.155,.155,weS((q-.7)/.3)));w4.set(sd*.12,y,.235-(q>.7?.05*Math.sin((q-.7)/.3*Math.PI):0));o.lerp(w4,F.la);w4.set(0,.5,.85);X.lerp(w4,F.la).normalize();w4.set(-sd,.0,.1);Th.lerp(w4,F.la).normalize()}
  if(F.cl>.01){const w=F.cl*(1-F.la);for(const[o,X,Th,sd]of[[wHL,wXL,wTL,1],[wHR,wXR,wTR,-1]]){if(s.ce)w4.set(sd*.14+s.ce[0],Math.max(.3,Math.min(1.62,s.ce[1]+.02)),s.ce[2]);else w4.set(sd*.14,lerp(1.4,.75,ck),.27);if(ck>.8)w4.lerp(o,(ck-.8)*5);o.lerp(w4,w);w4.set(0,ck<.45?.75:-.35,.8);X.lerp(w4,w).normalize();w4.set(-sd,.05,.15);Th.lerp(w4,w).normalize()}}
  if(A&&A.k!='reload'){const q=Math.min(1,A.t/A.d),I=(a,b,c)=>q<a?weS(q/a):q<b?1-weS((q-a)/(b-a))*c:1-c;if(A.k=='take'){const e=Math.sin(Math.PI*q);w4.set(P[2].x+.05,P[2].y-.28,P[2].z+.36);wHL.lerp(w4,e)}else{/* up behind the shoulder, then down hard in front */const up=q<.42?weS(q/.42):1,dn=q<.42?0:q<.62?Math.pow((q-.42)/.2,1.5):1,ou=q<.75?0:weS((q-.75)/.25);w4.set(P[3].x-.2,P[3].y+.22,P[3].z-.12);w3.set(P[3].x-.02,P[3].y-.27,P[3].z+.4);w4.lerp(w3,dn);wHR.lerp(w4,up*(1-ou));w4.set(0,lerp(1,-.55,dn),lerp(-.2,1,dn));wXR.lerp(w4,up*(1-ou)).normalize();w4.set(0,lerp(-.4,1,dn),lerp(1,.5,dn));wTR.lerp(w4,up*(1-ou)).normalize()}}
  for(const[o,X,Th,sd,a]of[[wHL,wXL,wTL,1,5],[wHR,wXR,wTR,-1,8]]){w5.copy(j[a]).sub(j[2]).applyQuaternion(Q[2]).add(P[2]);/* the hand is turned so that X is along it and Th is the side of the thumb; the wrist lies behind what it holds */weQ(weQ2,X,Th);w4.set(0,1,0).applyQuaternion(weQ2);/* y of this turn: away from the palm for the left hand, into it for the right */w3.copy(o).addScaledVector(X,-.063).addScaledVector(w4,sd*.026);weQ2.multiply(R.q[a+2]);kn.set(sd*(G?.55:.3),G?-.75:-.35,G?-.35:-1);if(F.cl>.3||F.la>.3)kn.set(sd*.8,-.5,-.3);wO.set(w3.x,w3.y,w3.z);weLimb(F,a,a+1,a+2,w5,wO,R.la,R.lf,kn,weQ2)}
  /* into the numbers the graphics card reads */
  const M=F.sk.boneMatrices;for(let i=0;i<19;i++){const q=Q[i],p=P[i],r=j[i];wO.copy(r).negate().applyQuaternion(q).add(p);weM.compose(wO,q,weOne);weM.toArray(M,i*16)}if(F.sk.boneTexture)F.sk.boneTexture.needsUpdate=true;
  /* the gun */
  const gk=A?.k=='swing'&&A.g?'*':gun;if(F.gk!=gk||gk=='*'&&F.gun?.geometry!=A.g){if(F.gun)F.m.remove(F.gun);F.gun=null;F.gk=gk;if(gk){F.gun=new T3.Mesh(gk=='*'?A.g:geo('g',gk),MAT);F.gun.castShadow=true;F.gun.matrixAutoUpdate=false;F.gun.frustumCulled=false;F.m.add(F.gun)}}
  if(F.gun){if(gk=='*'){/* a tool stands in the right hand like a grip: its handle goes up from zero */weQ(weQ2,wXR,wTR);w4.set(0,1,0).applyQuaternion(weQ2);weQ1.setFromUnitVectors(UP,w5.copy(wTR).normalize());w5.copy(P[10]).addScaledVector(wXR,.063).addScaledVector(w4,.026);F.gun.matrix.compose(w5,weQ1,wO.set(1,1,1))}else{w5.set(0,-(.45+G[0])*WEGS,-G[1]*WEGS).applyQuaternion(weGq).add(wGp);F.gun.matrix.compose(w5,weGq,wO.set(WEGS,WEGS,WEGS))}F.gun.matrixWorldNeedsUpdate=true}}
const weOne=V(1,1,1);
/* ---- what a unit does now, read from you or from what the others sent. The high bits of s: 64 aiming, 128 climbing, 256 ladder, 512 in the air, 1024 sliding, 2048 reloading, 4096 and 8192 size of the backpack ---- */
const wePack=()=>{const l=WS.l.pack;return l>=4?3:l>=2?2:l>=1?1:0};
const weBits=()=>{const me=WK.me,c=me.climb,a=wkPu().we_a;return((WK.aim||0)>.5?64:0)|(c?c.k=='l'?256:128:0)|(me.air?512:0)|(me.sld?1024:0)|(a&&a.k=='reload'?2048:0)|wePack()<<12|(WK.torch?16384:0)};
const weSt={v:0,dir:0,fa:0,pit:0,cr:0,aim:0,sit:0,lad:0,cl:0,air:0,vy:0,ck:0,ce:null,ly:0,gk:'',act:null,shot:0,mg:0,landed:0,steer:0,slide:0,tr:0,gr:null},weCe=[0,0,0];
function weState(u,F,dt){const s=weSt,me=WK.me,b=u.me?0:u.m?.s|0,dx=u.x-F.px,dz=u.y-F.pz,i=1/Math.max(.004,dt);F.px=u.x;F.pz=u.y;s.fa=u.fa;s.act=null;s.ce=null;s.mg=s.sit=s.landed=s.steer=0;s.shot=0;s.lad=s.cl=s.air=s.slide=0;
  if(Math.hypot(dx,dz)<3){F.vx=weK(F.vx,dx*i,u.me?30:9,dt);F.vz=weK(F.vz,dz*i,u.me?30:9,dt)}s.v=Math.hypot(F.vx,F.vz);if(!u.me&&u.m&&!(b&4)&&s.v<.5)s.v=0;s.dir=weW(Math.atan2(F.vx,F.vz)-u.fa);s.tr=weW(u.fa-(F.lf??u.fa))*i*.4;F.lf=u.fa;
  s.gk=u.me?S.weapon:u.m?.g||u.g||'';if(!Object.hasOwn(WEG,s.gk))s.gk=s.gk?'ak':'';if((u.atk||0)>(F.la_||0)+.05)s.shot=F.shT=1;F.la_=u.atk||0;F.shT=Math.max(0,(F.shT||0)-dt*.45);s.aim=F.shT>.25?1:0;
  const y=u.py??0;F.vy=weK(F.vy,(y-(F.py??y))*i,12,dt);F.py=y;
  if(u.me){const c=me.climb;s.cr=me.crouch;s.pit=me.pitch;s.vy=me.vy;s.air=me.air&&!c?1:0;s.landed=me.lnd||0;me.lnd=0;s.slide=me.sld?1:0;if((WK.aim||0)>.3)s.aim=1;if(me.car)s.sit=1;else if(me.ride){if(me.ride.i==1)s.mg=1;else s.sit=2}if(me.car)s.steer=WK.in.st||0;
    if(c){if(c.k=='l'){s.lad=1;s.ly=me.y+WK.oy}else{s.cl=1;s.ck=Math.min(1,c.t/c.d);if(c.e){const q=c.e[0]-me.x,r=c.e[2]-me.z,sn=Math.sin(u.fa),cs=Math.cos(u.fa);weCe[0]=q*cs-r*sn;weCe[1]=c.e[1]-me.y;weCe[2]=q*sn+r*cs;s.ce=weCe}}}}
  else if(u.m){s.cr=b&1;s.pit=u.m.p||0;s.vy=F.vy;s.air=b&512?1:0;s.slide=b&1024?1:0;if(b&64)s.aim=1;if(b&256){s.lad=1;s.ly=y+WK.oy}if(b&128){s.cl=1;F.ct=Math.min(1,(F.ct||0)+dt*1.4);s.ck=F.ct}else F.ct=0;if(u.m.r){if(u.m.r[1]==1)s.mg=1;else s.sit=u.m.r[1]?2:1}if(b&2048&&u.we_a?.k!='reload')weAct(u,'reload',1.7)}
  else{s.cr=u.cr||0;s.pit=u.pit||0;s.vy=F.vy;if(u.aim)s.aim=1;s.sit=u.sit||0}
  if(u.we_a){const a=u.we_a;a.t+=dt;if(a.t>=a.d)u.we_a=null;else s.act=a}if(s.sit||s.mg){s.v=0;s.air=0}return s}
/* a dead body: the knees give way, then it falls on its back or its face and stays */
function weFall(F,t,dt){const s=weSt;Object.assign(s,{v:0,dir:0,fa:F.lf||0,pit:0,cr:t<.5?Math.sin(t/.5*Math.PI*.5)*.8:.8*(1-weS(Math.min(1,(t-.5)/.5)))+.12,aim:0,sit:0,lad:0,cl:0,air:0,vy:0,gk:'',act:null,shot:0,mg:0,landed:0,slide:0,tr:0,gr:null});F.t=2;wePose(F,s,dt)}
/* ---- every frame: give each unit its figure, move it, take figures away that nobody needs ---- */
let weTick=0;const weMe=()=>ON?NET.id:'me';
wkMod({name:'body',stop(){for(const F of weFigs.values())weDrop(F);weFigs.clear()},
  shift(dx,dy,dz){for(const F of weFigs.values()){F.px+=dx;F.pz+=dz;if(F.y!=null)F.y+=dy;if(F.py!=null)F.py+=dy}},
  tick(){for(const o of wkOth.values())if(o.k=='rifle')o.k='wman'},
  draw(dt){weTick++;const w=WK.W,ex=eye.position.x,ez=eye.position.z;for(const F of weFigs.values())F.on=0;let made=0;
    const get=(u,k,L,pk)=>{let F=weFigs.get(k);if(F&&(F.L!=L||F.pk!=pk)){const n=weFig(L,pk);for(const q of['ph','v','vx','vz','dir','hy','fy','cr','air','aim','run','gL','gR','pd','y','t','px','pz','py','lf','pit'])n[q]=F[q];weDrop(F);F=n;weFigs.set(k,F)}if(!F){if(made++)return null;F=weFig(L,pk);F.px=u.x;F.pz=u.y;weFigs.set(k,F)}F.on=1;return F};
    for(const u of w.u){if(u.k!='wman'||u.hide)continue;const d=Math.hypot(u.x-ex,u.y-ez);if(d>240)continue;const F=get(u,u,weLook(u.me?weMe():u.pid??u.id??0),u.me?wePack():(u.m?.s>>12)&3);if(!F)continue;const far=d>30,sk=d>90?3:d>40||LOWQ&&d>18?2:1;F.ac=(F.ac||0)+dt;F.m.visible=!(u.me&&WK.cn<.62);if((weTick+(F.id_??=Math.random()*9|0))%sk&&F.y!=null)continue;const D=Math.min(.1,F.ac);F.ac=0;
      const s=weState(u,F,D);let y=(u.py??0)+(s.cr&&(u.me||u.m)?.12:0);if(F.y==null||Math.abs(F.y-y)>2.5||s.air||s.cl||s.lad||s.sit||s.mg)F.y=y;else F.y=weK(F.y,y,17,D);
      const fa=u.fa,sn=Math.sin(fa),cs=Math.cos(fa),y0=F.y,near=d<45;s.gr=near?(x,z)=>{const X=u.x+x*cs+z*sn,Z_=u.y-x*sn+z*cs;return Math.max(-.34,Math.min(.4,wkGround(X,Z_,y0+.02,.03)-y0))}:null;wePose(F,s,D);
      F.mt.fl.value=weK(F.mt.fl.value,u.hit>0||u.me&&WK.ht>.38?.35:0,20,D);if((u.hit>0||u.me&&WK.ht>.44)&&F.hurt<.3)F.hurt=1;const g=far||LOWQ&&d>12?F.g.lo:F.g.hi;if(F.m.geometry!=g)F.m.geometry=g;F.m.castShadow=d<40;F.m.position.set(u.x,F.y,u.y);F.m.quaternion.setFromAxisAngle(UP,fa);F.lf=fa}
    for(const f of w.fx)if(f.k=='die'&&f.u?.k=='wman'){const u=f.u;/* the message may not say who it was: then it is the one who stood there */if(!u.me&&u.pid==null&&!f.we_n){f.we_n=1;for(const o of weFigs.keys())if(o.pid!=null&&o.k!='die'&&Math.hypot(o.x-f.x,o.y-f.y)<2.5){u.pid=o.pid;u.m??=o.m}}const F=get(f,f,weLook(u.me?weMe():u.pid??u.id??0),u.me?wePack():(u.m?.s>>12)&3);if(!F)continue;const t=Math.min(1,(f.m-f.a)/.95);F.lf=u.fa||0;weFall(F,t,dt);const e=t<.25?0:Math.pow((t-.25)/.75,2),b=(wkSeed('fall'+(u.pid||u.id||0))&1)&&!u.me?1:-1;F.m.position.set(f.x,(f.h??wkGround(f.x,f.y,wkGy(f.x,f.y)+.6))+.1*e,f.y);weEu(F.m.quaternion,b*e*1.5,u.fa||0,0);F.m.visible=true;F.m.geometry=F.g.hi}
    for(const[k,F]of weFigs)if(!F.on){weDrop(F);weFigs.delete(k)}}});
