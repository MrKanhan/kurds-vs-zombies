/* ---------- the opening: a flight over an eroded land to the citadel, drawn like a film ----------
   It has its own scene, camera and passes and only runs while the title shows. Nothing here touches the game.
   The land, its shadows, the flight path and the cloud noise are computed once by tools/terrain.py and tools/cloudnoise.py and loaded as files. */
const IV=DATA.intro,IWD=IV.world,IWL=IV.water,ISUN=V(...IV.sun).normalize(),IDA=1/200;
let IN=null,REC=location.hash=='#rec';
const INTRO={ph:'story',i:-1,t:0,s:40,v:0,roll:0,hold:0};
const hfTex=(F,w,h,ch)=>{const A=new Uint16Array(F.length);for(let i=0;i<F.length;i++)A[i]=T3.DataUtils.toHalfFloat(F[i]);const t=new T3.DataTexture(A,w,h,ch==1?T3.RedFormat:T3.RGBAFormat,T3.HalfFloatType);t.minFilter=t.magFilter=T3.LinearFilter;t.needsUpdate=true;return t};
const read16=(k,n,lo,hi)=>{const c=mk(n,n),g=c.getContext('2d',{willReadFrequently:true});g.drawImage(IMGS[k],0,0);const d=g.getImageData(0,0,n,n).data,H=new Float32Array(n*n);for(let i=0;i<n*n;i++)H[i]=lo+(d[i*4]*256+d[i*4+1])/65535*(hi-lo);return H};
const ihAt=(H,x,z)=>bil(H,512,(x/IWD+.5)*512-.5,(z/IWD+.5)*512-.5);

/* The sky is computed, not painted: sunlight scattered once by air (Rayleigh) and by haze (Mie), seen from 600 m up with the sun ten degrees high.
   It gives the colour of every direction, the colour of the sun after its long way through the air, and the light the sky throws on the ground. */
function skyCalc(){const Rp=6360e3,Ra=6420e3,bR=[5.8e-6,13.5e-6,33.1e-6],bM=21e-6,HR=8000,HM=1200,g=.76,S=[ISUN.x,ISUN.y,ISUN.z],o=Rp+600;
  const top=(x,y,z,d)=>{const b=x*d[0]+y*d[1]+z*d[2],c=x*x+y*y+z*z-Ra*Ra;return-b+Math.sqrt(b*b-c)};
  const toSun=(px,py,pz,n=6)=>{const L=top(px,py,pz,S)/n;let r=0,m=0;for(let i=0;i<n;i++){const t=(i+.5)*L,x=px+S[0]*t,y=py+S[1]*t,z=pz+S[2]*t,h=Math.sqrt(x*x+y*y+z*z)-Rp;if(h<0)return null;r+=Math.exp(-h/HR)*L;m+=Math.exp(-h/HM)*L}return[r,m]};
  const rad=d=>{let L=top(0,o,0,d);const b=o*d[1],q=b*b-(o*o-Rp*Rp);if(q>0&&-b-Math.sqrt(q)>0)L=-b-Math.sqrt(q);const N=16;let oR=0,oM=0;const sR=[0,0,0],sM=[0,0,0];
    for(let i=0;i<N;i++){const t0=L*(i/N)**2,t1=L*((i+1)/N)**2,t=(t0+t1)/2,ds=t1-t0,x=d[0]*t,y=o+d[1]*t,z=d[2]*t,h=Math.sqrt(x*x+y*y+z*z)-Rp,hr=Math.exp(-h/HR)*ds,hm=Math.exp(-h/HM)*ds;oR+=hr;oM+=hm;const l=toSun(x,y,z);if(!l)continue;
      for(let k=0;k<3;k++){const a=Math.exp(-(bR[k]*(oR+l[0])+bM*1.1*(oM+l[1])));sR[k]+=a*hr;sM[k]+=a*hm}}
    const mu=d[0]*S[0]+d[1]*S[1]+d[2]*S[2],pR=3/(16*Math.PI)*(1+mu*mu),pM=3/(8*Math.PI)*(1-g*g)*(1+mu*mu)/((2+g*g)*Math.pow(1+g*g-2*g*mu,1.5));return[0,1,2].map(k=>sR[k]*bR[k]*pR+sM[k]*bM*pM)};
  const l0=toSun(0,o,0,24),T=[0,1,2].map(k=>Math.exp(-(bR[k]*l0[0]+bM*1.1*l0[1]))),E=7/Math.max(...T),sunC=T.map(v=>v*E);
  const W=160,H=80,F=new Float32Array(W*H*4);for(let j=0;j<H;j++)for(let i=0;i<W;i++){const az=((i+.5)/W-.5)*6.2831853,t=(j+.5)/H*2-1,th=Math.sign(t)*t*t*1.5707963,c=rad([Math.cos(th)*Math.cos(az),Math.sin(th),Math.cos(th)*Math.sin(az)]),p=(j*W+i)*4;F[p]=c[0]*E;F[p+1]=c[1]*E;F[p+2]=c[2]*E;F[p+3]=1}
  const tex=hfTex(F,W,H,4);tex.wrapS=T3.RepeatWrapping;
  // light from the sky on ground that faces up, faces the sun, or faces away from it
  const sh=Math.hypot(S[0],S[2]),ns=[S[0]/sh,0,S[2]/sh],up=[0,0,0],sn=[0,0,0],aw=[0,0,0],N=260;for(let i=0;i<N;i++){const y=(i+.5)/N,r=Math.sqrt(1-y*y),a=i*2.39996,d=[Math.cos(a)*r,y,Math.sin(a)*r],c=rad(d),ds=d[0]*ns[0]+d[2]*ns[2];for(let k=0;k<3;k++){const v=c[k]*E*6.2831853/N;up[k]+=v*y;sn[k]+=v*Math.max(0,ds);aw[k]+=v*Math.max(0,-ds)}}
  // one bounce of sunlight is all this counts, so the sky comes out a little dark; real skies are lit many times over
  for(let k=0;k<3;k++){up[k]*=1.4;sn[k]*=1.4;aw[k]*=1.4;const gnd=.2*(up[k]+sunC[k]*S[1])/Math.PI*1.5708;sn[k]+=gnd;aw[k]+=gnd}
  return{tex,sunC,up,sn,aw}}

/* 64 x 64 x 64 cloud noise from the baked picture of 8 x 8 slices */
function iNoise(){const c=mk(512,512),g=c.getContext('2d',{willReadFrequently:true});g.drawImage(IMGS.i_c,0,0);const d=g.getImageData(0,0,512,512).data,A=new Uint8Array(64*64*64*4);
  for(let z=0;z<64;z++){const ox=(z%8)*64,oy=(z>>3)*64;for(let y=0;y<64;y++)for(let x=0;x<64;x++){const s=((oy+y)*512+ox+x)*4,t=((z*64+y)*64+x)*4;A[t]=d[s];A[t+1]=d[s+1];A[t+2]=d[s+2];A[t+3]=255}}
  const t=new T3.Data3DTexture(A,64,64,64);t.minFilter=t.magFilter=T3.LinearFilter;t.wrapS=t.wrapT=t.wrapR=T3.RepeatWrapping;t.needsUpdate=true;return t}

/* ---- shaders ---- */
const ICH=`precision highp sampler2DArray;precision highp sampler3D;
#define PI 3.14159265
uniform sampler2D tSky,tSh;uniform vec3 uSun,uSunC,uAU,uAS,uAA;uniform float uT,uWL,uWorld,uDA,uFog;
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.545);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
vec3 sky(vec3 d){float t=sqrt(abs(asin(clamp(d.y,-1.,1.)))/1.5707963)*sign(d.y);vec3 c=texture2D(tSky,vec2(atan(d.z,d.x)/6.2831853+.5,t*.5+.5)).rgb;float m=max(c.r,max(c.g,c.b));if(m>1.){c*=(1.+(m-1.)/(1.+(m-1.)/1.2))/m;}return c;}
float sunVis(vec3 p,float s){return smoothstep(-s,s,p.y-texture2D(tSh,p.xz/uWorld+.5).r);}
vec3 skyLight(vec3 n){return mix(mix(uAA,uAS,dot(normalize(n.xz+1e-4),normalize(uSun.xz))*.5+.5),uAU,smoothstep(-.3,1.,n.y));}
vec3 farC(vec3 v){return sky(normalize(vec3(v.x,max(v.y,.035),v.z)));}
vec4 outc(vec3 c,vec3 w){float d=distance(w,cameraPosition);if(uFog>0.){float f=1.-exp(-d*uFog*(exp(-max(min(w.y,cameraPosition.y)-uWL,0.)/110.)+.15));c=mix(c,farC(w-cameraPosition),f);}return vec4(c,uDA>0.?1./(1.+d*uDA):1.);}
`;
const IEND=`
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`;
const ITV=`varying vec3 vW;void main(){vW=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`;
/* the land: rock in three sizes with level layers, scree where water ran, grass only on gentle ground, snow only high and never on steep rock, dark wet stone at the water */
const ITF=ICH+`varying vec3 vW;uniform sampler2D tN,tM;uniform sampler2DArray uTA,uTN;uniform float uClip;
vec3 tri(float S,vec3 an){return texture(uTA,vec3(vW.zy/S,9.)).rgb*an.x+texture(uTA,vec3(vW.xz/S,9.)).rgb*an.y+texture(uTA,vec3(vW.xy/S,9.)).rgb*an.z;}
void main(){if(uClip>0.&&vW.y<uWL-.5)discard;
  vec2 uv=vW.xz/uWorld+.5;vec3 nt=texture2D(tN,uv).xyz;vec3 N=vec3(nt.x*2.-1.,0.,nt.y*2.-1.);N.y=sqrt(max(1.-N.x*N.x-N.z*N.z,.03));N=normalize(N);float ao=nt.z;vec3 mk=texture2D(tM,uv).xyz;
  float sl=1.-N.y,h=vW.y,n1=ns(vW.xz*.021),n2=ns(vW.xz*.09+3.7),n3=ns(vW.xz*.4+1.3),near=smoothstep(520.,50.,distance(vW,cameraPosition));
  vec3 an=abs(N);an*=an;an*=an;an/=an.x+an.y+an.z;
  vec3 r1=tri(71.,an),r2=tri(17.,an);float r3=texture(uTA,vec3((an.y>.5?vW.xz:an.x>an.z?vW.zy:vW.xy)/3.7,9.)).g;
  vec3 rock=r1*r2*3.6*mix(1.,.55+.9*r3,near);
  float sy=h*.075+ns(vW.xz*.011)*2.4+n2*.3,b1=ns(vec2(sy,7.3)),b2=ns(vec2(sy*4.7,1.7)),b3=ns(vec2(sy*17.,4.1));
  vec3 lay=mix(vec3(.40,.34,.28),vec3(.60,.53,.43),b1);lay=mix(lay,vec3(.30,.26,.24),smoothstep(.5,.85,b2)*.55);lay*=.86+.28*b3;
  vec3 alb=lay*rock;float rough=.84;
  vec3 di=texture(uTA,vec3(vW.xz/19.,7.)).rgb*(.7+.6*texture(uTA,vec3(vW.xz/4.3,7.)).g)*1.9;
  float scree=smoothstep(.5,.2,sl)*smoothstep(.2,.6,mk.y+mk.x*.7+n2*.25);alb=mix(alb,vec3(.27,.21,.15)*di,scree*.8);rough=mix(rough,.93,scree);
  vec3 gt=texture(uTA,vec3(vW.xz/23.,6.)).rgb*(.6+.8*texture(uTA,vec3(vW.xz/5.1,6.)).g)*1.9;
  float gr=smoothstep(.3,.12,sl+(n2-.5)*.12)*smoothstep(330.,250.,h+n1*40.);
  vec3 gc=mix(vec3(.115,.14,.055),vec3(.31,.25,.115),smoothstep(.2,.75,n1*.75+n3*.2+sl*1.1-mk.x*.5));gc=mix(gc,vec3(.09,.125,.045),smoothstep(.35,.9,mk.x+n2*.2)*.7);gc*=.72+.56*ns(vW.xz*.23+9.1);gc=mix(gc,vec3(.25,.2,.14)*di,smoothstep(.6,.82,n2*.55+n3*.45)*.8);alb=mix(alb,gc*gt,gr);rough=mix(rough,.9,gr);
  float sn=smoothstep(288.,332.,h+n1*46.-22.+n3*6.)*smoothstep(.46,.24,sl+(n3-.5)*.08);alb=mix(alb,vec3(.88,.91,.96),sn);rough=mix(rough,.55,sn);
  float wet=smoothstep(uWL+2.4,uWL+.2,h+n3*.9)*(1.-sn);alb*=mix(1.,.36,wet);rough=mix(rough,.2,wet);
  vec3 t1=texture(uTN,vec3(vW.zy/17.,9.)).xyz*2.-1.,t2=texture(uTN,vec3(vW.xz/17.,9.)).xyz*2.-1.,t3=texture(uTN,vec3(vW.xy/17.,9.)).xyz*2.-1.;
  vec3 dn=vec3(0.,t1.y,t1.x)*an.x+vec3(t2.x,0.,t2.y)*an.y+vec3(t3.x,t3.y,0.)*an.z;
  vec3 tg=texture(uTN,vec3(vW.xz/5.1,6.)).xyz*2.-1.;dn=mix(dn*(1.-gr*.7),vec3(tg.x,0.,tg.y)*.6,gr*near);
  dn.y+=(ns(vec2(sy*4.7+.35,1.7))-b2)*1.6*(1.-gr)*sl;
  vec3 Nd=normalize(N+dn*(.55-.4*sn)*(1.-wet*.5));
  vec3 Vv=normalize(cameraPosition-vW),L=uSun,Hv=normalize(L+Vv);float nl=max(dot(Nd,L),0.),sh=sunVis(vW+vec3(0.,1.4,0.),4.5)*smoothstep(-.02,.1,dot(N,L));
  float a=rough*rough,a2=a*a,nh=max(dot(Nd,Hv),0.),nv=max(dot(Nd,Vv),.001),dd=nh*nh*(a2-1.)+1.,D=a2/(PI*dd*dd),k=(rough+1.)*(rough+1.)/8.,G=1./((nl*(1.-k)+k)*(nv*(1.-k)+k)),F=.04+.96*pow(1.-max(dot(Hv,Vv),0.),5.);
  vec3 c=alb/PI*(uSunC*nl*sh+skyLight(Nd)*ao*ao+uSunC*.05*ao*(1.-sh*nl))+uSunC*sh*nl*D*G*F*.25;
  gl_FragColor=outc(c,vW);`+IEND;
/* the sky dome: the computed sky, the sun's disc and the glow round it */
const ISV=`varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);gl_Position.z=gl_Position.w;}`;
const ISF=ICH+`varying vec3 vD;void main(){vec3 d=normalize(vD);vec3 c=sky(d);float mu=dot(d,uSun);c+=uSunC*(smoothstep(.99988,.99996,mu)*14.+pow(max(mu,0.),1400.)*.9+pow(max(mu,0.),90.)*.035);gl_FragColor=vec4(c,uDA>0.?0.:1.);`+IEND;
/* a square of open water that repeats: 32 waves of different lengths and directions, each running at the speed deep water gives a wave of its length */
const IWF=`varying vec2 vUv;uniform vec4 uWv[32];uniform float uT,uK;
void main(){vec2 p=vUv*6.2831853;float h=0.,cr=0.;vec2 s=vec2(0.);for(int i=0;i<32;i++){vec4 w=uWv[i];float K=length(w.xy)*uK,th=dot(w.xy,p)-sqrt(9.81*K)*uT+w.w,sn=sin(th);h+=w.z*sn;s+=w.xy*uK*w.z*cos(th);cr+=K*w.z*sn;}gl_FragColor=vec4(s,h,cr);}`;
/* the lake: 64 waves, a mirrored picture of the land bent by them, turquoise shallows, foam at the shore and on crests, and the wake of whatever flies low */
const ILF=ICH+`varying vec3 vW;uniform sampler2D tWa,tWb,tRef,tH;uniform mat4 uRM;uniform vec4 uTr[20];uniform float uRef,uSimple;
void main(){float dep=uWL-texture2D(tH,vW.xz/uWorld+.5).r;if(dep<-.6)discard;
  float dist=distance(vW,cameraPosition);vec3 Vv=normalize(cameraPosition-vW);vec2 s;float crest=0.;
  if(uSimple>.5){vec2 q=vW.xz;s=vec2(cos(q.x*.31+q.y*.12+uT*1.1)*.04+cos(q.x*1.3-q.y*.7+uT*2.3)*.03+cos(q.x*3.1+q.y*2.2+uT*3.7)*.02,cos(q.y*.27-q.x*.1+uT*.9)*.04+cos(q.y*1.7+q.x*.5+uT*2.6)*.03+cos(q.y*3.7-q.x*1.9+uT*4.1)*.02);}
  else{vec4 wa=texture2D(tWa,vW.xz/83.),wb=texture2D(tWb,vW.xz/13.),wc=texture2D(tWa,vW.zx/307.+.37);s=wa.xy+wb.xy*smoothstep(700.,60.,dist)+wc.yx*.7;crest=wa.w+wb.w*.5;}
  float wk=0.;vec2 ws=vec2(0.);for(int i=0;i<20;i++){vec4 q=uTr[i];if(q.w>0.){vec2 d=vW.xz-q.xy;float l=length(d),r=1.2+q.z*5.,g=exp(-pow((l-r)/(.5+q.z*.8),2.))*q.w;wk+=g+exp(-l*l/(1.+q.z*3.))*q.w*.7;ws+=d/max(l,.05)*g*.5;}}
  s+=ws;vec3 N=normalize(vec3(-s.x,1.,-s.y));float sh=sunVis(vec3(vW.x,uWL+.4,vW.z),3.5);
  vec3 R=reflect(-Vv,N);R.y=abs(R.y)+.02;vec3 refl=sky(normalize(R));
  if(uRef>.5){vec4 rp=uRM*vec4(vW,1.);vec2 ruv=rp.xy/rp.w+N.xz*vec2(.05,.11)*min(1.,40./dist+.3);refl=texture2D(tRef,clamp(ruv,.002,.998)).rgb;}
  float nv=max(dot(N,Vv),0.),fr=.02+.98*pow(1.-nv,5.);
  vec3 lit=(uSunC*uSun.y*sh+uAU)/PI;
  vec3 body=mix(vec3(.07,.42,.40),vec3(.012,.07,.10),1.-exp(-max(dep,0.)*.14));body=mix(body,vec3(.42,.36,.27)*exp(-max(dep,0.)*vec3(.9,.35,.3)),exp(-max(dep,0.)*.6)*.7)*lit;
  vec3 c=mix(body,refl,fr);
  vec3 Hv=normalize(uSun+Vv);float nh=max(dot(N,Hv),0.),nl=max(dot(N,uSun),0.),a2=.000022,dd=nh*nh*(a2-1.)+1.;c+=uSunC*sh*min(30.,a2/(PI*dd*dd)*(.02+.98*pow(1.-max(dot(Hv,Vv),0.),5.))*.25/(.02+nl*nv)*nl);
  float fn=ns(vW.xz*1.7+uT*.15)*.6+ns(vW.xz*5.3-uT*.2)*.4;
  float shore=smoothstep(1.3,0.,dep+sin(dep*5.-uT*1.6+fn*3.)*.22)*smoothstep(.2,.6,fn+.35*(1.-dep));
  float foam=clamp(shore+smoothstep(.5,1.,crest)*fn*.8+wk*smoothstep(.15,.6,fn+wk*.4),0.,1.);
  c=mix(c,vec3(.86,.89,.92)*lit,foam*.85);
  gl_FragColor=outc(c,vW);`+IEND;
/* the air: march from the eye to whatever each pixel shows. Height fog scatters light towards the eye where the sun reaches it, so mountains cut shafts into it;
   clouds are marched through 3D noise with their own shadows; the flyer pushes a hole into the cloud it is in. Jitter hides the steps. Output: light added, and how much of the scene is left. */
const IAF=ICH+`varying vec2 vUv;uniform sampler2D tScene;uniform sampler3D tN3;uniform mat4 uIPV;uniform vec3 uCam,uEa,uEb;uniform vec4 uCl[4];uniform float uFr,uQ,uFd,uCb,uCt,uCv;
float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
float hg(float m,float g){float g2=g*g;return(1.-g2)/(12.566371*pow(1.+g2-2.*g*m,1.5));}
float seg(vec3 p,vec3 a,vec3 b){vec3 pa=p-a,ba=b-a;return length(pa-ba*clamp(dot(pa,ba)/dot(ba,ba),0.,1.));}
float fden(float y){return uFd*(exp(-max(y-uWL,0.)/95.)+.1);}
// how much cloud stands here: a broken layer above the peaks (kind 0), single clouds on the flight path (kind 1), or both (kind 2, for shadows).
// hs.x is the height inside the cloud, hs.y the size of its billows
float cov(vec3 p,int kind,out vec2 hs){float c=0.;hs=vec2(clamp((p.y-uCb)/(uCt-uCb),0.,1.),1.);vec3 pw=kind!=0?p+(texture(tN3,p/vec3(330.,250.,330.)+.21).rbg-.5)*vec3(150.,70.,150.):p;
  if(kind!=1&&p.y>uCb&&p.y<uCt){float w=texture(tN3,vec3(p.x/5200.+.13,.37+uT*.0005,p.z/5200.+.4)).b;c=smoothstep(.34,.62,w)*uCv*smoothstep(0.,.16,hs.x)*smoothstep(1.,.5,hs.x);}
  if(kind!=0)for(int i=0;i<4;i++){vec4 q=uCl[i];vec3 d=(pw-q.xyz)/vec3(q.w,q.w*.5,q.w);float e=1.-dot(d,d);if(e>0.){float ce=smoothstep(0.,.8,e)*.7*smoothstep(-.7,-.25,d.y);if(ce>c){c=ce;hs=vec2(clamp(d.y*.5+.5,0.,1.),.36);}}}
  return c;}
float cden(vec3 p,float c,float sc,bool fine){vec3 w=vec3(uT*2.2,0.,uT*.9);float b=texture(tN3,(p+w)/(vec3(1150.,760.,1150.)*sc)).r,d=clamp((b-(1.-c))/max(c,.001),0.,1.);
  if(fine&&d>0.){float e=texture(tN3,(p+w*1.6)/(190.*mix(1.,sc,.5))).g;d=clamp((d-(1.-e)*.46)/(1.-(1.-e)*.46),0.,1.);}
  return d*smoothstep(.5,1.,seg(p,uEa,uEb)/22.);}
vec2 ell(vec3 ro,vec3 rd,vec4 q){vec3 s=vec3(q.w,q.w*.5,q.w)*1.5,o=(ro-q.xyz)/s,d=rd/s;float a=dot(d,d),b=dot(o,d),c=dot(o,o)-1.,h=b*b-a*c;if(h<0.)return vec2(1e9,-1e9);h=sqrt(h);return vec2((-b-h)/a,(-b+h)/a);}
void cmarch(vec3 rd,float t0,float t1,int kind,int NC,float jt,float phs,inout float Tc,inout vec3 cc){if(t1<=t0||Tc<.02)return;float dt=(t1-t0)/float(NC);
  for(int i=0;i<NC;i++){vec3 p=uCam+rd*(t0+(float(i)+jt)*dt);vec2 hs,h2;float c=cov(p,kind,hs);if(c<.01)continue;float d=cden(p,c,hs.y,true);if(d<.005)continue;
    float od=0.;for(int j=0;j<3;j++){vec3 q=p+uSun*(18.+float(j*j)*38.);float c2=cov(q,2,h2);if(c2>.01)od+=cden(q,c2,h2.y,false)*(26.+float(j)*34.);}
    float beer=exp(-od*.06),a=1.-exp(-d*dt*.05);
    // lit by the sun through the cloud above it, with a bright rim where the sun is behind; sky light fills the shaded side
    vec3 S=uSunC*beer*(.2+.8*phs)*(.62+.38*hs.x)+uAU*(.13+.25*hs.x)*(1.-.45*d)+uSunC*.015;cc+=Tc*a*S;Tc*=1.-a;if(Tc<.02)break;}}
void main(){float sa=texture2D(tScene,vUv).a,dist=sa<.0005?1e5:(1./sa-1.)/uDA;vec4 f=uIPV*vec4(vUv*2.-1.,1.,1.);vec3 rd=normalize(f.xyz/f.w-uCam);float jt=ign(gl_FragCoord.xy+uFr*5.588);
  float mu=dot(rd,uSun);vec3 Lh=farC(rd);
  // height fog: at every step, is the sun blocked by a mountain? Where it is not, the fog lights up, and the shafts appear
  float fe=min(dist,2600.),T=1.;vec3 col=vec3(0.);int NF=uQ>1.5?20:12;float pt=0.;
  for(int i=0;i<NF;i++){float t=fe*pow((float(i)+jt)/float(NF),1.7),dt=t-pt;pt=t;vec3 p=uCam+rd*(t-dt*.5);float a=1.-exp(-fden(p.y)*dt);col+=T*a*Lh*(.36+.64*sunVis(p,7.));T*=1.-a;}
  // clouds: the single clouds and the layer are marched one after the other, the nearer first
  float Tc=1.;vec3 cc=vec3(0.),phs=vec3(mix(hg(mu,-.25),hg(mu,.82),.62));vec2 te=vec2(1e9,-1e9),tl=vec2(1e9,-1e9);
  for(int i=0;i<4;i++){vec2 e=ell(uCam,rd,uCl[i]);if(e.y>max(e.x,0.)){te.x=min(te.x,max(e.x,0.));te.y=max(te.y,e.y);}}te.y=min(te.y,dist);
  if(abs(rd.y)>1e-4){float ta=(uCb-uCam.y)/rd.y,tb=(uCt-uCam.y)/rd.y;tl=vec2(max(min(ta,tb),0.),min(min(max(ta,tb),dist),6000.));}else if(uCam.y>uCb&&uCam.y<uCt)tl=vec2(0.,min(dist,6000.));
  int NE=uQ>1.5?22:14,NL=uQ>1.5?22:14;
  if(te.x<tl.x){cmarch(rd,te.x,te.y,1,NE,jt,phs.x,Tc,cc);cmarch(rd,tl.x,tl.y,0,NL,jt,phs.x,Tc,cc);}else{cmarch(rd,tl.x,tl.y,0,NL,jt,phs.x,Tc,cc);cmarch(rd,te.x,te.y,1,NE,jt,phs.x,Tc,cc);}
  // far cloud fades into the sky like everything else
  float fc=exp(-max(min(te.x,tl.x),0.)*.00022);cc=mix(Lh*(1.-Tc),cc,fc);
  gl_FragColor=vec4(col*mix(1.,Tc,.6)+cc*mix(1.,T,.5),T*Tc);}`;
/* how far each pixel moved since the last frame, from its distance and the last camera */
const IVF=`varying vec2 vUv;uniform sampler2D tScene;uniform mat4 uIPV,uPPV;uniform vec3 uCam,uEs;uniform float uDA,uSh;
void main(){float a=texture2D(tScene,vUv).a,d=a<.0005?4e4:(1./a-1.)/uDA;vec4 f=uIPV*vec4(vUv*2.-1.,1.,1.);vec3 p=uCam+normalize(f.xyz/f.w-uCam)*d;vec4 q=uPPV*vec4(p,1.);vec2 v=(vUv-(q.xy/q.w*.5+.5))*uSh;float l=length(v);if(l>.03)v*=.03/l;vec2 e=(vUv-uEs.xy)*vec2(uEs.z,1.);v*=smoothstep(.06,.1,length(e));gl_FragColor=vec4(v,0.,1.);}`;
/* put the air over the scene, and smear it along its movement */
const ICF=`varying vec2 vUv;uniform sampler2D tScene,tAtm,tVel;uniform vec2 uRes;uniform float uFr,uAt;
vec3 sm(vec2 u){vec3 s=texture2D(tScene,u).rgb;if(uAt>.5){vec4 a=texture2D(tAtm,u);s=s*a.a+a.rgb;}return s;}
void main(){vec2 v=texture2D(tVel,vUv).xy;vec3 c=sm(vUv);if(length(v*uRes)>.7){float j=fract(52.9829189*fract(dot(gl_FragCoord.xy+uFr*3.1,vec2(.06711056,.00583715))));c=vec3(0.);for(int i=0;i<7;i++)c+=sm(vUv+v*((float(i)+j)/7.-.5));c/=7.;}gl_FragColor=vec4(c,1.);}`;

/* a10: the game's models as the film shows them. They keep their shapes but are painted for this scale and light:
   bricks, tiles and leaves stay small when a model is drawn many times its size, greens turn to the dusty olive of oak scrub, walls lose their toy brightness,
   the eagle gets dull feather bars. Nothing here is used by the game itself. */
const a10_film=rig=>{const m=patch(new T3.MeshStandardMaterial({vertexColors:true,roughness:rig?.8:.88,metalness:.02}),rig),ob=m.onBeforeCompile;
  m.onBeforeCompile=s=>{ob(s);if(!rig)s.vertexShader=s.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
#ifdef USE_INSTANCING
vP=position*max(1.,length(instanceMatrix[1].xyz)/4.2);
#else
vP=position*max(1.,length(modelMatrix[1].xyz)/4.2);
#endif`);
    s.fragmentShader=s.fragmentShader.replace('#include <alphamap_fragment>',`#include <alphamap_fragment>
{vec3 a10c=diffuseColor.rgb;float a10l=dot(a10c,vec3(.3,.6,.1));`+(rig?'a10c=mix(a10c,vec3(a10l)*vec3(1.,.86,.66),.55)*(.62+.5*fract(sin(dot(floor(vP.xz*vec2(60.,9.)),vec2(12.9,78.2)))*43758.5));':'if(vMt>4.5&&vMt<5.5)a10c=mix(a10c,a10l*vec3(.8,.8,.42),.6)*.82;else if(vMt<8.5)a10c=mix(a10c,vec3(a10l)*vec3(1.,.94,.84),.3)*.97;')+'diffuseColor.rgb=a10c;}')};
  m.customProgramCacheKey=()=>'a10film'+(rig?'r':'s');return m};
/* the long evening shadows of trees, houses and the citadel, laid on the land as one mesh. L: [x, z, height, width]. Where the hills already shade the ground nothing is added */
function a10_shade(H,SH,L,U){const n=LOWQ?200:384,vy=(i,j)=>ihAt(H,(i/n-.5)*IWD,(j/n-.5)*IWD),ly=(x,z)=>{const gx=(x/IWD+.5)*n,gz=(z/IWD+.5)*n,i=Math.floor(gx),j=Math.floor(gz),fx=gx-i,fz=gz-j,a=vy(i,j),b=vy(i+1,j),c=vy(i,j+1),d=vy(i+1,j+1);return fx+fz<1?a+(b-a)*fx+(c-a)*fz:d+(c-d)*(1-fx)+(b-d)*(1-fz)};
  const sh=Math.hypot(ISUN.x,ISUN.z),dx=-ISUN.x/sh,dz=-ISUN.z/sh,tn=ISUN.y/sh,P=[],A=[],I=[],N=8;
  for(const[x,z,h,w]of L){const vis=sst(-4.5,4.5,ihAt(H,x,z)+1.4+h*.5-bil(SH,256,(x/IWD+.5)*256-.5,(z/IWD+.5)*256-.5));if(vis<.05)continue;const len=Math.min(h/tn,h*4.5),o=P.length/3;
    for(let k=0;k<=N;k++){const v=k/N;for(const u of[-1,0,1]){const X=x+dx*v*len-dz*u*w*.5*(1+.25*v),Z=z+dz*v*len+dx*u*w*.5*(1+.25*v),y=ly(X,Z);P.push(X,y+.3,Z);A.push(u,v,y<IWL?0:vis)}}
    for(let k=0;k<N;k++)for(let u=0;u<2;u++){const a=o+k*3+u;I.push(a,a+1,a+3,a+1,a+4,a+3)}}
  const g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(P,3));g.setAttribute('a',new T3.Float32BufferAttribute(A,3));g.setIndex(I);
  const m=new T3.Mesh(g,new T3.ShaderMaterial({uniforms:U,vertexShader:'attribute vec3 a;varying vec3 vA,vW;void main(){vA=a;vW=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
    fragmentShader:'varying vec3 vA,vW;uniform float uFog;void main(){float al=smoothstep(0.,.6,1.-abs(vA.x))*smoothstep(1.,.25,vA.y)*smoothstep(0.,.04,vA.y)*vA.z*.58;if(uFog>0.)al*=exp(-distance(vW,cameraPosition)*uFog*1.6);gl_FragColor=vec4(.004,.006,.012,al);}',
    transparent:true,depthWrite:false,side:T3.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,blending:T3.CustomBlending,blendSrc:T3.SrcAlphaFactor,blendDst:T3.OneMinusSrcAlphaFactor,blendSrcAlpha:T3.ZeroFactor,blendDstAlpha:T3.OneFactor}));m.frustumCulled=false;m.renderOrder=1;return m}
function introBuild(){const S=skyCalc(),H=read16('i_h',512,IV.hmin,IV.hmax),SH=read16('i_s',256,IV.shmin,IV.shmax),col=a=>new T3.Vector3(...a);
  const U={tSky:{value:S.tex},tSh:{value:hfTex(SH,256,256,1)},uSun:{value:ISUN},uSunC:{value:col(S.sunC)},uAU:{value:col(S.up)},uAS:{value:col(S.sn)},uAA:{value:col(S.aw)},uT:{value:0},uWL:{value:IWL},uWorld:{value:IWD},uDA:{value:0},uFog:{value:0}};
  const sc=new T3.Scene(),cam=new T3.PerspectiveCamera(38,2,1,9000),rcam=new T3.PerspectiveCamera(38,2,1,9000),sm=(v,f,u)=>new T3.ShaderMaterial({uniforms:{...U,...u},vertexShader:v,fragmentShader:f});
  // sky
  const dome=new T3.Mesh(new T3.SphereGeometry(100,32,16),sm(ISV,ISF,{}));dome.material.side=T3.BackSide;dome.material.depthTest=dome.material.depthWrite=false;dome.frustumCulled=false;dome.renderOrder=-9;sc.add(dome);
  // land
  const n=LOWQ?200:384,g=new T3.BufferGeometry(),P=new Float32Array((n+1)*(n+1)*3),I=new Uint32Array(n*n*6);let k=0;for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){const x=(i/n-.5)*IWD,z=(j/n-.5)*IWD,o=(j*(n+1)+i)*3;P[o]=x;P[o+1]=ihAt(H,x,z);P[o+2]=z}
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i,b=a+1,c=a+n+1,d=c+1;I[k++]=a;I[k++]=c;I[k++]=b;I[k++]=b;I[k++]=c;I[k++]=d}g.setAttribute('position',new T3.BufferAttribute(P,3));g.setIndex(new T3.BufferAttribute(I,1));
  const tm=sm(ITV,ITF,{tN:{value:texOf('i_n',0,0,8)},tM:{value:texOf('i_m',0,0,4)},uTA:uni.uTA,uTN:uni.uTN,uClip:{value:0}}),land=new T3.Mesh(g,tm);land.frustumCulled=false;sc.add(land);
  // water
  const wv=(L,seed,st)=>{const r=rng(seed),A=[],seen=new Set();while(A.length<32){const m=Math.exp(r()*Math.log(9.4)),a=.6+(r()+r()+r()-1.5)*1.25,kx=Math.round(Math.cos(a)*m),kz=Math.round(Math.sin(a)*m),q=Math.hypot(kx,kz);if(!q||q>9.6||seen.has(kx+','+kz))continue;seen.add(kx+','+kz);const lam=L/q,dw=.2+.8*Math.cos(Math.atan2(kz,kx)-.6)**2;A.push(new T3.Vector4(kx,kz,st*(.5+r())*dw*lam/6.2831853,r()*6.2831853))}return A};
  const wrt=()=>{const t=new T3.WebGLRenderTarget(256,256,{type:T3.HalfFloatType,depthBuffer:false,generateMipmaps:true,minFilter:T3.LinearMipmapLinearFilter,magFilter:T3.LinearFilter,wrapS:T3.RepeatWrapping,wrapT:T3.RepeatWrapping});return t},wa=POST?wrt():null,wb=POST?wrt():null;
  const mW=fsM(IWF,{uWv:{value:null},uT:U.uT,uK:{value:1}}),WA=wv(83,5,.034),WB=wv(13,9,.03);
  const lm=sm(ITV,ILF,{tWa:{value:wa?.texture},tWb:{value:wb?.texture},tRef:{value:null},tH:{value:hfTex(H,512,512,1)},uRM:{value:new T3.Matrix4()},uTr:{value:[...Array(20)].map(()=>new T3.Vector4())},uRef:{value:0},uSimple:{value:0}});
  const water=new T3.Mesh(new T3.PlaneGeometry(IWD,IWD).rotateX(-Math.PI/2).translate(0,IWL,0),lm);water.frustumCulled=false;sc.add(water);
  // the citadel on its mound, the town below it and trees on the gentle ground: lit by the same sun and sky. What stands in shadow is darkened by hand, because the shadow is baked
  const mx=Math.max(...S.sunC),sun=new T3.DirectionalLight(new T3.Color(S.sunC[0]/mx,S.sunC[1]/mx,S.sunC[2]/mx),mx);sun.position.copy(ISUN).multiplyScalar(100);sc.add(sun);
  const hl=new T3.HemisphereLight(new T3.Color(...S.up),new T3.Color(...S.aw).multiplyScalar(.5),1);sc.add(hl);
  {const s2=new T3.Scene();s2.add(new T3.Mesh(dome.geometry,dome.material));const pg=new T3.PMREMGenerator(R3);sc.environment=pg.fromScene(s2,.02).texture;pg.dispose()}
  const FM=a10_film(0),noRef=[],M=IV.mound,cs=16.2,cast=new T3.Mesh(geo('b','castle',2),FM);cast.scale.setScalar(cs);cast.position.set(M[0]-3*cs,M[1]+2.5-1.1*cs,M[2]-3*cs);sc.add(cast);
  const r=rng(41),inst=(key,L)=>{const gg=decG(key),hh=hgt(gg),im=new T3.InstancedMesh(gg,FM,L.length),q=new T3.Quaternion(),m=new T3.Matrix4(),c=new T3.Color();L.forEach(([x,z,s,a,w,cl],i)=>{const y=ihAt(H,x,z),f=key[0]=='i'?s/hh:s,o=key[0]=='b'?f:0;q.setFromAxisAngle(UP,a);m.compose(V(x-o*(Math.cos(a)+Math.sin(a)),y-(o?.5:.2),z-o*(Math.cos(a)-Math.sin(a))),q,V(f*w,f,f*w));im.setMatrixAt(i,m);im.setColorAt(i,c.setHex(cl))});im.frustumCulled=false;sc.add(im);if(key[0]=='i')noRef.push(im)};
  const F=IV.fly,nearFly=(x,z)=>{for(let i=0;i<F.length;i+=3){const p=F[i];if(Math.abs(p[0]-x)<60&&Math.abs(p[2]-z)<60&&p[1]-ihAt(H,p[0],p[2])<70)return 1}return 0},slope=(x,z)=>Math.hypot(ihAt(H,x+4,z)-ihAt(H,x-4,z),ihAt(H,x,z+4)-ihAt(H,x,z-4))/8,T0=[],T1=[],HS=[[],[],[]],hc=[0xffffff,0xf2e4c8,0xe6d2b0,0xdcd6c8];
  /* a10: oaks stand in groves, thick in the hollows and thin on open ground, the tall ones in the middle; a few are dry */
  for(let i=0,c=0;i<160000&&c<(LOWQ?700:2200);i++){const x=(r()-.5)*IWD*.94,z=(r()-.5)*IWD*.94,y=ihAt(H,x,z),dm=Math.hypot(x-M[0],z-M[2]);if(y<IWL+2.5||y>250||dm<96)continue;const gv=sst(.62,.3,ns2(x*.006,z*.006))*(.12+.88*sst(.6,.34,ns2(x*.031+5,z*.031)));if(r()>gv+.035||slope(x,z)>.3||nearFly(x,z))continue;const dry=r()<.12;(c++%3?T0:T1).push([x,z,3.6+r()*3.2+gv*5.5,r()*6,1.05+r()*.6,new T3.Color().setHSL(dry?.11+r()*.04:.17+r()*.09,dry?.3:.3+r()*.12,.17+r()*.11).getHex()])}
  /* a10: the town is built in short streets that ring the mound, houses side by side and facing each other */
  for(let b=0,c=0;b<400&&c<(LOWQ?40:110);b++){const a=r()*6.283,d=128+Math.sqrt(r())*200,bx=M[0]+Math.cos(a)*d,bz=M[2]+Math.sin(a)*d,th=a+1.5708+(r()-.5)*.6,ux=Math.cos(th),uz=Math.sin(th);if(ihAt(H,bx,bz)<IWL+3||slope(bx,bz)>.14)continue;
    for(let row=0;row<2;row++)for(let j=-3;j<=3&&c<(LOWQ?40:110);j++){const f=5+r()*2.2,x=bx+ux*j*(f*2.25)-uz*(row?9.5:-9.5)+(r()-.5)*2,z=bz+uz*j*(f*2.25)+ux*(row?9.5:-9.5)+(r()-.5)*2,y=ihAt(H,x,z);if(r()<.18||y<IWL+2||slope(x,z)>.16||Math.hypot(x-M[0],z-M[2])<112)continue;HS[r()*3|0].push([x,z,f,-th+(row?0:Math.PI),1,hc[r()*4|0]]);c++}}
  inst('i|tree0',T0);inst('i|tree1',T1);HS.forEach((L,i)=>L.length&&inst('b|house|'+(i+1),L));
  {const sd=a10_shade(H,SH,[...T0.map(t=>[t[0],t[1],t[2]*.9,t[2]*.5*t[4]]),...T1.map(t=>[t[0],t[1],t[2]*.85,t[2]*.62*t[4]]),...HS.flat().map(t=>[t[0],t[1],t[2]*2.1,t[2]*2.5]),[M[0],M[2],cs*3.4,cs*6.4]],U);sc.add(sd);noRef.push(sd)}
  // spray thrown up where the flyer skims the lake
  const SN=180,sg=new T3.BufferGeometry();sg.setAttribute('position',new T3.BufferAttribute(new Float32Array(SN*3),3));sg.setAttribute('a',new T3.BufferAttribute(new Float32Array(SN),1));
  const spm=new T3.ShaderMaterial({uniforms:{...U,uH:{value:600}},vertexShader:'attribute float a;varying float vA;varying vec3 vW;uniform float uH;void main(){vA=a;vW=position;vec4 mv=viewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mv;gl_PointSize=uH*(1.6-a)*.8/-mv.z;}',
    fragmentShader:ICH+'varying float vA;varying vec3 vW;void main(){float d=1.-smoothstep(.08,.5,length(gl_PointCoord-.5));if(d*vA<.01)discard;vec3 c=vec3(.9,.93,.96)*(uSunC*(uSun.y+.25)*sunVis(vW,3.)+uAU*2.2)/PI;gl_FragColor=vec4(c,d*vA*.3);'+IEND,
    transparent:true,depthWrite:false,blending:T3.CustomBlending,blendSrc:T3.SrcAlphaFactor,blendDst:T3.OneMinusSrcAlphaFactor,blendSrcAlpha:T3.ZeroFactor,blendDstAlpha:T3.OneFactor});
  const spray=new T3.Points(sg,spm);spray.frustumCulled=false;spray.renderOrder=5;sc.add(spray);noRef.push(spray);const SP=[...Array(SN)].map(()=>({l:0,m:1,x:0,y:0,z:0,vx:0,vy:0,vz:0}));
  // passes
  const mA=fsM(IAF,{...U,tScene:{value:null},tN3:{value:POST?iNoise():null},uIPV:{value:new T3.Matrix4()},uCam:{value:new T3.Vector3()},uEa:{value:new T3.Vector3()},uEb:{value:new T3.Vector3()},uCl:{value:[...Array(4)].map(()=>new T3.Vector4())},uFr:{value:0},uQ:{value:2},uFd:{value:.0007},uCb:{value:650},uCt:{value:820},uCv:{value:.8}});
  const mV=fsM(IVF,{tScene:{value:null},uIPV:mA.uniforms.uIPV,uPPV:{value:new T3.Matrix4()},uCam:mA.uniforms.uCam,uDA:{value:IDA},uSh:{value:.5},uEs:{value:new T3.Vector3()}});
  const mC=fsM(ICF,{tScene:{value:null},tAtm:{value:null},tVel:{value:null},uRes:{value:new T3.Vector2()},uFr:mA.uniforms.uFr,uAt:{value:1}});
  // soften the air picture: the jitter that hides the marching steps is grain, and this smooths it away
  const mB=fsM('varying vec2 vUv;uniform sampler2D t;uniform vec2 px;void main(){vec4 a=texture2D(t,vUv)*.2;for(int i=0;i<4;i++){vec2 o=px*(i<2?vec2(1.15,.4):vec2(-.4,1.15))*(mod(float(i),2.)<.5?1.:-1.);a+=texture2D(t,vUv+o)*.125+texture2D(t,vUv+o*2.)*.075;}gl_FragColor=a;}',{t:{value:null},px:{value:new T3.Vector2()}});
  const mAcc=fsM('varying vec2 vUv;uniform sampler2D t;uniform float w;void main(){gl_FragColor=vec4(texture2D(t,vUv).rgb*w,1.);}',{t:{value:null},w:{value:1}},1);
  // single clouds on the way down, which the flight goes through
  const cl=[[250,150],[540,125],[830,112],[1110,96]];cl.forEach(([s,rad],i)=>{const p=F[Math.round(s/IV.step)];mA.uniforms.uCl.value[i].set(p[0]+(i%2?24:-20),p[1]-6,p[2]+(i%2?-18:14),rad)});
  IN={sc,cam,rcam,U,H,S,dome,land,tm,water,lm,noRef,spray,SP,sn:0,mB,q:0,qf:0,qt:0,wa,wb,mW,WA,WB,mA,mV,mC,mAcc,inst:{},trail:[],ep:new T3.Vector3(),tn:0,ppv:new T3.Matrix4(),fr:0,rt:{}}}
const ns2=(x,y)=>{const h=(a,b)=>{const s=Math.sin(a*127.1+b*311.7)*43758.545;return s-Math.floor(s)},i=Math.floor(x),j=Math.floor(y);let f=x-i,g=y-j;f=f*f*(3-2*f);g=g*g*(3-2*g);return(h(i,j)*(1-f)+h(i+1,j)*f)*(1-g)+(h(i,j+1)*(1-f)+h(i+1,j+1)*f)*g};

/* ---- the flight ---- */
const iLen=()=>(IV.fly.length-1)*IV.step,iLoop=s=>{const L=iLen(),o=IV.orbit.s;return s<L?s:o+(s-o)%(L-o)};
function iPath(s,out){s=Math.max(0,iLoop(s));const F=IV.fly,u=Math.min(F.length-1.001,s/IV.step),i=u|0,f=u-i,a=F[i],b=F[i+1];return out.set(a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,a[2]+(b[2]-a[2])*f)}
const qE=new T3.Vector3(),qC=new T3.Vector3(),qT=new T3.Vector3(),qA=new T3.Vector3(),qB=new T3.Vector3(),qPV=new T3.Matrix4();
function introFly(dt){const I=IN,st=INTRO,o=IV.orbit,M=IV.mound,w=sst(o.s-260,o.s+140,st.s),sk=IV.skim;
  st.v+=((st.s<1300?118:st.s<o.s?lerp(118,74,sst(1300,1750,st.s)):46)-st.v)*Math.min(1,dt*1.2);st.s+=st.v*dt;if(st.ph=='fly'&&st.s>o.s-90)introPhase('title');
  iPath(st.s,qE);iPath(st.s-56,qC);iPath(st.s+85,qT);iPath(st.s+6,qA);
  // round the citadel the eagle circles inside the camera's ring, a little ahead
  const an=Math.atan2(qC.z-M[2],(qC.x-M[0])/1.12)+.62*w,ex=M[0]+Math.cos(an)*lerp(300,150,w)*1.12,ez=M[2]+Math.sin(an)*lerp(300,150,w);qE.lerp(qB.set(ex,o.y-34,ez),w);if(w>.02)qA.set(M[0]+Math.cos(an+.05)*150*1.12,o.y-34,M[2]+Math.sin(an+.05)*150).lerp(qA,1-w);
  const yaw=Math.atan2(qA.x-qE.x,qA.z-qE.z),pit=Math.atan2(qA.y-qE.y,Math.hypot(qA.x-qE.x,qA.z-qE.z));
  qC.y+=lerp(8,2,w)+Math.sin(T*.7)*.5;qT.lerp(qE,.45).lerp(qB.set(M[0],M[1]+26,M[2]),w);
  const cam=I.cam,py=cam.rotation.y;cam.position.copy(qC);cam.up.set(0,1,0);cam.lookAt(qT);cam.rotation.order='YXZ';cam.rotation.setFromQuaternion(cam.quaternion,'YXZ');
  let dy=cam.rotation.y-py;dy=Math.atan2(Math.sin(dy),Math.cos(dy));st.roll+=(Math.max(-.2,Math.min(.2,-dy/Math.max(dt,.001)*.28))*(1-w)-st.roll)*Math.min(1,dt*2.5);cam.rotation.z=st.roll;
  cam.aspect=VW/VH;cam.fov=VW/VH<1.6?46:38;cam.updateProjectionMatrix();cam.updateMatrixWorld();
  // the eagle, its wake on the water and the tunnel it leaves in a cloud
  for(const k in I.inst)I.inst[k].count=0;putUnit('eagle',qE.x,qE.y,qE.z,yaw,T*5,1,0,0,pit*.8,3,I.sc,I.inst);for(const k in I.inst){const m=I.inst[k];if(m.material===RIGM)m.material=I.fe??=a10_film(1);m.instanceMatrix.needsUpdate=true;m.iA.needsUpdate=true;m.frustumCulled=false}
  const low=qE.y<IWL+5&&ihAt(I.H,qE.x,qE.z)<IWL-.3;if(low&&(I.tn-=dt)<0){I.tn=.07;I.trail.unshift([qE.x,qE.z,0,1])}I.trail.length=Math.min(I.trail.length,20);
  const tr=I.lm.uniforms.uTr.value;for(let i=0;i<20;i++){const q=I.trail[i];if(q){q[2]+=dt;tr[i].set(q[0],q[1],q[2],Math.max(0,1-q[2]/3.2))}else tr[i].set(0,0,0,0)}
  // spray: droplets thrown back and up, falling again
  {const P=I.spray.geometry.attributes.position,A=I.spray.geometry.attributes.a,fx=Math.sin(yaw),fz=Math.cos(yaw);if(low&&dt>0)for(let k=0;k<4;k++){const q=I.SP[I.sn++%I.SP.length],sd=(Math.random()-.5)*2;q.l=q.m=.6+Math.random()*.8;q.x=qE.x-fx*2+fz*sd*2.4;q.z=qE.z-fz*2-fx*sd*2.4;q.y=IWL+.2;q.vx=fx*st.v*.3+fz*sd*11;q.vz=fz*st.v*.3-fx*sd*11;q.vy=4+Math.random()*10}
    I.SP.forEach((q,i)=>{if(q.l>0){q.l-=dt;q.vy-=20*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.z+=q.vz*dt;q.vx*=1-dt*1.5;q.vz*=1-dt*1.5;if(q.y<IWL)q.l=0}P.setXYZ(i,q.x,q.y,q.z);A.setX(i,q.l>0?q.l/q.m:0)});P.needsUpdate=A.needsUpdate=true;I.spray.material.uniforms.uH.value=cv.height/(2*Math.tan(cam.fov*Math.PI/360))}
  I.ep.copy(qE);
  I.mA.uniforms.uEa.value.copy(qA).sub(qE).multiplyScalar(4).add(qE);iPath(st.s-170,I.mA.uniforms.uEb.value).lerp(qE,w)}

function iTargets(){const w=cv.width,h=cv.height,r=IN.rt,q=IN.q>0?3:2;if(r.w==w&&r.h==h&&r.q==q)return;for(const k in r)r[k]?.dispose?.();
  r.w=w;r.h=h;r.q=q;r.scene=new T3.WebGLRenderTarget(w,h,{...rtO,depthBuffer:true,samples:IN.q>1?0:4});r.ref=new T3.WebGLRenderTarget(w>>(IN.q>1?2:1),h>>(IN.q>1?2:1),{...rtO,depthBuffer:true});r.atm=new T3.WebGLRenderTarget(Math.ceil(w/q),Math.ceil(h/q),rtO);r.atm2=new T3.WebGLRenderTarget(Math.ceil(w/q),Math.ceil(h/q),rtO);r.vel=new T3.WebGLRenderTarget(w>>2,h>>2,rtO);r.comp=new T3.WebGLRenderTarget(w,h,rtO);r.acc=REC?new T3.WebGLRenderTarget(w,h,rtO):null}
/* draw one picture of the flight. With POST off (old or slow phones) the land, lake and sky are drawn straight to the screen with plain fog. */
function introDraw(sub){const I=IN,U=I.U,cam=I.cam;U.uT.value=T;uni.uT.value=T;
  uni.tISh.value=U.tSh.value;uni.uIS.value.set(IWD,1);
  if(!POST||I.q>2){U.uDA.value=0;uni.uDA.value=0;U.uFog.value=.00055;I.lm.uniforms.uSimple.value=1;I.lm.uniforms.uRef.value=0;R3.toneMappingExposure=IEXP;R3.setRenderTarget(null);R3.render(I.sc,cam);uni.uIS.value.y=0;return}
  iTargets();const r=I.rt;I.lm.uniforms.uSimple.value=0;
  I.mW.uniforms.uWv.value=I.WA;I.mW.uniforms.uK.value=6.2831853/83;pass(I.mW,I.wa);I.mW.uniforms.uWv.value=I.WB;I.mW.uniforms.uK.value=6.2831853/13;pass(I.mW,I.wb);
  // the mirrored picture for the lake
  {const rc=I.rcam,p=cam.position,f=qB.set(0,0,-1).applyQuaternion(cam.quaternion).add(p);rc.position.set(p.x,2*IWL-p.y,p.z);rc.up.set(0,1,0).applyQuaternion(cam.quaternion);rc.up.y*=-1;rc.lookAt(f.x,2*IWL-f.y,f.z);rc.projectionMatrix.copy(cam.projectionMatrix);rc.projectionMatrixInverse.copy(cam.projectionMatrixInverse);rc.updateMatrixWorld();rc.matrixWorldInverse.copy(rc.matrixWorld).invert();
    I.lm.uniforms.uRM.value.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(rc.projectionMatrix).multiply(rc.matrixWorldInverse);
    I.water.visible=false;I.noRef.forEach(o=>o.visible=false);I.tm.uniforms.uClip.value=1;U.uDA.value=0;uni.uDA.value=0;U.uFog.value=.0006;R3.setRenderTarget(r.ref);R3.render(I.sc,rc);I.water.visible=true;I.noRef.forEach(o=>o.visible=true);I.tm.uniforms.uClip.value=0;I.lm.uniforms.tRef.value=r.ref.texture;I.lm.uniforms.uRef.value=1}
  U.uDA.value=IDA;uni.uDA.value=IDA;U.uFog.value=0;R3.setRenderTarget(r.scene);R3.render(I.sc,cam);uni.uDA.value=0;uni.uIS.value.y=0;
  const A=I.mA.uniforms;qPV.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);A.uIPV.value.copy(qPV).invert();A.uCam.value.copy(cam.position);A.tScene.value=r.scene.texture;A.uFr.value=I.fr++%64;A.uQ.value=r.q==2?2:1;pass(I.mA,r.atm);I.mB.uniforms.t.value=r.atm.texture;I.mB.uniforms.px.value.set(1/r.atm.width,1/r.atm.height);pass(I.mB,r.atm2);
  I.mV.uniforms.tScene.value=r.scene.texture;I.mV.uniforms.uPPV.value.copy(I.ppv);{const e=I.mV.uniforms.uEs.value.copy(I.ep).project(cam);e.set(e.x*.5+.5,e.y*.5+.5,cam.aspect)}I.mV.uniforms.uSh.value=REC||I.cut||I.q>1?0:.5*Math.min(1.5,.0167/Math.max(I.dt,.004));pass(I.mV,r.vel);I.ppv.copy(qPV);I.cut=0;
  const C=I.mC.uniforms;C.tScene.value=r.scene.texture;C.tAtm.value=r.atm2.texture;C.tVel.value=r.vel.texture;C.uRes.value.set(cv.width,cv.height);pass(I.mC,r.comp);
  if(REC){I.mAcc.uniforms.t.value=r.comp.texture;I.mAcc.uniforms.w.value=1/REC_N;if(!sub){R3.setRenderTarget(r.acc);R3.clear()}pass(I.mAcc,r.acc,1)}}
const IEXP=1.05,REC_N=6;
function introFrame(dt){const st=INTRO;if(st.ph=='story'){introStory(dt);if(IN&&IN.warm)return;if(!IN)return void(st.t>.35&&introBuild())}if(!IN)introBuild();
  const I=IN;I.dt=dt;if(!I.warm){I.warm=1;I.cut=1}
  // too slow here? first a coarser air picture, then no smoothing of edges and no blur, then the plain picture
  if(st.ph!='story'&&!REC&&location.hash!='#hq'&&!document.hidden){const n=performance.now();if(I.qf++==0)I.qt=n;else if(I.qf>45){const ms=(n-I.qt)/(I.qf-1);I.qf=0;if(ms>34&&I.q<3)I.q++}}
  if(REC&&POST&&st.ph!='story'){for(let i=0;i<REC_N;i++){T+=i?dt/REC_N:0;introFly(dt/REC_N);introDraw(i)}finish(I.rt.acc,IEXP,2.4,.16,1)}
  else{introFly(st.ph=='story'?0:dt);introDraw(0);if(POST)finish(I.rt.comp,IEXP,2.4,.16,1)}clearOv()}

/* ---- the story before the flight, and the title after it ---- */
const STORY=[['st1','Kurdistan, the last warm evening. The fields were full and the citadel lamps were lit.'],['st2','Then the dead came down from the hills. Three cities went dark in one night.'],['st3',"Kawa's fire burns again on the walls. Whoever stands beside it lives until morning."],['st4','Find the survivors. Hold the night. Take back Erbil, Duhok and Sulaymaniyah.']],STORY_S=6.8;
function introPhase(p){const st=INTRO;st.ph=p;stage.dataset.intro=p;if(p=='story'){st.i=-1;st.t=0;$('#story').querySelectorAll('.sp').forEach(e=>e.remove())}
  if(p=='fly'){st.s=40;st.v=118;st.roll=0;if(IN){IN.cut=1;IN.trail.length=0}snd('whoosh')}
  if(p=='title'){try{localStorage.kvzIntro='1'}catch{}snd('drum')}}
function storyNext(){const st=INTRO;st.i++;st.t=0;if(st.i>=STORY.length)return introPhase('fly');const[k,cap]=STORY[st.i],L=$('#story'),a=document.createElement('div');a.className='sp k'+st.i;a.style.backgroundImage='url('+ASSET[k]+')';
  L.querySelectorAll('.sp').forEach(e=>{e.classList.add('out');setTimeout(()=>e.remove(),1400)});L.prepend(a);const c=$('#cap');c.textContent=cap;c.classList.remove('in');void c.offsetWidth;c.classList.add('in');
  $('#sdots').innerHTML=STORY.map((_,i)=>'<i'+(i==st.i?' class="on"':i<st.i?' class="was"':'')+'></i>').join('');snd('drum',.45)}
function introStory(dt){const st=INTRO;st.t+=dt;if(st.i<0||st.t>STORY_S)storyNext()}
/* Skip: straight to the citadel and the Play button */
function introSkip(){if(!IN)introBuild();INTRO.s=IV.orbit.s+60;INTRO.v=46;IN.cut=1;IN.trail.length=0;introPhase('title')}
function introStart(){let seen=0;try{seen=localStorage.kvzIntro=='1'}catch{}if(location.hash=='#title')seen=1;if(seen&&location.hash!='#intro')introSkip();else introPhase('story')}
