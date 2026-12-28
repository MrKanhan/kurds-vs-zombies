/* ---------- 3D toolkit: geometry builder and the one shared material ----------
   Every model is a single mesh. Each vertex carries a colour, a surface type and,
   for people and zombies, the body part it belongs to. The shader paints bricks,
   planks and roof tiles, lights windows at night and moves arms and legs. */
const T3=THREE,V=(x,y,z)=>new T3.Vector3(x,y,z);
const uni={uNight:{value:0},uT:{value:0},uTA:{value:null},uTN:{value:null},uDA:{value:0},tISh:{value:null},uIS:{value:new T3.Vector2(1,0)}};
const LOWQ=(navigator.deviceMemory||8)<=3||/Android/.test(navigator.userAgent)&&(navigator.hardwareConcurrency||8)<=4;
/* pictures and data made outside the game (textures, heights, models) are packed into the page */
const ASSET={/*@@assets*/},DATA={/*@@data*/},IMGS={},TEXQ=[];
/* small textures for the interface (planks turned on their side, plaster, cloth), handed to the stylesheet as variables */
function uiSkin(){const mk=(k,rot)=>{const s=256,c=document.createElement('canvas');c.width=c.height=s;const g=c.getContext('2d');if(rot){g.translate(s,0);g.rotate(Math.PI/2)}g.drawImage(IMGS[k],0,0,s,s);return'url('+c.toDataURL('image/jpeg',.86)+')'},st=document.documentElement.style;try{st.setProperty('--woodh',mk('t_wood',1));st.setProperty('--plaster',mk('t_plaster'));st.setProperty('--cloth',mk('t_cloth'))}catch(e){}}
function loadImgs(onp){const ks=Object.keys(ASSET).filter(k=>ASSET[k].startsWith('data:image'));let n=0;return Promise.all(ks.map(k=>new Promise(r=>{const i=new Image();i.onload=i.onerror=()=>{IMGS[k]=i;onp&&onp(++n/ks.length);r()};i.src=ASSET[k]}))).then(()=>{for(const[t,k]of TEXQ){t.image=IMGS[k];t.needsUpdate=true}uni.uTA.value=texArr('t_',1);uni.uTN.value=texArr('n_',0);uiSkin()})}
/* the painted surfaces, as two stacks of pictures: colour, and bumps with their hollows */
const TXL=['stone','plaster','wood','roof','cloth','leaf','grass','dirt','cobble','rock'];
function texArr(pre,srgb){const N=TXL.length,S=LOWQ?256:512,d=new Uint8Array(S*S*4*N),c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('2d',{willReadFrequently:true});TXL.forEach((k,i)=>{g.clearRect(0,0,S,S);g.drawImage(IMGS[pre+k],0,0,S,S);d.set(g.getImageData(0,0,S,S).data,i*S*S*4)});const t=new T3.DataArrayTexture(d,S,S,N);t.format=T3.RGBAFormat;t.type=T3.UnsignedByteType;t.wrapS=t.wrapT=T3.RepeatWrapping;t.minFilter=T3.LinearMipmapLinearFilter;t.magFilter=T3.LinearFilter;t.generateMipmaps=true;t.anisotropy=LOWQ?2:4;if(srgb)t.colorSpace=T3.SRGBColorSpace;t.needsUpdate=true;return t}
function texOf(k,srgb=1,rep=0,aniso=8){const t=new T3.Texture();t.flipY=false;if(srgb)t.colorSpace=T3.SRGBColorSpace;t.anisotropy=aniso;if(rep)t.wrapS=t.wrapT=T3.RepeatWrapping;if(IMGS[k]){t.image=IMGS[k];t.needsUpdate=true}else TEXQ.push([t,k]);return t}
const binOf=k=>{const s=atob(ASSET[k].split(',')[1]),a=new Uint8Array(s.length);for(let i=0;i<s.length;i++)a[i]=s.charCodeAt(i);return a.buffer};
// surface types
const PL=0,BR=1,WD=2,TL=3,PS=4,LF=5,MT=6,CL=7,WIN=9,GLO=10,GR=11,DI=12,CB=13,RK=14,SK=15,HR=16;
let FIGB=null;const figBuf=()=>FIGB??=binOf('figs');
class Model{
  constructor(){this.p=[];this.n=[];this.c=[];this.m=[];this.b=[];this.w=[];this.bone=0;this.piv=[0,0,0];this.M=new T3.Matrix4();this.B=null}
  tri(a,b,c,col,mt,na,nb,nc){const M=this.B?this.B.clone().multiply(this.M):this.M,q=[a,b,c].map(v=>v.clone().applyMatrix4(M));let n;if(!na)n=q[1].clone().sub(q[0]).cross(q[2].clone().sub(q[0])).normalize();const N=na?new T3.Matrix3().getNormalMatrix(M):0;
    q.forEach((v,i)=>{const nn=na?[na,nb,nc][i].clone().applyMatrix3(N).normalize():n;this.p.push(v.x,v.y,v.z);this.n.push(nn.x,nn.y,nn.z);this.c.push(col.r,col.g,col.b);this.m.push(mt);this.b.push(this.bone,...this.piv);this.w.push(0,0,0,0)})}
  at(x,y,z,rx=0,ry=0,rz=0,s=1){this.M.compose(V(x,y,z),new T3.Quaternion().setFromEuler(new T3.Euler(rx,ry,rz,'YXZ')),typeof s=='number'?V(s,s,s):V(...s));return this}
  o(){this.M.identity();return this}
  limb(i,x=0,y=0,z=0){this.bone=i;this.piv=this.B?V(x,y,z).applyMatrix4(this.B).toArray():[x,y,z];return this}
  /* gear drawn for one body can be moved onto another: everything after base() is placed through it */
  base(c0,c1,s){this.B=c0?new T3.Matrix4().makeTranslation(...c1).multiply(new T3.Matrix4().makeScale(...s)).multiply(new T3.Matrix4().makeTranslation(-c0[0],-c0[1],-c0[2])):null;return this}
  /* a sculpted figure from the pack. Its zones (skin, top, trousers, sash, shoes, vest, -, eyes, hair) take the colours given.
     Arms and legs carry how far each point follows its joint, so shoulders, hips and knees bend smoothly. sit: legs astride a horse */
  fig(name,cols,sit){const d=DATA.figs[name],buf=figBuf(),dv=new DataView(buf,d.o,d.nv*16),ix=new Uint16Array(buf,d.o+d.nv*16,d.nt*3),K=2.4/32767,J=d.J,M=this.B?this.B.clone().multiply(this.M):this.M,N=new T3.Matrix3().getNormalMatrix(M),tp=p=>V(...p).applyMatrix4(M),
      PV=[V(0,0,0),tp(J.shR),tp(J.shL),tp(J.hipR),tp(J.hipL),tp(J.neck),tp([0,(J.shR[1]+J.shL[1])/2,(J.shR[2]+J.shL[2])/2])],KN=[0,0,0,tp(J.kneeR),tp(J.kneeL)],C=cols.map(c=>c?new T3.Color(c):null),c=new T3.Color(),v=V(0,0,0),n=V(0,0,0),X=V(1,0,0),Z=V(0,0,1),q=new T3.Quaternion(),h=V(0,0,0);
    for(let t=0;t<ix.length;t++){const o=ix[t]*16;v.set(dv.getInt16(o,1)*K,dv.getInt16(o+2,1)*K,dv.getInt16(o+4,1)*K);n.set(dv.getInt8(o+6),dv.getInt8(o+7),dv.getInt8(o+8));
      const z=dv.getUint8(o+12);let b=dv.getUint8(o+13),w=dv.getUint8(o+14)/255,kw=dv.getUint8(o+15)/255;const r=dv.getUint8(o+9)/255,g=dv.getUint8(o+10)/255,l=dv.getUint8(o+11)/255;
      if(sit&&(b==3||b==4)){const sg=b==3?-1:1,kn=h.set(...(b==3?J.kneeR:J.kneeL)),hp=b==3?J.hipR:J.hipL;q.setFromAxisAngle(X,1.25*kw);v.sub(kn).applyQuaternion(q).add(kn);n.applyQuaternion(q);h.set(...hp);q.setFromAxisAngle(Z,sg*.5*w).multiply(new T3.Quaternion().setFromAxisAngle(X,-1.25*w));v.sub(h).applyQuaternion(q).add(h);n.applyQuaternion(q);b=0;w=1;kw=0}
      v.applyMatrix4(M);n.applyMatrix3(N).normalize();
      if(z==6)c.setRGB(r,g,l,T3.SRGBColorSpace);else{c.copy(C[z]||C[0]);if(z!=7){c.r*=r*r;c.g*=g*g;c.b*=l*l}}
      this.p.push(v.x,v.y,v.z);this.n.push(n.x,n.y,n.z);this.c.push(c.r,c.g,c.b);this.m.push(z==7?GLO:z==8?HR:z==0||z==6?SK:z==4?PL:CL);
      const pv=PV[b];this.b.push(b,pv.x,pv.y,pv.z);const kn=KN[b];this.w.push(1-w,kn?kw:0,kn?kn.y:0,kn?kn.z:0)}
    return J}
  // any three.js geometry
  add(g,col,mt=PL){const G=g.index?g.toNonIndexed():g,P=G.attributes.position,N=G.attributes.normal,c=new T3.Color(col),f=(A,i)=>V(A.getX(i),A.getY(i),A.getZ(i));for(let i=0;i<P.count;i+=3)this.tri(f(P,i),f(P,i+1),f(P,i+2),c,mt,f(N,i),f(N,i+1),f(N,i+2));return this}
  // box with cut edges, corner at x,y,z
  box(x,y,z,w,h,d,col,mt=PL,r=.035){const X=w/2,Y=h/2,D=d/2;r=Math.min(r,X*.45,Y*.45,D*.45);const c=new T3.Color(col),C=V(x+X,y+Y,z+D),v=(a,b,e)=>V(a,b,e);
    const f=(...q)=>{for(let i=2;i<q.length;i++){let[a,b,e]=[q[0],q[i-1],q[i]];const n=b.clone().sub(a).cross(e.clone().sub(a)),m=a.clone().add(b).add(e);if(n.dot(m)<0)[b,e]=[e,b];this.tri(a.clone().add(C),b.clone().add(C),e.clone().add(C),c,mt)}};
    const S=[-1,1],px=(s,a,b)=>v(s*X,a*(Y-r),b*(D-r)),py=(s,a,b)=>v(a*(X-r),s*Y,b*(D-r)),pz=(s,a,b)=>v(a*(X-r),b*(Y-r),s*D);
    for(const s of S){f(px(s,-1,-1),px(s,1,-1),px(s,1,1),px(s,-1,1));f(py(s,-1,-1),py(s,1,-1),py(s,1,1),py(s,-1,1));f(pz(s,-1,-1),pz(s,1,-1),pz(s,1,1),pz(s,-1,1));
      for(const t of S){f(px(s,t,-1),px(s,t,1),py(t,s,1),py(t,s,-1));f(px(s,-1,t),px(s,1,t),pz(t,s,1),pz(t,s,-1));f(py(s,-1,t),py(s,1,t),pz(t,1,s),pz(t,-1,s));for(const u of S)f(px(s,t,u),py(t,s,u),pz(u,s,t))}}return this}
  cyl(x,y,z,r0,r1,h,col,mt=PL,seg=14){return this.loc(new T3.CylinderGeometry(r1,r0,h,seg),x,y+h/2,z,col,mt)}
  ball(x,y,z,r,col,mt=PL,sy=1,sz=1,seg=12){const g=new T3.SphereGeometry(r,seg,Math.max(6,seg*.7|0));g.scale(1,sy,sz);return this.loc(g,x,y,z,col,mt)}
  loc(g,x,y,z,col,mt){g.translate(x,y,z);return this.add(g,col,mt)}
  rod(a,b,r,col,mt=PL,r2=r,seg=7){const A=V(...a),B=V(...b),d=B.clone().sub(A),g=new T3.CylinderGeometry(r2,r,d.length(),seg);g.applyQuaternion(new T3.Quaternion().setFromUnitVectors(V(0,1,0),d.clone().normalize()));const m=A.add(B).multiplyScalar(.5);return this.loc(g,m.x,m.y,m.z,col,mt)}
  // flat shape pushed out along z: s is a list of [x,y] or a Shape
  ext(s,z,d,col,mt=PL,bev=0){const S=s instanceof T3.Shape?s:new T3.Shape(s.map(p=>new T3.Vector2(...p)));const g=new T3.ExtrudeGeometry(S,{depth:d,bevelEnabled:!!bev,bevelSize:bev,bevelThickness:bev,bevelSegments:1,curveSegments:8});return this.loc(g,0,0,z,col,mt)}
  gable(x,y,z,w,h,d,col,mt=TL,o=.12){ // roof with its ridge along x
    const c=new T3.Color(col),k=new T3.Color(col).multiplyScalar(.8),a=x-o,b=x+w+o,m=z+d/2,t=.07;const q=(p,r,s,u,cc,mm)=>{this.tri(p,r,s,cc,mm);this.tri(p,s,u,cc,mm)};
    q(V(a,y-.06,z+d+o),V(b,y-.06,z+d+o),V(b,y+h,m),V(a,y+h,m),c,mt);q(V(b,y-.06,z-o),V(a,y-.06,z-o),V(a,y+h,m),V(b,y+h,m),c,mt);
    for(const[X,s]of[[a,0],[b,1]]){const l=[V(X,y-.06,z+d+o),V(X,y+h,m),V(X,y-.06,z-o)];s?this.tri(l[0],l[2],l[1],k,PL):this.tri(l[0],l[1],l[2],k,PL)}return this}
  arch(side,x,y,z,w,h,col,mt=PL,d=.05){ // arched door or window on a wall. side: 'z' faces +z, 'x' faces +x
    const s=new T3.Shape(),r=w/2;s.moveTo(-r,0);s.lineTo(-r,h-r);s.absarc(0,h-r,r,Math.PI,0,true);s.lineTo(r,0);s.closePath();const g=new T3.ExtrudeGeometry(s,{depth:d,bevelEnabled:false,curveSegments:8});if(side=='x')g.rotateY(Math.PI/2);if(side=='-z')g.rotateY(Math.PI);if(side=='-x')g.rotateY(-Math.PI/2);return this.loc(g,x,y,z,col,mt)}
  done(){const g=new T3.BufferGeometry(),f=(n,a,s)=>g.setAttribute(n,new T3.Float32BufferAttribute(a,s));f('position',this.p,3);f('normal',this.n,3);f('color',this.c,3);f('mt',this.m,1);if(this.b.some((v,i)=>i%4==0&&v))f('bn',this.b,4);if(this.w.some(v=>v))f('bw',this.w,4);g.computeBoundingSphere();return g}
}
const VHEAD=`attribute float mt;varying float vMt;varying vec3 vP,vNo;
#ifdef RIG
uniform float uT;attribute vec4 bn;attribute vec4 bw;attribute vec4 iA;varying float vFl;
mat3 rx(float a){float c=cos(a),s=sin(a);return mat3(1.,0.,0.,0.,c,s,0.,-s,c);}
mat3 rz(float a){float c=cos(a),s=sin(a);return mat3(c,s,0.,-s,c,0.,0.,0.,1.);}
mat3 bone(){float b=bn.x,s=sin(iA.x),m=iA.y,k=iA.z,w=1.-bw.x;if(b<.5)return mat3(1.);if(b<1.5)return rx((s*.32*m-k*1.1)*w);if(b<2.5)return rx((-s*.32*m-k*.8)*w);if(b<3.5)return rx(s*.75*m*w);if(b<4.5)return rx(-s*.75*m*w);if(b<5.5)return rz(sin(iA.x*.5)*.13*w)*rx(k*.25*w);if(b<6.5)return rx(-k*.08*w);if(b<7.5)return rx(iA.x*1.6);if(b>8.5)return rz(sin(uT*7.+iA.x)*.5*sign(bn.y));float c=cos(uT*38.),q=sin(uT*38.);return mat3(c,0.,-q,0.,1.,0.,q,0.,c);}
mat3 sway(){return rz(sin(iA.x)*.07*iA.y)*rx(.06*iA.y);}
#endif
`;
const VPOS=`#include <begin_vertex>
vMt=mt;vP=position;vNo=normal;
#ifdef RIG
if(bw.y>0.){float kn=(bn.x<3.5?max(0.,-cos(iA.x)):max(0.,cos(iA.x)))*iA.y*1.1*bw.y;vec3 kp=vec3(transformed.x,bw.z,bw.w);transformed=rx(kn)*(transformed-kp)+kp;}
transformed=bone()*(transformed-bn.yzw)+bn.yzw;if(bn.x>5.5&&bn.x<6.5)transformed.z-=iA.z*.1*(1.-bw.x);transformed=sway()*transformed;transformed.y+=abs(sin(iA.x))*.05*iA.y;vFl=iA.w;
#endif
`;
const FHEAD=`precision highp sampler2DArray;varying float vMt;varying vec3 vP,vNo;uniform float uNight,uT,uDA;uniform sampler2D tISh;uniform vec2 uIS;uniform sampler2DArray uTA,uTN;
#ifdef RIG
varying float vFl;
#endif
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.545);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
`;
const FCOL=`#include <color_fragment>
int M=int(vMt+.5);vec3 an=abs(vNo);vec2 q=an.y>.7?vP.xz:(an.x>an.z?vP.zy:vP.xy);float fw=max(fwidth(q.x),fwidth(q.y));
float tl=-1.,tk=1.,tm=1.;vec2 tq=q; // which painted surface, how deep its bumps, how much of its colour, and where on it
#ifndef RIG
if(M<9)diffuseColor.rgb*=mix(.62,1.,smoothstep(-.05,.75,vP.y));
#endif
if(M==1){tl=0.;tq=q/1.6;}
else if(M==2){tl=2.;tq=q/2.04;tk=.8;}
else if(M==3){tl=3.;tq=vec2(an.x>an.z?vP.z:vP.x,vP.y*1.09);tk=1.15;}
else if(M==4){tl=1.;tq=q/2.6;tk=.8;}
else if(M==5){tl=5.;tq=(vP.xz+vP.y*vec2(.7,.5))/1.25;}
else if(M==7){tl=4.;tq=q/.8;tk=.55;tm=.7;}
else if(M==0){tl=1.;tq=q/3.3;tk=.3;tm=.3;}
else if(M==11){float st=smoothstep(.9,.74,vNo.y),mc=ns(vP.xz*.19+7.),m2=ns(vP.xz*.83),dw=smoothstep(.6,.8,mc*.72+m2*.28)*.8*(1.-st);tq=vP.xz/3.1;vec3 g=texture(uTA,vec3(tq,6.)).rgb*(.8+.4*m2),r=texture(uTA,vec3(vP.xz/5.3+vP.y*.11,9.)).rgb,d=texture(uTA,vec3(vP.xz/3.7,7.)).rgb;diffuseColor.rgb=mix(diffuseColor.rgb*mix(g,r,st),mix(vec3(.36,.25,.12),diffuseColor.rgb,.25)*d,dw)*1.9;tl=st>.5?9.:dw>.5?7.:6.;if(st>.5)tq=vP.xz/5.3+vP.y*.11;else if(dw>.5)tq=vP.xz/3.7;tm=0.;tk=1.2;}
else if(M==12){tl=7.;tq=vP.xz/3.7;tk=1.1;}
else if(M==13){tl=8.;tq=vP.xz/4.4;tk=1.3;}
else if(M==14){tl=9.;tq=q/3.;tk=1.3;}
if(tl>=0.&&tm>0.)diffuseColor.rgb*=mix(vec3(1.),texture(uTA,vec3(tq,tl)).rgb*1.9,tm);
`;
const FNOR=`#include <normal_fragment_maps>
if(tl>=0.){vec3 tn=texture(uTN,vec3(tq,tl)).xyz*2.-1.;vec3 e0=dFdx(vViewPosition),e1=dFdy(vViewPosition);vec2 s0=dFdx(tq),s1=dFdy(tq);vec3 p1=cross(normal,e1),p0=cross(e0,normal);vec3 tt=p1*s0.x+p0*s1.x,bb=p1*s0.y+p0*s1.y;float dt=max(dot(tt,tt),dot(bb,bb));if(dt>0.){float sc=inversesqrt(dt);normal=normalize(normal+(tt*tn.x+bb*tn.y)*sc*tk);}}
`;
const FEMI=`#include <emissivemap_fragment>
if(M==9)totalEmissiveRadiance+=diffuseColor.rgb*(.12+uNight*2.1);if(M==10)totalEmissiveRadiance+=diffuseColor.rgb*2.2;
#ifdef RIG
totalEmissiveRadiance+=vec3(1.,.85,.7)*vFl*.75;
#endif
`;
function patch(m,rig){if(rig)m.defines={...m.defines,RIG:1};m.onBeforeCompile=s=>{Object.assign(s.uniforms,uni);s.vertexShader=VHEAD+s.vertexShader.replace('#include <begin_vertex>',VPOS).replace('#include <beginnormal_vertex>',rig?'#include <beginnormal_vertex>\nobjectNormal=sway()*bone()*objectNormal;':'#include <beginnormal_vertex>');
    if(!m.isMeshDepthMaterial)s.fragmentShader=FHEAD+s.fragmentShader.replace('#include <color_fragment>',FCOL).replace('#include <emissivemap_fragment>',FEMI).replace('#include <normal_fragment_maps>',FNOR).replace('#include <roughnessmap_fragment>','float roughnessFactor=roughness;if(M==6)roughnessFactor=.36;else if(M==15)roughnessFactor=.58;else if(M==16)roughnessFactor=.45;else if(M==9)roughnessFactor=.16;else if(M==3)roughnessFactor=.6;else if(M==2)roughnessFactor=.7;').replace('#include <metalnessmap_fragment>','float metalnessFactor=metalness;if(M==6)metalnessFactor=.82;').replace('#include <lights_fragment_end>','#include <lights_fragment_end>\nif(uIS.y>0.){vec3 wp=(-vViewPosition)*mat3(viewMatrix)+cameraPosition;float sv=smoothstep(-3.,3.,wp.y-texture2D(tISh,wp.xz/uIS.x+.5).r);reflectedLight.directDiffuse*=sv;reflectedLight.directSpecular*=sv;}').replace('#include <dithering_fragment>','#include <dithering_fragment>\nif(uDA>0.)gl_FragColor.a=1./(1.+length(vViewPosition)*uDA);')};
  m.customProgramCacheKey=()=>(rig?'rig':'std')+m.type;return m}
const MAT=patch(new T3.MeshStandardMaterial({vertexColors:true,roughness:.82,metalness:.04})),RIGM=patch(new T3.MeshStandardMaterial({vertexColors:true,roughness:.75,metalness:.02}),1),RIGD=patch(new T3.MeshDepthMaterial({depthPacking:T3.RGBADepthPacking}),1);
const GHOST=patch(new T3.MeshStandardMaterial({vertexColors:true,transparent:true,opacity:.72}));
