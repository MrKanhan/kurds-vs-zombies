/* ---------- walking: sky, light and weather at eye height ----------
   All of it comes from the clock and from numbers, so every player at the same time and place has the same sun, the same clouds and the same rain.
   For other files:
   WK.wx = {k: 'clear' 'haze' 'dust' 'rain' 'storm' 'fog' or 'snow', n: how strong 0 to 1, and every part by itself: rain, snow, dust, haze, fog, cloud, storm, wind 0 to 1, wet: how wet the ground is, fl: lightning now}.
   wkAll('thunder',delay in seconds,how loud 0 to 1) is called when lightning strikes.
   WK.sns = {see, hear, me}: multiply how far the dead see, how far they hear, and how far away YOU are seen (the lamp makes this larger). All are 1 on a clear day.
   WK.torch = 1 while your lamp is on.
   wl_lamp(x,y,z, dx,dy,dz, cone, reach, r,g,b): a light for this one frame, in local units, without any cost when it is far. cone: cosine of half its angle, or -2 for light to all sides. Call it every frame. */
WK.wx={k:'clear',n:0,rain:0,snow:0,dust:0,haze:0,fog:0,cloud:.2,storm:0,wind:.2,wet:0,fl:0};WK.sns={see:1,hear:1,me:1};WK.torch=0;
/* ---- weather: smooth hills of random numbers over the land and the time. t in minutes ---- */
const wl_h3=(i,j,k)=>{let h=Math.imul(i,374761393)+Math.imul(j,668265263)+Math.imul(k,1440662683)|0;h=Math.imul(h^h>>>13,1274126177);h=Math.imul(h^h>>>15,1911520717);return((h^h>>>16)>>>0)/4294967296};
function wl_n3(x,y,z){const i=Math.floor(x),j=Math.floor(y),k=Math.floor(z),s=v=>v*v*(3-2*v),u=s(x-i),v=s(y-j),w=s(z-k);let r=0;for(let a=0;a<2;a++)for(let b=0;b<2;b++)for(let c=0;c<2;c++)r+=wl_h3(i+a,j+b,k+c)*(a?u:1-u)*(b?v:1-v)*(c?w:1-w);return r}
const wl_min=()=>(ON?netNow():Date.now())/6e4;
/* the weather at world place x,z and minute t; h = height of the land there, c = the hour of the game */
function wl_wx(t,x,z,h,c,o={}){const a=wl_n3(x/5200+11,z/5200,t/9),b=wl_n3(x/6800,z/6800+57,t/11+300),wetK=sst(.6,.76,a),high=sst(88,126,h),night=c>19?sst(19,23,c):c<3.4?1-sst(1.6,3.4,c):0;o.rain=wetK*(1-high);o.snow=wetK*high;o.storm=o.rain*sst(.72,.86,a);o.dust=sst(.64,.78,b)*(1-sst(.32,.5,a))*(1-sst(30,95,h));
  o.haze=sst(.42,.66,b)*(1-wetK)*(1-o.dust);o.fog=night*sst(.36,.56,a)*(1-sst(.5,.7,b))*(1-o.storm);o.cloud=Math.min(1,.12+sst(.34,.64,a)*.9);o.wind=Math.min(1,.15+b*.25+o.dust*.7+o.storm*.6+wetK*.15);return o}
const wl_KIND=['storm','rain','snow','dust','fog','haze'];
let wl_wt=0,wl_first=1;const wl_new={};
function wl_weather(dt){const w=WK.wx,x=wkX(WK.me.x),z=wkZ(WK.me.z);if((wl_wt-=dt)<0||wl_first){wl_wt=1;const t=wl_min(),h=wkHmap(x,z);wl_wx(t,x,z,h,S.clock,wl_new);let wet=0;for(let i=0;i<6;i++){const q=wl_wx(t-i*.6,x,z,h,S.clock,{});wet=Math.max(wet,q.rain*(1-i*.15))}wl_new.wet=wet;Object.assign(wl_new,WK.wxf||{});if(WK.wxf&&WK.wxf.wet==null&&WK.wxf.rain!=null)wl_new.wet=WK.wxf.rain;wl_new.sc=wl_new.snow*sst(80,120,h);if(WK.wxf?.snow)wl_new.sc=WK.wxf.snow}
  const k=wl_first||WK.wxf?1:Math.min(1,dt*.5);for(const n in wl_new)w[n]=(w[n]||0)+(wl_new[n]-(w[n]||0))*k;wl_first=0;
  let b='clear',v=.12;for(const n of wl_KIND)if(w[n]*(n=='storm'?1.6:n=='haze'?.55:1)>v){v=w[n]*(n=='storm'?1.6:n=='haze'?.55:1);b=n}w.k=b;w.n=b=='clear'?1-w.cloud*.5:Math.min(1,w[b]);
  /* what it does to eyes and ears */
  const n=dark(),s=WK.sns;s.see=(1-.62*w.dust)*(1-.55*w.fog)*(1-.3*w.rain)*(1-.3*w.snow)*(1-.1*w.haze);s.hear=(1-.5*w.rain-.15*w.storm)*(1-.35*w.dust)*(1-.12*w.snow);s.me=WK.torch?1+.95*Math.max(n,w.dust*.5,w.fog*.5):1;
  /* lightning: every 7 seconds of the clock there may be one. Never more than two soft beats */
  w.fl*=Math.exp(-dt*7);if(w.storm>.12){const sl=Math.floor((ON?netNow():Date.now())/7e3);if(sl!=wl_sl){if(wl_sl&&wl_h3(sl,Math.floor(x/5200),7)<.25+w.storm*.5){const d=wl_h3(sl,2,3);wl_bolt.value.set(wl_h3(sl,5,1)*6.283,wl_h3(sl,6,1)*40,1);w.fl=1-.6*d;wl_f2=.16;wkAll('thunder',.4+d*5,1-d*.7)}wl_sl=sl}}if(wl_f2>0&&(wl_f2-=dt)<=0)w.fl=Math.max(w.fl,.7);wl_bolt.value.z*=Math.exp(-dt*5)}
let wl_sl=0,wl_f2=0;const wl_bolt={value:V(0,0,0)};
/* ---- the way of the sun and the moon. Out: direction to it, back: its height in degrees. The hour runs 0 to 24, light from 0 to 12 ---- */
function wl_sunAt(c,o){const f=(c-.15)/11.4,day=f>=0&&f<=1,el=day?58*Math.pow(Math.sin(Math.PI*f),1.25):-34*Math.sin(Math.PI*((c-11.55+24)%24)/12.6),a=Math.PI*f,r=el*.0174533;o.set(Math.cos(a)*Math.cos(r),Math.sin(r),(.25+.75*Math.abs(Math.sin(a)))*Math.cos(r)).normalize();return el}
function wl_moonAt(c,o){const f=((c-11.7+24)%24)/12.6,a=Math.PI*Math.min(1,f)*.8+.3,r=(20+28*Math.sin(Math.PI*Math.min(1,f)))*.0174533;return o.set(Math.cos(a)*Math.cos(r),Math.sin(r),Math.sin(a)*Math.cos(r)).normalize()}
/* colours by the height of the sun in degrees */
const wl_topC=a1_stops([[-13,'#070c26'],[-7,'#101e46'],[-1,'#27507e'],[6,'#4570ae'],[20,'#3f7dc4'],[58,'#2f6cb8']]),wl_midC=a1_stops([[-13,'#18234a'],[-8,'#323c5c'],[-3,'#a8705a'],[1,'#ee9454'],[6,'#f3b273'],[14,'#e6cfa8'],[26,'#cddbe2'],[58,'#bfd5e6']]),wl_offC=a1_stops([[-13,'#141d42'],[-7,'#26365c'],[-1,'#4f6a84'],[5,'#96a4ae'],[14,'#c2c8d0'],[26,'#c6d6e2'],[58,'#b9d1e5']]),
  wl_sunC=a1_stops([[-2,'#ff4a1c'],[2,'#ff7a34'],[7,'#ffa862'],[15,'#ffd3a0'],[30,'#ffecd2'],[58,'#fff4e4']]);
/* ---- the sky of the walk ---- */
const wl_S={top:{value:new T3.Color()},mid:{value:new T3.Color()},off:{value:new T3.Color()},fgc:{value:new T3.Color()},sd:{value:V(0,1,0)},md:{value:V(0,1,0)},sc:{value:new T3.Color()},cv:{value:.3},ck:{value:0},ng:{value:0},fl:{value:0},hzk:{value:0},bolt:wl_bolt,ph:{value:0},uT:uni.uT};
const wl_skyF=env=>`varying vec3 d;uniform vec3 top,mid,off,fgc,sd,sc,md,bolt;uniform float cv,ck,ng,fl,hzk,ph,uT;
float h2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec3 h3(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<${env?3:LOWQ?4:5};i++){s+=a*ns(p);p=mat2(.8,.6,-.6,.8)*p*2.07+vec2(7.3,3.1);a*=.5;}return s;}
void main(){vec3 n=normalize(d);float up=max(n.y,0.);vec2 az=normalize(n.xz+vec2(1e-5)),sa=normalize(sd.xz+vec2(1e-5));float tw=.5+.5*dot(az,sa);vec3 hor=mix(off,mid,smoothstep(.15,1.,tw)*.85+.15*tw);
float hz=pow(1.-smoothstep(0.,.55,n.y),2.3);vec3 c=mix(top,hor,hz);float s=max(0.,dot(n,sd)),dim=1.-ck*.92;
c+=sc*dim*(pow(s,5.)*.16*(.35+hz)+pow(s,36.)*.32+pow(s,520.)*${env?'1.2':'1.6'});
`+(env?'':`c+=sc*dim*smoothstep(.99950,.99972,s)*11.;
float m=distance(n,md);vec3 sk=vec3(0.);if(ng>.01){vec3 p=n*95.,g=floor(p),r=h3(g);float st=step(.93,r.x)*smoothstep(.16+.1*r.z,.0,distance(fract(p),.3+.4*h3(g+7.)));st*=.35+1.5*pow(r.y,6.)+.25*sin(uT*(2.+5.*r.z)+r.y*40.);
vec3 B=normalize(vec3(.42,.38,-.82)),e1=normalize(cross(B,vec3(0.,1.,0.)));float bd=dot(n,B);vec2 bq=vec2(atan(dot(n,cross(B,e1)),dot(n,e1))*4.,bd*5.);float mw=exp(-bd*bd*24.)*(.2+1.1*ns(bq*1.7)*ns(bq*4.3+3.))*(.5+.8*ns(bq*11.));sk=(vec3(.85,.92,1.)*max(st,0.)*1.5+vec3(.10,.115,.17)*mw*.55)*smoothstep(.0,.25,n.y)*(1.-smoothstep(.5,.0,m)*.6);
vec3 mx=normalize(cross(vec3(0.,1.,0.),md)),my=cross(md,mx);vec2 q=vec2(dot(n-md,mx),dot(n-md,my))/.036;float r2=dot(q,q);
if(r2<1.){float z=sqrt(1.-r2),li=smoothstep(-.12,.3,q.x*sin(ph)+z*cos(ph));vec3 mo=vec3(1.5,1.46,1.34)*(.62+.38*ns(q*2.3+4.))*(.86+.14*ns(q*7.))*li;sk=mix(sk,mo,smoothstep(1.,.86,r2)*(.15+.85*li));}
sk+=vec3(.30,.38,.62)*(exp(-m*6.)*.30+exp(-m*22.)*.45);sk*=ng;}
`)+`
vec2 q=n.xz/(up+.16)*1.1+vec2(uT*.005,uT*.0022);float f0=fb(q),lo=mix(.62,.16,cv),cl=smoothstep(lo,lo+.26,f0)*smoothstep(.0,.16,n.y),f1=fb(q+sa*.2);float lit=clamp((f0-f1)*3.4+.55,0.,1.);
vec3 amb=mix(top,off,.55),cd=mix(amb*.75,vec3(.92)*max(max(top.r,top.g),top.b)*1.35+sc*.55,lit);cd=mix(cd,cd*vec3(.42,.45,.5),ck*(.45+.55*smoothstep(lo+.1,.8,f0)));vec3 cn=mix(top*1.3,vec3(.20,.25,.40)*${env?'.8':'(.55+exp(-m*2.6)*1.2)'},lit);cd=mix(cd,cn,ng);cd+=vec3(.75,.82,1.)*fl*(.35+.65*f0);
`+(env?'c=mix(c,cd,cl*.93);if(n.y<0.)c=mix(fgc*.55,hor,exp(n.y*14.)*.6);':`c=mix(c+sk,cd,cl*.94);
if(bolt.z>.02){float a=atan(n.z,n.x)-bolt.x;a=atan(sin(a),cos(a));float y=n.y*26.,w=(ns(vec2(y,bolt.y))-.5)*.13+(ns(vec2(y*3.7,bolt.y+9.))-.5)*.04;float bl=smoothstep(.007,.0,abs(a-w))*smoothstep(.34,.3,n.y)*step(0.,n.y);c+=(vec3(.8,.88,1.)*bl*7.+vec3(.4,.5,.9)*exp(-abs(a-w)*9.)*.35*smoothstep(.5,.0,n.y))*bolt.z;}
if(hzk>0.)c=mix(c,fgc,1.-exp(-hzk/max(n.y,.012)));c=mix(c,hor,smoothstep(.02,-.03,n.y));`)+`
gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
}`;
const wl_skyV='varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
const wl_skyM=new T3.ShaderMaterial({side:T3.BackSide,depthWrite:false,fog:false,uniforms:wl_S,vertexShader:wl_skyV,fragmentShader:wl_skyF(0)});
/* the light that comes from the whole sky: the same sky without stars, blurred. Made again when the sun or the clouds have moved enough */
let wl_pm=null,wl_es=null,wl_er=null,wl_ek='',wl_et=0;
function wl_env(force){const k=Math.round(wl_el/(wl_el<14&&wl_el>-9?2.2:6))+'|'+Math.round(WK.wx.cloud*5)+'|'+Math.round(WK.wx.storm*3)+'|'+Math.round(WK.wx.dust*4)+'|'+Math.round(WK.wx.fog*2);if(!force&&(k==wl_ek||WK.t-wl_et<(WKQ.lv?2.5:7)))return;wl_ek=k;wl_et=WK.t;
  if(!wl_es){wl_es=new T3.Scene();wl_es.add(new T3.Mesh(new T3.SphereGeometry(50,24,12),new T3.ShaderMaterial({side:T3.BackSide,depthWrite:false,uniforms:wl_S,vertexShader:wl_skyV,fragmentShader:wl_skyF(1)})));wl_pm=new T3.PMREMGenerator(R3)}
  const f=wl_S.fl.value;wl_S.fl.value=0;const r=wl_pm.fromScene(wl_es,.03,.1,100);wl_S.fl.value=f;scn.environment=r.texture;wl_er?.dispose();wl_er=r}
/* ---- pieces for the shader of every surface: rooms are dark inside, wet ground, snow, lamps, soft shadows far away and the shade of clouds ---- */
const WL_B=8,WL_T=4,wl_U={wlG:{value:0},wlB:{value:[...Array(WL_B*2)].map(()=>new T3.Vector4())},wlBn:{value:0},wlT:{value:[...Array(WL_T*3)].map(()=>new T3.Vector4())},wlTn:{value:0},wlW:{value:new T3.Vector4()},wlO:{value:new T3.Vector4()},wlFd:{value:null},wlFm:{value:new T3.Matrix4()},wlFu:{value:new T3.Vector4()},wlA:{value:new T3.Vector4(1,1,1,.3)}};
const wl_GL=`uniform float wlG;uniform vec4 wlB[${WL_B*2}],wlT[${WL_T*3}],wlW,wlO,wlFu,wlA;uniform int wlBn,wlTn;
float wlH(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float wlN(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(wlH(i),wlH(i+vec2(1,0)),f.x),mix(wlH(i+vec2(0,1)),wlH(i+vec2(1,1)),f.x),f.y);}
float wlIn(vec3 P){float k=0.;for(int i=0;i<${WL_B};i++){if(i>=wlBn)break;vec4 a=wlB[i*2],b=wlB[i*2+1];vec2 d=abs(P.xz-a.xy)-a.zw;float m=max(d.x,d.y);if(m<0.)k=max(k,smoothstep(-.10,-.17,m)*step(b.x-.3,P.y)*smoothstep(b.x+b.y+.09,b.x+b.y,P.y)*b.z);}return k;}
#ifndef WLLO
uniform highp sampler2D wlFd;uniform mat4 wlFm;
float wlFar(vec3 P){vec3 c=(wlFm*vec4(P,1.)).xyz;vec2 e=abs(c.xy-.5);if(max(e.x,e.y)>.49||c.z>1.)return 1.;vec2 t=c.xy/wlFu.y-.5,f=fract(t),b=(floor(t)+.5)*wlFu.y;float s=0.,z=c.z-wlFu.w;for(int y=-1;y<3;y++)for(int x=-1;x<3;x++){vec2 w=vec2(x==-1?1.-f.x:x==2?f.x:1.,y==-1?1.-f.y:y==2?f.y:1.);s+=step(z,texture2DLodEXT(wlFd,b+vec2(float(x),float(y))*wlFu.y,0.).r)*w.x*w.y;}s/=9.;return mix(s,1.,smoothstep(.40,.49,max(e.x,e.y)));}
#endif
float wlSun(float s,vec4 q,vec3 P,vec3 N){vec2 c=abs(q.xy/q.w-.5)*2.;float e=smoothstep(.80,.97,max(c.x,c.y));
#ifndef WLLO
if(e>0.&&wlFu.x>.5)s=mix(s,wlFar(P+N*wlFu.z),e);else
#endif
s=mix(s,1.,e);if(wlW.z>0.)s*=1.-wlW.z*smoothstep(.44,.68,wlN((P.xz+wlO.xy)*.0085+wlW.w*vec2(.021,.009)));return s;}
`,wl_COL=`vec3 wlP=(-vViewPosition)*mat3(viewMatrix)+cameraPosition;float wlI=0.;
if(wlG>.5){wlI=wlIn(wlP);float wo=1.-wlI;vec3 wn=normalize(normal*mat3(viewMatrix));vec2 wq=wlP.xz+wlO.xy;
float wt=wlW.x*wo;if(wt>.01){float um=smoothstep(-.2,.5,wn.y);diffuseColor.rgb*=1.-wt*(.16+.26*um)*(1.-metalnessFactor*.7);roughnessFactor=mix(roughnessFactor,max(.3,roughnessFactor*.52),wt*(.45+.5*um));
#ifdef WLLAND
float fl=smoothstep(.962,.992,normalize(vNo).y);if(fl>0.&&-vViewPosition.z>-140.){float pn=wlN(wq*.34)*.55+wlN(wq*1.05+5.)*.32+wlN(wq*3.3)*.13,pu=smoothstep(.70-.14*wt,.74-.12*wt,pn)*fl*smoothstep(.15,.5,wt);if(pu>0.){diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*.42+vec3(.012,.010,.008),pu);roughnessFactor=mix(roughnessFactor,.045,pu);
vec3 pnm=vec3(0.,1.,0.);
#ifndef WLLO
if(wlO.w>.03){for(int k=0;k<2;k++){vec2 rp=wq*(k==0?2.6:3.7)+float(k)*3.3,rc=floor(rp),rf=fract(rp)-.5;float rh=wlH(rc),ra=fract(wlW.w*.9+rh*7.),rd=length(rf-.24*(vec2(rh,wlH(rc+3.))-.5));pnm.xz+=rf/max(rd,.02)*sin(clamp((rd-ra*.42)*38.,-3.14,3.14))*(1.-ra)*.16*wlO.w*step(rh,wlO.w+.2);}}
#endif
normal=normalize(mix(normal,normalize(mat3(viewMatrix)*pnm),pu*.96));}}
#endif
}
#ifndef RIG
if(wlW.y>.01){float sn=smoothstep(.95-wlW.y*.62,1.05-wlW.y*.45,wn.y*.8+wlN(wq*1.3)*.16+wlN(wq*.19)*.2)*wo;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.78,.82,.88),sn*.93);roughnessFactor=mix(roughnessFactor,.88,sn);metalnessFactor*=1.-sn;}
#endif
}
`,wl_LAMP=`
#ifdef RE_Direct
if(wlG>.5&&wlTn>0)for(int i=0;i<${WL_T};i++){if(i>=wlTn)break;vec4 a=wlT[i*3],b=wlT[i*3+1],c=wlT[i*3+2];vec3 L=a.xyz-wlP;float d=length(L);if(d<a.w){L/=max(d,.001);float k=1.;if(b.w>-1.5){float cn=dot(-L,b.xyz);k=smoothstep(b.w,mix(b.w,1.,.55),cn);k=k*.55+k*k*k*.9+smoothstep(b.w-.16,b.w+.1,cn)*.07;k*=1.-smoothstep(c.w,c.w+1.6,d*cn);}float w=1.-d*d/(a.w*a.w);k*=w*w/(1.+d*d*.045);if(k>.0004){directLight.color=c.rgb*k;directLight.direction=normalize(mat3(viewMatrix)*L);directLight.visible=true;RE_Direct(directLight,geometryPosition,geometryNormal,geometryViewDir,geometryClearcoatNormal,material,reflectedLight);}}}
#endif
`,wl_LFB=T3.ShaderChunk.lights_fragment_begin.replace(/getShadow\( directionalShadowMap\[ i \][^;]*?vDirectionalShadowCoord\[ i \] \)/,m=>`wlSun( ${m}, vDirectionalShadowCoord[ i ], wlP, normal*mat3(viewMatrix) )`).replace('IncidentLight directLight;','IncidentLight directLight;'+wl_LAMP);
/* put them in. m is the material; the pictures of the interface (PM) never get them */
function wl_shade(s,m){if(!s.fragmentShader.includes('<lights_physical_fragment>'))return;Object.assign(s.uniforms,wl_U);const own=m&&m.vertexColors;s.fragmentShader=(LOWQ?'#define WLLO\n':'')+(m===LAND||m===WALAND?'#define WLLAND\n':'')+s.fragmentShader.replace('void main() {',wl_GL+'void main() {').replace('#include <lights_physical_fragment>',wl_COL+'#include <lights_physical_fragment>').replace('#include <lights_fragment_begin>',wl_LFB).replace('#include <lights_fragment_end>','#include <lights_fragment_end>\nif(wlI>0.){float wk=mix(1.,wlA.w,wlI);reflectedLight.indirectDiffuse*=wk;reflectedLight.indirectSpecular*=wk;}')}
/* materials that other files make without patch() get the same light */
T3.MeshStandardMaterial.prototype.onBeforeCompile=function(s){if(wl_v)wl_shade(s,this)};T3.MeshStandardMaterial.prototype.customProgramCacheKey=function(){return'plain'+wl_v};
/* when a walk starts or ends, every material is told to take the other set of shaders. Both sets are kept, so the way back costs nothing */
function wl_swap(v){wl_v=v;const M=new Set([MAT,LAND,RIGM,GHOST]);scn.traverse(o=>{const m=o.material;if(m?.isMeshStandardMaterial)M.add(m)});for(const m of M)m.needsUpdate=true}
/* ---- lamps of this frame ---- */
const wl_LN=24,wl_L=new Float32Array(wl_LN*11);let wl_Ln=0;
function wl_lamp(x,y,z,dx,dy,dz,cone,reach,r,g,b){if(wl_Ln>=wl_LN||Math.hypot(x-eye.position.x,z-eye.position.z)>reach+70)return;wl_L.set([x,y,z,dx,dy,dz,cone,reach,r,g,b],wl_Ln++*11)}
let wl_clip=30,wl_ct=0;
function wl_lamps(dt,n){const me=WK.me,w=WK.wx;
  /* your own lamp. It stops at the wall you point it at */
  if(WK.torch&&!me.dead&&!me.car){const f=wkDir();if((wl_ct-=dt)<0){wl_ct=.12;let L=0;const o=V(me.x,me.y+(me.crouch?.6:1),me.z);for(const a of[0,.2,-.2])L=Math.max(L,wkRay(o,wkDir(me.yaw+a,me.pitch),34,1));wl_cl2=L+.5}wl_clip+=((wl_cl2||30)-wl_clip)*Math.min(1,dt*9);wl_lamp(me.x+f.x*.45,me.y+(me.crouch?.65:1.05),me.z+f.z*.45,f.x,f.y,f.z,.86,38,13,12.2,10.4)}
  /* the lamps of other players */
  for(const o of wkOth.values())if(o.m?.s&16384&&!o.m.r&&!(o.m.s&2)){const f=wkDir(o.fa,o.m.p||0);wl_lamp(o.x+f.x*.45,(o.py||0)+1.05,o.y+f.z*.45,f.x,f.y,f.z,.86,34,11,10.4,8.8)}
  /* the front lights of cars somebody drives in the dark */
  if(Math.max(n,w.dust,w.fog)>.35)for(const c of wkCarsAll())if(c==me.car||c.cr[0]||Math.abs(c.v)>.5){const s=Math.sin(c.fa),q=Math.cos(c.fa);wl_lamp(c.x+s*1.25,c.py+.62,c.y+q*1.25,s,-.09,q,.80,46,16,14.6,12)}
  /* the fire and the lamps of the base, and the light of blasts */
  for(const L of[lampF,lampH,lampS,lampX]){if(L.intensity>.2){const k=L.intensity*.32,p=L.position;wl_lamp(p.x,p.y,p.z,0,-1,0,-2,L.distance*1.15,L.color.r*k,L.color.g*k,L.color.b*k)}L.visible=false}
  /* the nearest ones are used. A lamp counts as nearer when it is strong */
  const N=Math.min(WL_T,WKQ.lamps),ix=wl_ix;let m=0;for(let i=0;i<wl_Ln;i++){const o=i*11,d=Math.hypot(wl_L[o]-eye.position.x,wl_L[o+1]-eye.position.y,wl_L[o+2]-eye.position.z)-wl_L[o+7]*.5;let j=m<N?m++:N;for(;j>0&&wl_dq[j-1]>d;j--)if(j<N){ix[j]=ix[j-1];wl_dq[j]=wl_dq[j-1]}if(j<N){ix[j]=i;wl_dq[j]=d}}
  const T_=wl_U.wlT.value;for(let j=0;j<m;j++){const o=ix[j]*11,L=wl_L;T_[j*3].set(L[o],L[o+1],L[o+2],L[o+7]);T_[j*3+1].set(L[o+3],L[o+4],L[o+5],L[o+6]);T_[j*3+2].set(L[o+8],L[o+9],L[o+10],ix[j]==0&&WK.torch&&!me.car&&!me.dead?wl_clip:999)}wl_U.wlTn.value=m;wl_Ln=0}
let wl_cl2=30;const wl_ix=[0,0,0,0,0],wl_dq=[0,0,0,0,0];
/* ---- shadows: a sharp map that follows you, and a wide soft one that is drawn again only now and then ---- */
let wl_half=0;const wl_L0=V(0,1,0),wl_R=V(1,0,0),wl_Up=V(0,0,1),wl_P=V(0,0,0);
function wl_axes(L){wl_L0.copy(L);wl_R.set(0,1,0).cross(wl_L0).normalize();wl_Up.crossVectors(wl_L0,wl_R)}
function wl_snap(x,y,z,tx){wl_P.set(x,y,z);const u=wl_P.dot(wl_R),v=wl_P.dot(wl_Up);wl_P.addScaledVector(wl_R,Math.round(u/tx)*tx-u).addScaledVector(wl_Up,Math.round(v/tx)*tx-v);return wl_P}
function wl_sunAim(L){const me=WK.me,c=WK.view=='1'?.62:.45,H=me.car||me.ride?WKQ.near*1.5:WKQ.near,q=sun.shadow.camera,tx=2*H/sun.shadow.mapSize.x;if(H!=wl_half){wl_half=H;q.left=q.bottom=-H;q.right=q.top=H;q.near=1;q.far=420;q.updateProjectionMatrix();sun.shadow.normalBias=tx*1.6;sun.shadow.bias=-.00012}
  wl_axes(L);const p=wl_snap(me.x+Math.sin(me.yaw)*H*c,me.y+.5,me.z+Math.cos(me.yaw)*H*c,tx);sun.target.position.copy(p);sun.position.copy(p).addScaledVector(wl_L0,330)}
let wl_fr=null,wl_fc=null,wl_fm=null,wl_ft=0,wl_fp=V(1e9,0,0),wl_fd=V(0,0,0);
function wl_farShadow(dt,L){const H=WKQ.far,u=wl_U.wlFu.value,me=WK.me;if(!H||LOWQ||sun.intensity<.05){u.x=0;return}wl_ft-=dt;const p=wl_fp;if(u.x&&wl_ft>0&&Math.hypot(p.x-me.x,p.z-me.z)<H*.22&&wl_fd.dot(L)>.99995)return;if(u.x&&wl_ft>-.0&&wl_ft>1.2)return;wl_ft=3;
  const s=1024;if(!wl_fr){wl_fr=new T3.WebGLRenderTarget(s,s,{minFilter:T3.NearestFilter,magFilter:T3.NearestFilter,generateMipmaps:false});const d=wl_fr.depthTexture=new T3.DepthTexture(s,s,T3.UnsignedIntType);d.minFilter=d.magFilter=T3.NearestFilter;wl_fc=new T3.OrthographicCamera(-1,1,1,-1,1,700);wl_fc.layers.set(1);wl_fm=new T3.MeshDepthMaterial();wl_U.wlFd.value=d}
  wl_fp.set(me.x,me.y,me.z);wl_fd.copy(L);wl_axes(L);const tx=2*H/s,q=wl_snap(me.x,me.y,me.z,tx),c=wl_fc;c.left=c.bottom=-H;c.right=c.top=H;c.position.copy(q).addScaledVector(wl_L0,320);c.up.copy(wl_Up);c.lookAt(q.x,q.y,q.z);c.updateProjectionMatrix();c.updateMatrixWorld();
  /* hills throw their shade too while the sun is low. Only things that stand still: the land, houses, trees, rocks. The crowds have the sharp map */
  const ld=wl_el<32||wl_el<-3;scn.traverse(o=>{if(!o.isMesh)return;if(o.material===LAND)o.castShadow=ld;(o.castShadow&&!o.iA||o.material===LAND)?o.layers.enable(1):o.layers.disable(1)});
  const ov=scn.overrideMaterial,rt=R3.getRenderTarget();scn.overrideMaterial=wl_fm;R3.setRenderTarget(wl_fr);R3.clear();R3.render(scn,c);scn.overrideMaterial=ov;R3.setRenderTarget(rt);
  wl_U.wlFm.value.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(c.projectionMatrix).multiply(c.matrixWorldInverse);u.set(1,1/s,tx*2.2,.0009)}
/* ---- the last pass of the walk: the film of the normal view, and before it air: haze, fog that lies in the valleys, dust, and shafts of light ---- */
const wl_F={wlD:{value:null},wlf:{value:V(0,0,1)},wlr:{value:V(1,0,0)},wlu:{value:V(0,1,0)},wlFc:{value:new T3.Color()},wlFs:{value:new T3.Color()},wlSd:{value:V(0,1,0)},wlFa:{value:new T3.Vector4()},wlPp:{value:new T3.Vector4()},wlSh:{value:null},wlSk:{value:0},wlLf:{value:0},wlNt:{value:0}};
const wl_AIR=`uniform sampler2D wlD,wlSh;uniform vec3 wlf,wlr,wlu,wlFc,wlFs,wlSd;uniform vec4 wlFa,wlPp;uniform float wlSk,wlLf,wlNt;
float wlOd(float a,float k,float y,float D){float x=clamp(k*y*D,-30.,60.);return a*D*(abs(x)<.001?1.:(1.-exp(-x))/x);}
`;
const wl_out=fsM(mOut.fragmentShader.replace('void main(){',wl_AIR+'void main(){').replace('c+=texture2D(b,vUv).rgb*bl;c*=ex/.6;',`{float dz=texture2D(wlD,vUv).x;vec3 v=wlf+wlr*(vUv.x*2.-1.)+wlu*(vUv.y*2.-1.);float l=length(v),D=dz>.9999999?9000.:wlPp.w/(dz*2.-1.+wlPp.z)*l;v/=l;float od=wlOd(wlFa.x,wlFa.y,v.y,D)+wlOd(wlFa.z,wlFa.w,v.y,max(0.,D-3.)),sf=max(0.,dot(v,wlSd));vec3 fc=mix(wlFc,wlFs,sf*sf*sf*(.35+.65*sf*sf*sf*sf));c=mix(fc,c,exp(-min(od,40.)));
if(wlSk>0.)c+=wlFs*texture2D(wlSh,vUv).r*wlSk;}
c+=texture2D(b,vUv).rgb*bl;c*=ex/.6;`).replace('mix(.22,.13,gr)','.07').replace('c*=1.-r2*mix(.5,.75,n)*vg;','{float g=dot(c,vec3(.2126,.7152,.0722));c=mix(c,vec3(g)*vec3(.84,.98,1.26),wlNt*.34*(1.-smoothstep(.12,.5,g)));c+=vec3(.0042,.0052,.0068)*wlLf*(1.-c);}c*=1.-r2*.5*vg;'),{...mOut.uniforms,...wl_F});
/* shafts: the bright sky around the sun, pulled outwards from it. A quarter of the size, two passes */
const wl_sA=fsM('varying vec2 vUv;uniform sampler2D wlD;uniform vec3 wlf,wlr,wlu,wlSd;void main(){vec3 v=normalize(wlf+wlr*(vUv.x*2.-1.)+wlu*(vUv.y*2.-1.));float s=max(0.,dot(v,wlSd));gl_FragColor=vec4(step(.9999999,texture2D(wlD,vUv).x)*(pow(s,14.)*.5+pow(s,90.)));}',{wlD:wl_F.wlD,wlf:wl_F.wlf,wlr:wl_F.wlr,wlu:wl_F.wlu,wlSd:wl_F.wlSd}),wl_sB=fsM('varying vec2 vUv;uniform sampler2D t;uniform vec2 o;uniform float k;void main(){float s=0.,w=0.;for(int i=0;i<10;i++){float f=float(i)*.1,g=1.-f*.55;s+=texture2D(t,vUv+(o-vUv)*f*k).r*g;w+=g;}gl_FragColor=vec4(s/w);}',{t:{value:null},o:{value:new T3.Vector2()},k:{value:.5}});
let wl_ra=null,wl_rb=null,wl_shk=0;const wl_q=V(0,0,0);
function wl_filmPass(src){const c=eye,F=wl_F,e=c.projectionMatrix.elements,E=c.matrixWorld.elements,tx=1/e[0],ty=1/e[5];F.wlD.value=src.depthTexture;F.wlPp.value.set(tx,ty,e[10],e[14]);F.wlr.value.set(E[0]*tx,E[1]*tx,E[2]*tx);F.wlu.value.set(E[4]*ty,E[5]*ty,E[6]*ty);F.wlf.value.set(-E[8],-E[9],-E[10]);F.wlSk.value=0;
  const ahead=F.wlf.value.dot(F.wlSd.value);if(WKQ.shaft&&wl_shk>.02&&ahead>.12){const w=Math.max(2,cv.width>>2),h=Math.max(2,cv.height>>2);if(!wl_ra||wl_ra.width!=w||wl_ra.height!=h){wl_ra?.dispose();wl_rb?.dispose();const o={...rtO,format:T3.RedFormat};wl_ra=new T3.WebGLRenderTarget(w,h,o);wl_rb=new T3.WebGLRenderTarget(w,h,o)}
    wl_q.copy(c.position).addScaledVector(F.wlSd.value,1000).project(c);wl_sB.uniforms.o.value.set(wl_q.x*.5+.5,wl_q.y*.5+.5);pass(wl_sA,wl_ra);wl_sB.uniforms.t.value=wl_ra.texture;wl_sB.uniforms.k.value=.75;pass(wl_sB,wl_rb);wl_sB.uniforms.t.value=wl_rb.texture;wl_sB.uniforms.k.value=.09;pass(wl_sB,wl_ra);F.wlSh.value=wl_ra.texture;F.wlSk.value=wl_shk*sst(.12,.5,ahead)}
  return wl_out}
/* ---- rain, snow and blown dust: one mesh that the graphics chip moves by itself. Nothing falls under a roof ---- */
const wl_DU={o:{value:V(0,0,0)},v:{value:V(0,-1,0)},bx:{value:V(26,14,26)},z:{value:new T3.Vector4(.5,.01,0,0)},co:{value:new T3.Vector4(1,1,1,.4)},wlB:wl_U.wlB,wlBn:wl_U.wlBn,tl:{value:new T3.Vector4()},td:{value:new T3.Vector4()}};
let wl_drop=null;function wl_drops(){const N=WL_Q[2].rain,P=new Float32Array(N*12),C_=new Float32Array(N*8),ix=[];for(let i=0;i<N;i++){const a=Math.random(),b=Math.random(),c=Math.random();for(let k=0;k<4;k++){P.set([a,b,c],(i*4+k)*3);C_.set([k&1?1:-1,k>>1],(i*4+k)*2)}ix.push(i*4,i*4+1,i*4+2,i*4+1,i*4+3,i*4+2)}const g=new T3.BufferGeometry();g.setAttribute('position',new T3.BufferAttribute(P,3));g.setAttribute('c',new T3.BufferAttribute(C_,2));g.setIndex(ix);
  const m=new T3.Mesh(g,new T3.ShaderMaterial({transparent:true,depthWrite:false,side:T3.DoubleSide,uniforms:wl_DU,vertexShader:`attribute vec2 c;uniform vec3 o,v,bx;uniform vec4 z,wlB[${WL_B*2}],tl,td;uniform int wlBn;varying float a;varying vec2 q;varying float lt;
void main(){vec3 p=(fract(position+o)-.5)*bx;p.xz+=vec2(sin(o.y*bx.y*2.+position.x*40.),cos(o.y*bx.y*1.7+position.z*40.))*z.z;vec3 w=p+cameraPosition;q=vec2(c.x,c.y);float dd=length(p);a=smoothstep(.7,2.6,dd)*smoothstep(bx.x*.5,bx.x*.36,length(p.xz));for(int i=0;i<${WL_B};i++){if(i>=wlBn)break;vec2 d=abs(w.xz-wlB[i*2].xy)-wlB[i*2].zw;if(max(d.x,d.y)<0.&&w.y<wlB[i*2+1].x+wlB[i*2+1].y&&w.y>wlB[i*2+1].x-1.)a=0.;}
vec3 vd=normalize(v),s=normalize(cross(vd,p));float wd=max(z.y,dd*.0011);w+=vd*(c.y-.5)*z.x+s*c.x*wd;lt=0.;if(td.w>0.){vec3 L=w-tl.xyz;float ld=length(L);lt=smoothstep(.8,.97,dot(L/ld,td.xyz))*td.w/(1.+ld*ld*.05);}
gl_Position=a>0.?projectionMatrix*viewMatrix*vec4(w,1.):vec4(2.,2.,2.,1.);}`,fragmentShader:`uniform vec4 co,z;varying float a,lt;varying vec2 q;void main(){float e=z.w>.5?smoothstep(1.,.2,length(vec2(q.x,q.y*2.-1.))):(1.-q.x*q.x)*smoothstep(0.,.35,q.y)*smoothstep(1.,.7,q.y);gl_FragColor=vec4(co.rgb*(1.+lt*3.),co.a*a*e);
#include <colorspace_fragment>
}`}));m.frustumCulled=false;m.renderOrder=7;m.visible=false;return m}
const wl_dv=V(0,-1,0);let wl_ox=0,wl_oy=0,wl_oz=0;
function wl_falls(dt,lum){const w=WK.wx,m=wl_drop,rain=w.rain,snow=w.snow,dust=w.dust;const k=Math.max(rain,snow,dust);m.visible=k>.03;if(!m.visible)return;const D=wl_DU,wx_=-1,wz_=.36,sn=snow>=rain&&snow>=dust,du=dust>rain&&dust>snow;
  if(du){wl_dv.set(wx_*13,-.35,wz_*13);D.bx.value.set(30,7,30);D.z.value.set(.5,.006,.25,0)}else if(sn){wl_dv.set(wx_*(1+w.wind*2.5),-1.5,wz_*(1+w.wind*2.5));D.bx.value.set(20,10,20);D.z.value.set(.045,.022,.35,1)}else{wl_dv.set(wx_*(1+w.wind*5),-15,wz_*(1+w.wind*5));D.bx.value.set(17,10,17);D.z.value.set(.55,.0042,0,0)}
  const b=D.bx.value,e=eye.position;D.v.value.copy(wl_dv);/* the place in the box: it moves with the wind and against the camera, always between 0 and 1 so it stays exact */wl_ox=(wl_ox-wl_dv.x*dt/b.x)%1;wl_oy=(wl_oy-wl_dv.y*dt/b.y)%1;wl_oz=(wl_oz-wl_dv.z*dt/b.z)%1;const f=v=>v-Math.floor(v);D.o.value.set(f(-wl_ox-wkX(e.x)/b.x),f(-wl_oy-(e.y+WK.oy)/b.y),f(-wl_oz-wkZ(e.z)/b.z));
  const n=Math.round(WKQ.rain*Math.min(1,k*1.1)*(du?.45:1));m.geometry.setDrawRange(0,Math.min(WL_Q[2].rain,n)*6);const c=wl_F.wlFc.value,l=du?1.15:sn?1.5:1.35;D.co.value.set(c.r*l+lum,c.g*l+lum,c.b*l+lum,du?.32:sn?.85:.42);
  const tq=WK.torch&&!WK.me.car&&!WK.me.dead,d=wkDir();D.td.value.set(d.x,d.y,d.z,tq?1:0);D.tl.value.set(WK.me.x,WK.me.y+1.05,WK.me.z,0)}
/* ---- lights far away by night: windows of towns, and fires in the wild and at the bases on the map. They fade out before you reach them ---- */
let wl_pts=null,wl_pp=V(1e9,0,0),wl_pj=null;const wl_PU={ng:{value:0},H:{value:300},uT:uni.uT};
function wl_farLights(n){if(!wl_pts){const N=420,g=new T3.BufferGeometry();g.setAttribute('position',new T3.BufferAttribute(new Float32Array(N*3),3));g.setAttribute('k',new T3.BufferAttribute(new Float32Array(N*3),3));wl_pts=new T3.Points(g,new T3.ShaderMaterial({transparent:true,depthWrite:false,blending:T3.AdditiveBlending,uniforms:wl_PU,vertexShader:'attribute vec3 k;uniform float ng,H,uT;varying vec4 c;void main(){vec4 p=modelViewMatrix*vec4(position,1.);float d=-p.z,f=k.y>.5?.72+.28*sin(uT*9.+k.x*40.)*sin(uT*5.3+k.x*17.):1.;c=vec4(mix(vec3(1.,.72,.36),vec3(1.,.46,.14),k.y),ng*f*smoothstep(110.,260.,d)*smoothstep(2300.,900.,d));gl_Position=projectionMatrix*p;gl_PointSize=clamp(k.z*H*2.2/max(d,1.),H*.0075,H*.05);}',fragmentShader:'varying vec4 c;void main(){float r=length(gl_PointCoord-.5)*2.,a=exp(-r*r*5.)*smoothstep(1.,.7,r);gl_FragColor=vec4(c.rgb*(a*1.8+smoothstep(.4,.0,r)*4.)*c.a,1.);\n#include <colorspace_fragment>\n}'}));wl_pts.frustumCulled=false;wl_pts.renderOrder=4;scn.add(wl_pts)}
  wl_PU.ng.value=sst(.45,.95,n);wl_PU.H.value=cv.height;wl_pts.visible=n>.45;if(!wl_pts.visible)return;const x=wkX(WK.me.x),z=wkZ(WK.me.z);wl_pts.position.set(-WK.ox,-WK.oy,-WK.oz);
  if(!wl_pj&&Math.hypot(wl_pp.x-x,wl_pp.z-z)>350){wl_pp.set(x,0,z);const L=[];for(const t of wkTowns()){const d=Math.hypot(t.x-x,t.z-z);if(d>2300+t.r)continue;const r=rng(wkSeed(t.n)),q=[0,9,26,70][t.s];for(let i=0;i<q;i++){const a=r()*6.283,e=Math.sqrt(r())*t.r*.95;L.push([t.x+Math.cos(a)*e,t.z+Math.sin(a)*e,r(),r()<.1?1:0,r()<.1?3:1.5,1.6+r()*1.6])}}
    for(const p of PINS){const a=p.x*WKK,b=p.y*WKK;if(!p.dead&&Math.hypot(a-x,b-z)<2300)L.push([a,b,(p.x*.37)%1,1,4.5,2.2])}const I=Math.floor(x/900),J=Math.floor(z/900);for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++)if(wl_h3(I+i,J+j,99)<.5)L.push([(I+i+wl_h3(I+i,J+j,5))*900,(J+j+wl_h3(I+i,J+j,6))*900,wl_h3(I+i,J+j,8),1,3,.8]);
    L.length=Math.min(L.length,420);wl_pj={L,i:0}}
  if(wl_pj){const P=wl_pts.geometry.attributes.position,K_=wl_pts.geometry.attributes.k,j=wl_pj;for(let c=0;c<24&&j.i<j.L.length;c++,j.i++){const q=j.L[j.i];P.setXYZ(j.i,q[0],wkH(q[0],q[1])+q[5],q[1]);K_.setXYZ(j.i,q[2],q[3],q[4])}if(j.i>=j.L.length){P.needsUpdate=K_.needsUpdate=true;wl_pts.geometry.setDrawRange(0,j.L.length);wl_pj=null}}}
/* ---- rooms near you: the shader darkens them, and no rain falls in them ---- */
let wl_rt=0;function wl_rooms(dt){if((wl_rt-=dt)>0)return;wl_rt=.35;const x=wkX(WK.me.x),z=wkZ(WK.me.z),L=[];for(const c of WK.ch.values())if(c.in&&Math.abs(c.x+32-x)<96&&Math.abs(c.z+32-z)<96)for(const h of c.in){const d=Math.max(Math.abs(h[0]-x)-h[2],Math.abs(h[1]-z)-h[3]);if(d<60)L.push([d,h])}L.sort((a,b)=>a[0]-b[0]);const n=Math.min(L.length,WKQ.rooms,WL_B),B_=wl_U.wlB.value;for(let i=0;i<n;i++){const h=L[i][1];B_[i*2].set(h[0]-WK.ox,h[1]-WK.oz,h[2],h[3]);B_[i*2+1].set(h[4]-WK.oy,h[5]||2.5,1-sst(45,60,L[i][0]),0)}wl_U.wlBn.value=n}
/* the lowest land around: fog lies there */
let wl_low=0,wl_lt=0,wl_lw=0;function wl_valley(dt){if((wl_lt-=dt)<0){wl_lt=2;const x=wkX(WK.me.x),z=wkZ(WK.me.z);let m=1e9;for(let i=0;i<8;i++)m=Math.min(m,wkHmap(x+Math.cos(i*.785)*220,z+Math.sin(i*.785)*220));wl_lw=Math.min(m,wkHmap(x,z));if(wl_low==null)wl_low=wl_lw}wl_low+=(wl_lw-wl_low)*Math.min(1,dt*.25)}
/* ---- everything together, once a frame, after the normal view has set its own light ---- */
let wl_el=50,wl_ev=0,wl_ex=1,wl_iv=9;const wl_sd=V(0,1,0),wl_mv=V(0,1,0),wl_k1=new T3.Color(),wl_k2=new T3.Color(),wl_DUST=new T3.Color('#b98a52'),wl_GREY=new T3.Color('#8d9aa6'),wl_WHITE=new T3.Color('#ffffff');
function wl_light(dt,n){const w=WK.wx,me=WK.me,U_=wl_U,c0=S.clock,c=Math.round(c0/.012)*.012,el=wl_el=wl_sunAt(c,wl_sd);wl_moonAt(c,wl_mv);const day=sst(-3,7,el),moon=sst(-4,-13,el),ng=sst(-1,-12,el),over=Math.min(1,w.cloud*w.cloud*.55+w.rain*.4+w.snow*.35+w.dust*.35+w.fog*.3),lit=1-over*.88,st=w.storm,lum=Math.max(.045,day)*(1-.5*w.rain-.2*st);
  /* sky */
  const s=wl_S;a1_ramp(wl_topC,el,s.top.value);a1_ramp(wl_midC,el,s.mid.value);a1_ramp(wl_offC,el,s.off.value);a1_ramp(wl_sunC,el,sun.color);const gy=wl_k1.copy(wl_GREY).multiplyScalar(lerp(.05,.72,day)*(1-.45*st)),gk=Math.min(1,w.rain*.85+w.snow*.7+w.cloud*w.cloud*.3);for(const q of[s.top,s.mid,s.off])q.value.lerp(gy,gk*(q==s.top?.8:.75));
  const dk=wl_k2.copy(wl_DUST).multiplyScalar(lerp(.05,.95,day));for(const q of[s.top,s.mid,s.off])q.value.lerp(dk,w.dust*.85);s.sd.value.copy(wl_sd);s.md.value.copy(wl_mv);s.sc.value.copy(sun.color).multiplyScalar(sst(-4,1,el)*(1-over*.75));s.cv.value=w.cloud;s.ck.value=Math.min(1,over*.9);s.ng.value=ng;s.fl.value=w.fl*.9;s.ph.value=((S.day||1)%8-3.5)*.42;uni.uT.value=T;
  /* sun or moon */
  if(el>-3.5){sun.intensity=4.1*sst(-3,9,el)*lit}else{sun.color.set('#9db8ff');sun.intensity=1.55*moon*(1-over*.8)}const dir=el>-3.5?wl_sd:wl_mv;if(dir.y<.07){wl_P.copy(dir);wl_P.y=.07;wl_sunAim(wl_P.normalize().clone())}else wl_sunAim(dir);
  /* light from the sky and from the ground */
  hemi.color.copy(s.off.value).lerp(wl_WHITE,.25);hemi.groundColor.set('#8f7f5c').multiplyScalar(Math.max(.12,day));hemi.intensity=lerp(.5,.3,day)+w.fl*3.2+over*.22*day;wl_ev=lerp(1.25,.62,day);
  /* the eye gets used to dark rooms and to the night */
  const ex=(lerp(1.5,.87,day)+.06*sst(12,2,Math.abs(el))+over*.16*day)*(me.inside?lerp(1.05,1.75,day):1);wl_ex+=(ex-wl_ex)*Math.min(1,dt*1.8);R3.toneMappingExposure=wl_ex*(POST?1:.8);
  /* air */
  const F=wl_F,fc=F.wlFc.value,fs=F.wlFs.value;fc.copy(s.off.value).lerp(s.mid.value,.4);fc.lerp(dk,w.dust*.6);if(w.fog>0)fc.lerp(wl_k1.copy(wl_WHITE).multiplyScalar(lerp(.07,.62,day)),w.fog*.5);const fl=w.fl*.35;fc.r+=fl*.8;fc.g+=fl*.88;fc.b+=fl;fs.copy(s.mid.value).lerp(wl_k1.copy(sun.color).multiplyScalar(day>.02?1:.2),.45*lit).multiplyScalar(1+.35*day*lit);if(ng>.5)fs.copy(fc).multiplyScalar(1.7);F.wlSd.value.copy(ng>.5?wl_mv:wl_sd);s.fgc.value.copy(fc);
  wl_valley(dt);const ey=eye.position.y+WK.oy,a=.00042+.0011*w.haze+.0024*w.rain+.0045*w.snow+.030*Math.pow(w.dust,1.5)+.0006*st+.0011*w.fog,H1=w.dust>.2?1/60:1/320,yb=ey-wl_low,g=.075*w.fog+.0065*sst(16,3,el)*sst(-9,0,el)+.004*ng+.004*w.rain,H2=1/lerp(7,13,w.fog);
  F.wlFa.value.set(a*Math.exp(-Math.max(0,Math.min(yb,900))*H1*.5),H1,g*Math.exp(-Math.max(-14,yb)*H2),H2);F.wlLf.value=1;F.wlNt.value=ng;wl_shk=(sst(-2,3,el)*(1-sst(26,48,el))*.55+.1)*lit*(1+.8*w.haze);if(ng>.3)wl_shk=0;
  /* without the film pass the plain fog of the page does it */
  if(POST){scn.fog.near=1e6;scn.fog.far=2e6;s.hzk.value=0}else{scn.fog.color.copy(fc);const r=2.6/(a+g*.25*Math.exp(-Math.max(0,yb)*H2));scn.fog.near=r*.04;scn.fog.far=Math.min(2500,r);s.hzk.value=a/H1*.6}
  /* the surfaces */
  U_.wlG.value=1;U_.wlW.value.set(w.wet*(1-w.sc),w.sc||0,.55*sst(.15,.4,w.cloud)*(1-over)*day,T%3600);U_.wlO.value.set((WK.ox%4096+4096)%4096,(WK.oz%4096+4096)%4096,0,w.rain);U_.wlA.value.w=lerp(.55,.72,day);wl_rooms(dt);wl_lamps(dt,n);wl_farShadow(dt,wl_L0);wl_falls(dt,.02+.10*day+w.fl*.6);wl_farLights(n);wl_env(!wl_er);
  /* how much of the sky light each surface takes. New things are looked for every two seconds */
  if((wl_iv-=dt)<0||Math.abs((scn.wlE||0)-wl_ev)>.02){wl_iv=2;scn.wlE=wl_ev;scn.traverse(o=>{const m=o.material;if(m?.isMeshStandardMaterial)m.envMapIntensity=wl_ev})}scn.envV=lerp(.36,.12,n)}
/* ---- the lamp button ---- */
const wl_key=e=>{if(e.code=='KeyL'&&!e.repeat&&!/INPUT|TEXTAREA/.test(document.activeElement?.tagName))A.wktorch()};
A.wktorch=()=>{if(!WK.on||WK.me.dead)return;WK.torch=WK.torch?0:1;snd('click');wkHud()};
let wl_h0=null;
wkMod({name:'sky',btn:[{id:'wktor',ic:'<path d="M3 9h9l5-3v12l-5-3H3z" fill="#fff"/><path d="M19.500 12h3M19 7l2.500-2M19 17l2.500 2" stroke="#ffc94a" stroke-width="2.400" stroke-linecap="round"/>',l:'Light',a:'wktorch',show(){const w=WK.wx,on=!!WK.torch,e=document.getElementById('wktor');if(e&&e.classList.contains('on')!=on)e.classList.toggle('on',on);return !WK.me.car&&!WK.me.dead&&(on||WK.me.inside||dark()>.25||w.dust>.4||w.fog>.4)}}],
  start(){wl_h0={env:scn.environment,mat:sky.material,near:sun.shadow.camera.near,far:sun.shadow.camera.far,bias:sun.shadow.bias,nb:sun.shadow.normalBias};wl_first=1;wl_low=null;wl_lt=0;wl_ek='';wl_pp.set(1e9,0,0);wl_pj=null;wl_half=0;wl_iv=0;wl_rt=0;wl_ft=0;wl_U.wlFu.value.x=0;wl_drop??=wl_drops();scn.add(wl_drop);wl_swap('W');wl_film=wl_filmPass;sky.material=wl_skyM;addEventListener('keydown',wl_key)},
  stop(){const h=wl_h0;removeEventListener('keydown',wl_key);WK.torch=0;wl_U.wlG.value=0;wl_U.wlBn.value=wl_U.wlTn.value=0;wl_U.wlW.value.set(0,0,0,0);wl_film=null;wl_swap('');if(h){scn.environment=h.env;sky.material=h.mat;const c=sun.shadow.camera;c.near=h.near;c.far=h.far;sun.shadow.bias=h.bias;sun.shadow.normalBias=h.nb}a1_half=0;scn.envV=-1;for(const L of[lampF,lampH,lampS,lampX])L.visible=true;hemi.groundColor.set('#8a7a4a');scn.remove(wl_drop);if(wl_pts){scn.remove(wl_pts);wl_pts.geometry.dispose();wl_pts.material.dispose();wl_pts=null}},
  shift(dx,dy,dz){wl_U.wlFu.value.x=0;wl_ft=0;wl_rt=0;wl_low=wl_low==null?null:wl_low},tick(dt){wl_weather(dt)},draw(dt,n){wl_light(dt,n)},marks(){wl_U.wlG.value=0}});
