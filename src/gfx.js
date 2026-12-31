/* ---------- 3D toolkit: geometry builder and the one shared material ----------
   Every model is a single mesh. Each vertex carries a colour, a surface type and,
   for people and zombies, the body part it belongs to. The shader paints bricks,
   planks and roof tiles, lights windows at night and moves arms and legs. */
const T3=THREE,V=(x,y,z)=>new T3.Vector3(x,y,z);
const uni={uNight:{value:0},uT:{value:0},uTA:{value:null},uTN:{value:null},uDA:{value:0},tISh:{value:null},uIS:{value:new T3.Vector2(1,0)},uWA:{value:null},uWN:{value:null},uWz:{value:0},uKB:{value:null},uKP:{value:null}};
const LOWQ=(navigator.deviceMemory||8)<=3||/Android/.test(navigator.userAgent)&&(navigator.hardwareConcurrency||8)<=4;
/* pictures and data made outside the game (textures, heights, models) are packed into the page */
const ASSET={/*@@assets*/},DATA={/*@@data*/},IMGS={},TEXQ=[];
/* small textures for the interface (planks turned on their side, plaster, cloth), handed to the stylesheet as variables */
function uiSkin(){const mk=(k,rot)=>{const s=256,c=document.createElement('canvas');c.width=c.height=s;const g=c.getContext('2d');if(rot){g.translate(s,0);g.rotate(Math.PI/2)}g.drawImage(IMGS[k],0,0,s,s);return'url('+c.toDataURL('image/jpeg',.86)+')'},st=document.documentElement.style;try{st.setProperty('--woodh',mk('t_wood',1));st.setProperty('--plaster',mk('t_plaster'));st.setProperty('--cloth',mk('t_cloth'))}catch(e){}}
function loadImgs(onp){const ks=Object.keys(ASSET).filter(k=>ASSET[k].startsWith('data:image')&&!/^(?:[vw]|kw)_/.test(k));let n=0;return Promise.all(ks.map(k=>new Promise(r=>{const i=new Image();i.onload=i.onerror=()=>{IMGS[k]=i;onp&&onp(++n/ks.length);r()};i.src=ASSET[k]}))).then(()=>{for(const[t,k]of TEXQ){t.image=IMGS[k];t.needsUpdate=true}uni.uTA.value=texArr('t_',1);uni.uTN.value=texArr('n_',0);uni.uKB.value=kb_tex();uiSkin()})}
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
/* ---------- close-up surfaces of explore mode (pictures w_*, v_*, loaded by wk_tex.js; uWz is 1 when they are there and you are out walking) ----------
   Every model keeps its colours and its surface types. In the vertex step each triangle gets one of 20 real surfaces, chosen by type and colour:
   sand-coloured BR is rubble, red BR is brick, brown RK is bark, flat PS is concrete... A model can also ask for one by name: give these numbers instead of BR, WD and so on. */
const wz_EARTH=30,wz_GRAVEL=31,wz_STRAW=32,wz_ASPHALT=33,wz_PLASTER=34,wz_RUBBLE=35,wz_CONCRETE=36,wz_BRICK=37,wz_CORRUG=38,wz_PAINT=39,wz_PLANKS=40,wz_BARK=41,wz_BOULDER=42,wz_ROOF=43,wz_FLOOR=44,wz_KILIM=45,wz_SANDBAG=46,wz_CLOTH=47,wz_ZSKIN=48,wz_STEEL=49;
const wz_N=['earth','gravel','straw','asphalt','plaster','rubble','concrete','brick','corrug','paint','planks','bark','boulder','rooft','floort','kilim','burlap','twill','zskin','steel'],
  wz_S=[2.4,1.8,2,2.6,3.2,2.1,3,1.5,1.5,1.3,1.7,1.1,2.5,1.6,1.6,1.5,.55,.24,.62,1.2],/* how many units one picture covers */
  wz_B=[DI,DI,DI,DI,PS,BR,PS,BR,MT,PL,WD,RK,RK,TL,CB,CL,CL,CL,CL,MT];/* what it falls back to outside explore mode */
const wz_f=a=>a.map(v=>v.toFixed(2)).join();
const wz_VH=`flat varying float vLy;varying vec3 vWp;const float wzB[20]=float[20](${wz_f(wz_B)});
#ifdef USE_COLOR
float wzPick(int M,vec3 c,vec3 n){float q=c.r/(c.b+.01),l=dot(c,vec3(.3,.59,.11)),t=abs(n.y);
if(M>=30)return float(M-30);
#ifdef RIG
return M==7||M==25?17.:M==21?18.:M==22?9.:M==6?19.:-1.;
#else
if(M==0)return l>.09&&c.r>c.b*1.08&&c.r<c.b*2.4+.02?6.:9.;if(M==1)return q>5.3?7.:distance(c,vec3(.521,.423,.262))<.012?4.:5.;if(M==2)return 10.;if(M==3)return 13.;if(M==4)return t>.7||q<1.42?6.:4.;if(M==6)return 19.;if(M==7)return q>2.&&q<5.6&&c.r>.2?16.:17.;if(M==12)return 0.;
if(M==13)return t>.7&&distance(c,vec3(.332,.275,.188))<.03?14.:-1.;if(M==14)return q>1.7&&l<.42?11.:12.;return -1.;
#endif
}
#endif
`,wz_VP=`
#ifdef USE_COLOR
{int M=int(mt+.5);bool kf=M==60;if(M>49)M=7;vLy=wzPick(M,color.rgb,normal);if(M>=30)vMt=wzB[M-30];if(mt>49.5)vLy=-1.;if(kf){vMt=4.;vLy=12.4;}vec3 s=vec3(length(modelMatrix[0].xyz),length(modelMatrix[1].xyz),length(modelMatrix[2].xyz));
#ifdef USE_INSTANCING
s*=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
#endif
vWp=position*s;}
#else
vLy=-1.;vWp=position;
#endif
`;
/* one surface laid on from three sides (only the sides that count are read). Gives colour, slope of the bumps along x, y, z, and roughness */
const wz_FH=`flat varying float vLy;varying vec3 vWp;uniform float uWz;
#ifndef WZOFF
uniform sampler2DArray uWA,uWN;const float wzS[20]=float[20](${wz_f(wz_S)});
vec3 wzSl(vec3 n){n.xy=n.xy*2.-1.;return vec3(n.xy/sqrt(max(.16,1.-dot(n.xy,n.xy))),n.z);}
vec3 wzW(vec3 a){
#ifdef A2LO
return a.y>.6?vec3(0.,1.,0.):a.x>a.z?vec3(1.,0.,0.):vec3(0.,0.,1.);
#else
a*=a;a*=a*a;a/=a.x+a.y+a.z;a=max(a-.12,0.);return a/(a.x+a.y+a.z);
#endif
}
void wzTri(float l,float S,vec3 P,vec3 dx,vec3 dy,vec3 w,out vec3 c,out vec3 g,out float r){c=g=vec3(0.);r=0.;P/=S;dx/=S;dy/=S;
if(w.x>0.){vec3 u=vec3(P.z,-P.y,l);vec2 a=vec2(dx.z,-dx.y),b=vec2(dy.z,-dy.y);c+=w.x*textureGrad(uWA,u,a,b).rgb;vec3 n=wzSl(textureGrad(uWN,u,a,b).rgb);g+=w.x*vec3(0.,n.y,-n.x);r+=w.x*n.z;}
if(w.y>0.){vec3 u=vec3(P.xz,l);c+=w.y*textureGrad(uWA,u,dx.xz,dy.xz).rgb;vec3 n=wzSl(textureGrad(uWN,u,dx.xz,dy.xz).rgb);g+=w.y*vec3(-n.x,0.,-n.y);r+=w.y*n.z;}
if(w.z>0.){vec3 u=vec3(P.x,-P.y,l);vec2 a=vec2(dx.x,-dx.y),b=vec2(dy.x,-dy.y);c+=w.z*textureGrad(uWA,u,a,b).rgb;vec3 n=wzSl(textureGrad(uWN,u,a,b).rgb);g+=w.z*vec3(-n.x,n.y,0.);r+=w.z*n.z;}}
/* ground seen from above: two turned copies change places in patches, so no repeat shows */
void wzTop(float l,vec2 P,vec2 dx,vec2 dy,float k,out vec3 c,out vec3 g){c=g=vec3(0.);float S=wzS[int(l)];P/=S;dx/=S;dy/=S;
if(k<1.){c+=(1.-k)*textureGrad(uWA,vec3(P,l),dx,dy).rgb;vec3 n=wzSl(textureGrad(uWN,vec3(P,l),dx,dy).rgb);g-=(1.-k)*vec3(n.x,0.,n.y);}
if(k>0.){mat2 m=mat2(.8,.6,-.6,.8);vec3 u=vec3(m*P*.87+.37,l);vec2 a=m*dx*.87,b=m*dy*.87;c+=k*textureGrad(uWA,u,a,b).rgb;vec3 n=wzSl(textureGrad(uWN,u,a,b).rgb);n.xy=n.xy*m;g-=k*vec3(n.x,0.,n.y);}}
#endif
`,wz_F0=`vec3 wzg=vec3(0.);float wzr=-1.,wzm=0.,wzd=length(vViewPosition);
#ifndef WZOFF
vec3 wzx=dFdx(vWp),wzy=dFdy(vWp),wzf=fwidth(vNo);
#endif
`,wz_LAND=`
#ifndef WZOFF
float wzn=uWz>.5?1.-smoothstep(18.,46.,wzd):0.;
if(wzn>0.){vec3 a,b,ga=vec3(0.),gb=vec3(0.),gr=vec3(0.);float gv=max(smoothstep(.62,.76,ns(P*.061+40.)*.7+m3*.3),scr);a=b=vec3(.36);
#ifdef A2LO
if(st>.5){float q0;wzTri(12.,wzS[12],vWp,wzx,wzy,wzW(an),a,gr,q0);r=mix(r,vec3(.561,.515,.446)*a/.36,wzn);}
else if(dw>.5){wzTop(0.,P,wzx.xz,wzy.xz,0.,b,gb);d=mix(d,vec3(.668,.508,.337)*b/.36,wzn);}else{wzTop(2.,P,wzx.xz,wzy.xz,0.,a,ga);g=mix(g,vec3(.506,.626,.279)*a/.36,wzn);}
#else
float k=smoothstep(.42,.58,ns(P*.29+17.)*.75+m3*.25);
if(dw<.98&&st<.98)wzTop(2.,P,wzx.xz,wzy.xz,k,a,ga);
if(dw>.02&&st<.98){if(gv<1.)wzTop(0.,P,wzx.xz,wzy.xz,k,b,gb);if(gv>0.){vec3 e,ge;wzTop(1.,P,wzx.xz,wzy.xz,k,e,ge);b=mix(b,e,gv);gb=mix(gb,ge,gv);}}
/* where grass thins out, the blades stay over the bare earth */
dw=mix(dw,smoothstep(.0,1.,clamp((dw-.5)*1.9+.5-(a.g-.36)*1.1*(1.-abs(dw*2.-1.)),0.,1.)),wzn*(1.-st)*(1.-sn));
g=mix(g,vec3(.506,.626,.279)*a/.36,wzn);d=mix(d,vec3(.668,.508,.337)*b/.36,wzn);
if(st>.02){vec3 e;float q0;wzTri(12.,wzS[12],vWp,wzx,wzy,wzW(an),e,gr,q0);r=mix(r,vec3(.561,.515,.446)*e/.36,wzn);}
#endif
wzg=mix(mix(ga,gb,dw),gr,st)*wzn*(1.-sn*.8);wzr=.94;}
#endif
`,wz_COL=`
#ifndef WZOFF

#ifdef A2LO
if(fract(vLy)>.3){tl=-1.;tm=0.;}else // surface 60 on a weak phone: the colour alone, no picture
#endif
if(uWz>.5&&vLy>=0.&&M!=11){int l=int(vLy+.5);vec3 w=wzW(normalize(an)),c;wzTri(vLy,wzS[l],vWp,wzx,wzy,w,c,wzg,wzr);
#ifndef A2LO
/* one step from the wall: grain on top */
if(wzd<8.&&fract(vLy)<.3&&(l<=7||l==12||l==13)&&l!=2){vec3 e,g2;float r2,nd=1.-smoothstep(3.,8.,wzd);wzTri(12.,.61,vWp,wzx,wzy,w.y>.5?vec3(0.,1.,0.):w.x>w.z?vec3(1.,0.,0.):vec3(0.,0.,1.),e,g2,r2);c*=mix(1.,.45+e.g*1.53,nd);wzg+=g2*nd*.38;}
#endif
if(fract(vLy)>.3){c=mix(vec3(.36),c,.2);wzg*=.09;} // surface 60: smooth plaster, the grain of 42 made weak
if(l==14||l==15)diffuseColor.rgb=c*(l==15?1.:.8);
else if(l==8||l==9||l==19){float ch=smoothstep(.05,.2,max(c.r,max(c.g,c.b))-min(c.r,min(c.g,c.b)))*(M==0?0.:M==6?.4:1.);diffuseColor.rgb=mix(diffuseColor.rgb*c/.42,c*min(.5,dot(diffuseColor.rgb,vec3(.9))),ch);wzm=ch;}
else diffuseColor.rgb*=mix(vec3(1.),c/.36,M==0?.6:l==17?.55:1.);
tl=-1.;tm=0.;}
#endif
`,wz_END=`
#ifndef WZOFF
if(wzr>=0.&&M!=11){float mx=max(an.x,max(an.y,an.z)),ed=dot(wzf,wzf)<1e-6&&mx>.6&&mx<.8&&(M<3||M==4||M==6||M==22)?1.:0.; // cut edges of boxes are rubbed bare
diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*1.25+vec3(.035,.032,.028),ed*(.35+.5*ns(vWp.xz*5.+vWp.y*7.)));
sR=mix(sR,wzr,.75);sMt*=1.-wzm*.85;}
#endif
`,wz_NOR=`
#ifndef WZOFF
{vec3 vx=dFdx(-vViewPosition),vy=dFdy(-vViewPosition);
if(wzr>=0.){
#ifdef RIG
roughnessFactor=mix(roughnessFactor,wzr,.45);wzg*=M==7||M==25?.3:.7;
#endif
vec3 r1=cross(vy,normal),r2=cross(normal,vx);float dt=dot(vx,r1);normal=normalize(abs(dt)*normal-sign(dt)*(dot(wzg,wzx)*r1+dot(wzg,wzy)*r2));}}
#endif
`;
const wz_LK=`
#ifndef WZOFF
*(1.-wzn)
#endif
`;
const VHEAD=wz_VH+`#ifdef KBC
attribute vec3 kuv;varying highp vec3 vKb;
#endif
attribute float mt;varying float vMt;varying vec3 vP,vNo;
#ifdef RIG
uniform float uT;attribute vec4 bn;attribute vec4 bw;attribute vec4 iA;varying float vFl;
mat3 rx(float a){float c=cos(a),s=sin(a);return mat3(1.,0.,0.,0.,c,s,0.,-s,c);}
mat3 rz(float a){float c=cos(a),s=sin(a);return mat3(c,s,0.,-s,c,0.,0.,0.,1.);}
mat3 bone(){float b=bn.x,s=sin(iA.x),m=iA.y,k=iA.z,w=1.-bw.x;if(b<.5)return mat3(1.);if(b<1.5)return rx((s*.32*m-k*1.1)*w);if(b<2.5)return rx((-s*.32*m-k*.8)*w);if(b<3.5)return rx(s*.58*m*w);if(b<4.5)return rx(-s*.58*m*w);if(b<5.5)return rz(sin(iA.x*.5)*.13*w)*rx(k*.25*w);if(b<6.5)return rx(-k*.08*w);if(b<7.5)return rx(iA.x*1.6);if(b>8.5)return rz(sin(uT*7.+iA.x)*.5*sign(bn.y));float c=cos(uT*38.),q=sin(uT*38.);return mat3(c,0.,-q,0.,1.,0.,q,0.,c);}
mat3 sway(){return rz(sin(iA.x)*.07*iA.y)*rx(.06*iA.y);}
#endif
`;
const VPOS=`#include <begin_vertex>
vMt=mt;vP=position;vNo=normal;
#ifdef KBC
vKb=kuv;
#endif
#ifdef RIG
if(bw.y>0.){float kn=(bn.x<3.5?max(0.,-cos(iA.x)):max(0.,cos(iA.x)))*iA.y*1.1*bw.y;vec3 kp=vec3(transformed.x,bw.z,bw.w);transformed=rx(kn)*(transformed-kp)+kp;}
transformed=bone()*(transformed-bn.yzw)+bn.yzw;if(bn.x>5.5&&bn.x<6.5)transformed.z-=iA.z*.1*(1.-bw.x);transformed=sway()*transformed;transformed.y+=abs(sin(iA.x))*.05*iA.y;vFl=iA.w;
#endif
`+wz_VP;
const FHEAD=`precision highp sampler2DArray;`+wz_FH+`varying float vMt;varying vec3 vP,vNo;uniform float uNight,uT,uDA;uniform sampler2D tISh;uniform vec2 uIS;uniform sampler2DArray uTA,uTN;
#ifdef KBC
varying highp vec3 vKb;uniform sampler2DArray uKB;
#define KBSP .08
#define KBN kbN
#define KBDF .35
#else
#define KBSP 1.
#define KBN 1.
#define KBDF .9
#endif
#ifdef RIG
varying float vFl;
#endif
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.545);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
`;
/* the woven, printed and netted cloths of the people (kb_men.js): colour of the thread from the vertex, pattern and folds from the picture */
const KB_COL=`if(kbL==7){/* fz: centimetres to the front, fx: to the side, fy: decimetres above 1.5 m */highp float fi=floor(vKb.z*16.),fz=fract(vKb.z*16.)*20.-10.,fy=2.05-1.9*vKb.y,ku=vKb.x>1.5?vKb.x-2.:vKb.x,fx=abs(ku-.5)*19.;/*kbf*/float fk=smoothstep(3.8,5.9,fx),fq=smoothstep(.2*fk-.1,.2+.42*fk,vNo.z);
diffuseColor.rgb*=mix(vec3(1.),texture(uKB,vec3(clamp(vec2(ku,vKb.y),.004,.996),7.+fi)).rgb*4.,fq);
bool f1=fi==1.;float ear=smoothstep(7.4,7.75,fx)*smoothstep(3.2,2.2,abs(fz+1.)),sd=1.-fq*(1.-smoothstep(5.,6.6,fx)),
/* short hair at the temples, over the ears and down to the nape */
ln=1.89-.5*smoothstep(5.5,2.,fz)-.75*smoothstep(2.,-3.,fz)-.34*exp(-(fz-1.1)*(fz-1.1)*1.6),hn=ns(vec2(fz*3.4+fy*6.,fy*5.))-.5,ha=smoothstep(-.1-.12*smoothstep(-1.,-4.,fz),.1+.08*smoothstep(-1.,-4.,fz),fy-ln+.08*hn)*max(sd,smoothstep(1.86,1.96,fy)),
/* the beard goes on from the picture along the jaw and up into the hair */
bs=f1||fi==3.||fi==8.||fi==10.?1.:fi==2.?.42:fi==14.?.3:fi==12.||fi==4.?.16:0.,
be=smoothstep(-1.1,2.,fz+.6*hn+1.6*smoothstep(.75,1.1,fy))*smoothstep(.02,.5,fy-.3*smoothstep(4.5,-.5,fz)+.1*hn)*(1.-smoothstep(-.12,.1,fy-.95-.5*smoothstep(2.6,.4,fz)+.2*smoothstep(3.,6.,fz)))*max(sd,.9*smoothstep(.6,.2,vNo.z))*bs;
float hs=ns(vec2(fz*2.6+fy*5.,fy*4.)),hm=max(ha,be)*(1.-ear)*(.9+.1*hs);if(vKb.x>1.5)hm=1.-fq*smoothstep(.22,.42,fy);if(!gl_FrontFacing)hm=0.,diffuseColor.rgb*=.45;
diffuseColor.rgb=mix(diffuseColor.rgb,(f1?vec3(.36,.34,.31):vec3(.03,.022,.018))*(.7+.6*hs),hm);
/* the ear: a hollow, a fold and a warm edge */
kbN=gl_FrontFacing?1.-smoothstep(6.4,7.1,fx)*smoothstep(3.2,2.2,abs(fz+1.)):0.;if(ear>.0){sR=.9;vec2 e=vec2((fy-1.15)*3.4,(fz+1.2+(fy-1.12)*2.2)/1.8);float r=length(e);diffuseColor.rgb*=mix(vec3(1.),mix(vec3(.4,.27,.23),vec3(1.05,.92,.88),smoothstep(.35,.8,r)-.35*smoothstep(.14,.0,abs(r-.86))),ear);}}
else if(kbL==9){/* worn brass and bronze */float w=ns(q*38.),v=ns(q*9.+3.);tl=-1.;diffuseColor.rgb*=(.55+.6*v)*(.8+.3*w);sR=.52+.24*v-.08*w;sMt=.72;}
else if(kbL==8){float a=atan(abs(vP.x),vP.z+.01)*22.+vP.y*7.;diffuseColor.rgb*=.4+.95*ns(vec2(a,vP.y*9.))+.75*ns(vec2(a*2.9,vP.y*22.))*ns(vec2(a*.4,vP.y*5.));tm=0.;tk=.12;}
else if(kbL>=0){vec3 b=diffuseColor.rgb,k=texture(uKB,vec3(vKb.xy,float(kbL))).rgb;float kl=dot(k,vec3(.3,.59,.11));
if(kbL<2)b*=k.r*2.5;
else if(kbL==2||kbL==5){float d=smoothstep(.03,.2,kl);b=mix(b*(.75+3.*kl),k*1.15,d);}
else if(kbL==3)b=mix(b,vec3(.66,.63,.56),smoothstep(.1,.5,k.g));
else if(kbL==4){float g=clamp((max(k.r,max(k.g,k.b))-min(k.r,min(k.g,k.b)))*3.-.25,0.,1.);b=mix(b*(.55+1.1*kl),k*1.25,g);sR=mix(sR,.35,g);sMt=.6*g;}
else b=k*mix(vec3(1.),b*2.,.5);
/*kbt*/
diffuseColor.rgb=b*mix(.3,1.,vKb.z);tm=0.;tk=.22;}
/*kbs*/`;
const FCOL=`#include <color_fragment>
int M=int(vMt+.5);
#ifdef KBC
float kbN=1.;int kbL=int(vMt+.5)-50;if(kbL>=0)M=kbL==7?15:kbL==9?0:7;
#endif
vec3 an=abs(vNo);vec2 q=an.y>.7?vP.xz:(an.x>an.z?vP.zy:vP.xy);float fw=max(fwidth(q.x),fwidth(q.y));
float sR=roughness,sMt=metalness;vec3 sE=vec3(0.),tx=vec3(.526); // a2: this pixel's roughness, metalness, own light, and its painted-surface colour
`+wz_F0+`float tl=-1.,tk=1.,tm=1.;vec2 tq=q; // which painted surface, how deep its bumps, how much of its colour, and where on it
#ifndef RIG
if(M<9)diffuseColor.rgb*=mix(.62,1.,smoothstep(-.05,.75,vP.y));
#endif
if(M==1){tl=0.;tq=q/1.6;}
else if(M==2){tl=2.;tq=q/2.04;tk=.8;}
else if(M==3){tl=3.;tq=vec2(an.x>an.z?vP.z:vP.x,vP.y*1.09);tk=1.15;}
else if(M==4){tl=1.;tq=q/2.6;tk=.8;}
else if(M==5){tl=5.;tq=(vP.xz+vP.y*vec2(.7,.5))/.95;tk=1.25;tm=.55;float lc=ns(vP.xz*4.3+vP.y*3.1),lu=smoothstep(-.7,.6,vNo.y);diffuseColor.rgb*=(.84+.42*lc)*mix(.7,1.,lu);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.2,1.06,.62),smoothstep(.55,.95,lc)*.55*lu);} // leaves: small clusters, some sun-yellowed, dark underneath
else if(M==7){tl=4.;tq=q/.8;tk=.55;tm=.7;}
else if(M==0){tl=1.;tq=q/3.3;tk=.3;tm=.3;}
else if(M==11){ /* open land: grass, straw, bare earth and scree, each mixed at two sizes so no repeat shows from far away */
vec3 vc=diffuseColor.rgb;vec2 P=vP.xz;float wr=clamp((vMt-11.)*2.5,0.,1.),st=smoothstep(.93,.74,vNo.y),n0=ns(P*.043+3.),mc=ns(P*.19+7.),m2=ns(P*.83),m3=ns(P*2.9+11.),sn=smoothstep(.72,.93,min(vc.r,min(vc.g,vc.b))),gn=clamp((vc.g-vc.b)*8.-.4,0.,1.)*(1.-sn);
float dry=smoothstep(.52,.78,n0*.5+ns(P*.115+31.)*.32+m2*.18)*gn,scr=smoothstep(.985,.9,vNo.y)*smoothstep(.5,.75,m2*.55+m3*.45)*.9;
float dw=clamp(max(smoothstep(.65,.83,mc*.58+m2*.26+m3*.16+dry*.07),scr)*.85+smoothstep(.34,.62,wr+(m2-.5)*.3+(m3-.5)*.22),0.,1.)*(1.-st)*(1.-sn);
tq=P/3.1;vec3 g=texture(uTA,vec3(tq,6.)).rgb,r=texture(uTA,vec3(P/5.3+vP.y*.11,9.)).rgb,d=texture(uTA,vec3(P/3.7,7.)).rgb;
#ifdef A3_HQ
mat2 a3r=mat2(.82,.57,-.57,.82);float nf=smoothstep(.03,.007,fw);
g=mix(g,texture(uTA,vec3(a3r*P/10.7,6.)).rgb,.42);g*=mix(1.,texture(uTA,vec3(a3r*P/.83,6.)).g*1.75,nf*.55);
d=mix(d,texture(uTA,vec3(a3r*P/9.1,7.)).rgb,.4);d*=mix(1.,texture(uTA,vec3(a3r*P/1.07,7.)).r*1.45,nf*.5);
{vec3 a3w=pow(abs(vNo),vec3(8.));r=(r*a3w.y+texture(uTA,vec3(vP.zy/5.3,9.)).rgb*a3w.x+texture(uTA,vec3(vP.xy/5.3,9.)).rgb*a3w.z)/(a3w.x+a3w.y+a3w.z);}
#endif
`+wz_LAND+`float gl=dot(g,vec3(.3,.59,.11));g=mix(vec3(gl),g,.72);
vec3 gc=mix(vc*g,vec3(.47,.39,.19)*(gl*.75+.2),dry*.6)*(.84+.32*n0)*(.9+.2*m2);gc=mix(gc,vc*vec3(.5),sn);
vec3 rc=vc*r*(.85+.3*mc)*(.8+.4*ns(vec2(vP.y*2.1+mc*3.,n0*4.))),ec=mix(vec3(.31,.25,.19),vc,.14)*d*(.86+.22*mc+.12*wr);
diffuseColor.rgb=mix(mix(gc,rc,st),ec,dw)*1.9;
float a3b=(st>.5?st:dw>.5?dw*(1.-st):(1.-dw)*(1.-st))*2.-1.;tl=st>.5?9.:dw>.5?7.:6.;if(st>.5)tq=(an.y>.62?P+vP.y*.583:an.x>an.z?vP.zy:vP.xy)/5.3;else if(dw>.5)tq=P/3.7;tm=0.;tk=(tl==6.?1.2:1.35)*clamp(a3b*1.6,0.,1.)*(1.-sn*.7)`+wz_LK+`;}
else if(M==12){tl=7.;tq=vP.xz/3.7;tk=1.1;}
else if(M==13){tl=8.;tq=vP.xz/4.4;tk=1.3;}
else if(M==14){tl=9.;tq=q/3.;tk=1.3;}
#ifdef KBC
`+KB_COL+`
#endif
`+wz_COL+`if(tl>=0.&&tm>0.){tx=texture(uTA,vec3(tq,tl)).rgb;diffuseColor.rgb*=mix(vec3(1.),tx*1.9,tm);}
#ifdef RIG
if(M==6)sR=.36,sMt=.82;else if(M==15)sR=.58;else if(M==16)sR=.45;else if(M==9)sR=.16;else if(M==3)sR=.6;else if(M==2)sR=.7;
#else
/* a2: built things weather. Stains, dust, damp at the foot of walls, bleached tops, uneven shine. No extra texture reads. */
if(M<10&&M!=5&&M!=8){
vec3 c=diffuseColor.rgb;float g=dot(c,vec3(.3,.59,.11)),wall=1.-smoothstep(.45,.8,an.y),up=smoothstep(.55,.9,vNo.y),tv=(dot(tx,vec3(.3333))-.6)*step(0.,tl);
#ifdef A2LO
float n1=.5,n2=.5,n3=.4;
#else
float n1=ns(q*.83+vP.y*.31+3.7),n2=ns(q*7.3+11.)*clamp(1.-fw*5.,0.,1.)+.5*clamp(fw*5.,0.,1.),n3=ns(vec2((an.x>an.z?vP.z:vP.x)*4.7+n1,vP.y*.5+2.));
#endif
float foot=wall*(1.-smoothstep(.02,.34+.36*n1,vP.y)),run=wall*smoothstep(.58,.9,n3)*(.4+.6*n1);
if(M==9){float lit=smoothstep(.1,.55,uNight);sE=c*lit*2.25*(.82+.36*n1);c=mix(vec3(.40,.52,.66)*(.8+.4*n1),c,lit);sMt=.66*(1.-lit);sR=mix(.07,.3,lit)+.1*foot;c*=1.-.35*foot;}
else if(M==6){float d=smoothstep(.45,.8,n1*.75+n2*.25);c=mix(c,vec3(g)*.8,.1+.2*d)*(1.-.22*d);c=mix(c,c*vec3(.62,.5,.38),foot*.6);sR=.3+.3*d+(n2-.5)*.14+.25*foot;sMt=.86-.42*d-.3*foot;}
else if(M==10){}
else{
float ds=M==3?.1:M==2?.2:M==7?.12:.16;c=mix(c,vec3(g),ds);
float tvk=M==3?1.5:M==2?.9:M==1?.85:.5;c*=(1.+tv*tvk)*vec3(1.+tv*.22,1.,1.-tv*.3);
c*=(.87+.26*n1)*(.95+.1*n2);
if(M==3){float ms=smoothstep(.6,.86,n1*.7+n3*.3);c=mix(c,c*vec3(.66,.72,.5),ms*.55);c*=1.-.16*smoothstep(.5,.9,n3);sR=clamp(.52-tv*.9+(n1-.5)*.3+ms*.3,.3,.9);}
else{
c*=1.-.3*run;c=mix(c,c*vec3(.6,.5,.38)+vec3(.012,.01,.006),foot*.62);
if(M==1||M==4)c=mix(c,c*vec3(.72,.8,.55),foot*smoothstep(.5,.8,n1)*.5);
c=mix(c,vec3(g)*1.1+.015,up*(M==2?.3:.2));
sR=(M==2?.86:M==7?.93:M==1?.9:M==4?.88:roughness)-tv*.45+(n1-.5)*.14+.06*run;if(M==2)sR-=.1*up;sR=clamp(sR,.45,1.);}
}
diffuseColor.rgb=c;}
#endif
`+wz_END;
const FNOR=`#include <normal_fragment_maps>
if(tl>=0.){vec3 tn=texture(uTN,vec3(tq,tl)).xyz*2.-1.;vec3 e0=dFdx(vViewPosition),e1=dFdy(vViewPosition);vec2 s0=dFdx(tq),s1=dFdy(tq);vec3 p1=cross(normal,e1),p0=cross(e0,normal);vec3 tt=p1*s0.x+p0*s1.x,bb=p1*s0.y+p0*s1.y;float dt=max(dot(tt,tt),dot(bb,bb));if(dt>0.){float sc=inversesqrt(dt);normal=normalize(normal+(tt*tn.x+bb*tn.y)*sc*tk);}}
`+wz_NOR;
const FEMI=`#include <emissivemap_fragment>
#ifdef RIG
if(M==9)totalEmissiveRadiance+=diffuseColor.rgb*(.12+uNight*2.1);
#else
totalEmissiveRadiance+=sE;
#endif
if(M==10)totalEmissiveRadiance+=diffuseColor.rgb*2.2;
#ifdef RIG
totalEmissiveRadiance+=vec3(1.,.85,.7)*vFl*.75;
#endif
`;
function patch(m,rig){if(rig)m.defines={...m.defines,RIG:1};if(LOWQ)m.defines={...m.defines,A2LO:1};m.onBeforeCompile=s=>{Object.assign(s.uniforms,uni);s.vertexShader=VHEAD+s.vertexShader.replace('#include <begin_vertex>',VPOS).replace('#include <beginnormal_vertex>',rig?'#include <beginnormal_vertex>\nobjectNormal=sway()*bone()*objectNormal;':'#include <beginnormal_vertex>');
    if(!m.isMeshDepthMaterial)s.fragmentShader=FHEAD+s.fragmentShader.replace('#include <color_fragment>',FCOL).replace('#include <emissivemap_fragment>',FEMI).replace('#include <normal_fragment_maps>',FNOR).replace('#include <roughnessmap_fragment>','float roughnessFactor=sR;').replace('#include <metalnessmap_fragment>','float metalnessFactor=sMt;').replace('#include <lights_fragment_end>','#include <lights_fragment_end>\nif(uIS.y>0.){vec3 wp=(-vViewPosition)*mat3(viewMatrix)+cameraPosition;float sv=smoothstep(-3.,3.,wp.y-texture2D(tISh,wp.xz/uIS.x+.5).r);reflectedLight.directDiffuse*=sv;reflectedLight.directSpecular*=sv;}').replace('#include <dithering_fragment>','#include <dithering_fragment>\nif(uDA>0.)gl_FragColor.a=1./(1.+length(vViewPosition)*uDA);');if(wl_v)wl_shade(s,m)};
  m.customProgramCacheKey=()=>(rig?'rig':'std')+m.type+(m.isMeshDepthMaterial?'':wl_v);return m}
const MAT=patch(new T3.MeshStandardMaterial({vertexColors:true,roughness:.82,metalness:.04})),RIGM=patch(new T3.MeshStandardMaterial({vertexColors:true,roughness:.75,metalness:.02}),1),RIGD=patch(new T3.MeshDepthMaterial({depthPacking:T3.RGBADepthPacking}),1);
const GHOST=patch(new T3.MeshStandardMaterial({vertexColors:true,transparent:true,opacity:.72}));
/* ---------- a8: how people, zombies, animals and machines are shaded (the RIG path only) ----------
   Extra surface kinds used only by unit models: rotting skin, vehicle paint, glass, leather, rags.
   Colour: folds and fading on cloth, strands in hair, blotches on dead skin, chipped paint, dust that climbs from the ground.
   Light: skin lets warm light through near the shadow line, cloth has a soft fuzz, and the sky draws a thin rim round every figure. */
const a8_ZS=21,a8_PT=22,a8_GL=23,a8_LE=24,a8_ZC=25;
const a8_COL=`float a8du=0.;
#ifdef RIG
{vec3 c=diffuseColor.rgb;
#ifdef A8LOW
float n1=.5,n2=.5;
#else
float n1=ns(q*9.+2.),n2=ns(q*23.+vP.y*3.);
#endif
if(M==7||M==25){
#ifndef A8LOW
float fo=ns(vec2((vP.x-vP.z)*24.,vP.y*6.)+3.);c*=mix(.8,1.12,smoothstep(.25,.75,fo))*(.93+.14*n2);
#endif
if(M==25){c=mix(c,c*vec3(.5,.42,.34),smoothstep(.42,.72,n1)*.55);c=mix(c,vec3(.1,.022,.02),smoothstep(.7,.84,ns(q*11.+9.))*.7);}}
else if(M==15)c*=.93+.14*n1;
else if(M==16){
#ifndef A8LOW
c*=.86+.28*ns(vec2((vP.x+vP.z)*150.,vP.y*12.));
#endif
}
else if(M==21){float l=dot(c,vec3(.3,.6,.1));c=mix(c,vec3(l)*vec3(.92,.98,.86),.2);c=mix(c,c*vec3(.56,.5,.64),smoothstep(.38,.7,n1)*.65);c=mix(c,vec3(.16,.04,.04),smoothstep(.72,.88,n2)*.55);}
else if(M==22){
#ifndef A8LOW
float ch=ns(q*31.+5.)*.6+n2*.4;c*=(.88+.22*n1)*(.95+.1*ns(vec2((vP.x+vP.z)*40.,vP.y*3.)));c=mix(c,c*.4+vec3(.05,.045,.04),smoothstep(.66,.78,ch)*.75);
#endif
}
else if(M==24)c*=.82+.34*n2;
if(M!=10&&M!=9){float w=(M==22||M==6||M==23)?.36:0.;a8du=smoothstep(.2+w,0.,vP.y)*(.25+.5*n1)*(M==23?.5:1.);if(M==22)a8du=max(a8du,smoothstep(.55,.95,vNo.y)*(.12+.4*n1));c=mix(c,vec3(.33,.26,.17)*(.85+.3*n2),a8du*.7);}
diffuseColor.rgb=c;}
#endif
`,a8_MAT=`
#ifdef RIG
if(M==15)roughnessFactor=.72;else if(M==16)roughnessFactor=.6;else if(M==7||M==25)roughnessFactor=.94;else if(M==21)roughnessFactor=.55;else if(M==22)roughnessFactor=.5;else if(M==23)roughnessFactor=.06;else if(M==24)roughnessFactor=.46;
roughnessFactor=mix(roughnessFactor,.96,a8du);metalnessFactor*=1.-a8du;
#endif
`,a8_LIT=`
#ifdef RIG
{vec3 a8V=normalize(vViewPosition);float a8f=pow(1.-clamp(dot(normal,a8V),0.,1.),3.)*KBN,a8up=clamp(inverseTransformDirection(normal,viewMatrix).y*.6+.55,0.,1.);
vec3 a8sky=mix(vec3(.62,.78,1.)*.55,vec3(.35,.5,1.)*.3,uNight);
if(M!=10)reflectedLight.indirectSpecular+=a8sky*a8f*a8up*(M==7?KBSP:1.);
if(M!=10)reflectedLight.indirectDiffuse+=material.diffuseColor*a8sky*(.22+(M==25?.9:M==7?KBDF:.3)*a8f);
if(M==15){reflectedLight.indirectDiffuse+=diffuseColor.rgb*vec3(.4,.16,.1)*(.1+.2*a8f)*(1.-.5*uNight);
#if NUM_DIR_LIGHTS>0
float a8d=dot(normal,directionalLights[0].direction);reflectedLight.directDiffuse+=diffuseColor.rgb*directionalLights[0].color*vec3(.6,.22,.12)*smoothstep(-.35,.15,a8d)*(1.-smoothstep(0.,.55,a8d))*.17;
#endif
}}
#endif
`;
{const f=RIGM.onBeforeCompile;RIGM.onBeforeCompile=s=>{f(s);s.fragmentShader=s.fragmentShader.replace('#include <alphamap_fragment>',a8_COL+'#include <alphamap_fragment>').replace('#include <normal_fragment_begin>',a8_MAT+'#include <normal_fragment_begin>').replace('#include <aomap_fragment>',a8_LIT+'#include <aomap_fragment>')};if(LOWQ)RIGM.defines.A8LOW=1}
/* the cloth of the people is only in the shader that draws people */
RIGM.defines.KBC=1;
